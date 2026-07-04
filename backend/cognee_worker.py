#!/usr/bin/env python3
"""
Long-lived Cognee worker process.
Reads JSON commands from stdin, writes JSON responses to stdout.
One JSON object per line (JSON Lines protocol).

Commands:
  {"cmd": "ingest", "chapter_id": 1, "title": "...", "raw_text": "..."}
  {"cmd": "query", "question": "..."}
  {"cmd": "archive", "type": "thread", "name": "..."}
  {"cmd": "history"}

Response:
  {"ok": true, "data": ...}
  {"ok": false, "error": "..."}
"""

import os
import sys
import json
import uuid
import asyncio
import subprocess
from datetime import datetime
from pathlib import Path

# Load .env.local for environment
env_path = Path(__file__).resolve().parent.parent / ".env.local"
if env_path.exists():
    for line in env_path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

os.environ.setdefault("LLM_PROVIDER", "openai")
os.environ.setdefault("LLM_MODEL", "openai/gpt-oss-120b")
os.environ.setdefault("LLM_ENDPOINT", "https://openrouter.ai/api/v1")

import cognee

sys.path.insert(0, os.path.dirname(__file__))
from schemas import Chapter, Thread, Contradiction, Entity, EntityAttribute, Author, Annotation, ReviewSummary


STORY_DATASET = "inkwell"
_default_history = os.path.join(os.path.dirname(__file__), ".inkwell_history.json")
_custom_path = os.environ.get("HISTORY_PATH")
if _custom_path:
    _parent = os.path.dirname(_custom_path)
    if not _parent or (_parent and not os.access(_parent, os.W_OK)):
        import warnings
        warnings.warn(f"HISTORY_PATH={_custom_path} not writable, falling back to {_default_history}")
        HISTORY_PATH = _default_history
    else:
        HISTORY_PATH = _custom_path
else:
    HISTORY_PATH = _default_history

def load_history() -> dict:
    if os.path.exists(HISTORY_PATH):
        with open(HISTORY_PATH) as f:
            return json.load(f)
    return {"chapters": [], "entities": [], "threads": [], "annotations": [], "downweighted_keys": [], "contradictions": [], "reader_notes": []}


def save_history(data: dict):
    history_dir = os.path.dirname(HISTORY_PATH)
    if history_dir:
        os.makedirs(history_dir, exist_ok=True)
    with open(HISTORY_PATH, "w") as f:
        json.dump(data, f, indent=2, default=str)


def maybe_seed_demo_history():
    auto_seed = os.environ.get("SEED_DEMO_DATA", "true").lower() in ("1", "true", "yes")
    if not auto_seed:
        return

    history = load_history()
    has_content = any(history.get(key) for key in (
        "chapters",
        "entities",
        "threads",
        "annotations",
        "reader_notes",
        "contradictions",
        "stories",
    ))
    if has_content:
        return

    try:
        from seed_data import h, save
        save(h, HISTORY_PATH)
        print(f"[seed] demo data seeded to {HISTORY_PATH}")
    except Exception as exc:
        print(f"[seed] failed: {exc}", file=sys.stderr)


async def init():
    maybe_seed_demo_history()

    key = os.environ.get("LLM_API_KEY", "")
    endpoint = os.environ.get("LLM_ENDPOINT", "https://openrouter.ai/api/v1")
    model = os.environ.get("LLM_MODEL", "openai/gpt-oss-120b")
    provider = os.environ.get("LLM_PROVIDER", "openai")

    cognee.config.set_llm_provider(provider)
    cognee.config.set_llm_model(model)
    cognee.config.set_llm_endpoint(endpoint)
    cognee.config.set_llm_api_key(key)

    os.environ["LLM_PROVIDER"] = provider
    os.environ["LLM_MODEL"] = model
    os.environ["LLM_ENDPOINT"] = endpoint
    os.environ["LLM_API_KEY"] = key

    os.environ["OPENAI_API_KEY"] = key
    os.environ["OPENAI_BASE_URL"] = endpoint
    os.environ["OPENAI_API_BASE"] = endpoint


async def handle_ingest(data: dict) -> dict:
    story_name = data.get("story_name", STORY_DATASET)
    author_id = data.get("author_id", "default")
    chapter = Chapter(
        chapter_id=data["chapter_id"],
        title=data.get("title"),
        raw_text=data["raw_text"],
        ingested_at=datetime.now(),
        author_id=author_id,
        story_name=story_name,
    )

    text = f"# Chapter {chapter.chapter_id}"
    if chapter.title:
        text += f": {chapter.title}"
    text += f"\n\n{chapter.raw_text}"

    await cognee.remember(data=[text], dataset_name=story_name, run_in_background=False)

    entities = await extract_entities(chapter, author_id)
    threads = await extract_threads(chapter, load_history())
    contradictions = await detect_contradictions(entities, chapter.chapter_id, load_history(), author_id)

    await cognee.improve(dataset=story_name, run_in_background=False)

    history = load_history()
    cm = chapter.model_dump()
    history.setdefault("chapters", []).append(cm)
    for e in entities:
        em = e.model_dump()
        em["story_name"] = story_name
        existing = [x for x in history.setdefault("entities", []) if x["name"] == e.name]
        if not existing:
            existing = [x for x in history["entities"] if e.name in x.get("aliases", [])]
        if not existing:
            existing = [x for x in history["entities"] if x["name"] in e.aliases]
        if existing:
            merged = existing[0]
            merged.update({k: v for k, v in em.items() if v is not None and k != "attributes" and k != "aliases" and k != "story_name"})
            merged["attributes"].update(em.get("attributes", {}))
            merged["aliases"] = list(set(merged.get("aliases", []) + e.aliases))
            merged["last_mentioned"] = max(merged.get("last_mentioned", 0), e.last_mentioned or chapter.chapter_id)
        else:
            history["entities"].append(em)
    for t in threads:
        tm = t.model_dump()
        tm["story_name"] = story_name
        existing = [x for x in history.setdefault("threads", []) if x["description"] == t.description]
        if existing:
            existing[0].update(tm)
        else:
            history["threads"].append(tm)
    for c in contradictions:
        cd = c.model_dump()
        cd["story_name"] = story_name
        history.setdefault("contradictions", []).append(cd)
    save_history(history)

    review = ReviewSummary(
        chapter_id=chapter.chapter_id,
        contradictions=contradictions,
        new_entities=entities,
        updated_entities=[],
        stale_threads=[t for t in threads if t.status == "open" and t.urgency_score > 0.5],
        new_threads=[t for t in threads if t.status == "open" and t.chapter_introduced == chapter.chapter_id],
        resolved_threads=[t for t in threads if t.status == "resolved"],
    )
    return review.model_dump()


async def handle_query(data: dict) -> dict:
    question = data["question"]
    story_name = data.get("story_name", STORY_DATASET)

    # Gather context from Cognee recall (best-effort)
    recall_context = ""
    try:
        results = await cognee.recall(
            query_text=question,
            datasets=[story_name],
            top_k=10,
        )
        parts = []
        for r in (results or []):
            txt = getattr(r, "text", None) or (r.get("text") if isinstance(r, dict) else None)
            if txt:
                parts.append(str(txt))
        if parts:
            recall_context = "\n\n".join(parts[:5])
    except Exception:
        pass

    # Gather context from JSON history entities + chapters
    history = load_history()
    if story_name:
        entities = [e for e in history.get("entities", []) if e.get("story_name") == story_name]
        chapters = [c for c in history.get("chapters", []) if c.get("story_name") == story_name]
    else:
        entities = history.get("entities", [])
        chapters = history.get("chapters", [])

    entity_summary = "\n".join(
        f"{e['name']} ({e.get('type', '?')}): "
        + "; ".join(f"{k}={v}" for k, v in e.get("attributes", {}).items() if k not in ("attribute_provenance",))
        for e in entities[:30]
    ) if entities else "None found."

    chapter_summary = "\n".join(
        f"Ch.{c['chapter_id']} ({c.get('title','?')}): {c['raw_text'][:300]}..."
        for c in chapters[:5]
    ) if chapters else "None found."

    threads = [t for t in history.get("threads", []) if not story_name or t.get("story_name") == story_name]
    thread_summary = "\n".join(
        f"- {t['description']} (urgency: {t.get('urgency_score', '?')}, status: {t.get('status', '?')})"
        for t in threads[:10]
    ) if threads else "None found."

    recall_section = f"\nRECALL RESULTS:\n{recall_context}\n" if recall_context else ""

    prompt = f"""You are a literary analysis assistant. Answer the question based on the provided story data.

STORY: {story_name}
{recall_section}
ENTITIES:
{entity_summary}

CHAPTERS:
{chapter_summary}

THREADS:
{thread_summary}

Question: {question}

Provide a concise, accurate answer based ONLY on the data above. If the data doesn't contain enough information, say so."""
    raw = await llm_call(prompt)
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, dict) and "answer" in parsed:
            return {"answer": parsed["answer"]}
    except json.JSONDecodeError:
        pass
    return {"answer": raw}


async def handle_archive(data: dict) -> dict:
    history = load_history()
    atype = data["type"]
    name = data["name"]
    if atype == "thread":
        for t in history.get("threads", []):
            if t["description"] == name:
                t["status"] = "archived"
    elif atype == "entity":
        for e in history.get("entities", []):
            if e["name"] == name:
                e["status"] = "archived"
    save_history(history)
    return {"status": "archived", "type": atype, "name": name}


async def handle_history(data: dict = None) -> dict:
    h = load_history()
    story_name = (data or {}).get("story_name")
    if story_name:
        for key in ("chapters", "entities", "contradictions", "threads", "annotations", "reader_notes"):
            h[key] = [r for r in h.get(key, []) if r.get("story_name") == story_name]
    return h


import httpx


# Model for custom extraction (separate from Cognee's internal model)
CUSTOM_LLM_MODEL = "openai/gpt-oss-120b"

async def llm_call(prompt: str) -> str:
    key = os.environ.get("LLM_API_KEY", "")
    endpoint = os.environ.get("LLM_ENDPOINT", "https://openrouter.ai/api/v1")
    model = CUSTOM_LLM_MODEL
    if not key:
        return "[]"
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            f"{endpoint}/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": "You are a precise literary analyst. Return ONLY valid JSON. No markdown fences."},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.1,
            },
        )
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"].strip()


async def extract_entities(chapter: Chapter, author_id: str) -> list[Entity]:
    prompt = f"""Extract all named entities from this chapter. Return ONLY valid JSON array.
Each item: {{"name": str, "type": "character"|"location"|"object"|"rule", "attributes": {{key: value}}, "aliases": [str]}}

Chapter {chapter.chapter_id}: {chapter.title or ""}
{chapter.raw_text[:8000]}"""
    raw = await llm_call(prompt)
    entities = []
    try:
        for item in json.loads(raw):
            attrs = item.get("attributes", {})
            provenance = [
                EntityAttribute(key=k, value=v, author_id=author_id, chapter_id=chapter.chapter_id)
                for k, v in attrs.items()
            ]
            entities.append(Entity(
                name=item.get("name", "unknown"),
                type=item.get("type", "character"),
                attributes=attrs,
                attribute_provenance=provenance,
                aliases=item.get("aliases", []),
                first_appearance=chapter.chapter_id,
                last_mentioned=chapter.chapter_id,
                status="active",
            ))
    except json.JSONDecodeError:
        pass
    return entities


async def extract_threads(chapter: Chapter, history: dict) -> list[Thread]:
    existing = [Thread(**t) for t in history.get("threads", []) if t.get("status") in ("open", "resolved")]
    descs = "\n".join(f"- {t.description} (status: {t.status}, urgency: {t.urgency_score})" for t in existing) or "None"
    prompt = f"""Analyze this chapter for narrative threads:
- New setups, mysteries, promises introduced
- Existing threads resolved or advanced
Existing threads:
{descs}
Return ONLY valid JSON: {{"new_threads": [{{"description": str, "urgency": float}}], "resolved_threads": [str], "updated_urgency": {{"description": float}}}}

Chapter {chapter.chapter_id}: {chapter.title or ""}
{chapter.raw_text[:8000]}"""
    raw = await llm_call(prompt)
    threads = []
    try:
        data = json.loads(raw)
        for nt in data.get("new_threads", []):
            threads.append(Thread(
                description=nt["description"],
                chapter_introduced=chapter.chapter_id,
                status="open",
                last_touched=chapter.chapter_id,
                urgency_score=nt.get("urgency", 0.5),
            ))
        for et in existing:
            if et.description in data.get("resolved_threads", []):
                et.status = "resolved"
            if et.description in data.get("updated_urgency", {}):
                et.urgency_score = data["updated_urgency"][et.description]
            et.last_touched = chapter.chapter_id
            threads.append(et)
    except json.JSONDecodeError:
        threads = existing
    return threads


async def detect_contradictions(entities: list[Entity], current_ch: int, history: dict, author_id: str) -> list[Contradiction]:
    stored = history.get("entities", [])
    stored_chapters = history.get("chapters", [])
    cs = []
    for entity in entities:
        match = [e for e in stored if e["name"] == entity.name]
        if not match:
            match = [e for e in stored if entity.name in e.get("aliases", [])]
        if not match:
            match = [e for e in stored if e["name"] in entity.aliases]
        if not match:
            continue
        for key, new_val in entity.attributes.items():
            if key in match[0].get("attributes", {}):
                old_val = match[0]["attributes"][key]
                if old_val != new_val:
                    prev_ch = match[0].get("last_mentioned", 1)
                    prev_author = "unknown"
                    for sch in stored_chapters:
                        if sch.get("chapter_id") == prev_ch:
                            prev_author = sch.get("author_id", "unknown")
                            break
                    is_cross = prev_author != author_id
                    confidence = 0.8
                    if is_cross:
                        confidence = min(confidence + 0.1, 1.0)
                    cs.append(Contradiction(
                        entity_name=entity.name,
                        attribute_key=key,
                        previous_value=old_val,
                        new_value=new_val,
                        previous_chapter=prev_ch,
                        new_chapter=current_ch,
                        previous_author=prev_author,
                        new_author=author_id,
                        is_cross_author=is_cross,
                        confidence=confidence,
                        justification="",
                        is_error=True,
                    ))
    if not cs:
        return cs
    prompt = "Are these genuine contradictions (author errors) or legitimate story changes?\n" + \
        "\n".join(f"Entity '{c.entity_name}': '{c.attribute_key}' was '{c.previous_value}' (ch.{c.previous_chapter}) now '{c.new_value}' (ch.{c.new_chapter})" for c in cs) + \
        "\nReturn JSON array: [{\"entity\": str, \"attribute\": str, \"is_error\": bool, \"confidence\": float, \"justification\": str}]"
    raw = await llm_call(prompt)
    try:
        verdicts = json.loads(raw)
        for v in verdicts:
            for c in cs:
                if c.entity_name == v["entity"] and c.attribute_key == v["attribute"]:
                    c.is_error = v["is_error"]
                    c.confidence = v["confidence"]
                    c.justification = v["justification"]
    except json.JSONDecodeError:
        pass
    downweighted = history.get("downweighted_keys", [])
    for c in cs:
        for dw in downweighted:
            if c.entity_name == dw["entity_name"] and c.attribute_key == dw["attribute_key"]:
                c.confidence -= 0.3
                break
    return [c for c in cs if c.confidence >= 0.5]


async def handle_what_if(data: dict) -> dict:
    chapter_id = data["chapter_id"]
    hypothetical_text = data["hypothetical_text"]
    story_name = data.get("story_name", STORY_DATASET)
    author_id = data.get("author_id", "default")
    history = load_history()

    chapter = Chapter(
        chapter_id=chapter_id,
        title="What If",
        raw_text=hypothetical_text,
        ingested_at=datetime.now(),
        author_id=author_id,
        story_name=story_name,
    )

    hypothetical_entities = await extract_entities(chapter, author_id)

    stored = history.get("entities", [])
    contradictions = []
    for entity in hypothetical_entities:
        match = [e for e in stored if e["name"] == entity.name]
        if not match:
            continue
        for key, new_val in entity.attributes.items():
            if key in match[0].get("attributes", {}):
                old_val = match[0]["attributes"][key]
                if old_val != new_val:
                    contradictions.append({
                        "entity_name": entity.name,
                        "attribute_key": key,
                        "existing_value": str(old_val),
                        "hypothetical_value": str(new_val),
                        "type": "contradiction",
                    })

    existing_summary = json.dumps(
        [{"name": e["name"], "type": e["type"], "attributes": e.get("attributes", {})} for e in stored],
        indent=2,
    )
    impact_prompt = (
        "Given the existing story entities and this hypothetical scenario, "
        "identify which characters and story elements would be impacted.\n\n"
        f"Existing entities:\n{existing_summary}\n\n"
        f"Hypothetical scenario (Chapter {chapter_id}):\n{hypothetical_text[:8000]}\n\n"
        'Return ONLY valid JSON. No markdown fences:\n'
        '{"character_impacts": [{"entity_name": str, "impact_type": "positive"|"negative"|"neutral", "description": str}], "risk_level": "high"|"medium"|"low"}'
    )

    raw = await llm_call(impact_prompt)
    impacts = {"character_impacts": [], "risk_level": "medium"}
    try:
        impacts = json.loads(raw)
    except json.JSONDecodeError:
        pass

    return {
        "contradictions": contradictions,
        "character_impacts": impacts.get("character_impacts", []),
        "risk_level": impacts.get("risk_level", "medium"),
    }


async def handle_stories() -> dict:
    history = load_history()
    story_names = {"inkwell"}
    for ch in history.get("chapters", []):
        if ch.get("story_name"):
            story_names.add(ch["story_name"])
    for s in history.get("stories", []):
        story_names.add(s)
    return {"stories": sorted(story_names)}


async def handle_create_story(data: dict) -> dict:
    name = data.get("name", "").strip()
    if not name:
        return {"error": "story name required"}
    history = load_history()
    existing = set(history.get("stories", []))
    for ch in history.get("chapters", []):
        if ch.get("story_name"):
            existing.add(ch["story_name"])
    existing.add("inkwell")
    if name in existing:
        return {"error": f"story '{name}' already exists"}
    history.setdefault("stories", []).append(name)
    save_history(history)
    return {"status": "created", "name": name}


async def handle_delete_story(data: dict) -> dict:
    name = data.get("name", "").strip()
    if not name or name == "inkwell":
        return {"error": "cannot delete default story"}
    history = load_history()
    # Remove all records associated with this story
    for key in ("chapters", "entities", "contradictions", "threads", "annotations", "reader_notes"):
        history[key] = [r for r in history.get(key, []) if r.get("story_name") != name]
    save_history(history)
    return {"status": "deleted", "name": name}


async def handle_query_author(data: dict) -> dict:
    author_id = data["author_id"]
    entity_name = data.get("entity_name")
    history = load_history()
    entities = history.get("entities", [])
    chapters = history.get("chapters", [])
    author_chapters = {ch["chapter_id"] for ch in chapters if ch.get("author_id") == author_id}
    results = []
    for e in entities:
        if entity_name and e["name"] != entity_name:
            continue
        authored_attrs = {}
        for attr in e.get("attribute_provenance", []):
            if attr.get("author_id") == author_id:
                authored_attrs[attr["key"]] = attr["value"]
        if authored_attrs or e["name"] == entity_name:
            results.append({
                "name": e["name"],
                "type": e.get("type"),
                "authored_attributes": authored_attrs,
                "first_appearance": e.get("first_appearance"),
                "last_mentioned": e.get("last_mentioned"),
                "status": e.get("status"),
            })
    return {"author_id": author_id, "entity_name": entity_name, "entities": results}


async def handle_query_disagreement(data: dict) -> dict:
    author_a = data["author_a"]
    author_b = data["author_b"]
    history = load_history()
    contradictions = history.get("contradictions", [])
    filtered = [
        c for c in contradictions
        if c.get("is_cross_author") and
        {c.get("previous_author"), c.get("new_author")} == {author_a, author_b}
    ]
    return {"author_a": author_a, "author_b": author_b, "contradictions": filtered}


async def handle_add_author(data: dict) -> dict:
    author = Author(**data)
    history = load_history()
    history.setdefault("authors", [])
    existing = [a for a in history["authors"] if a["name"] == author.name]
    if existing:
        existing[0].update(author.model_dump())
    else:
        history["authors"].append(author.model_dump())
    save_history(history)
    return {"author": author.model_dump()}


async def handle_list_authors(data: dict) -> dict:
    history = load_history()
    return {"authors": history.get("authors", [])}


async def handle_reader_note(data: dict) -> dict:
    reader_id = data["reader_id"]
    raw_text = data["raw_text"]
    history = load_history()

    # Step 1: Identify what the note is about
    stored_entities = history.get("entities", [])
    entity_context = ""
    if stored_entities:
        entity_context = "Known entities: " + ", ".join(e["name"] for e in stored_entities[:20])

    prompt = f"""Given this reader's note about a story, identify which entity, attribute, or thread they're confused about.
Return JSON: {{"entity_name": str or null, "attribute_key": str or null, "thread_description": str or null}}

{entity_context}

Reader's note: {raw_text}"""

    raw = await llm_call(prompt)
    parsed = {}
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        parsed = {"entity_name": None, "attribute_key": None, "thread_description": None}

    entity_name = parsed.get("entity_name") or None
    attribute_key = parsed.get("attribute_key") or None
    thread_description = parsed.get("thread_description") or None

    # Step 2: Classify the note
    classification = "misread"
    linked_entity = None
    linked_thread = None
    matched_contradiction = None
    contradictions_list = history.get("contradictions", [])

    if entity_name and attribute_key:
        for c in contradictions_list:
            if c.get("entity_name") == entity_name and c.get("attribute_key") == attribute_key:
                classification = "confirmed"
                matched_contradiction = c
                linked_entity = entity_name
                c["confidence"] = min(1.0, c.get("confidence", 0.5) + 0.1)
                break

    if classification != "confirmed" and thread_description:
        for t in history.get("threads", []):
            if t.get("description") == thread_description:
                classification = "confirmed"
                linked_thread = thread_description
                break

    if classification != "confirmed" and entity_name:
        entity_data = [e for e in stored_entities if e["name"] == entity_name]
        if entity_data:
            if attribute_key and attribute_key in entity_data[0].get("attributes", {}):
                classification = "misread"
                linked_entity = entity_name
            else:
                classification = "new"
                linked_entity = entity_name

    if classification == "misread" and thread_description and not entity_name:
        classification = "new"
        linked_thread = thread_description

    # Step 3: Generate response
    if classification == "confirmed":
        if matched_contradiction:
            response_text = f"This matches our analysis! {matched_contradiction.get('justification', 'Contradiction detected.')}"
        elif linked_thread:
            response_text = f"This matches our analysis! The thread '{linked_thread}' is already being tracked."
        else:
            response_text = "This matches our analysis! The issue has already been flagged."
    elif classification == "new":
        new_contradiction = {
            "entity_name": entity_name,
            "attribute_key": attribute_key,
            "previous_value": None,
            "new_value": raw_text,
            "previous_chapter": 0,
            "new_chapter": len(history.get("chapters", [])),
            "previous_author": "unknown",
            "new_author": reader_id,
            "is_cross_author": False,
            "confidence": 0.5,
            "justification": f"Flagged by reader {reader_id}: {raw_text}",
            "is_error": True,
        }
        if entity_name:
            history.setdefault("contradictions", []).append(new_contradiction)
        response_text = "Good catch! This wasn't flagged. Adding it as a potential contradiction..."
    else:
        entity_data = [e for e in stored_entities if e["name"] == entity_name] if entity_name else []
        citation = ""
        if entity_data and attribute_key:
            val = entity_data[0].get("attributes", {}).get(attribute_key, "")
            ch = entity_data[0].get("first_appearance", 1)
            citation = f"{entity_name} was established in Chapter {ch}: {val}"
        elif entity_data:
            ch = entity_data[0].get("first_appearance", 1)
            citation = f"{entity_name} was introduced in Chapter {ch}."
        else:
            citation = "The information you're referring to is already present in the story."
        response_text = f"{citation} The information is there!"

    # Step 4: Persist
    note = ReaderNote(
        reader_id=reader_id,
        raw_text=raw_text,
        classification=classification,
        linked_entity=linked_entity,
        linked_thread=linked_thread,
        response=response_text,
    )
    note_dict = note.model_dump()
    note_dict["id"] = str(uuid.uuid4())
    note_dict["created_at"] = datetime.now().isoformat()
    history.setdefault("reader_notes", []).append(note_dict)
    save_history(history)

    return note_dict


async def handle_list_reader_notes() -> dict:
    history = load_history()
    return {"reader_notes": history.get("reader_notes", [])}


async def handle_reader_summary() -> dict:
    history = load_history()
    notes = history.get("reader_notes", [])
    confirmed = sum(1 for n in notes if n["classification"] == "confirmed")
    new_ = sum(1 for n in notes if n["classification"] == "new")
    misread = sum(1 for n in notes if n["classification"] == "misread")
    return {"confirmed": confirmed, "new": new_, "misread": misread, "total": len(notes)}


async def handle_create_annotation(data: dict) -> dict:
    history = load_history()
    annotation = Annotation(
        id=str(uuid.uuid4()),
        target_type=data["target_type"],
        target_id=data["target_id"],
        author_id=data["author_id"],
        text=data["text"],
        created_at=datetime.now().isoformat(),
        status="open",
    )
    d = annotation.model_dump()
    history.setdefault("annotations", []).append(d)
    save_history(history)
    return d


async def handle_list_annotations(data: dict) -> list:
    history = load_history()
    result = history.get("annotations", [])
    if data.get("target_type"):
        result = [a for a in result if a["target_type"] == data["target_type"]]
    if data.get("target_id"):
        result = [a for a in result if a["target_id"] == data["target_id"]]
    if data.get("author_id"):
        result = [a for a in result if a["author_id"] == data["author_id"]]
    return result


async def handle_update_annotation(data: dict) -> dict:
    history = load_history()
    for a in history.setdefault("annotations", []):
        if a["id"] == data["id"]:
            a["status"] = data["status"]
            save_history(history)
            return a
    return {"error": "annotation not found"}


async def handle_annotation_feedback(data: dict) -> dict:
    history = load_history()
    key = data["contradiction_key"]
    downweighted = history.setdefault("downweighted_keys", [])
    if key not in downweighted:
        downweighted.append(key)
    annotation = Annotation(
        id=str(uuid.uuid4()),
        target_type="contradiction",
        target_id=key,
        author_id=data["author_id"],
        text="Human confirmed: not an error",
        created_at=datetime.now().isoformat(),
        status="addressed",
    )
    d = annotation.model_dump()
    history.setdefault("annotations", []).append(d)
    save_history(history)
    return {"status": "downweighted", "key": key}


COMMANDS = {
    "ingest": handle_ingest,
    "query": handle_query,
    "archive": handle_archive,
    "history": handle_history,
    "what_if": handle_what_if,
    "stories": lambda _: handle_stories(),
    "create_story": handle_create_story,
    "delete_story": handle_delete_story,
    "query_author": handle_query_author,
    "query_disagreement": handle_query_disagreement,
    "add_author": handle_add_author,
    "list_authors": handle_list_authors,
    "create_annotation": handle_create_annotation,
    "list_annotations": handle_list_annotations,
    "update_annotation": handle_update_annotation,
    "annotation_feedback": handle_annotation_feedback,
    "reader_note": handle_reader_note,
    "list_reader_notes": lambda _: handle_list_reader_notes(),
    "reader_summary": lambda _: handle_reader_summary(),
}


async def main():
    await init()
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            request_id = req.pop("_id", None)
            cmd = req.pop("cmd")
            handler = COMMANDS.get(cmd)
            if not handler:
                resp = {"ok": False, "error": f"unknown command: {cmd}"}
            else:
                result = await handler(req)
                resp = {"ok": True, "data": result}
        except Exception as e:
            resp = {"ok": False, "error": str(e)}
        if request_id is not None:
            resp["_id"] = request_id
        sys.stdout.write(json.dumps(resp) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    asyncio.run(main())

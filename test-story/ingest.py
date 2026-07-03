#!/usr/bin/env python3
import json, requests, sys, time

HOST = "http://localhost:3000"

with open("test-story/chapters.json") as f:
    chapters = json.load(f)

for ch in chapters:
    cid = ch["chapter_id"]
    title = ch["title"]
    text = ch["text"]
    print(f"--- Chapter {cid}: {title} ---", flush=True)

    resp = requests.post(f"{HOST}/api/ingest", json={
        "chapter_id": cid,
        "title": title,
        "text": text,
        "author_id": "Prakhar",
    }, timeout=120)

    d = resp.json()
    if "contradictions" in d or "new_entities" in d:
        print(f"  OK - Entities: {len(d.get('new_entities', []))}, Threads: {len(d.get('new_threads', []))}, Contradictions: {len(d.get('contradictions', []))}", flush=True)
    elif "error" in d:
        print(f"  FAIL: {d['error'][:200]}", flush=True)
    else:
        print(f"  UNKNOWN: {json.dumps(d)[:200]}", flush=True)

    time.sleep(3)

print("=== Done ===")

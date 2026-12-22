"use client";

import { useEffect, useId, useState } from "react";
import RichEditor from "@/components/rich-editor";
import ReviewPanel from "@/components/review-panel";
import { ErrorNotice, Working } from "@/components/status";
import { useHistory, useIngest } from "@/hooks/use-story";
import { plural } from "@/lib/format";

/** The backend looks for entities and threads in this many characters (see extract_entities). */
const ANALYSED_CHARACTERS = 8000;

const STEPS = [
  "Remembering the text",
  "Finding characters, places and objects",
  "Following plot threads",
  "Checking for contradictions",
  "Connecting it to earlier chapters",
];

type Draft = { number: string | null; title: string; author: string; html: string; text: string };
const BLANK: Draft = { number: null, title: "", author: "", html: "", text: "" };

function readDraft(key: string): Draft {
  try {
    return { ...BLANK, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
  } catch {
    return BLANK;
  }
}

export default function ChapterForm({ story }: { story: string }) {
  const draftKey = `inkwell:draft:${story}`;
  const id = useId();
  const [draft, setDraft] = useState(() => readDraft(draftKey));
  const [saved, setSaved] = useState(true);
  const { ingest, loading, review, error, reset } = useIngest();
  const { data: history, error: historyError, reload } = useHistory(story);

  const chapters = [...new Map((history?.chapters ?? []).map((c) => [c.chapter_id, c])).values()]
    .sort((a, b) => a.chapter_id - b.chapter_id);
  const suggested = history ? String((chapters.at(-1)?.chapter_id ?? 0) + 1) : "";
  const number = draft.number ?? suggested;
  const exists = chapters.some((c) => String(c.chapter_id) === number);
  const words = draft.text.trim() ? draft.text.trim().split(/\s+/).length : 0;

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(draft));
        setSaved(true);
      } catch {
        setSaved(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [draft, draftKey]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = async () => {
    if (!(Number(number) >= 1) || words === 0 || loading) return;
    const result = await ingest(parseInt(number), draft.text, draft.title.trim() || undefined, draft.author.trim() || undefined, story);
    if (!result) return;
    setDraft({ ...BLANK, author: draft.author });
    reload();
  };

  if (review) return <ReviewPanel review={review} story={story} onNext={reset} />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div data-paper className="rounded-panel bg-paper px-4 py-5 text-ink sm:px-12 sm:py-10">
        <fieldset disabled={loading} className="flex flex-wrap gap-4 pb-6">
          <legend className="sr-only">Chapter details</legend>
          <div className="w-24">
            <label htmlFor={`${id}-number`} className="label">Chapter</label>
            <input
              id={`${id}-number`}
              type="number"
              inputMode="numeric"
              min={1}
              required
              value={number}
              onChange={(e) => update({ number: e.target.value })}
              aria-describedby={exists ? `${id}-exists` : undefined}
              className="field tabular-nums"
            />
          </div>
          <div className="min-w-52 flex-[2]">
            <label htmlFor={`${id}-title`} className="label">Title (optional)</label>
            <input id={`${id}-title`} value={draft.title} onChange={(e) => update({ title: e.target.value })} className="field" />
          </div>
          <div className="min-w-52 flex-1">
            <label htmlFor={`${id}-author`} className="label">Author (optional)</label>
            <input id={`${id}-author`} autoComplete="name" value={draft.author} onChange={(e) => update({ author: e.target.value })} className="field" />
          </div>
          {exists && (
            <p id={`${id}-exists`} role="status" className="w-full text-ui font-medium text-ink">
              Chapter {number} is already in memory. Adding it again keeps both versions.
            </p>
          )}
        </fieldset>
        <span id={`${id}-text`} className="sr-only">Chapter text</span>
        <div inert={loading}>
          <RichEditor
            value={draft.html}
            onChange={(html, text) => update({ html, text })}
            placeholder="Start writing, or paste your chapter here."
            labelledBy={`${id}-text`}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:sticky lg:top-6">
        {loading ? (
          <Working title={`Reading chapter ${number}`} steps={STEPS} />
        ) : (
          <div>
            <button type="submit" disabled={words === 0} aria-describedby={`${id}-status`} className="btn btn-primary w-full">
              Add to story memory
            </button>
            <p id={`${id}-status`} className="mt-3 text-ui text-muted">
              {words === 0
                ? "Write or paste some text first."
                : !number
                  ? "Give the chapter a number, then add it."
                  : `${plural(words, "word")}. ${saved ? "Your draft is kept on this device." : "This browser won't keep a draft, so copy your text before leaving."}`}
            </p>
            {draft.text.length > ANALYSED_CHARACTERS && (
              <p className="mt-3 rounded-panel bg-surface p-4 text-ui text-cream">
                Inkwell stores the whole chapter, but looks for characters, threads and contradictions in the first{" "}
                {ANALYSED_CHARACTERS.toLocaleString("en")} characters. This one has {draft.text.length.toLocaleString("en")}.
              </p>
            )}
          </div>
        )}

        {error && (
          <ErrorNotice error={error} onRetry={submit}>
            {`Chapter ${number} wasn't confirmed as added. Your text is still on the page.`}
          </ErrorNotice>
        )}

        <section>
          <h2 className="text-section font-semibold">Already in memory</h2>
          {historyError ? (
            <div className="mt-1 text-ui text-muted">
              <p>The chapter list didn&apos;t load. You can keep writing.</p>
              <button type="button" onClick={reload} className="btn-text">Try again</button>
            </div>
          ) : !history ? (
            <p role="status" className="mt-1 text-ui text-muted">Loading chapters…</p>
          ) : chapters.length === 0 ? (
            <p className="mt-1 text-ui text-muted">No chapters yet. This will be the first one.</p>
          ) : (
            <ol className="mt-2 max-h-80 overflow-y-auto">
              {chapters.map((c) => (
                <li key={c.chapter_id} className="flex gap-3 border-b border-line py-2.5 text-ui">
                  <span className="w-6 shrink-0 text-right tabular-nums text-muted">{c.chapter_id}</span>
                  <span>{c.title || "Untitled"}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </form>
  );
}

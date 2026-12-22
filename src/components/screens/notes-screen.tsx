"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { AnnotationItem } from "@/components/annotations";
import Tabs from "@/components/tabs";
import { Empty, ErrorNotice, Loading, Working } from "@/components/status";
import { useAnnotation, useReaderNote } from "@/hooks/use-story";
import { formatDate, humanize, plural } from "@/lib/format";
import type { Annotation, ReaderNote } from "@/lib/types";

const VERDICT = {
  new: { label: "New catch", tone: "text-ember" },
  confirmed: { label: "Already on record", tone: "text-grass" },
  misread: { label: "Misread", tone: "text-muted" },
} as const;

const verdict = (note: ReaderNote) => VERDICT[note.classification] ?? { label: note.classification, tone: "text-muted" };

const TABS = [
  { id: "reader", label: "From readers" },
  { id: "annotations", label: "Annotations" },
] as const;

function ReaderNotes() {
  const id = useId();
  const { submitNote, listNotes, result, notes, submitting, submitError, listError } = useReaderNote();
  const [reader, setReader] = useState("");
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    listNotes();
  }, [listNotes]);

  const submit = async () => {
    if (!reader.trim() || !text.trim() || submitting) return;
    if (await submitNote(reader.trim(), text.trim())) setText("");
  };

  const newestFirst = [...(notes ?? [])].reverse();
  const shown = newestFirst.filter((n) => !filter || n.classification === filter);
  const counts = (Object.keys(VERDICT) as (keyof typeof VERDICT)[]).map((key) => ({
    key, count: newestFirst.filter((n) => n.classification === key).length,
  }));

  return (
    <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-section font-semibold">Add a reader&apos;s note</h2>
        <p className="mt-1 text-base text-muted">Inkwell checks it against the story and says whether it is a real catch.</p>
        <form
          className="mt-5 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div>
            <label htmlFor={`${id}-text`} className="label">What did they notice?</label>
            <textarea
              id={`${id}-text`}
              rows={4}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Wasn't her coat green in the first chapter?"
              className="field resize-y"
            />
          </div>
          <div>
            <label htmlFor={`${id}-reader`} className="label">Reader&apos;s name</label>
            <input id={`${id}-reader`} required value={reader} onChange={(e) => setReader(e.target.value)} className="field" />
          </div>
          {submitting ? (
            <Working title="Checking the note" steps={["Working out who or what it is about", "Looking it up in the story"]} />
          ) : (
            <button type="submit" disabled={!reader.trim() || !text.trim()} className="btn btn-primary justify-self-start">
              Check this note
            </button>
          )}
        </form>
        <div aria-live="polite" className="mt-6 empty:hidden">
          {submitError && <ErrorNotice error={submitError} onRetry={submit}>The note wasn&apos;t confirmed as saved. It is still in the form.</ErrorNotice>}
          {result && (
            <div className="rounded-panel bg-surface p-5">
              <p className={`text-base font-semibold ${verdict(result).tone}`}>{verdict(result).label}</p>
              <p className="mt-1 text-base">{result.response}</p>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0">
        {listError ? (
          <ErrorNotice error={listError} onRetry={listNotes}>Earlier notes didn&apos;t load.</ErrorNotice>
        ) : notes === null ? (
          <Loading label="Loading notes" />
        ) : notes.length === 0 ? (
          <Empty title="No reader notes yet">Add the first thing a reader told you about the story.</Empty>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-section font-semibold">{plural(notes.length, "note")}</h2>
              <div>
                <label htmlFor={`${id}-filter`} className="sr-only">Show</label>
                <select id={`${id}-filter`} value={filter} onChange={(e) => setFilter(e.target.value)} className="field">
                  <option value="">All notes</option>
                  {counts.map(({ key, count }) => <option key={key} value={key}>{VERDICT[key].label} ({count})</option>)}
                </select>
              </div>
            </div>
            {shown.length === 0 && <p className="mt-4 text-base text-muted">No notes of this kind.</p>}
            <ul className="mt-2 divide-y divide-line">
              {shown.map((n, i) => (
                <li key={n.id || i} className="py-5">
                  <p className={`text-ui font-semibold ${verdict(n).tone}`}>{verdict(n).label}</p>
                  <p className="mt-1 max-w-[68ch] font-serif text-[1.0625rem] leading-relaxed">{n.raw_text}</p>
                  {n.response && <p className="mt-2 max-w-[68ch] text-base text-muted">{n.response}</p>}
                  <p className="mt-2 text-ui text-muted">{[n.reader_id, formatDate(n.created_at)].filter(Boolean).join(", ")}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

function aboutLabel(a: Annotation) {
  if (a.target_type !== "contradiction") return a.target_id;
  const split = a.target_id.lastIndexOf(":");
  return split < 0 ? a.target_id : `${a.target_id.slice(0, split)}: ${humanize(a.target_id.slice(split + 1)).toLowerCase()}`;
}

const KIND = { entity: "Character, place or object", thread: "Thread", contradiction: "Contradiction" } as const;

function AllAnnotations() {
  const id = useId();
  const { annotations, listError, updating, updateError, listAnnotations, updateAnnotationStatus } = useAnnotation();
  const [type, setType] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    listAnnotations();
  }, [listAnnotations]);

  if (listError) return <ErrorNotice error={listError} onRetry={() => listAnnotations()}>The annotations didn&apos;t load.</ErrorNotice>;
  if (annotations === null) return <Loading label="Loading annotations" />;
  if (annotations.length === 0) {
    return (
      <Empty title="No annotations yet" action={<Link href="/atlas" className="btn btn-secondary">Open the atlas</Link>}>
        Use “Notes” on any character, thread or contradiction and it will be listed here.
      </Empty>
    );
  }

  const shown = annotations
    .filter((a) => (!type || a.target_type === type) && (!status || a.status === status) && a.author_id.toLowerCase().includes(author.trim().toLowerCase()))
    .reverse();
  const open = annotations.filter((a) => a.status === "open").length;

  return (
    <div className="max-w-[52rem]">
      <h2 className="text-section font-semibold">{open === 0 ? "Everything is addressed" : `${open} still to address`}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-type`} className="label">About</label>
          <select id={`${id}-type`} value={type} onChange={(e) => setType(e.target.value)} className="field">
            <option value="">Anything</option>
            {Object.entries(KIND).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-status`} className="label">Status</label>
          <select id={`${id}-status`} value={status} onChange={(e) => setStatus(e.target.value)} className="field">
            <option value="">Any status</option>
            <option value="open">Open</option>
            <option value="addressed">Addressed</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-author`} className="label">Written by</label>
          <input id={`${id}-author`} type="search" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Anyone" className="field" />
        </div>
      </div>
      {updateError && <div className="mt-4"><ErrorNotice error={updateError}>The annotation wasn&apos;t updated.</ErrorNotice></div>}
      {shown.length === 0 ? (
        <p role="status" className="mt-6 text-base text-muted">No annotations match these filters.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {shown.map((a) => (
            <AnnotationItem key={a.id} annotation={a} about={aboutLabel(a)} updating={updating} onAddress={() => updateAnnotationStatus(a.id, "addressed")} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NotesScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("reader");
  return (
    <Tabs label="Kinds of notes" tabs={TABS} value={tab} onChange={setTab}>
      <div hidden={tab !== "reader"}><ReaderNotes /></div>
      {tab === "annotations" && <AllAnnotations />}
    </Tabs>
  );
}

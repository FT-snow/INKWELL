"use client";

import { useEffect, useId, useState } from "react";
import { useAnnotation, useContradictionFeedback } from "@/hooks/use-story";
import { ErrorNotice } from "@/components/status";
import { formatDate } from "@/lib/format";
import type { Annotation } from "@/lib/types";

export function AnnotationItem({
  annotation: a,
  about,
  updating,
  onAddress,
}: {
  annotation: Annotation;
  about?: React.ReactNode;
  updating: boolean;
  onAddress: () => void;
}) {
  return (
    <li className="py-4">
      {about && <p className="font-semibold">{about}</p>}
      <p className="mt-0.5 max-w-[68ch] text-base">{a.text}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 text-ui text-muted">
        <span>
          {[a.author_id, formatDate(a.created_at)].filter(Boolean).join(", ")}
        </span>
        {a.status === "open" ? (
          <button type="button" onClick={onAddress} disabled={updating} className="btn-text">
            Mark as addressed
          </button>
        ) : (
          <span className="flex min-h-11 items-center text-grass">Addressed</span>
        )}
      </div>
    </li>
  );
}

function Panel({ targetType, targetId }: { targetType: Annotation["target_type"]; targetId: string }) {
  const {
    annotations, listError, saving, saveError, updating, updateError,
    listAnnotations, createAnnotation, updateAnnotationStatus,
  } = useAnnotation();
  const { markIntended, marked, loading: marking, error: markError } = useContradictionFeedback();
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const id = useId();

  useEffect(() => {
    listAnnotations(targetType, targetId);
  }, [listAnnotations, targetType, targetId]);

  const error = saveError ?? updateError ?? markError;

  return (
    <div className="mt-2 border-t border-line pt-4">
      {listError ? (
        <ErrorNotice error={listError} onRetry={() => listAnnotations(targetType, targetId)}>
          The notes on this didn&apos;t load.
        </ErrorNotice>
      ) : annotations === null ? (
        <p role="status" className="text-muted">Loading notes…</p>
      ) : annotations.length > 0 ? (
        <ul className="-mt-4 divide-y divide-line">
          {annotations.map((a) => (
            <AnnotationItem key={a.id} annotation={a} updating={updating} onAddress={() => updateAnnotationStatus(a.id, "addressed")} />
          ))}
        </ul>
      ) : null}

      {targetType === "contradiction" &&
        (marked ? (
          <p role="status" className="flex min-h-11 items-center text-grass">Marked as intended. Inkwell will trust it less as an error.</p>
        ) : (
          <button type="button" onClick={() => markIntended(targetId, "human-reviewer")} disabled={marking} className="btn-text">
            {marking ? "Saving…" : "This is intended, not an error"}
          </button>
        ))}

      <form
        className="mt-3 grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!author.trim() || !text.trim()) return;
          const saved = await createAnnotation({
            target_type: targetType, target_id: targetId, author_id: author.trim(), text: text.trim(),
          });
          if (saved) setText("");
        }}
      >
        <div>
          <label htmlFor={`${id}-text`} className="label">Your note</label>
          <textarea id={`${id}-text`} rows={3} required value={text} onChange={(e) => setText(e.target.value)} className="field" />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-40 flex-1">
            <label htmlFor={`${id}-author`} className="label">Your name</label>
            <input id={`${id}-author`} required value={author} onChange={(e) => setAuthor(e.target.value)} className="field" />
          </div>
          <button type="submit" disabled={saving} className="btn btn-secondary">
            {saving ? "Saving…" : "Save note"}
          </button>
        </div>
      </form>
      {error && <div className="mt-4"><ErrorNotice error={error}>That wasn&apos;t saved. Your text is still here, so you can try again.</ErrorNotice></div>}
    </div>
  );
}

export default function Annotations({ targetType, targetId }: { targetType: Annotation["target_type"]; targetId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="btn-text">
        {open ? "Close notes" : "Notes"}
        <span className="sr-only"> on {targetId}</span>
      </button>
      {open && <Panel targetType={targetType} targetId={targetId} />}
    </div>
  );
}

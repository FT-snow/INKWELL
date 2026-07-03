"use client";

import { useState, useEffect } from "react";
import type { ReviewSummary, Annotation } from "@/lib/types";
import { useArchive, useAnnotation } from "@/hooks/use-story";
import AnnotationForm from "@/components/annotation-form";

function AnnotationList({ targetType, targetId, contradictions }: { targetType: string; targetId: string; contradictions?: boolean }) {
  const { annotations, listAnnotations, updateAnnotationStatus, markContradictionResolved } = useAnnotation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) listAnnotations(targetType, targetId);
  }, [open, targetType, targetId, listAnnotations]);

  const filtered = annotations.filter((a) => a.target_type === targetType && a.target_id === targetId);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="font-mono text-[10px] text-muted hover:text-foreground tracking-wider uppercase transition-colors"
      >
        {open ? "Hide annotations" : `Annotate (${filtered.length})`}
      </button>

      {open && (
        <div className="mt-3 space-y-2">
          {filtered.map((a) => (
            <div key={a.id} className="border-l-2 border-[rgba(139,211,173,0.4)] pl-3 py-1">
              <p className="font-mono text-[10px] text-muted">
                {a.author_id} &middot; {new Date(a.created_at).toLocaleDateString()}
              </p>
              <p className="font-mono text-xs text-foreground mt-0.5">{a.text}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`font-mono text-[9px] uppercase tracking-wider ${a.status === "open" ? "text-[rgba(225,224,204,0.5)]" : "text-[rgba(139,211,173,0.6)]"}`}>
                  {a.status}
                </span>
                {a.status === "open" && (
                  <button
                    onClick={() => updateAnnotationStatus(a.id, "addressed")}
                    className="font-mono text-[9px] text-muted hover:text-foreground uppercase tracking-wider transition-colors"
                  >
                    Mark addressed
                  </button>
                )}
              </div>
            </div>
          ))}
          {contradictions && (
            <button
              onClick={() => markContradictionResolved(targetId, "human-reviewer")}
              className="font-mono text-[9px] text-[rgba(139,211,173,0.6)] hover:text-foreground uppercase tracking-wider transition-colors"
            >
              Mark as resolved (not an error)
            </button>
          )}
          <AnnotationForm targetType={targetType} targetId={targetId} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

export default function ReviewPanel({ review }: { review: ReviewSummary }) {
  const { archive } = useArchive();

  return (
    <div className="mt-12 space-y-10 border-t border-border pt-10">
      <p className="font-mono text-xs text-muted tracking-widest uppercase">
        Review — Chapter {review.chapter_id}
      </p>

      {review.contradictions.length > 0 && (
        <div>
          <p className="font-mono text-xs text-muted mb-4">Contradictions</p>
          <div className="space-y-4">
            {review.contradictions.map((c, i) => (
              <div key={i} className="border border-border p-5">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-mono text-[10px] text-muted tracking-wider uppercase">
                    {c.confidence >= 0.7 ? "High" : "Medium"} confidence
                  </span>
                  <span className="font-mono text-[10px] text-muted">
                    Ch.{c.previous_chapter} &rarr; Ch.{c.new_chapter}
                  </span>
                </div>
                <p className="font-mono text-sm">
                  <span className="text-foreground">{c.entity_name}</span>
                  <span className="text-muted"> &middot; {c.attribute_key}: </span>
                  <span className="line-through text-muted">{String(c.previous_value)}</span>
                  <span className="text-muted"> &rarr; </span>
                  <span>{String(c.new_value)}</span>
                </p>
                <p className="mt-2 font-mono text-xs text-muted">{c.justification}</p>
                <div className="mt-3">
                  <AnnotationList targetType="contradiction" targetId={`${c.entity_name}:${c.attribute_key}`} contradictions />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {review.stale_threads.length > 0 && (
        <div>
          <p className="font-mono text-xs text-muted mb-4">Stale threads</p>
          <div className="space-y-3">
            {review.stale_threads.map((t, i) => (
              <div key={i} className="flex items-center justify-between border border-border p-5">
                <div>
                  <p className="font-mono text-sm">{t.description}</p>
                  <p className="font-mono text-xs text-muted mt-1">
                    Ch.{t.chapter_introduced} &middot; last touched Ch.{t.last_touched}
                  </p>
                  <div className="mt-2">
                    <AnnotationList targetType="thread" targetId={t.description} />
                  </div>
                </div>
                <button
                  onClick={() => archive("thread", t.description)}
                  className="font-mono text-[10px] text-muted hover:text-foreground tracking-wider uppercase transition-colors"
                >
                  Archive
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {review.new_threads.length > 0 && (
        <div>
          <p className="font-mono text-xs text-muted mb-4">New threads</p>
          <div className="space-y-3">
            {review.new_threads.map((t, i) => (
              <div key={i} className="border border-border p-5">
                <p className="font-mono text-sm">{t.description}</p>
                <div className="mt-2">
                  <AnnotationList targetType="thread" targetId={t.description} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {review.resolved_threads.length > 0 && (
        <div>
          <p className="font-mono text-xs text-muted mb-4">Resolved</p>
          <div className="space-y-3">
            {review.resolved_threads.map((t, i) => (
              <div key={i} className="border border-border p-5">
                <p className="font-mono text-sm text-muted line-through">{t.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {review.new_entities.length > 0 && (
        <div>
          <p className="font-mono text-xs text-muted mb-4">New entities</p>
          <div className="flex flex-wrap gap-2">
            {review.new_entities.map((e, i) => (
              <div key={i} className="border border-border px-4 py-2">
                <p className="font-mono text-sm">{e.name}</p>
                <p className="font-mono text-[10px] text-muted">{e.type}</p>
                <div className="mt-1">
                  <AnnotationList targetType="entity" targetId={e.name} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

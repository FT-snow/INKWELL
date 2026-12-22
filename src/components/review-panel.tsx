"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Annotations from "@/components/annotations";
import ContradictionCard from "@/components/contradiction-card";
import { ErrorNotice } from "@/components/status";
import { useArchive } from "@/hooks/use-story";
import { plural } from "@/lib/format";
import { suggestQuestions } from "@/lib/questions";
import type { Entity, ReviewSummary, Thread } from "@/lib/types";

function ThreadItem({ thread, archivable, story }: { thread: Thread; archivable?: boolean; story: string }) {
  const { archive, archived, loading, error } = useArchive();
  return (
    <li className="rounded-panel bg-surface px-5 pb-2 pt-4">
      <p className="text-base font-medium">{thread.description}</p>
      {thread.chapter_introduced !== thread.last_touched && (
        <p className="text-ui text-muted">
          Opened in chapter {thread.chapter_introduced}, last touched in chapter {thread.last_touched}
        </p>
      )}
      <div className="flex flex-wrap items-start gap-x-6">
        {archivable &&
          (archived ? (
            <p role="status" className="flex min-h-11 items-center text-muted">Archived</p>
          ) : (
            <button type="button" disabled={loading} onClick={() => archive("thread", thread.description, story)} className="btn-text">
              {loading ? "Archiving…" : "Archive"}
            </button>
          ))}
        <div className="min-w-0 has-[form]:w-full">
          <Annotations targetType="thread" targetId={thread.description} />
        </div>
      </div>
      {error && <div className="pb-3"><ErrorNotice error={error}>The thread wasn&apos;t archived.</ErrorNotice></div>}
    </li>
  );
}

const TYPE_LABEL: Record<Entity["type"], string> = { character: "Characters", location: "Places", object: "Objects", rule: "Rules" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-section font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function ReviewPanel({ review, story, onNext }: { review: ReviewSummary; story: string; onNext: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  const isNew = new Set(review.new_threads.map((t) => t.description));
  const waiting = review.stale_threads.filter((t) => !isNew.has(t.description));
  const questions = suggestQuestions(review.new_entities, [...review.new_threads, ...waiting]);
  const found = [
    plural(review.contradictions.length, "contradiction"),
    plural(review.new_threads.length, "new thread"),
    plural(review.new_entities.length, "character, place or object", "characters, places and objects"),
  ];

  return (
    <div>
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_24rem]">
        <div>
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold tracking-[-0.01em] outline-none">
            Chapter {review.chapter_id} is in memory
          </h2>
          <p className="mt-2 text-base text-muted">
            Inkwell found {found[0]}, {found[1]} and {found[2]}.
          </p>
          <button type="button" onClick={onNext} className="btn btn-secondary mt-5">
            Write the next chapter
          </button>
        </div>
        <div className="rounded-panel bg-paper p-5 text-ink" data-paper>
          <h3 className="text-section font-semibold">Ask about it</h3>
          <ul className="mt-1">
            {questions.map((q) => (
              <li key={q}>
                <Link
                  href={`/query?q=${encodeURIComponent(q)}`}
                  className="flex min-h-11 items-center py-1 font-serif text-base underline decoration-paper-line underline-offset-4 hover:decoration-ink"
                >
                  {q}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Section title="Contradictions">
        {review.contradictions.length > 0 ? (
          <ul className="grid gap-3">
            {review.contradictions.map((c, i) => <ContradictionCard key={i} item={c} />)}
          </ul>
        ) : (
          <p className="text-base text-muted">Nothing in this chapter contradicts what came before.</p>
        )}
      </Section>

      {review.new_threads.length > 0 && (
        <Section title="Threads this chapter opens">
          <ul className="grid items-start gap-3 md:grid-cols-2">
            {review.new_threads.map((t) => <ThreadItem key={t.description} thread={t} story={story} />)}
          </ul>
        </Section>
      )}

      {waiting.length > 0 && (
        <Section title="Earlier threads still open">
          <ul className="grid items-start gap-3 md:grid-cols-2">
            {waiting.map((t) => <ThreadItem key={t.description} thread={t} story={story} archivable />)}
          </ul>
        </Section>
      )}

      {review.resolved_threads.length > 0 && (
        <Section title="Resolved threads">
          <ul className="space-y-2 text-base text-muted">
            {review.resolved_threads.map((t) => <li key={t.description}>{t.description}</li>)}
          </ul>
        </Section>
      )}

      {review.new_entities.length > 0 && (
        <Section title="Who and what appears">
          <div className="grid items-start gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(TYPE_LABEL) as Entity["type"][]).map((type) => {
              const items = review.new_entities.filter((e) => e.type === type);
              return items.length === 0 ? null : (
                <div key={type} className="has-[form]:col-span-full">
                  <h3 className="text-ui text-muted">{TYPE_LABEL[type]}</h3>
                  <ul>
                    {items.map((e) => (
                      <li key={e.name} className="border-b border-line py-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-4 has-[form]:block">
                          <span className="text-base font-medium">{e.name}</span>
                          <Annotations targetType="entity" targetId={e.name} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Section>
      )}
    </div>
  );
}

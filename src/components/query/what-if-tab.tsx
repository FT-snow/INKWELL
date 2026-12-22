"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Empty, ErrorNotice, Loading, Working } from "@/components/status";
import { useWhatIf, type useHistory } from "@/hooks/use-story";
import { humanize } from "@/lib/format";
import type { WhatIfResult } from "@/lib/types";

const RISK = {
  high: { label: "High risk to the story so far", tone: "text-alert" },
  medium: { label: "Some risk to the story so far", tone: "text-ember" },
  low: { label: "Little risk to the story so far", tone: "text-grass" },
} as const;

const IMPACT = {
  positive: { label: "Gains", tone: "text-grass" },
  negative: { label: "Loses", tone: "text-alert" },
  neutral: { label: "Unchanged", tone: "text-muted" },
} as const;

function Result({ result }: { result: WhatIfResult }) {
  const risk = RISK[result.risk_level] ?? RISK.medium;
  return (
    <div className="mt-10">
      <h2 className={`text-2xl font-semibold tracking-[-0.01em] ${risk.tone}`}>{risk.label}</h2>

      <h3 className="mb-3 mt-8 text-section font-semibold">What it would contradict</h3>
      {result.contradictions.length === 0 ? (
        <p className="text-base text-muted">Nothing on record contradicts this idea.</p>
      ) : (
        <ul className="grid gap-3">
          {result.contradictions.map((c, i) => (
            <li key={i} className="rounded-panel bg-surface p-5">
              <p className="text-base font-semibold">
                {c.entity_name}: {humanize(c.attribute_key).toLowerCase()}
              </p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-control bg-raised px-4 py-3">
                  <dt className="text-ui text-muted">On record</dt>
                  <dd className="text-base">{c.existing_value}</dd>
                </div>
                <div className="rounded-control bg-raised px-4 py-3">
                  <dt className="text-ui text-muted">In this idea</dt>
                  <dd className="text-base">{c.hypothetical_value}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}

      {result.character_impacts.length > 0 && (
        <>
          <h3 className="mb-1 mt-8 text-section font-semibold">Who it would touch</h3>
          <ul className="divide-y divide-line">
            {result.character_impacts.map((imp, i) => {
              const kind = IMPACT[imp.impact_type] ?? IMPACT.neutral;
              return (
                <li key={i} className="py-4">
                  <p className="text-base font-semibold">
                    {imp.entity_name} <span className={`ml-2 text-ui font-medium ${kind.tone}`}>{kind.label}</span>
                  </p>
                  <p className="mt-0.5 max-w-[68ch] text-base text-muted">{imp.description}</p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export default function WhatIfTab({ story, history }: { story: string; history: ReturnType<typeof useHistory> }) {
  const id = useId();
  const [chosen, setChosen] = useState("");
  const [idea, setIdea] = useState("");
  const { analyze, loading, result, error, cancel } = useWhatIf();

  if (history.error) {
    return <ErrorNotice error={history.error} onRetry={history.reload}>What if needs the story&apos;s chapters, and they didn&apos;t load.</ErrorNotice>;
  }
  if (!history.data) return <Loading label="Loading chapters" />;

  const chapters = [...new Map(history.data.chapters.map((c) => [c.chapter_id, c])).values()].sort((a, b) => a.chapter_id - b.chapter_id);
  if (chapters.length === 0) {
    return (
      <Empty title={`${story} has no chapters yet`} action={<Link href="/ingest" className="btn btn-primary">Add the first chapter</Link>}>
        A what-if is tested against what the story has already established.
      </Empty>
    );
  }

  const chapterId = chosen || String(chapters.at(-1)?.chapter_id);
  const submit = () => {
    if (idea.trim() && !loading) analyze(parseInt(chapterId), idea.trim(), story);
  };

  return (
    <div className="max-w-[46rem]">
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div>
          <label htmlFor={`${id}-idea`} className="label">What if…</label>
          <textarea
            id={`${id}-idea`}
            rows={4}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="…she leaves the city before the letter arrives?"
            className="field resize-y px-4 py-3 text-lg"
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <label htmlFor={`${id}-chapter`} className="label">It happens in</label>
            <select id={`${id}-chapter`} value={chapterId} onChange={(e) => setChosen(e.target.value)} className="field">
              {chapters.map((c) => (
                <option key={c.chapter_id} value={c.chapter_id}>
                  Chapter {c.chapter_id}
                  {c.title ? `: ${c.title}` : ""}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={loading || !idea.trim()} className="btn btn-primary">
            {loading ? "Testing…" : "Test this idea"}
          </button>
        </div>
      </form>
      <p className="mt-3 text-muted">Nothing is added to the story. This is only a test.</p>

      {loading && (
        <div className="mt-8">
          <Working title="Testing the idea" steps={["Reading who and what it involves", "Comparing it with the story on record", "Weighing the effect on each character"]} onCancel={cancel} />
        </div>
      )}
      {error && <div className="mt-8"><ErrorNotice error={error} onRetry={submit}>The idea wasn&apos;t tested. Your text is still here.</ErrorNotice></div>}
      {result && <div aria-live="polite"><Result result={result} /></div>}
    </div>
  );
}

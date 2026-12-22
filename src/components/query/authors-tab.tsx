"use client";

import { useId, useState } from "react";
import ContradictionCard from "@/components/contradiction-card";
import { ErrorNotice } from "@/components/status";
import { useHistory, useQueryAuthor, useQueryDisagreement } from "@/hooks/use-story";
import { authorName, chapterSpan, formatValue, humanize } from "@/lib/format";

function AuthorField({ id, label, value, onChange, authors }: {
  id: string; label: string; value: string; onChange: (v: string) => void; authors: string[];
}) {
  return (
    <div className="min-w-0 flex-1 basis-48">
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} required value={value} onChange={(e) => onChange(e.target.value)} className="field">
        <option value="">Choose an author</option>
        {authors.map((a) => <option key={a} value={a}>{authorName(a)}</option>)}
      </select>
    </div>
  );
}

export default function AuthorsTab() {
  const id = useId();
  // The backend searches authors across every story, so the choices do too.
  const { data, error: historyError, reload } = useHistory(null);
  const [author, setAuthor] = useState("");
  const [entity, setEntity] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const established = useQueryAuthor();
  const disagreement = useQueryDisagreement();

  if (historyError) return <ErrorNotice error={historyError} onRetry={reload}>The list of authors didn&apos;t load.</ErrorNotice>;

  const authors = [...new Set((data?.chapters ?? []).map((c) => c.author_id ?? "default"))].sort();
  const entities = [...new Set((data?.entities ?? []).map((e) => e.name))].sort();

  return (
    <div className="grid items-start gap-x-12 gap-y-12 lg:grid-cols-2">
      <section className="min-w-0">
        <h2 className="text-section font-semibold">What did one author establish?</h2>
        <p className="mt-1 text-base text-muted">Every detail is kept with the name of whoever wrote it, across all stories.</p>
        <form
          className="mt-5 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (author) established.queryAuthor(author, entity.trim() || undefined);
          }}
        >
          <AuthorField id={`${id}-author`} label="Author" value={author} onChange={setAuthor} authors={authors} />
          <div className="min-w-0 flex-1 basis-48">
            <label htmlFor={`${id}-entity`} className="label">About (optional)</label>
            <input id={`${id}-entity`} list={`${id}-entities`} value={entity} onChange={(e) => setEntity(e.target.value)} placeholder="Anyone or anything" className="field" />
            <datalist id={`${id}-entities`}>{entities.map((n) => <option key={n} value={n} />)}</datalist>
          </div>
          <button type="submit" disabled={!author || established.loading} className="btn btn-secondary">
            {established.loading ? "Looking…" : "Show"}
          </button>
        </form>
        <div aria-live="polite" className="mt-6">
          {established.error && <ErrorNotice error={established.error} />}
          {established.entities?.length === 0 && <p className="text-base text-muted">Nothing on record from this author for that name.</p>}
          {established.entities && established.entities.length > 0 && (
            <ul className="divide-y divide-line">
              {established.entities.map((e) => {
                const attributes = Object.entries(e.authored_attributes ?? {});
                return (
                  <li key={e.name} className="py-4">
                    <h3 className="text-base font-semibold">
                      {e.name} <span className="ml-1 text-ui font-normal text-muted">{chapterSpan(e.first_appearance, e.last_mentioned)}</span>
                    </h3>
                    {attributes.length === 0 ? (
                      <p className="mt-1 text-muted">This author added no details.</p>
                    ) : (
                      <dl className="mt-1 text-base">
                        {attributes.map(([k, v]) => (
                          <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 py-0.5">
                            <dt className="text-muted">{humanize(k)}</dt>
                            <dd>{formatValue(v)}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="min-w-0">
        <h2 className="text-section font-semibold">Where do two authors disagree?</h2>
        <p className="mt-1 text-base text-muted">Compares what each of them wrote about the same people and places.</p>
        {data && authors.length < 2 ? (
          <p className="mt-5 text-base">
            This needs chapters by two named authors. Fill in the author when you add a chapter.
          </p>
        ) : (
          <form
            className="mt-5 flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (a && b && a !== b) disagreement.queryDisagreement(a, b);
            }}
          >
            <AuthorField id={`${id}-a`} label="First author" value={a} onChange={setA} authors={authors.filter((n) => n !== b)} />
            <AuthorField id={`${id}-b`} label="Second author" value={b} onChange={setB} authors={authors.filter((n) => n !== a)} />
            <button type="submit" disabled={!a || !b || disagreement.loading} className="btn btn-secondary">
              {disagreement.loading ? "Comparing…" : "Compare"}
            </button>
          </form>
        )}
        <div aria-live="polite" className="mt-6">
          {disagreement.error && <ErrorNotice error={disagreement.error} />}
          {disagreement.contradictions?.length === 0 && <p className="text-base text-muted">No disagreements on record between them.</p>}
          {disagreement.contradictions && disagreement.contradictions.length > 0 && (
            <ul className="grid gap-3">{disagreement.contradictions.map((c, i) => <ContradictionCard key={i} item={c} />)}</ul>
          )}
        </div>
      </section>
    </div>
  );
}

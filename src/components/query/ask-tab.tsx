"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Answer from "@/components/query/answer";
import { Empty, ErrorNotice, Working } from "@/components/status";
import { useQuery, type useHistory } from "@/hooks/use-story";
import { suggestQuestions } from "@/lib/questions";

export default function AskTab({
  story,
  history,
  initialQuestion,
}: {
  story: string;
  history: ReturnType<typeof useHistory>;
  initialQuestion: string;
}) {
  const id = useId();
  const [question, setQuestion] = useState(initialQuestion);
  const [asked, setAsked] = useState("");
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>([]);
  const { ask, loading, error, cancel } = useQuery();
  const { data } = history;
  const noChapters = data?.chapters.length === 0;

  const submit = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setAsked(q);
    const answer = await ask(q, story);
    if (answer === null) return;
    setAnswers((prev) => [{ question: q, answer }, ...prev]);
    setQuestion("");
  };

  const characters = (data?.entities ?? []).filter((e) => e.type === "character").length;
  const threads = (data?.threads ?? []).filter((t) => t.status === "open").length;

  return (
    <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0">
        {noChapters ? (
          <Empty
            title={`${story} has no chapters yet`}
            action={<Link href="/ingest" className="btn btn-primary">Add the first chapter</Link>}
          >
            Inkwell can only answer from chapters you have added.
          </Empty>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(question);
            }}
          >
            <label htmlFor={`${id}-q`} className="label">Your question</label>
            <textarea
              id={`${id}-q`}
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                submit(question);
              }}
              placeholder="Who has seen the letter so far?"
              className="field min-h-20 resize-y px-4 py-3 text-lg"
            />
            <button type="submit" disabled={loading || !question.trim()} className="btn btn-primary mt-3 min-w-28">
              {loading ? "Asking…" : "Ask"}
            </button>
            {data && answers.length === 0 && !loading && (
              <div className="mt-8">
                <h2 className="text-section font-semibold">You could start with</h2>
                <ul className="mt-1">
                  {suggestQuestions(data.entities, data.threads).map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onClick={() => {
                          setQuestion(s);
                          submit(s);
                        }}
                        className="btn-text text-left"
                      >
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </form>
        )}

        <div className="mt-8 grid gap-6 empty:hidden">
          {loading && (
            <Working title={asked} steps={["Recalling the passages that matter", "Writing an answer from them"]} onCancel={cancel} />
          )}
          {error && (
            <ErrorNotice error={error} onRetry={() => submit(asked)} retryLabel="Ask again">
              “{asked}” wasn&apos;t answered.
            </ErrorNotice>
          )}
          <div aria-live="polite" className="grid gap-6 empty:hidden">
            {answers.map((a, i) => (
              <article key={answers.length - i} data-paper className="rounded-panel bg-paper px-5 py-6 text-ink sm:px-8 sm:py-7">
                <h2 className="mb-3 text-section font-semibold">{a.question}</h2>
                <Answer text={a.answer || "Inkwell didn't return an answer. Try asking it another way."} />
              </article>
            ))}
          </div>
        </div>
      </div>

      <aside>
        <h2 className="text-section font-semibold">What Inkwell remembers</h2>
        {history.error ? (
          <div className="mt-1 text-muted">
            <p>This story&apos;s record didn&apos;t load.</p>
            <button type="button" onClick={history.reload} className="btn-text">Try again</button>
          </div>
        ) : !data ? (
          <p role="status" className="mt-1 text-muted">Loading…</p>
        ) : (
          <>
            <dl className="mt-2">
              {[["Chapters", data.chapters.length], ["Characters", characters], ["Open threads", threads]].map(([label, count]) => (
                <div key={label} className="flex justify-between border-b border-line py-2.5 text-base">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-medium tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 flex flex-wrap gap-x-6">
              <Link href="/atlas" className="btn-text">Open the atlas</Link>
              {!noChapters && <Link href="/ingest" className="btn-text">Add a chapter</Link>}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

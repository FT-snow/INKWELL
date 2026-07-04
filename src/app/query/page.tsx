"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryAuthor, useQueryDisagreement, useWhatIf } from "@/hooks/use-story";
import { useStory } from "@/lib/story-context";
import StorySelector from "@/components/story-selector";
import Link from "next/link";
import { NAV_ITEMS } from "@/lib/nav-data";

const suggestions = [
  "What do we know about the main character?",
  "List all unresolved plot threads",
  "Describe the world and its rules",
];

const authorSuggestions = [
  "What did this author establish?",
  "How do these authors disagree?",
];

export default function QueryPage() {
  const { currentStory } = useStory();
  const [tab, setTab] = useState<"ask" | "what-if">("ask");

  const [question, setQuestion] = useState("");
  const { ask, loading, answer, error } = useQuery();

  const [authorName, setAuthorName] = useState("");
  const [entityName, setEntityName] = useState("");
  const { queryAuthor, loading: authorLoading, contradictions: authorResult, error: authorError } = useQueryAuthor();

  const [authorA, setAuthorA] = useState("");
  const [authorB, setAuthorB] = useState("");
  const { queryDisagreement, loading: disagreementLoading, contradictions: disagreementResult, error: disagreementError } = useQueryDisagreement();

  const [chapterId, setChapterId] = useState("");
  const [hypothetical, setHypothetical] = useState("");
  const [chapters, setChapters] = useState<{ chapter_id: number; title?: string }[]>([]);
  const [chaptersError, setChaptersError] = useState<string | null>(null);
  const { analyze, loading: whatIfLoading, result, error: whatIfError } = useWhatIf();

  useEffect(() => {
    setChaptersError(null);
    fetch(`/api/history?story_name=${encodeURIComponent(currentStory)}`)
      .then((r) => { if (!r.ok) throw new Error("Failed to load chapters"); return r.json(); })
      .then((data) => {
        const seen = new Set<number>();
        const chs = (data.chapters || []).filter((c: { chapter_id: number }) => {
          if (seen.has(c.chapter_id)) return false;
          seen.add(c.chapter_id);
          return true;
        });
        setChapters(chs);
        if (chs.length > 0) setChapterId(String(chs[0].chapter_id));
      })
      .catch((e) => setChaptersError(e instanceof Error ? e.message : "Unknown error"));
  }, [currentStory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    ask(question, currentStory);
  };

  const handleAuthorQuery = () => {
    if (!authorName.trim() || !entityName.trim()) return;
    queryAuthor(authorName.trim(), entityName.trim());
  };

  const handleDisagreementQuery = () => {
    if (!authorA.trim() || !authorB.trim()) return;
    queryDisagreement(authorA.trim(), authorB.trim());
  };

  const handleWhatIfSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterId || !hypothetical.trim()) return;
    analyze(parseInt(chapterId), hypothetical, currentStory);
  };

  const riskColor = result?.risk_level === "high" ? "text-red-400" : result?.risk_level === "medium" ? "text-yellow-400" : "text-green-400";
  const filteredNav = NAV_ITEMS.filter((item) => item !== "Stories");

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <nav className="flex items-center justify-between border-b border-border pb-5 mb-10">
        <Link href="/" className="font-mono text-sm tracking-widest text-foreground uppercase">INKWELL</Link>
        <div className="flex items-center gap-4">
          <StorySelector />
          {filteredNav.map((item) => (
            <Link key={item} href={`/${item.toLowerCase()}`} className="font-mono text-xs text-muted hover:text-foreground transition-colors">{item}</Link>
          ))}
        </div>
      </nav>

      <div className="mb-6 font-mono text-[10px] text-muted tracking-wider">Story: {currentStory}</div>

      <div className="flex gap-6 border-b border-border mb-8">
        <button
          onClick={() => setTab("ask")}
          className={`font-mono text-xs tracking-widest uppercase pb-3 transition-colors ${
            tab === "ask" ? "text-foreground border-b border-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          Ask
        </button>
        <button
          onClick={() => setTab("what-if")}
          className={`font-mono text-xs tracking-widest uppercase pb-3 transition-colors ${
            tab === "what-if" ? "text-foreground border-b border-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          What-If
        </button>
      </div>

      {tab === "ask" && (
        <>
          <form onSubmit={handleSubmit} className="mb-10">
            <div className="flex gap-3">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about your story..."
                className="flex-1 border border-border bg-card px-4 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
              />
              <button
                type="submit"
                disabled={loading}
                className="border border-foreground px-4 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-30"
              >
                {loading ? "..." : "Ask"}
              </button>
            </div>
            <div className="flex gap-3 mt-3">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setQuestion(s); ask(s, currentStory); }}
                  className="font-mono text-[10px] text-muted hover:text-foreground transition-colors underline underline-offset-2"
                >
                  {s}
                </button>
              ))}
            </div>
          </form>

          {answer && (
            <div className="mb-10 border border-border p-4">
              <p className="font-mono text-xs text-foreground whitespace-pre-wrap">{answer}</p>
            </div>
          )}
          {error && <p className="mb-10 font-mono text-xs text-muted">{error}</p>}

          <div className="border-t border-border pt-8 mb-8">
            <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-4">Author Provenance</h2>
            <div className="flex gap-3 mb-3">
              <input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Author name"
                className="flex-1 border border-border bg-card px-3 py-2 font-mono text-xs text-foreground focus:outline-none focus:border-foreground"
              />
              <input
                value={entityName}
                onChange={(e) => setEntityName(e.target.value)}
                placeholder="Entity name"
                className="flex-1 border border-border bg-card px-3 py-2 font-mono text-xs text-foreground focus:outline-none focus:border-foreground"
              />
              <button onClick={handleAuthorQuery} disabled={authorLoading} className="border border-foreground px-3 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background disabled:opacity-30">
                {authorLoading ? "..." : "Query"}
              </button>
            </div>
            {authorResult && (
              <div className="border border-border p-3 max-h-48 overflow-y-auto">
                {authorResult.length === 0 ? (
                  <p className="font-mono text-[10px] text-muted">No matching entities.</p>
                ) : (
                    authorResult.map((c, i) => {
                      const item = c as unknown as { name: string; type: string; authored_attributes: Record<string, string> };
                      return (
                        <div key={i} className="mb-2 pb-2 border-b border-border last:border-0">
                          <p className="font-mono text-xs text-foreground">{item.name} ({item.type})</p>
                          {item.authored_attributes && Object.entries(item.authored_attributes).map(([k, v]) => (
                            <p key={k} className="font-mono text-[10px] text-muted pl-3">{k}: {v}</p>
                          ))}
                        </div>
                      );
                    })
                )}
              </div>
            )}
            {authorError && <p className="font-mono text-xs text-muted mt-2">{authorError}</p>}
          </div>

          <div className="border-t border-border pt-8">
            <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-4">Cross-Author Disagreement</h2>
            <div className="flex gap-3 mb-3">
              <input
                value={authorA}
                onChange={(e) => setAuthorA(e.target.value)}
                placeholder="Author A"
                className="flex-1 border border-border bg-card px-3 py-2 font-mono text-xs text-foreground focus:outline-none focus:border-foreground"
              />
              <input
                value={authorB}
                onChange={(e) => setAuthorB(e.target.value)}
                placeholder="Author B"
                className="flex-1 border border-border bg-card px-3 py-2 font-mono text-xs text-foreground focus:outline-none focus:border-foreground"
              />
              <button onClick={handleDisagreementQuery} disabled={disagreementLoading} className="border border-foreground px-3 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background disabled:opacity-30">
                {disagreementLoading ? "..." : "Compare"}
              </button>
            </div>
            {disagreementResult && (
              <div className="border border-border p-3 max-h-48 overflow-y-auto">
                {disagreementResult.length === 0 ? (
                  <p className="font-mono text-[10px] text-muted">No disagreements found.</p>
                ) : (
                  disagreementResult.map((c, i) => (
                    <div key={i} className="mb-2 pb-2 border-b border-border last:border-0">
                      <p className="font-mono text-xs text-foreground">{c.entity_name} — {c.attribute_key}</p>
                      <p className="font-mono text-[10px] text-muted">{String(c.previous_value)} → {String(c.new_value)}</p>
                    </div>
                  ))
                )}
              </div>
            )}
            {disagreementError && <p className="font-mono text-xs text-muted mt-2">{disagreementError}</p>}
          </div>
        </>
      )}

      {tab === "what-if" && (
        <>
          <form onSubmit={handleWhatIfSubmit} className="space-y-5">
            <div className="flex gap-4">
              {chaptersError ? (
                <p className="font-mono text-xs text-muted">{chaptersError}</p>
              ) : (
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="border border-border bg-card px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
              >
                {chapters.map((c) => (
                  <option key={c.chapter_id} value={c.chapter_id}>
                    Ch. {c.chapter_id}{c.title ? ` — ${c.title}` : ""}
                  </option>
                ))}
              </select>
              )}
            </div>

            <textarea
              value={hypothetical}
              onChange={(e) => setHypothetical(e.target.value)}
              className="w-full border border-border bg-card px-4 py-3 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors min-h-[140px] resize-y"
              placeholder="Describe your hypothetical scenario in detail..."
            />

            <button
              type="submit"
              disabled={whatIfLoading || !chapterId || !hypothetical.trim()}
              className="border border-foreground px-5 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-30"
            >
              {whatIfLoading ? "Analyzing..." : "Check"}
            </button>
          </form>

          {whatIfLoading && (
            <div className="mt-8 space-y-2">
              {["Reading story", "Extracting hypothetical entities", "Detecting new contradictions", "Assessing impact"].map(
                (step, i) => (
                  <div key={i} className="flex items-center gap-2 font-mono text-xs text-muted animate-pulse">
                    <span className="h-1 w-1 rounded-full bg-foreground" />
                    {step}
                  </div>
                )
              )}
            </div>
          )}

          {whatIfError && <div className="mt-6 font-mono text-xs text-muted">{whatIfError}</div>}

          {result && !whatIfLoading && (
            <div className="mt-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-border">
                <span className="font-mono text-xs text-muted uppercase tracking-wider">Risk Level</span>
                <span className={`font-mono text-sm uppercase tracking-wider ${riskColor}`}>{result.risk_level}</span>
              </div>

              {result.contradictions.length > 0 && (
                <div>
                  <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-3">New Contradictions ({result.contradictions.length})</h2>
                  <div className="space-y-2">
                    {result.contradictions.map((c, i) => (
                      <div key={i} className="border border-border p-4">
                        <p className="font-mono text-sm text-foreground">{c.entity_name}</p>
                        <p className="font-mono text-xs text-muted mt-1">
                          {c.attribute_key}: <span className="text-muted line-through">{c.existing_value}</span> → <span className="text-yellow-400">{c.hypothetical_value}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.contradictions.length === 0 && (
                <div className="border border-border p-4">
                  <p className="font-mono text-xs text-green-400">No contradictions detected — your hypothetical is consistent with existing story data.</p>
                </div>
              )}

              {result.character_impacts.length > 0 && (
                <div>
                  <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-3">Character Impacts</h2>
                  <div className="space-y-2">
                    {result.character_impacts.map((imp, i) => (
                      <div key={i} className="border border-border p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-foreground">{imp.entity_name}</span>
                          <span className={`font-mono text-[10px] uppercase tracking-wider ${
                            imp.impact_type === "positive" ? "text-green-400" : imp.impact_type === "negative" ? "text-red-400" : "text-muted"
                          }`}>{imp.impact_type}</span>
                        </div>
                        <p className="font-mono text-xs text-muted mt-1">{imp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

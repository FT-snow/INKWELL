"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useReaderNote, useAnnotation } from "@/hooks/use-story";
import { useStory } from "@/lib/story-context";
import { NAV_ITEMS } from "@/lib/nav-data";
import StorySelector from "@/components/story-selector";
import type { Annotation } from "@/lib/types";

const classificationMeta = {
  confirmed: { icon: "✅", label: "Confirmed", border: "border-l-green-600/60", text: "text-green-400" },
  new: { icon: "🆕", label: "New catch", border: "border-l-yellow-600/60", text: "text-yellow-400" },
  misread: { icon: "📖", label: "Misread", border: "border-l-muted", text: "text-muted" },
} as const;

export default function NotesPage() {
  const { currentStory } = useStory();
  const [activeTab, setActiveTab] = useState<"reader" | "annotations">("reader");

  const {
    submitNote, listNotes, result, notes, stats,
    loading: readerLoading, error: readerError,
  } = useReaderNote();

  const {
    annotations, listAnnotations, updateAnnotationStatus,
    loading: annLoading,
  } = useAnnotation();

  const [readerId, setReaderId] = useState("");
  const [rawText, setRawText] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterAuthor, setFilterAuthor] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    listNotes();
  }, [listNotes]);

  useEffect(() => {
    listAnnotations();
  }, [listAnnotations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!readerId.trim() || !rawText.trim()) return;
    await submitNote(readerId.trim(), rawText.trim());
    setRawText("");
  };

  const filtered = annotations.filter((a) => {
    if (filterType && a.target_type !== filterType) return false;
    if (filterAuthor && !a.author_id.toLowerCase().includes(filterAuthor.toLowerCase())) return false;
    if (filterStatus && a.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <nav className="flex items-center justify-between border-b border-border pb-5 mb-10">
        <Link href="/" className="font-mono text-sm tracking-widest text-foreground uppercase">INKWELL</Link>
        <div className="flex items-center gap-4">
          <StorySelector />
          {NAV_ITEMS.filter((i) => i !== "Stories").map((item) => (
            <Link key={item} href={`/${item.toLowerCase()}`} className="font-mono text-xs text-muted hover:text-foreground transition-colors">{item}</Link>
          ))}
        </div>
      </nav>

      <div className="mb-6 font-mono text-[10px] text-muted tracking-wider">Story: {currentStory}</div>

      <div className="flex gap-0 border-b border-border mb-8">
        <button
          onClick={() => setActiveTab("reader")}
          className={`px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
            activeTab === "reader"
              ? "text-foreground border-b border-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Reader
        </button>
        <button
          onClick={() => setActiveTab("annotations")}
          className={`px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
            activeTab === "annotations"
              ? "text-foreground border-b border-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Annotations
        </button>
      </div>

      {activeTab === "reader" && (
        <div>
          <form onSubmit={handleSubmit} className="space-y-4 mb-10">
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full h-28 border border-border bg-card px-4 py-3 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors resize-none"
              placeholder="Enter your observation or question..."
            />
            <div className="flex gap-3">
              <input
                value={readerId}
                onChange={(e) => setReaderId(e.target.value)}
                placeholder="Reader name"
                className="flex-1 border border-border bg-card px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
              />
              <button
                type="submit"
                disabled={readerLoading || !readerId.trim() || !rawText.trim()}
                className="border border-foreground px-4 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-30"
              >
                {readerLoading ? "Analyzing..." : "Submit"}
              </button>
            </div>
          </form>

          {result && (
            <div className={`mb-8 border-l-4 ${(classificationMeta[result.classification]?.border) ?? "border-border"} border-border p-4`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={(classificationMeta[result.classification]?.text) ?? "text-muted"}>
                  {classificationMeta[result.classification]?.icon ?? "?"} {classificationMeta[result.classification]?.label ?? result.classification}
                </span>
              </div>
              <p className="font-mono text-xs text-muted">{result.response}</p>
            </div>
          )}

          {stats && (
            <div className="mb-8 border border-border p-4">
              <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-3">Summary</h2>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-foreground">{stats.total}</p>
                  <p className="font-mono text-[10px] text-muted">Total notes</p>
                </div>
                {stats.by_classification && Object.entries(stats.by_classification).map(([key, count]) => (
                  <div key={key}>
                    <p className="text-sm text-foreground">{count}</p>
                    <p className="font-mono text-[10px] text-muted">{key}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {notes.length > 0 && (
            <div>
              <h2 className="font-mono text-xs text-muted tracking-widest uppercase mb-4">Previous Notes</h2>
              <div className="space-y-3">
                {notes.map((note, i) => {
                  const meta = classificationMeta[note.classification] ?? { border: "border-border", text: "text-muted", label: note.classification, icon: "?" };
                  return (
                    <div key={i} className={`border-l-4 ${meta.border} border-border p-4`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[10px] text-muted">{note.reader_id}</span>
                        <span className={`font-mono text-[10px] ${meta.text}`}>{meta.label}</span>
                      </div>
                      <p className="font-mono text-xs text-foreground">{note.raw_text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {readerError && <p className="mt-4 font-mono text-xs text-muted">{readerError}</p>}
        </div>
      )}

      {activeTab === "annotations" && (
        <div>
          <div className="flex gap-4 mb-8 flex-wrap">
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent border border-border px-3 py-1.5 font-mono text-xs text-foreground focus:outline-none">
              <option value="">All types</option>
              <option value="entity">Entity</option>
              <option value="thread">Thread</option>
              <option value="contradiction">Contradiction</option>
            </select>
            <input type="text" placeholder="Filter by author..." value={filterAuthor}
              onChange={(e) => setFilterAuthor(e.target.value)}
              className="bg-transparent border border-border px-3 py-1.5 font-mono text-xs text-foreground placeholder:text-muted focus:outline-none" />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-transparent border border-border px-3 py-1.5 font-mono text-xs text-foreground focus:outline-none">
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="addressed">Addressed</option>
            </select>
          </div>

          {annLoading && annotations.length === 0 ? (
            <p className="font-mono text-sm text-muted">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="font-mono text-sm text-muted">No annotations found.</p>
          ) : (
            <div className="space-y-3">
              {filtered.map((a: Annotation) => (
                <div key={a.id} className="border border-border p-5">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-[10px] text-muted uppercase tracking-wider">{a.target_type}</span>
                    <span className="font-mono text-[10px] text-muted">{a.target_id}</span>
                    <span className="font-mono text-[10px] text-muted">&middot; {a.author_id}</span>
                    <span className="font-mono text-[10px] text-muted">&middot; {new Date(a.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="font-mono text-sm text-foreground mt-1">{a.text}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`font-mono text-[10px] uppercase tracking-wider ${a.status === "open" ? "text-muted" : "text-green-400/60"}`}>
                      {a.status}
                    </span>
                    {a.status === "open" && (
                      <button onClick={() => updateAnnotationStatus(a.id, "addressed")}
                        className="font-mono text-[10px] text-muted hover:text-foreground uppercase tracking-wider transition-colors">
                        Mark addressed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

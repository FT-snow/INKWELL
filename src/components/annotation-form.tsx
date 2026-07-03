"use client";

import { useState } from "react";
import { useAnnotation } from "@/hooks/use-story";

export default function AnnotationForm({
  targetType,
  targetId,
  onClose,
}: {
  targetType: string;
  targetId: string;
  onClose: () => void;
}) {
  const [authorId, setAuthorId] = useState("");
  const [text, setText] = useState("");
  const { createAnnotation, loading } = useAnnotation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorId.trim() || !text.trim()) return;
    await createAnnotation(targetType, targetId, authorId, text);
    setText("");
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 border border-border bg-card p-4 space-y-3">
      <input
        type="text"
        placeholder="Author ID"
        value={authorId}
        onChange={(e) => setAuthorId(e.target.value)}
        className="w-full bg-transparent border border-border px-3 py-1.5 font-mono text-xs text-foreground placeholder:text-muted focus:outline-none"
      />
      <textarea
        placeholder="Annotation text..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="w-full bg-transparent border border-border px-3 py-1.5 font-mono text-xs text-foreground placeholder:text-muted focus:outline-none resize-none"
      />
      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onClose}
          className="font-mono text-[10px] text-muted hover:text-foreground tracking-wider uppercase transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="font-mono text-[10px] text-muted hover:text-foreground tracking-wider uppercase transition-colors disabled:opacity-40"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}

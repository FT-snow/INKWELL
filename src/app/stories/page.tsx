"use client";

import { useStory } from "@/lib/story-context";
import { NAV_ITEMS } from "@/lib/nav-data";
import Link from "next/link";
import { useState } from "react";

export default function StoriesPage() {
  const { stories, currentStory, setCurrentStory, refreshStories } = useStory();
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const createStory = async () => {
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (data.error) setMsg(data.error);
      else {
        setNewName("");
        await refreshStories();
      }
    } catch {
      setMsg("Failed to create story");
    } finally {
      setBusy(false);
    }
  };

  const deleteStory = async (name: string) => {
    if (!confirm(`Delete story "${name}" and all its data?`)) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/stories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (data.error) setMsg(data.error);
      else {
        if (currentStory === name) setCurrentStory("inkwell");
        await refreshStories();
      }
    } catch {
      setMsg("Failed to delete story");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <nav className="flex items-center justify-between border-b border-border pb-5 mb-10">
        <Link href="/" className="font-mono text-sm tracking-widest text-foreground uppercase">INKWELL</Link>
        <div className="flex gap-6">
          {NAV_ITEMS.filter((i) => i !== "Stories").map((item) => (
            <Link key={item} href={`/${item.toLowerCase()}`} className="font-mono text-xs text-muted hover:text-foreground transition-colors">{item}</Link>
          ))}
        </div>
      </nav>

      <h1 className="font-mono text-xs text-muted tracking-widest uppercase mb-8">Stories</h1>

      <div className="space-y-3 mb-10">
        {stories.map((name) => (
          <div key={name} className="flex items-center justify-between border border-border px-4 py-3">
            <div className="flex items-center gap-3">
              <span className={`h-2 w-2 rounded-full ${name === currentStory ? "bg-foreground" : "bg-border"}`} />
              <span className="font-mono text-sm text-foreground">{name}</span>
              {name === currentStory && (
                <span className="font-mono text-[10px] text-muted">active</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {name !== currentStory && (
                <button
                  onClick={() => setCurrentStory(name)}
                  className="font-mono text-xs text-muted hover:text-foreground transition-colors"
                >
                  Switch
                </button>
              )}
              {name !== "inkwell" && (
                <button
                  onClick={() => deleteStory(name)}
                  className="font-mono text-xs text-red-400/60 hover:text-red-400 transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); createStory(); }}
        className="flex items-center gap-3"
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New story name"
          className="flex-1 border border-border bg-card px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-foreground transition-colors"
        />
        <button
          type="submit"
          disabled={busy || !newName.trim()}
          className="border border-foreground px-4 py-2 font-mono text-xs text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-30"
        >
          Create
        </button>
      </form>

      {msg && <p className="mt-4 font-mono text-xs text-muted">{msg}</p>}
    </div>
  );
}

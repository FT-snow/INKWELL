"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ErrorNotice, Loading } from "@/components/status";
import { useHistory } from "@/hooks/use-story";
import { request, toApiError, type ApiError } from "@/lib/api";
import { plural } from "@/lib/format";
import { useStory } from "@/lib/story-context";

/** The backend refuses to delete this one. */
const DEFAULT_STORY = "inkwell";

export default function StoriesScreen() {
  const id = useId();
  const { stories, loading, error, currentStory, setCurrentStory, refreshStories } = useStory();
  const { data: history, reload } = useHistory(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [doomed, setDoomed] = useState("");
  const [busy, setBusy] = useState<"create" | "delete" | null>(null);
  const [created, setCreated] = useState("");
  const [createError, setCreateError] = useState<ApiError | null>(null);
  const [deleteError, setDeleteError] = useState<ApiError | null>(null);

  const chapterCount = (story: string) =>
    new Set((history?.chapters ?? []).filter((c) => c.story_name === story).map((c) => c.chapter_id)).size;

  const createStory = async () => {
    const wanted = name.trim();
    if (!wanted || busy) return;
    setBusy("create");
    setCreateError(null);
    setCreated("");
    try {
      await request("/api/stories", { method: "POST", body: { name: wanted } });
      await refreshStories();
      setCurrentStory(wanted);
      setCreated(wanted);
      setName("");
    } catch (e) {
      setCreateError(toApiError(e));
    } finally {
      setBusy(null);
    }
  };

  const deleteStory = async () => {
    setBusy("delete");
    setDeleteError(null);
    try {
      await request("/api/stories", { method: "DELETE", body: { name: doomed } });
      if (currentStory === doomed) setCurrentStory(DEFAULT_STORY);
      if (created === doomed) setCreated("");
      dialog.current?.close();
      reload();
      await refreshStories();
    } catch (e) {
      setDeleteError(toApiError(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        {error ? (
          <ErrorNotice error={error} onRetry={refreshStories}>Your list of stories didn&apos;t load.</ErrorNotice>
        ) : loading ? (
          <Loading label="Loading stories" />
        ) : (
          <ul className="grid gap-3">
            {stories.map((story) => {
              const isCurrent = story === currentStory;
              return (
                <li key={story} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-panel bg-surface px-5 py-4">
                  <div className="min-w-0">
                    <h2 className="text-section font-semibold [overflow-wrap:anywhere]">{story}</h2>
                    <p className="text-ui text-muted">
                      {history && (chapterCount(story) === 0 ? "No chapters yet" : plural(chapterCount(story), "chapter"))}
                      {isCurrent && <span className="text-ember">{history ? ", open now" : "Open now"}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5">
                    {story !== DEFAULT_STORY && (
                      <button
                        type="button"
                        onClick={() => {
                          setDoomed(story);
                          setDeleteError(null);
                          dialog.current?.showModal();
                        }}
                        className="btn-text text-alert"
                      >
                        Delete<span className="sr-only"> {story}</span>
                      </button>
                    )}
                    {isCurrent ? (
                      <Link href="/ingest" className="btn btn-secondary">Add a chapter</Link>
                    ) : (
                      <button type="button" onClick={() => setCurrentStory(story)} className="btn btn-secondary">
                        Open<span className="sr-only"> {story}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-section font-semibold">Start a new story</h2>
        <form
          className="mt-4 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createStory();
          }}
        >
          <div>
            <label htmlFor={`${id}-name`} className="label">Working title</label>
            <input id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} className="field" />
          </div>
          <button type="submit" disabled={busy !== null || !name.trim()} className="btn btn-primary justify-self-start">
            {busy === "create" ? "Creating…" : "Create story"}
          </button>
        </form>
        <div aria-live="polite" className="mt-5 empty:hidden">
          {createError && <ErrorNotice error={createError}>The story wasn&apos;t created.</ErrorNotice>}
          {created && (
            <p className="text-base">
              {created} is open. <Link href="/ingest" className="underline underline-offset-4">Add its first chapter</Link>
            </p>
          )}
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={`${id}-delete`}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-panel border border-control bg-surface p-6 text-cream backdrop:bg-black/70"
      >
        <h2 id={`${id}-delete`} className="text-section font-semibold [overflow-wrap:anywhere]">Delete {doomed}?</h2>
        <p className="mt-2 text-base text-muted">
          This removes {chapterCount(doomed) > 0 ? `its ${plural(chapterCount(doomed), "chapter")}, ` : "its chapters, "}
          characters, threads and contradictions from Inkwell. It can&apos;t be undone.
        </p>
        {deleteError && <div className="mt-4"><ErrorNotice error={deleteError}>{doomed} wasn&apos;t deleted.</ErrorNotice></div>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} className="btn btn-secondary">Keep it</button>
          <button type="button" disabled={busy !== null} onClick={deleteStory} className="btn bg-alert text-ink hover:bg-[#ffab98]">
            {busy === "delete" ? "Deleting…" : "Delete story"}
          </button>
        </div>
      </dialog>
    </div>
  );
}

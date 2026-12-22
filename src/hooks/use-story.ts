"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { request, toApiError, type ApiError } from "@/lib/api";
import type {
  Annotation, AuthoredEntity, Contradiction, HistoryData, ReaderNote, ReviewSummary, WhatIfResult,
} from "@/lib/types";

type TaskState<T> = { loading: boolean; data: T | null; error: ApiError | null };

const IDLE = { loading: false, data: null, error: null };

/** Runs one request at a time. `fn` must be defined at module level so `run` stays stable. */
function useTask<A extends unknown[], T>(fn: (signal: AbortSignal, ...args: A) => Promise<T>) {
  const [state, setState] = useState<TaskState<T>>(IDLE);
  const controller = useRef<AbortController | null>(null);

  const run = useCallback(
    async (...args: A): Promise<T | null> => {
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      setState({ loading: true, data: null, error: null });
      try {
        const data = await fn(current.signal, ...args);
        if (current.signal.aborted) return null;
        setState({ loading: false, data, error: null });
        return data;
      } catch (e) {
        if (!current.signal.aborted) setState({ loading: false, data: null, error: toApiError(e) });
        return null;
      }
    },
    [fn],
  );

  const reset = useCallback(() => {
    controller.current?.abort();
    setState(IDLE);
  }, []);

  return { ...state, run, reset };
}

const list = <T,>(value: T[] | null | undefined): T[] => (Array.isArray(value) ? value : []);

async function postIngest(
  signal: AbortSignal, chapter_id: number, raw_text: string, title?: string, author?: string, story_name?: string,
): Promise<ReviewSummary> {
  const data = await request<ReviewSummary>("/api/ingest", {
    method: "POST", signal, body: { chapter_id, raw_text, title, author, story_name },
  });
  return {
    chapter_id: data.chapter_id ?? chapter_id,
    contradictions: list(data.contradictions),
    new_entities: list(data.new_entities),
    updated_entities: list(data.updated_entities),
    stale_threads: list(data.stale_threads),
    new_threads: list(data.new_threads),
    resolved_threads: list(data.resolved_threads),
  };
}

export function useIngest() {
  const { run: ingest, data: review, loading, error, reset } = useTask(postIngest);
  return { ingest, review, loading, error, reset };
}

async function postQuery(signal: AbortSignal, question: string, story_name?: string): Promise<string> {
  const data = await request<{ answer?: unknown }>("/api/query", { method: "POST", signal, body: { question, story_name } });
  const answer = typeof data.answer === "string" ? data.answer.trim() : data.answer ? JSON.stringify(data.answer) : "";
  // The backend answers "[]" when no language model key is configured.
  return answer === "[]" ? "" : answer;
}

export function useQuery() {
  const { run: ask, loading, error, reset: cancel } = useTask(postQuery);
  return { ask, loading, error, cancel };
}

async function postWhatIf(signal: AbortSignal, chapter_id: number, hypothetical_text: string, story_name?: string): Promise<WhatIfResult> {
  const data = await request<WhatIfResult>("/api/what-if", {
    method: "POST", signal, body: { chapter_id, hypothetical_text, story_name },
  });
  return {
    risk_level: data.risk_level,
    contradictions: list(data.contradictions),
    character_impacts: list(data.character_impacts),
  };
}

export function useWhatIf() {
  const { run: analyze, data: result, loading, error, reset: cancel } = useTask(postWhatIf);
  return { analyze, result, loading, error, cancel };
}

const postArchive = (signal: AbortSignal, type: "thread" | "entity", name: string, story_name?: string) =>
  request<{ status: string }>("/api/archive", { method: "POST", signal, body: { type, name, story_name } });

export function useArchive() {
  const { run: archive, data, loading, error } = useTask(postArchive);
  return { archive, archived: data !== null, loading, error };
}

const postQueryAuthor = async (signal: AbortSignal, author_id: string, entity_name?: string) =>
  list((await request<{ entities?: AuthoredEntity[] }>("/api/query-author", {
    method: "POST", signal, body: { author_id, entity_name },
  })).entities);

export function useQueryAuthor() {
  const { run: queryAuthor, data: entities, loading, error } = useTask(postQueryAuthor);
  return { queryAuthor, entities, loading, error };
}

const postDisagreement = async (signal: AbortSignal, author_a: string, author_b: string) =>
  list((await request<{ contradictions?: Contradiction[] }>("/api/query-disagreement", {
    method: "POST", signal, body: { author_a, author_b },
  })).contradictions);

export function useQueryDisagreement() {
  const { run: queryDisagreement, data: contradictions, loading, error } = useTask(postDisagreement);
  return { queryDisagreement, contradictions, loading, error };
}

const postFeedback = (signal: AbortSignal, contradiction_key: string, author_id: string) =>
  request<{ status: string }>("/api/annotation-feedback", { method: "POST", signal, body: { contradiction_key, author_id } });

export function useContradictionFeedback() {
  const { run: markIntended, data, loading, error } = useTask(postFeedback);
  return { markIntended, marked: data !== null, loading, error };
}

const getAnnotations = async (signal: AbortSignal, target_type?: string, target_id?: string) => {
  const params = new URLSearchParams();
  if (target_type) params.set("target_type", target_type);
  if (target_id) params.set("target_id", target_id);
  return list(await request<Annotation[]>(`/api/annotations?${params}`, { signal }));
};

const postAnnotation = (signal: AbortSignal, body: Pick<Annotation, "target_type" | "target_id" | "author_id" | "text">) =>
  request<Annotation>("/api/annotations", { method: "POST", signal, body });

const patchAnnotation = (signal: AbortSignal, id: string, status: Annotation["status"]) =>
  request<Annotation>(`/api/annotations/${encodeURIComponent(id)}`, { method: "PATCH", signal, body: { status } });

export function useAnnotation() {
  const [annotations, setAnnotations] = useState<Annotation[] | null>(null);
  const { run: fetchAll, error: listError } = useTask(getAnnotations);
  const { run: create, loading: saving, error: saveError } = useTask(postAnnotation);
  const { run: update, loading: updating, error: updateError } = useTask(patchAnnotation);

  const listAnnotations = useCallback(
    async (target_type?: string, target_id?: string) => {
      const data = await fetchAll(target_type, target_id);
      if (data) setAnnotations(data);
    },
    [fetchAll],
  );

  const createAnnotation = useCallback(
    async (body: Parameters<typeof postAnnotation>[1]) => {
      const created = await create(body);
      if (created) setAnnotations((prev) => [...(prev ?? []), created]);
      return created !== null;
    },
    [create],
  );

  const updateAnnotationStatus = useCallback(
    async (id: string, status: Annotation["status"]) => {
      if (await update(id, status)) {
        setAnnotations((prev) => (prev ?? []).map((a) => (a.id === id ? { ...a, status } : a)));
      }
    },
    [update],
  );

  return {
    annotations, listError, saving, saveError, updating, updateError,
    listAnnotations, createAnnotation, updateAnnotationStatus,
  };
}

const postNote = (signal: AbortSignal, reader_id: string, raw_text: string) =>
  request<ReaderNote>("/api/reader-note", { method: "POST", signal, body: { reader_id, raw_text } });

const getNotes = async (signal: AbortSignal) =>
  list((await request<{ reader_notes?: ReaderNote[] }>("/api/reader-notes", { signal })).reader_notes);

export function useReaderNote() {
  const [notes, setNotes] = useState<ReaderNote[] | null>(null);
  const { run: fetchAll, error: listError } = useTask(getNotes);
  const { run: post, data: result, loading: submitting, error: submitError } = useTask(postNote);

  const listNotes = useCallback(async () => {
    const data = await fetchAll();
    if (data) setNotes(data);
  }, [fetchAll]);

  const submitNote = useCallback(
    async (reader_id: string, raw_text: string) => {
      const note = await post(reader_id, raw_text);
      if (note) setNotes((prev) => [...(prev ?? []), note]);
      return note !== null;
    },
    [post],
  );

  return { submitNote, listNotes, result, notes, submitting, submitError, listError };
}

/** Everything Inkwell has on record for a story, or for every story when `story` is null. */
export function useHistory(story: string | null) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{ story: string | null; version: number; data: HistoryData | null; error: ApiError | null } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const query = story === null ? "" : `?story_name=${encodeURIComponent(story)}`;
    request<Partial<HistoryData>>(`/api/history${query}`, { signal: controller.signal })
      .then((d) => ({
        data: {
          chapters: list(d.chapters), entities: list(d.entities), threads: list(d.threads), contradictions: list(d.contradictions),
        },
        error: null,
      }))
      .catch((e) => ({ data: null, error: toApiError(e) }))
      .then((next) => {
        if (!controller.signal.aborted) setState({ story, version, ...next });
      });
    return () => controller.abort();
  }, [story, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state?.story === story ? state : null;

  return {
    data: current?.data ?? null,
    error: current?.version === version ? current.error : null,
    loading: current === null || (current.version !== version && !current.data),
    reload,
  };
}

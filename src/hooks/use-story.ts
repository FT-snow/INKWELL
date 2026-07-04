"use client";

import { useState, useCallback } from "react";
import type { ReviewSummary, WhatIfResult, Contradiction, Annotation, ReaderNote, ReaderSummary } from "@/lib/types";

const API = { ingest: "/api/ingest", query: "/api/query", queryAuthor: "/api/query-author", queryDisagreement: "/api/query-disagreement", archive: "/api/archive", history: "/api/history", whatIf: "/api/what-if" };

export function useIngest() {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<ReviewSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ingest = useCallback(async (chapter_id: number, raw_text: string, title?: string, author?: string, story_name?: string) => {
    setLoading(true);
    setError(null);
    setReview(null);
    try {
      const res = await fetch(API.ingest, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter_id, raw_text, title, author, story_name }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Ingestion failed");
      const data = await res.json();
      setReview(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { ingest, loading, review, error };
}

export function useQuery() {
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = useCallback(async (question: string, story_name?: string) => {
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await fetch(API.query, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, story_name }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Query failed");
      const data = await res.json();
      setAnswer(data.answer || "No answer found.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { ask, loading, answer, error };
}

export function useWhatIf() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (chapter_id: number, hypothetical_text: string, story_name?: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(API.whatIf, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter_id, hypothetical_text, story_name }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Analysis failed");
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { analyze, loading, result, error };
}

export function useArchive() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const archive = useCallback(async (type: "thread" | "entity", name: string, story_name?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API.archive, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name, story_name }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Archive failed");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { archive, loading, error };
}

export function useQueryAuthor() {
  const [loading, setLoading] = useState(false);
  const [contradictions, setContradictions] = useState<Contradiction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const queryAuthor = useCallback(async (author_id: string, entity_name: string) => {
    setLoading(true);
    setError(null);
    setContradictions(null);
    try {
      const res = await fetch(API.queryAuthor, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author_id, entity_name }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Query failed");
      const data = await res.json();
      setContradictions(data.contradictions || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { queryAuthor, loading, contradictions, error };
}

export function useQueryDisagreement() {
  const [loading, setLoading] = useState(false);
  const [contradictions, setContradictions] = useState<Contradiction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const queryDisagreement = useCallback(async (author_a: string, author_b: string) => {
    setLoading(true);
    setError(null);
    setContradictions(null);
    try {
      const res = await fetch(API.queryDisagreement, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author_a, author_b }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Query failed");
      const data = await res.json();
      setContradictions(data.contradictions || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { queryDisagreement, loading, contradictions, error };
}

export function useAnnotation() {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createAnnotation = useCallback(async (target_type: string, target_id: string, author_id: string, text: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/annotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_type, target_id, author_id, text }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create annotation");
      const data = await res.json();
      setAnnotations((prev) => [...prev, data as Annotation]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const listAnnotations = useCallback(async (target_type?: string, target_id?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (target_type) params.set("target_type", target_type);
      if (target_id) params.set("target_id", target_id);
      const res = await fetch(`/api/annotations?${params.toString()}`);
      if (!res.ok) throw new Error((await res.json()).error || "Failed to list annotations");
      const data = await res.json();
      setAnnotations(Array.isArray(data) ? (data as Annotation[]) : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAnnotationStatus = useCallback(async (id: string, status: "open" | "addressed") => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/annotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to update annotation");
      setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const markContradictionResolved = useCallback(async (contradiction_key: string, author_id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/annotation-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contradiction_key, author_id }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to submit feedback");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { annotations, loading, error, createAnnotation, listAnnotations, updateAnnotationStatus, markContradictionResolved };
}

export function useReaderNote() {
  const [result, setResult] = useState<ReaderNote | null>(null);
  const [notes, setNotes] = useState<ReaderNote[]>([]);
  const [stats, setStats] = useState<ReaderSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitNote = useCallback(async (reader_id: string, raw_text: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/reader-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reader_id, raw_text }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Submission failed");
      const data = await res.json() as ReaderNote;
      setResult(data);
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const listNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reader-notes");
      if (!res.ok) throw new Error((await res.json()).error || "Failed to fetch notes");
      const data = await res.json() as { notes: ReaderNote[]; summary: ReaderSummary };
      setNotes(data.notes);
      setStats(data.summary);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { submitNote, listNotes, result, notes, stats, loading, error };
}

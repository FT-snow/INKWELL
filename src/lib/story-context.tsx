"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { request, toApiError, type ApiError } from "@/lib/api";

const DEFAULT_STORY = "inkwell";
const STORAGE_KEY = "inkwell:current-story";
const CHANGE_EVENT = "inkwell:story-change";

type StoryContextType = {
  currentStory: string;
  stories: string[];
  loading: boolean;
  error: ApiError | null;
  setCurrentStory: (name: string) => void;
  refreshStories: () => Promise<void>;
};

const StoryContext = createContext<StoryContextType>({
  currentStory: DEFAULT_STORY,
  stories: [DEFAULT_STORY],
  loading: false,
  error: null,
  setCurrentStory: () => {},
  refreshStories: async () => {},
});

let selected: string | null = null;

function readStory() {
  if (selected) return selected;
  try {
    selected = localStorage.getItem(STORAGE_KEY);
  } catch {}
  return (selected ??= DEFAULT_STORY);
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

export function StoryProvider({ children }: { children: React.ReactNode }) {
  const currentStory = useSyncExternalStore(subscribe, readStory, () => DEFAULT_STORY);
  const [stories, setStories] = useState<string[]>([DEFAULT_STORY]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const setCurrentStory = useCallback((name: string) => {
    selected = name;
    try {
      localStorage.setItem(STORAGE_KEY, name);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const refreshStories = useCallback(
    () =>
      request<{ stories?: string[] }>("/api/stories")
        .then((data) => {
          const list = Array.isArray(data.stories) ? data.stories : [DEFAULT_STORY];
          setStories(list);
          setError(null);
          if (!list.includes(readStory())) setCurrentStory(DEFAULT_STORY);
        })
        .catch((e) => setError(toApiError(e)))
        .finally(() => setLoading(false)),
    [setCurrentStory],
  );

  useEffect(() => {
    refreshStories();
  }, [refreshStories]);

  return (
    <StoryContext.Provider value={{ currentStory, stories, loading, error, setCurrentStory, refreshStories }}>
      {children}
    </StoryContext.Provider>
  );
}

export function useStory() {
  return useContext(StoryContext);
}

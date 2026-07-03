"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";

type StoryContextType = {
  currentStory: string;
  stories: string[];
  setCurrentStory: (name: string) => void;
  refreshStories: () => Promise<void>;
};

const StoryContext = createContext<StoryContextType>({
  currentStory: "inkwell",
  stories: [],
  setCurrentStory: () => {},
  refreshStories: async () => {},
});

export function StoryProvider({ children }: { children: React.ReactNode }) {
  const [currentStory, setCurrentStory] = useState("inkwell");
  const [stories, setStories] = useState<string[]>(["inkwell"]);

  const refreshStories = useCallback(async () => {
    try {
      const res = await fetch("/api/stories");
      const data = await res.json();
      const list: string[] = data?.stories || data || ["inkwell"];
      setStories(list);
    } catch {
      setStories(["inkwell"]);
    }
  }, []);

  useEffect(() => { refreshStories(); }, [refreshStories]);

  return (
    <StoryContext.Provider value={{ currentStory, stories, setCurrentStory, refreshStories }}>
      {children}
    </StoryContext.Provider>
  );
}

export function useStory() {
  return useContext(StoryContext);
}

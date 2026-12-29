'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  PROGRESS_STORAGE_KEY,
  createEmptyProgress,
  loadProgress,
  markLessonVisited as markVisitedState,
  parseProgress,
  saveProgress,
  toggleLessonComplete as toggleCompleteState,
} from '@/lib/progress';
import type { ProgressStore } from '@/lib/types';

interface ProgressContextValue {
  store: ProgressStore;
  hydrated: boolean;
  toggleLessonComplete: (courseSlug: string, lessonSlug: string) => void;
  markLessonVisited: (courseSlug: string, lessonSlug: string) => void;
}

const ProgressContext = createContext<ProgressContextValue>({
  store: createEmptyProgress(),
  hydrated: false,
  toggleLessonComplete: () => {},
  markLessonVisited: () => {},
});

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<ProgressStore>(createEmptyProgress);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setStore(loadProgress());
    setHydrated(true);

    function handleStorage(event: StorageEvent) {
      if (event.key === PROGRESS_STORAGE_KEY) {
        setStore(parseProgress(event.newValue));
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleLessonComplete = useCallback((courseSlug: string, lessonSlug: string) => {
    setStore((prev) => {
      const next = toggleCompleteState(prev, courseSlug, lessonSlug);
      saveProgress(next);
      return next;
    });
  }, []);

  const markLessonVisited = useCallback((courseSlug: string, lessonSlug: string) => {
    setStore((prev) => {
      const next = markVisitedState(prev, courseSlug, lessonSlug);
      if (next !== prev) {
        saveProgress(next);
      }
      return next;
    });
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        store,
        hydrated,
        toggleLessonComplete,
        markLessonVisited,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  return useContext(ProgressContext);
}

/**
 * Custom hook for managing thumbnail history in localStorage.
 * Persists up to MAX_HISTORY_ITEMS thumbnails locally.
 */

"use client";

import { useState, useCallback, useEffect } from "react";
import { ThumbnailHistoryItem } from "@/types/thumbnail.types";
import { HISTORY_STORAGE_KEY, MAX_HISTORY_ITEMS } from "@/lib/constants";

export function useHistory() {
  const [items, setItems] = useState<ThumbnailHistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      console.error("Failed to load history from localStorage");
    }
    setIsLoaded(true);
  }, []);

  // Persist to localStorage whenever items change (after initial load)
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      console.error("Failed to save history to localStorage");
    }
  }, [items, isLoaded]);

  const addItem = useCallback(
    (dataUrl: string, title: string, preset: string) => {
      const newItem: ThumbnailHistoryItem = {
        id: crypto.randomUUID(),
        dataUrl,
        title,
        preset,
        createdAt: new Date().toISOString(),
      };

      setItems((prev) => {
        const updated = [newItem, ...prev];
        return updated.slice(0, MAX_HISTORY_ITEMS);
      });
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setItems([]);
  }, []);

  return { items, addItem, removeItem, clearHistory, isLoaded };
}

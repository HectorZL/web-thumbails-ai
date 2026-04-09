/**
 * Constants used across the thumbnail generator.
 */

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const API_BASE_URL = "http://localhost:8000";

export const HISTORY_STORAGE_KEY = "thumbnail-generator-history";
export const MAX_HISTORY_ITEMS = 50;

export const FONT_OPTIONS = [
  { value: "Anton", label: "Anton" },
  { value: "Bebas Neue", label: "Bebas Neue" },
  { value: "Press Start 2P", label: "Press Start 2P" },
  { value: "Inter", label: "Inter" },
  { value: "Impact", label: "Impact" },
] as const;

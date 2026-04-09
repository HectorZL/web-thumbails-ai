/**
 * Type definitions for the Gaming Thumbnail Generator.
 */

/** Response from the backend image processing API */
export interface ProcessedImageResponse {
  success: boolean;
  subject: string;
  background: string;
  originalWidth: number;
  originalHeight: number;
}

/** Style preset configuration */
export interface StylePreset {
  id: string;
  name: string;
  description: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  strokeColor: string;
  strokeWidth: number;
  textPosition: { top: number; left: number };
  subjectScale: number;
  blurRadius: number;
  brightness: number;
}

/** Saved thumbnail in history */
export interface ThumbnailHistoryItem {
  id: string;
  dataUrl: string;
  title: string;
  preset: string;
  createdAt: string;
}

/** Canvas layer configuration */
export interface CanvasConfig {
  width: number;
  height: number;
  title: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  strokeColor: string;
  strokeWidth: number;
  blurRadius: number;
  brightness: number;
  subjectScale: number;
}

/** Processing status */
export type ProcessingStatus = "idle" | "uploading" | "processing" | "ready" | "error";

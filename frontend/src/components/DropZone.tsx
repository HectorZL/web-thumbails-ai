/**
 * DropZone component — Drag & drop area for uploading images.
 * Shows visual feedback for drag states and processing status.
 */

"use client";

import { useCallback, useRef, useState } from "react";
import { ProcessingStatus } from "@/types/thumbnail.types";

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  status: ProcessingStatus;
  compact?: boolean;
}

const STATUS_CONFIG: Record<ProcessingStatus, { icon: string; text: string }> = {
  idle: { icon: "🖼️", text: "Drag & drop your screenshot here" },
  uploading: { icon: "📤", text: "Uploading image..." },
  processing: { icon: "⚙️", text: "AI is processing your image..." },
  ready: { icon: "✅", text: "Thumbnail ready! Drop another image to start over" },
  error: { icon: "❌", text: "Something went wrong. Try again" },
};

export default function DropZone({ onFileSelected, status, compact = false }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelected(file);
        // Reset input so the same file can be selected again
        e.target.value = "";
      }
    },
    [onFileSelected]
  );

  const isProcessing = status === "uploading" || status === "processing";
  const config = STATUS_CONFIG[status];

  const dropzoneClasses = [
    "dropzone",
    compact ? "compact" : "",
    isDragging ? "dragging" : "",
    isProcessing ? "processing" : "",
    status === "ready" ? "ready" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      id="dropzone"
      className={dropzoneClasses}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label="Upload image area"
    >
      <span className="dropzone-icon">
        {isProcessing ? <span className="spinner" /> : config.icon}
      </span>
      <p className="dropzone-text">
        {config.text}
        {status === "idle" && (
          <>
            <br />
            <strong>Click here</strong> or drop a PNG / JPG / WebP
          </>
        )}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        style={{ display: "none" }}
        data-testid="file-input"
      />
    </div>
  );
}

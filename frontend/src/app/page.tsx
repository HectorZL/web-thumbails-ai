/**
 * Main page — Gaming Thumbnail Generator
 * Layout: Fixed top navbar + canvas center + tabbed sidebar
 */

"use client";

import { useState, useRef, useCallback, lazy, Suspense } from "react";
import { CanvasConfig, ProcessedImageResponse, ProcessingStatus, StylePreset } from "@/types/thumbnail.types";
import { DEFAULT_PRESET } from "@/lib/presets";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "@/lib/constants";
import { useHistory } from "@/hooks/useHistory";
import DropZone from "@/components/DropZone";
import ControlPanel from "@/components/ControlPanel";
import HistoryPanel from "@/components/HistoryPanel";

const ThumbnailCanvas = lazy(() => import("@/components/ThumbnailCanvas"));
import type { ThumbnailCanvasHandle } from "@/components/ThumbnailCanvas";

function buildInitialConfig(preset: StylePreset): CanvasConfig {
  return {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    title: "YOUR TITLE",
    fontFamily: preset.fontFamily,
    fontSize: preset.fontSize,
    fontColor: preset.fontColor,
    strokeColor: preset.strokeColor,
    strokeWidth: preset.strokeWidth,
    blurRadius: preset.blurRadius,
    brightness: preset.brightness,
    subjectScale: preset.subjectScale,
  };
}

export default function HomePage() {
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState(DEFAULT_PRESET.id);
  const [config, setConfig] = useState<CanvasConfig>(buildInitialConfig(DEFAULT_PRESET));
  const [backgroundSrc, setBackgroundSrc] = useState<string | null>(null);
  const [subjectSrc, setSubjectSrc] = useState<string | null>(null);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);

  const canvasRef = useRef<ThumbnailCanvasHandle>(null);
  const { items: historyItems, addItem, removeItem, clearHistory } = useHistory();

  const handleLogoSelected = useCallback((file: File | null) => {
    if (!file) { setLogoSrc(null); return; }
    const reader = new FileReader();
    reader.onload = (e) => setLogoSrc(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleConfigChange = useCallback((updates: Partial<CanvasConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const handlePresetSelect = useCallback((preset: StylePreset) => {
    setActivePreset(preset.id);
    // Presets only update BACKGROUND and FONT STYLE — not the text content or position
    setConfig((prev) => ({
      ...prev,
      fontFamily: preset.fontFamily,
      fontSize: preset.fontSize,
      fontColor: preset.fontColor,
      strokeColor: preset.strokeColor,
      strokeWidth: preset.strokeWidth,
      blurRadius: preset.blurRadius,
      brightness: preset.brightness,
      subjectScale: preset.subjectScale,
    }));
  }, []);

  const handleTitleChange = useCallback((title: string) => {
    setConfig((prev) => ({ ...prev, title }));
  }, []);

  const handleFileSelected = useCallback(async (file: File) => {
    setStatus("uploading");
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("blurRadius", String(config.blurRadius));
      formData.append("brightness", String(config.brightness));
      setStatus("processing");
      const response = await fetch("/api/process-image", { method: "POST", body: formData });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }
      const data: ProcessedImageResponse = await response.json();
      if (!data.success) throw new Error("Processing returned unsuccessful result");
      setBackgroundSrc(data.background);
      setSubjectSrc(data.subject);
      setStatus("ready");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Processing failed";
      console.error("Image processing error:", message);
      setErrorMsg(message);
      setStatus("error");
    }
  }, [config.blurRadius, config.brightness]);

  const handleDownload = useCallback(() => {
    const dataUrl = canvasRef.current?.exportPng();
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `thumbnail-${config.title || "untitled"}.png`;
    link.href = dataUrl;
    link.click();
  }, [config.title]);

  const handleSaveToHistory = useCallback(() => {
    const dataUrl = canvasRef.current?.exportPng();
    if (!dataUrl) return;
    addItem(dataUrl, config.title, activePreset);
  }, [addItem, config.title, activePreset]);

  const handleRestoreOriginal = useCallback(() => {
    setActivePreset(DEFAULT_PRESET.id);
    setConfig(buildInitialConfig(DEFAULT_PRESET));
    setLogoSrc(null);
    canvasRef.current?.reset();
  }, []);

  const isReady = status === "ready";

  return (
    <div className="app-root">
      {/* ── Fixed Navbar ────────────────────────────────────── */}
      <nav className="app-navbar">
        <div className="navbar-brand">
          <span className="navbar-logo">🎮</span>
          <span className="navbar-title">ThumbnailAI</span>
        </div>

        <div className="navbar-dropzone">
          <DropZone onFileSelected={handleFileSelected} status={status} compact />
        </div>

        <div className="navbar-actions">
          {errorMsg && (
            <span className="status-badge status-error" role="alert">❌ {errorMsg}</span>
          )}
          <button
            id="save-history-btn"
            className="btn btn-ghost btn-sm"
            disabled={!isReady}
            onClick={handleSaveToHistory}
            title="Save to history"
          >
            📋 Guardar
          </button>
          <button
            id="download-btn"
            className="btn btn-primary btn-sm"
            disabled={!isReady}
            onClick={handleDownload}
          >
            ⬇️ Descargar PNG
          </button>
        </div>
      </nav>

      {/* ── Main Editor Area ─────────────────────────────────── */}
      <div className="editor-layout">
        {/* Canvas */}
        <section className="canvas-section" aria-label="Thumbnail preview">
          <Suspense fallback={<div className="canvas-wrapper"><div className="canvas-placeholder"><span className="spinner" /><p>Loading canvas...</p></div></div>}>
            <ThumbnailCanvas
              ref={canvasRef}
              backgroundSrc={backgroundSrc}
              subjectSrc={subjectSrc}
              logoSrc={logoSrc}
              config={config}
              onTitleChange={handleTitleChange}
            />
          </Suspense>
        </section>

        {/* Sidebar */}
        <aside className="sidebar" aria-label="Controls">
          <ControlPanel
            config={config}
            activePreset={activePreset}
            isReady={isReady}
            onConfigChange={handleConfigChange}
            onPresetSelect={handlePresetSelect}
            onLogoSelected={handleLogoSelected}
            onDownload={handleDownload}
            onSaveToHistory={handleSaveToHistory}
            onRestore={handleRestoreOriginal}
          />
          <HistoryPanel
            items={historyItems}
            onRemove={removeItem}
            onClear={clearHistory}
          />
        </aside>
      </div>
    </div>
  );
}

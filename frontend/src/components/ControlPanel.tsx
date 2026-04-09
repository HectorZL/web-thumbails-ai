/**
 * ControlPanel — Tabbed sidebar with preset styles and independent text controls.
 */

"use client";

import { useState } from "react";
import { CanvasConfig, StylePreset } from "@/types/thumbnail.types";
import { STYLE_PRESETS } from "@/lib/presets";
import { FONT_OPTIONS } from "@/lib/constants";

interface ControlPanelProps {
  config: CanvasConfig;
  activePreset: string;
  isReady: boolean;
  onConfigChange: (updates: Partial<CanvasConfig>) => void;
  onPresetSelect: (preset: StylePreset) => void;
  onLogoSelected: (file: File | null) => void;
  onDownload: () => void;
  onSaveToHistory: () => void;
  onRestore: () => void;
}

type Tab = "presets" | "text" | "background";

export default function ControlPanel({
  config,
  activePreset,
  isReady,
  onConfigChange,
  onPresetSelect,
  onLogoSelected,
  onRestore,
}: ControlPanelProps) {
  const [tab, setTab] = useState<Tab>("presets");

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    onLogoSelected(e.target.files?.[0] || null);
  };

  return (
    <div className="control-panel">
      {/* Tab bar */}
      <div className="panel-tabs">
        <button
          className={`panel-tab ${tab === "presets" ? "active" : ""}`}
          onClick={() => setTab("presets")}
        >
          🎨 Presets
        </button>
        <button
          className={`panel-tab ${tab === "text" ? "active" : ""}`}
          onClick={() => setTab("text")}
        >
          ✏️ Texto
        </button>
        <button
          className={`panel-tab ${tab === "background" ? "active" : ""}`}
          onClick={() => setTab("background")}
        >
          🌄 Fondo
        </button>
      </div>

      {/* ── Tab: Presets ─────────────────────────────────────── */}
      {tab === "presets" && (
        <div className="panel-content">
          <p className="panel-hint">
            Los presets cambian fuente y colores. Ajusta el texto después sin perder tu posición.
          </p>
          <div className="presets-grid">
            {STYLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                id={`preset-${preset.id}`}
                className={`preset-btn ${activePreset === preset.id ? "active" : ""}`}
                onClick={() => onPresetSelect(preset)}
              >
                <span className="preset-name">{preset.name}</span>
                <span className="preset-desc">{preset.description}</span>
              </button>
            ))}
          </div>

          {/* Logo upload inside presets tab */}
          <div className="control-group" style={{ marginTop: "16px" }}>
            <label className="control-label" htmlFor="logo-upload">
              🛡️ Insertar Logo
            </label>
            <label className={`logo-upload-btn ${!isReady ? "disabled" : ""}`}>
              <input
                id="logo-upload"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleLogoUpload}
                disabled={!isReady}
              />
              {isReady ? "+ Seleccionar archivo" : "Sube una imagen primero"}
            </label>
          </div>
        </div>
      )}

      {/* ── Tab: Text ────────────────────────────────────────── */}
      {tab === "text" && (
        <div className="panel-content">
          {/* Title input */}
          <div className="control-group">
            <label className="control-label" htmlFor="title-input">
              Título
            </label>
            <input
              id="title-input"
              className="control-input"
              type="text"
              value={config.title}
              onChange={(e) => onConfigChange({ title: e.target.value })}
              placeholder="YOUR TITLE HERE"
            />
          </div>

          {/* Font */}
          <div className="control-group">
            <label className="control-label" htmlFor="font-select">Fuente</label>
            <select
              id="font-select"
              className="control-select"
              value={config.fontFamily}
              onChange={(e) => onConfigChange({ fontFamily: e.target.value })}
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font.value} value={font.value}>{font.label}</option>
              ))}
            </select>
          </div>

          {/* Size */}
          <div className="control-group">
            <label className="control-label" htmlFor="font-size-range">
              Tamaño
              <span className="control-range-value">{config.fontSize}px</span>
            </label>
            <input
              id="font-size-range"
              className="control-range"
              type="range"
              min={24}
              max={500}
              value={config.fontSize}
              onChange={(e) => onConfigChange({ fontSize: Number(e.target.value) })}
            />
          </div>

          {/* Colors */}
          <div className="control-group">
            <label className="control-label">Color relleho / Contorno</label>
            <div className="control-color-row">
              <div className="color-picker-wrap">
                <input
                  className="control-color"
                  type="color"
                  value={config.fontColor}
                  onChange={(e) => onConfigChange({ fontColor: e.target.value })}
                  aria-label="Text fill color"
                />
                <span className="color-label">Relleno</span>
              </div>
              <div className="color-picker-wrap">
                <input
                  className="control-color"
                  type="color"
                  value={config.strokeColor}
                  onChange={(e) => onConfigChange({ strokeColor: e.target.value })}
                  aria-label="Text stroke color"
                />
                <span className="color-label">Contorno</span>
              </div>
            </div>
          </div>

          {/* Stroke Width */}
          <div className="control-group">
            <label className="control-label" htmlFor="stroke-width-range">
              Grosor Contorno
              <span className="control-range-value">{config.strokeWidth}px</span>
            </label>
            <input
              id="stroke-width-range"
              className="control-range"
              type="range"
              min={0}
              max={15}
              value={config.strokeWidth}
              onChange={(e) => onConfigChange({ strokeWidth: Number(e.target.value) })}
            />
          </div>

          <p className="panel-hint" style={{ marginTop: '12px' }}>
            💡 Tip: Haz click en el texto del canvas para seleccionarlo y arrastrarlo. Doble-click para editar.
          </p>
        </div>
      )}

      {/* ── Tab: Background ──────────────────────────────────── */}
      {tab === "background" && (
        <div className="panel-content">
          <div className="control-group">
            <label className="control-label" htmlFor="blur-range">
              Desenfoque
              <span className="control-range-value">{config.blurRadius}px</span>
            </label>
            <input
              id="blur-range"
              className="control-range"
              type="range"
              min={0}
              max={30}
              value={config.blurRadius}
              onChange={(e) => onConfigChange({ blurRadius: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <label className="control-label" htmlFor="brightness-range">
              Brillo
              <span className="control-range-value">{Math.round(config.brightness * 100)}%</span>
            </label>
            <input
              id="brightness-range"
              className="control-range"
              type="range"
              min={10}
              max={100}
              value={Math.round(config.brightness * 100)}
              onChange={(e) => onConfigChange({ brightness: Number(e.target.value) / 100 })}
            />
          </div>

          <div className="control-group" style={{ marginTop: '24px' }}>
            <button
              className="btn btn-outline btn-sm"
              style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#ef4444' }}
              onClick={onRestore}
            >
              🔄 Restaurar Original
            </button>
          </div>

          <p className="panel-hint" style={{ marginTop: '12px' }}>
            💡 Reduce el brillo para que el personaje resalte más sobre el fondo.
          </p>
        </div>
      )}
    </div>
  );
}

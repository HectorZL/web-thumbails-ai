/**
 * HistoryPanel — Shows previously saved thumbnails from localStorage.
 * Allows downloading and deleting individual items.
 */

"use client";

import { ThumbnailHistoryItem } from "@/types/thumbnail.types";

interface HistoryPanelProps {
  items: ThumbnailHistoryItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.click();
}

export default function HistoryPanel({
  items,
  onRemove,
  onClear,
}: HistoryPanelProps) {
  return (
    <div className="glass-card">
      <h3 className="card-title">
        📜 History
        {items.length > 0 && (
          <span style={{ float: "right", fontWeight: 400 }}>
            {items.length} saved
          </span>
        )}
      </h3>

      <div className="history-grid">
        {items.length === 0 ? (
          <p className="history-empty">
            No thumbnails saved yet.
            <br />
            Create one and click &quot;Save to History&quot;
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="history-item"
              onClick={() =>
                downloadDataUrl(
                  item.dataUrl,
                  `thumbnail-${item.title || "untitled"}.png`
                )
              }
              title={`${item.title || "Untitled"} — ${new Date(
                item.createdAt
              ).toLocaleDateString()} — Click to download`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.dataUrl} alt={item.title || "Thumbnail"} />
              <button
                className="history-item-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(item.id);
                }}
                aria-label={`Delete ${item.title || "thumbnail"}`}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {items.length > 0 && (
        <button
          id="clear-history-btn"
          className="btn btn-danger"
          onClick={onClear}
          style={{ marginTop: "12px" }}
        >
          🗑️ Clear All History
        </button>
      )}
    </div>
  );
}

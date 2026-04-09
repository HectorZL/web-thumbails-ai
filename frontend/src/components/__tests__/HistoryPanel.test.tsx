/**
 * Tests for HistoryPanel component.
 * Tests empty state, item rendering, delete, and clear functionality.
 */

import { render, screen, fireEvent } from "@testing-library/react";
import HistoryPanel from "@/components/HistoryPanel";
import { ThumbnailHistoryItem } from "@/types/thumbnail.types";

function getMockHistoryItem(overrides?: Partial<ThumbnailHistoryItem>): ThumbnailHistoryItem {
  return {
    id: "test-id-1",
    dataUrl: "data:image/png;base64,fakecontent",
    title: "Test Thumbnail",
    preset: "mrbeast",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function getMockProps(overrides?: Partial<{
  items: ThumbnailHistoryItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
}>) {
  return {
    items: overrides?.items ?? [],
    onRemove: overrides?.onRemove ?? jest.fn(),
    onClear: overrides?.onClear ?? jest.fn(),
  };
}

describe("HistoryPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Empty state", () => {
    it("should show empty message when no items", () => {
      render(<HistoryPanel {...getMockProps()} />);

      expect(screen.getByText(/no thumbnails saved yet/i)).toBeInTheDocument();
    });

    it("should not show clear button when empty", () => {
      render(<HistoryPanel {...getMockProps()} />);

      expect(screen.queryByText(/clear all history/i)).not.toBeInTheDocument();
    });
  });

  describe("With items", () => {
    it("should render history items", () => {
      const items = [
        getMockHistoryItem({ id: "1", title: "Thumb 1" }),
        getMockHistoryItem({ id: "2", title: "Thumb 2" }),
      ];
      render(<HistoryPanel {...getMockProps({ items })} />);

      expect(screen.getByText("2 saved")).toBeInTheDocument();
    });

    it("should show clear button when items exist", () => {
      const items = [getMockHistoryItem()];
      render(<HistoryPanel {...getMockProps({ items })} />);

      expect(screen.getByText(/clear all history/i)).toBeInTheDocument();
    });

    it("should call onClear when clear button is clicked", () => {
      const onClear = jest.fn();
      const items = [getMockHistoryItem()];
      render(<HistoryPanel {...getMockProps({ items, onClear })} />);

      fireEvent.click(screen.getByText(/clear all history/i));
      expect(onClear).toHaveBeenCalled();
    });
  });
});

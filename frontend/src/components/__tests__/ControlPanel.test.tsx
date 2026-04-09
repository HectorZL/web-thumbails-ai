/**
 * Tests for ControlPanel component.
 * Tests preset selection, control inputs, and button states.
 */

import { render, screen, fireEvent } from "@testing-library/react";
import ControlPanel from "@/components/ControlPanel";
import { CanvasConfig } from "@/types/thumbnail.types";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "@/lib/constants";
import { STYLE_PRESETS } from "@/lib/presets";

function getMockConfig(overrides?: Partial<CanvasConfig>): CanvasConfig {
  return {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    title: "TEST TITLE",
    fontFamily: "Anton",
    fontSize: 80,
    fontColor: "#FFFFFF",
    strokeColor: "#000000",
    strokeWidth: 3,
    blurRadius: 10,
    brightness: 0.5,
    ...overrides,
  };
}

function getMockControlPanelProps(overrides?: Partial<{
  config: CanvasConfig;
  activePreset: string;
  isReady: boolean;
  onConfigChange: (u: Partial<CanvasConfig>) => void;
  onPresetSelect: () => void;
  onDownload: () => void;
  onSaveToHistory: () => void;
}>) {
  return {
    config: overrides?.config ?? getMockConfig(),
    activePreset: overrides?.activePreset ?? "mrbeast",
    isReady: overrides?.isReady ?? false,
    onConfigChange: overrides?.onConfigChange ?? jest.fn(),
    onPresetSelect: overrides?.onPresetSelect ?? jest.fn(),
    onDownload: overrides?.onDownload ?? jest.fn(),
    onSaveToHistory: overrides?.onSaveToHistory ?? jest.fn(),
  };
}

describe("ControlPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Presets", () => {
    it("should render all style presets", () => {
      const props = getMockControlPanelProps();
      render(<ControlPanel {...props} />);

      STYLE_PRESETS.forEach((preset) => {
        expect(screen.getByText(preset.name)).toBeInTheDocument();
      });
    });

    it("should highlight the active preset", () => {
      const props = getMockControlPanelProps({ activePreset: "cyberpunk" });
      render(<ControlPanel {...props} />);

      const activeBtn = document.getElementById("preset-cyberpunk");
      expect(activeBtn?.classList.contains("active")).toBe(true);
    });
  });

  describe("Text Controls", () => {
    it("should render title input with current value", () => {
      const props = getMockControlPanelProps();
      render(<ControlPanel {...props} />);

      const input = screen.getByLabelText(/title/i) as HTMLInputElement;
      expect(input.value).toBe("TEST TITLE");
    });

    it("should call onConfigChange when title changes", () => {
      const onConfigChange = jest.fn();
      const props = getMockControlPanelProps({ onConfigChange });
      render(<ControlPanel {...props} />);

      const input = screen.getByLabelText(/title/i);
      fireEvent.change(input, { target: { value: "NEW TITLE" } });

      expect(onConfigChange).toHaveBeenCalledWith({ title: "NEW TITLE" });
    });

    it("should render font selector", () => {
      const props = getMockControlPanelProps();
      render(<ControlPanel {...props} />);

      expect(screen.getByLabelText(/font family/i)).toBeInTheDocument();
    });
  });

  describe("Action Buttons", () => {
    it("should disable download when not ready", () => {
      const props = getMockControlPanelProps({ isReady: false });
      render(<ControlPanel {...props} />);

      expect(screen.getByText(/download png/i).closest("button")).toBeDisabled();
    });

    it("should enable download when ready", () => {
      const props = getMockControlPanelProps({ isReady: true });
      render(<ControlPanel {...props} />);

      expect(screen.getByText(/download png/i).closest("button")).not.toBeDisabled();
    });

    it("should call onDownload when clicked", () => {
      const onDownload = jest.fn();
      const props = getMockControlPanelProps({ isReady: true, onDownload });
      render(<ControlPanel {...props} />);

      fireEvent.click(screen.getByText(/download png/i));
      expect(onDownload).toHaveBeenCalled();
    });
  });
});

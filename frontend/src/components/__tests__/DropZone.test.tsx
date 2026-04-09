/**
 * Tests for DropZone component.
 * Tests rendering states, drag interactions, and file selection.
 */

import { render, screen, fireEvent } from "@testing-library/react";
import DropZone from "@/components/DropZone";
import { ProcessingStatus } from "@/types/thumbnail.types";

// Factory for DropZone props
function getMockDropZoneProps(overrides?: {
  status?: ProcessingStatus;
  onFileSelected?: (file: File) => void;
}) {
  return {
    onFileSelected: overrides?.onFileSelected ?? jest.fn(),
    status: overrides?.status ?? ("idle" as ProcessingStatus),
  };
}

describe("DropZone", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("should render idle state with upload instructions", () => {
      const props = getMockDropZoneProps();
      render(<DropZone {...props} />);

      expect(screen.getByText(/drag & drop your screenshot here/i)).toBeInTheDocument();
      expect(screen.getByText(/click here/i)).toBeInTheDocument();
    });

    it("should render processing state", () => {
      const props = getMockDropZoneProps({ status: "processing" });
      render(<DropZone {...props} />);

      expect(screen.getByText(/ai is processing your image/i)).toBeInTheDocument();
    });

    it("should render ready state", () => {
      const props = getMockDropZoneProps({ status: "ready" });
      render(<DropZone {...props} />);

      expect(screen.getByText(/thumbnail ready/i)).toBeInTheDocument();
    });

    it("should render error state", () => {
      const props = getMockDropZoneProps({ status: "error" });
      render(<DropZone {...props} />);

      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    });
  });

  describe("User interactions", () => {
    it("should call onFileSelected when a file is dropped", () => {
      const onFileSelected = jest.fn();
      const props = getMockDropZoneProps({ onFileSelected });
      render(<DropZone {...props} />);

      const dropzone = screen.getByRole("button");
      const file = new File(["test"], "test.png", { type: "image/png" });

      fireEvent.drop(dropzone, {
        dataTransfer: { files: [file] },
      });

      expect(onFileSelected).toHaveBeenCalledWith(file);
    });

    it("should not trigger for non-image files", () => {
      const onFileSelected = jest.fn();
      const props = getMockDropZoneProps({ onFileSelected });
      render(<DropZone {...props} />);

      const dropzone = screen.getByRole("button");
      const file = new File(["test"], "test.txt", { type: "text/plain" });

      fireEvent.drop(dropzone, {
        dataTransfer: { files: [file] },
      });

      expect(onFileSelected).not.toHaveBeenCalled();
    });

    it("should call onFileSelected when file input changes", () => {
      const onFileSelected = jest.fn();
      const props = getMockDropZoneProps({ onFileSelected });
      render(<DropZone {...props} />);

      const input = screen.getByTestId("file-input");
      const file = new File(["test"], "screenshot.png", { type: "image/png" });

      fireEvent.change(input, { target: { files: [file] } });

      expect(onFileSelected).toHaveBeenCalledWith(file);
    });
  });

  describe("Accessibility", () => {
    it("should have correct ARIA label", () => {
      const props = getMockDropZoneProps();
      render(<DropZone {...props} />);

      expect(screen.getByRole("button")).toHaveAttribute(
        "aria-label",
        "Upload image area"
      );
    });

    it("should be keyboard focusable", () => {
      const props = getMockDropZoneProps();
      render(<DropZone {...props} />);

      expect(screen.getByRole("button")).toHaveAttribute("tabIndex", "0");
    });
  });
});

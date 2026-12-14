import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PhotoCropperModal } from "@/components/auth/PhotoCropperModal";

describe("PhotoCropperModal", () => {
  const originalImage = globalThis.Image;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalToDataUrl = HTMLCanvasElement.prototype.toDataURL;

  afterEach(() => {
    globalThis.Image = originalImage;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    HTMLCanvasElement.prototype.toDataURL = originalToDataUrl;
    vi.restoreAllMocks();
  });

  function setupCanvasAndImageMocks() {
    const fillRect = vi.fn();
    const drawImage = vi.fn();
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      fillStyle: "",
      fillRect,
      drawImage,
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.toDataURL = vi
      .fn()
      .mockReturnValue("data:image/jpeg;base64,/9j/4AAQSkZJRg==");

    class MockImage {
      width = 800;
      height = 600;
      naturalWidth = 800;
      naturalHeight = 600;
      complete = true;
      onload: (() => void) | null = null;
      private _src = "";
      get src() {
        return this._src;
      }
      set src(val: string) {
        this._src = val;
        this.onload?.();
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;
    return { fillRect, drawImage };
  }

  it("supports drag-to-pan, zoom buttons, zoom slider, mouse wheel, reset, and exporting cropped image", () => {
    const { drawImage } = setupCanvasAndImageMocks();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <PhotoCropperModal
        imageSrc="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );

    // Initial zoom is 100%
    expect(screen.getByTestId("crop-zoom-value")).toHaveTextContent("100%");
    expect(screen.getByText(/Drag to reposition/i)).toBeInTheDocument();

    // Zoom in button increases percentage from 100% to 115%
    fireEvent.click(screen.getByRole("button", { name: /Zoom in/i }));
    expect(screen.getByTestId("crop-zoom-value")).toHaveTextContent("115%");

    // Range slider updates zoom level cleanly
    const slider = screen.getByRole("slider", { name: /Zoom level/i });
    fireEvent.change(slider, { target: { value: "2" } });
    expect(screen.getByTestId("crop-zoom-value")).toHaveTextContent("200%");

    // Pointer drag + wheel zoom update drawImage calls without errors
    const viewport = screen.getByRole("application", { name: /Interactive photo crop area/i });
    vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      width: 288,
      height: 288,
      top: 0,
      left: 0,
      right: 288,
      bottom: 288,
      toJSON: () => ({}),
    });

    const drawsBeforeDrag = drawImage.mock.calls.length;
    fireEvent.pointerDown(viewport, { pointerId: 1, button: 0, pointerType: "mouse", clientX: 140, clientY: 140 });
    fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 164, clientY: 116 });
    fireEvent.pointerUp(viewport, { pointerId: 1 });
    expect(drawImage.mock.calls.length).toBeGreaterThan(drawsBeforeDrag);

    // Wheel scroll up zooms in further
    fireEvent.wheel(viewport, { deltaY: -120 });
    expect(screen.getByTestId("crop-zoom-value")).toHaveTextContent("212%");

    // Reset returns to 100%
    fireEvent.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.getByTestId("crop-zoom-value")).toHaveTextContent("100%");

    // Confirm invokes onConfirm with cropped JPEG data URL
    fireEvent.click(screen.getByRole("button", { name: /Use Photograph/i }));
    expect(onConfirm).toHaveBeenCalledWith("data:image/jpeg;base64,/9j/4AAQSkZJRg==");
  });
});

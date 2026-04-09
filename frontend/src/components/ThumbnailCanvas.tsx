/**
 * ThumbnailCanvas — Fabric.js canvas with CSS-transform responsive scaling.
 * 
 * Strategy: Fabric always runs at full 1280×720 logical resolution.
 * We apply a CSS `transform: scale()` to the inner div.
 */

"use client";

import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle, useState } from "react";
import { Canvas, FabricImage, Textbox, FabricObject, Shadow, filters, Control, TPointerEvent, Transform } from "fabric";
import { CanvasConfig } from "@/types/thumbnail.types";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "@/lib/constants";

interface ThumbnailCanvasProps {
  backgroundSrc: string | null;
  subjectSrc:    string | null;
  logoSrc:       string | null;
  config:        CanvasConfig;
  onTitleChange: (title: string) => void;
}

export interface ThumbnailCanvasHandle {
  exportPng: () => string | null;
  reset:     () => void;
}

const ThumbnailCanvas = forwardRef<ThumbnailCanvasHandle, ThumbnailCanvasProps>(
  function ThumbnailCanvas({ backgroundSrc, subjectSrc, logoSrc, config, onTitleChange }, ref) {
    const wrapperRef   = useRef<HTMLDivElement>(null);
    const innerRef     = useRef<HTMLDivElement>(null);
    const canvasElRef  = useRef<HTMLCanvasElement>(null);

    const fabricRef    = useRef<Canvas | null>(null);
    const initDoneRef  = useRef(false);

    const bgObjRef      = useRef<FabricImage | null>(null);
    const vignetteRef   = useRef<FabricImage | null>(null);
    const textObjRef    = useRef<Textbox | null>(null);
    const logoObjRef    = useRef<FabricImage | null>(null);
    const subjectObjRef = useRef<FabricImage | null>(null);

    const [scale, setScale] = useState(1);
    
    // Using a ref for the control to avoid scope issues in different effects
    const deleteControlRef = useRef<Control | null>(null);

    // ── Layer ordering ────────────────────────────────────────────────────────
    const reorderLayers = useCallback((fc: Canvas) => {
      const order: FabricObject[] = [];
      if (bgObjRef.current)      order.push(bgObjRef.current);
      if (vignetteRef.current)   order.push(vignetteRef.current);
      if (textObjRef.current)    order.push(textObjRef.current);
      if (logoObjRef.current)    order.push(logoObjRef.current);
      if (subjectObjRef.current) order.push(subjectObjRef.current);

      // Remove all and add in order to ensure stack is correct
      order.forEach(obj => { if (fc.getObjects().includes(obj)) fc.remove(obj); });
      order.forEach(obj => fc.add(obj));
    }, []);

    // ── Initialize Fabric & Setup Controls ────────────────────────────────────
    useEffect(() => {
      if (initDoneRef.current || !canvasElRef.current) return;
      initDoneRef.current = true;

      const fc = new Canvas(canvasElRef.current, {
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        backgroundColor: "#0a0a0f",
        preserveObjectStacking: true,
        selection: true,
      });
      fabricRef.current = fc;

      // ── Custom "X" Control Logic ───────────────────────────────────────────
      const deleteObject = (eventData: TPointerEvent, transform: Transform) => {
        const target = transform.target;
        const canvas = target.canvas;
        if (!canvas) return false;

        if (target === textObjRef.current) {
          canvas.remove(target);
          textObjRef.current = null;
          onTitleChange("");
        } else if (target === logoObjRef.current) {
          canvas.remove(target);
          logoObjRef.current = null;
        } else {
          canvas.remove(target);
        }

        canvas.discardActiveObject();
        canvas.requestRenderAll();
        return true;
      };

      const renderIcon = (ctx: CanvasRenderingContext2D, left: number, top: number, styleOverride: any, fabricObject: FabricObject) => {
        const deleteIcon = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='red' width='24px' height='24px'><path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'/></svg>";
        const img = new Image();
        img.src = deleteIcon;
        const size = 24 / (fabricObject.canvas?.getZoom() || 1);
        ctx.save();
        ctx.translate(left, top);
        ctx.rotate(fabricObject.angle ? (fabricObject.angle * Math.PI) / 180 : 0);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
      };

      deleteControlRef.current = new Control({
        x: 0.5,
        y: -0.5,
        offsetY: -16,
        offsetX: 16,
        cursorStyle: "pointer",
        mouseUpHandler: deleteObject,
        render: renderIcon,
      });

      // ── Scaling logic (CSS Transform) ──────────────────────────────────────
      const computeScale = () => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;
        const { width: w, height: h } = wrapper.getBoundingClientRect();
        if (w > 0 && h > 0) {
          setScale(Math.min(w / CANVAS_WIDTH, h / CANVAS_HEIGHT));
        }
      };

      const ro = new ResizeObserver(computeScale);
      if (wrapperRef.current) ro.observe(wrapperRef.current);
      computeScale();

      // ── Key Listener ───────────────────────────────────────────────────────
      const handleKeyDown = (e: KeyboardEvent) => {
        const canvas = fabricRef.current;
        if (!canvas) return;
        const active = canvas.getActiveObject();
        if (active && (e.key === "Delete" || e.key === "Backspace")) {
          if (active instanceof Textbox && active.isEditing) return;
          if (active === textObjRef.current) {
            canvas.remove(active);
            textObjRef.current = null;
            onTitleChange("");
          } else if (active === logoObjRef.current) {
            canvas.remove(active);
            logoObjRef.current = null;
          }
          canvas.renderAll();
        }
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        ro.disconnect();
        fc.dispose();
        fabricRef.current    = null;
        initDoneRef.current  = false;
        bgObjRef.current     = null;
        vignetteRef.current  = null;
        textObjRef.current   = null;
        logoObjRef.current   = null;
        subjectObjRef.current = null;
      };
    }, [onTitleChange]);

    // ── Background image effect ──────────────────────────────────────────────
    useEffect(() => {
      if (!backgroundSrc) return;
      const fc = fabricRef.current;
      if (!fc) return;

      const img = new Image();
      img.onload = () => {
        if (bgObjRef.current)    { fc.remove(bgObjRef.current);    bgObjRef.current    = null; }
        if (vignetteRef.current) { fc.remove(vignetteRef.current); vignetteRef.current = null; }

        const fabricBg = new FabricImage(img, { selectable: false, evented: false });
        const sx = CANVAS_WIDTH  / img.width;
        const sy = CANVAS_HEIGHT / img.height;
        const s  = Math.max(sx, sy);
        fabricBg.set({
          scaleX: s, scaleY: s,
          left: (CANVAS_WIDTH  - img.width  * s) / 2,
          top:  (CANVAS_HEIGHT - img.height * s) / 2,
        });

        const activeFilters = [];
        if (config.blurRadius > 0) activeFilters.push(new filters.Blur({ blur: config.blurRadius / 100 }));
        if (config.brightness < 1) activeFilters.push(new filters.Brightness({ brightness: config.brightness - 1 }));
        fabricBg.filters = activeFilters;
        fabricBg.applyFilters();
        bgObjRef.current = fabricBg;

        // Vignette
        const vc = document.createElement("canvas");
        vc.width = CANVAS_WIDTH; vc.height = CANVAS_HEIGHT;
        const vctx = vc.getContext("2d")!;
        const grad = vctx.createRadialGradient(CANVAS_WIDTH * 0.6, CANVAS_HEIGHT * 0.5, 50, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.5, CANVAS_WIDTH * 0.75);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(0.5, "rgba(0,0,0,0.25)");
        grad.addColorStop(1, "rgba(0,0,0,0.8)");
        vctx.fillStyle = grad; vctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        vignetteRef.current = new FabricImage(vc, { selectable: false, evented: false, left: 0, top: 0 });

        reorderLayers(fc);
        fc.renderAll();
      };
      img.src = `data:image/jpeg;base64,${backgroundSrc}`;
    }, [backgroundSrc, config.blurRadius, config.brightness, reorderLayers]);

    // ── Text layer effect ─────────────────────────────────────────────────────
    useEffect(() => {
      const fc = fabricRef.current;
      if (!fc) return;

      const adjustFontSizeToFit = (obj: Textbox, skipHeightCheck = false) => {
        // We want the text to fill the width but not overflow.
        // For thumbnails, we now allow much taller titles (up to 600px).
        const targetWidth = obj.width;
        let fontSize = obj.fontSize;
        
        obj.set({ fontSize });
        
        // Iterative fit down - only if it exceeds the new massive height limit or width
        // skipHeightCheck is used when the user specifically uses the slider
        const maxHeight = skipHeightCheck ? 650 : 600;
        while (fontSize > 10 && (obj.height > maxHeight || obj.getLineWidth(0) > targetWidth)) {
          fontSize -= 2;
          obj.set({ fontSize });
        }
        
        // Iterative fit up (if it's too small for the box)
        // We allow it to grow much larger now (up to 500px)
        while (fontSize < 500 && obj.getLineWidth(0) < targetWidth * 0.95 && obj.height < 550) {
          fontSize += 2;
          obj.set({ fontSize });
        }
        
        fc.renderAll();
      };

      if (!textObjRef.current) {
        const text = new Textbox(config.title || "YOUR TITLE", {
          fontFamily: config.fontFamily,
          fontSize:   config.fontSize,
          fill:       config.fontColor,
          stroke:     config.strokeColor,
          strokeWidth: config.strokeWidth,
          left:   CANVAS_WIDTH / 2,
          top:    CANVAS_HEIGHT * 0.75, // Position slightly lower than center
          width:  CANVAS_WIDTH * 0.85,
          originX: "center",
          originY: "center", // Center origin for better rotation and scaling
          textAlign: "center",
          fontWeight: "bold",
          fontStyle: "italic",
          splitByGrapheme: true,
          shadow: new Shadow({ color: "rgba(0,0,0,0.9)", blur: 12, offsetX: 4, offsetY: 4 }),
          cornerStyle: "circle", cornerColor: "#7c3aed", transparentCorners: false, borderColor: "#7c3aed",
        });

        if (deleteControlRef.current) (text as any).controls.deleteControl = deleteControlRef.current;

        // Scaling (corners) handles font size correctly
        text.on("scaling", () => {
          const scaleX = text.scaleX || 1;
          text.set({ fontSize: Math.round(text.fontSize * scaleX), width: text.width * scaleX, scaleX: 1, scaleY: 1 });
          onTitleChange(text.text || "");
        });

        // Resizing (side handles) triggers font adjustment to "fit"
        text.on("resizing", () => {
          adjustFontSizeToFit(text);
          onTitleChange(text.text || "");
        });

        text.on("changed", () => {
          adjustFontSizeToFit(text);
          onTitleChange(text.text || "");
        });
        
        textObjRef.current = text;
        fc.add(text);
        reorderLayers(fc);
        adjustFontSizeToFit(text);
      } else {
        textObjRef.current.set({
          text: config.title || "YOUR TITLE",
          fontFamily: config.fontFamily,
          fontSize: config.fontSize,
          fill: config.fontColor,
          stroke: config.strokeColor,
          strokeWidth: config.strokeWidth,
        });
        // Important: if it's the slider changing, we skip the extreme height check
        // to allow the user to force a very large font size.
        adjustFontSizeToFit(textObjRef.current, true);
      }
      fc.renderAll();
    }, [config, reorderLayers, onTitleChange]);

    // ── Logo layer effect ─────────────────────────────────────────────────────
    useEffect(() => {
      if (!logoSrc) return;
      const fc = fabricRef.current;
      if (!fc) return;

      const img = new Image();
      img.onload = () => {
        if (logoObjRef.current) { fc.remove(logoObjRef.current); logoObjRef.current = null; }
        const maxH = CANVAS_HEIGHT * 0.35;
        const s = img.height > maxH ? maxH / img.height : 1;
        const fl = new FabricImage(img, { selectable: true, hasControls: true, hasBorders: true });
        fl.set({ scaleX: s, scaleY: s, left: CANVAS_WIDTH - (img.width * s) / 2 - 60, top: 60 + (img.height * s) / 2, originX: "center", originY: "center" });
        
        if (deleteControlRef.current) (fl as any).controls.deleteControl = deleteControlRef.current;
        
        logoObjRef.current = fl;
        fc.add(fl);
        reorderLayers(fc);
        fc.setActiveObject(fl);
        fc.renderAll();
      };
      img.src = logoSrc;
    }, [logoSrc, reorderLayers]);

    // ── Subject layer effect ──────────────────────────────────────────────────
    useEffect(() => {
      if (!subjectSrc) return;
      const fc = fabricRef.current;
      if (!fc) return;

      const img = new Image();
      img.onload = () => {
        if (subjectObjRef.current) { fc.remove(subjectObjRef.current); subjectObjRef.current = null; }
        const fabricSubject = new FabricImage(img, { selectable: false, evented: false });
        const s = Math.max(CANVAS_WIDTH / img.width, CANVAS_HEIGHT / img.height);
        fabricSubject.set({ scaleX: s, scaleY: s, left: (CANVAS_WIDTH - img.width * s) / 2, top: (CANVAS_HEIGHT - img.height * s) / 2 });
        subjectObjRef.current = fabricSubject;
        fc.add(fabricSubject);
        reorderLayers(fc);
        fc.renderAll();
      };
      img.src = `data:image/png;base64,${subjectSrc}`;
    }, [subjectSrc, reorderLayers]);

    // ── Handle Export & Reset ────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
      exportPng: () => {
        const fc = fabricRef.current;
        if (!fc) return null;
        fc.discardActiveObject();
        fc.renderAll();
        return fc.toDataURL({ format: "png", quality: 1, multiplier: 1 });
      },
      reset: () => {
        const fc = fabricRef.current;
        if (!fc || !textObjRef.current) return;
        textObjRef.current.set({ left: CANVAS_WIDTH / 2, top: CANVAS_HEIGHT - 60, width: CANVAS_WIDTH * 0.7, scaleX: 1, scaleY: 1, angle: 0, originX: "center", originY: "bottom" });
        if (logoObjRef.current) {
          const img = logoObjRef.current.getElement();
          const s = img.height > (CANVAS_HEIGHT * 0.35) ? (CANVAS_HEIGHT * 0.35) / img.height : 1;
          logoObjRef.current.set({ scaleX: s, scaleY: s, angle: 0, left: CANVAS_WIDTH - (img.width * s) / 2 - 60, top: 60 + (img.height * s) / 2 });
        }
        fc.requestRenderAll();
      }
    }), []);

    const hasContent = !!(backgroundSrc || subjectSrc);

    return (
      <div className="canvas-wrapper" ref={wrapperRef}>
        {!hasContent && <div className="canvas-placeholder"><span className="canvas-placeholder-icon">🎮</span><p>Sube una imagen para comenzar</p></div>}
        <div ref={innerRef} style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left", position: "absolute", top: "50%", left: "50%", marginTop: -CANVAS_HEIGHT / 2, marginLeft: -CANVAS_WIDTH / 2, display: hasContent ? "block" : "none" }}>
          <canvas ref={canvasElRef} id="thumbnail-canvas" />
        </div>
      </div>
    );
  }
);

export default ThumbnailCanvas;

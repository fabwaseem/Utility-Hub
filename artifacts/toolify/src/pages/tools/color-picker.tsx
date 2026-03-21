import { useState, useCallback, useRef, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Upload, X, Pipette } from "lucide-react";

interface PickedColor {
  hex: string;
  r: number;
  g: number;
  b: number;
  x: number;
  y: number;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export default function ColorPicker() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [colors, setColors] = useState<PickedColor[]>([]);
  const [palette, setPalette] = useState<string[]>([]);
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const loadImage = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setColors([]);
      setPalette([]);

      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const maxW = 800;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        extractPalette(ctx, canvas.width, canvas.height);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const extractPalette = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const data = ctx.getImageData(0, 0, w, h).data;
    const colorMap: Record<string, number> = {};
    for (let i = 0; i < data.length; i += 16) {
      const r = Math.round(data[i] / 32) * 32;
      const g = Math.round(data[i + 1] / 32) * 32;
      const b = Math.round(data[i + 2] / 32) * 32;
      const hex = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
      colorMap[hex] = (colorMap[hex] || 0) + 1;
    }
    const sorted = Object.entries(colorMap).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([hex]) => hex);
    setPalette(sorted);
  };

  const pickColor = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext("2d")!;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = `#${pixel[0].toString(16).padStart(2, "0")}${pixel[1].toString(16).padStart(2, "0")}${pixel[2].toString(16).padStart(2, "0")}`;
    const color: PickedColor = { hex, r: pixel[0], g: pixel[1], b: pixel[2], x, y };
    setColors(prev => [color, ...prev].slice(0, 20));
    copyToClipboard(hex);
    toast.success(`${hex} copied`);
  }, []);

  const handleHover = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext("2d")!;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    setHoveredColor(`#${pixel[0].toString(16).padStart(2, "0")}${pixel[1].toString(16).padStart(2, "0")}${pixel[2].toString(16).padStart(2, "0")}`);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) loadImage(file);
  }, [loadImage]);

  const clear = () => { setImageSrc(null); setColors([]); setPalette([]); };

  return (
    <>
      <Navbar />
      <ToolLayout id="color-picker">
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => fileRef.current?.click()}><Upload className="w-3 h-3 mr-1" /> UPLOAD</Button>
              {imageSrc && <Button variant="outline" size="sm" onClick={clear}><X className="w-3 h-3 mr-1" /> CLEAR</Button>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { if (e.target.files?.[0]) loadImage(e.target.files[0]); }} />

            {hoveredColor && (
              <div className="flex items-center gap-3 border-2 border-border p-3">
                <div className="w-8 h-8 border border-border shrink-0" style={{ backgroundColor: hoveredColor }} />
                <span className="font-mono text-sm text-foreground">{hoveredColor}</span>
              </div>
            )}

            {palette.length > 0 && (
              <div>
                <Label>EXTRACTED PALETTE</Label>
                <div className="grid grid-cols-4 gap-1 mt-2">
                  {palette.map((hex, i) => (
                    <button key={i} onClick={() => { copyToClipboard(hex); toast.success(`${hex} copied`); }} className="aspect-square border-2 border-border hover:border-accent transition-colors relative group" style={{ backgroundColor: hex }}>
                      <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white">{hex}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {colors.length > 0 && (
              <div>
                <Label>PICKED COLORS ({colors.length})</Label>
                <div className="space-y-1 mt-2 max-h-60 overflow-y-auto">
                  {colors.map((c, i) => {
                    const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
                    return (
                      <button key={i} onClick={() => { copyToClipboard(c.hex); toast.success("Copied"); }} className="w-full flex items-center gap-3 py-1.5 group hover:bg-accent/10 transition-colors">
                        <div className="w-6 h-6 border border-border shrink-0" style={{ backgroundColor: c.hex }} />
                        <span className="font-mono text-xs text-foreground group-hover:text-accent">{c.hex}</span>
                        <span className="font-mono text-[10px] text-muted-foreground ml-auto">rgb({c.r},{c.g},{c.b})</span>
                      </button>
                    );
                  })}
                </div>
                <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => {
                  copyToClipboard(colors.map(c => c.hex).join("\n"));
                  toast.success("All colors copied");
                }}><Copy className="w-3 h-3 mr-1" /> COPY ALL</Button>
              </div>
            )}
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex items-center justify-center p-4">
            {!imageSrc ? (
              <div
                className={`border-2 border-dashed p-16 text-center cursor-pointer transition-colors w-full max-w-lg ${isDragging ? "border-accent bg-accent/10" : "border-border hover:border-accent"}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <Pipette className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Drop an image or click to browse</p>
                <p className="text-xs text-muted-foreground mt-2">Then click anywhere to pick colors</p>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[70vh] cursor-crosshair border-2 border-border"
                onClick={pickColor}
                onMouseMove={handleHover}
                tabIndex={0}
                role="img"
                aria-label="Image canvas — click anywhere to pick a color"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    const canvas = canvasRef.current;
                    if (!canvas) return;
                    const ctx = canvas.getContext("2d")!;
                    const x = Math.floor(canvas.width / 2);
                    const y = Math.floor(canvas.height / 2);
                    const pixel = ctx.getImageData(x, y, 1, 1).data;
                    const hex = `#${pixel[0].toString(16).padStart(2, "0")}${pixel[1].toString(16).padStart(2, "0")}${pixel[2].toString(16).padStart(2, "0")}`;
                    const color: PickedColor = { hex, r: pixel[0], g: pixel[1], b: pixel[2], x, y };
                    setColors(prev => [color, ...prev].slice(0, 20));
                    copyToClipboard(hex);
                    toast.success(`${hex} copied`);
                  }
                }}
              />
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

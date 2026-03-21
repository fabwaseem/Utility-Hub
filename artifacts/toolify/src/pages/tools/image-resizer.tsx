import { useState, useRef, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { downloadFile, copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, Upload, RotateCw, FlipHorizontal, FlipVertical } from "lucide-react";

type OutputFormat = "png" | "jpeg" | "webp";

interface ImageState {
  src: string;
  name: string;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  quality: number;
  format: OutputFormat;
  lockRatio: boolean;
}

const PRESETS = [
  { name: "FAVICON 16", w: 16, h: 16 },
  { name: "FAVICON 32", w: 32, h: 32 },
  { name: "ICON 64", w: 64, h: 64 },
  { name: "ICON 128", w: 128, h: 128 },
  { name: "AVATAR 256", w: 256, h: 256 },
  { name: "THUMBNAIL", w: 150, h: 150 },
  { name: "TWITTER POST", w: 1200, h: 675 },
  { name: "OG IMAGE", w: 1200, h: 630 },
  { name: "INSTAGRAM SQ", w: 1080, h: 1080 },
  { name: "INSTAGRAM STORY", w: 1080, h: 1920 },
  { name: "HD 720P", w: 1280, h: 720 },
  { name: "FULL HD", w: 1920, h: 1080 },
];

const FORMATS: OutputFormat[] = ["png", "jpeg", "webp"];

export default function ImageResizer() {
  const [img, setImg] = useState<ImageState | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadImage = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const image = new Image();
      image.onload = () => {
        setImg({
          src: e.target?.result as string,
          name: file.name.replace(/\.[^.]+$/, ""),
          width: image.naturalWidth,
          height: image.naturalHeight,
          originalWidth: image.naturalWidth,
          originalHeight: image.naturalHeight,
          rotation: 0,
          flipH: false,
          flipV: false,
          quality: 92,
          format: "png",
          lockRatio: true,
        });
      };
      image.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImage(file);
  }, [loadImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) loadImage(file);
  }, [loadImage]);

  const updateSize = useCallback((field: "width" | "height", value: number) => {
    if (!img) return;
    const v = Math.max(1, Math.min(10000, value));
    if (img.lockRatio) {
      const ratio = img.originalWidth / img.originalHeight;
      if (field === "width") {
        setImg({ ...img, width: v, height: Math.round(v / ratio) });
      } else {
        setImg({ ...img, height: v, width: Math.round(v * ratio) });
      }
    } else {
      setImg({ ...img, [field]: v });
    }
  }, [img]);

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    if (!img) return;
    setImg({ ...img, width: p.w, height: p.h, lockRatio: false });
  }, [img]);

  const processAndDownload = useCallback(() => {
    if (!img) return;
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const rad = (img.rotation * Math.PI) / 180;
      const isRotated = img.rotation === 90 || img.rotation === 270;
      const cw = isRotated ? img.height : img.width;
      const ch = isRotated ? img.width : img.height;
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d")!;
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate(rad);
      ctx.scale(img.flipH ? -1 : 1, img.flipV ? -1 : 1);
      ctx.drawImage(image, -img.width / 2, -img.height / 2, img.width, img.height);
      const mime = img.format === "jpeg" ? "image/jpeg" : img.format === "webp" ? "image/webp" : "image/png";
      const q = img.format === "png" ? undefined : img.quality / 100;
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${img.name}-${img.width}x${img.height}.${img.format}`;
          a.click();
          URL.revokeObjectURL(url);
          toast.success("Image downloaded");
        }
      }, mime, q);
    };
    image.src = img.src;
  }, [img]);

  const sizeInfo = useMemo(() => {
    if (!img) return null;
    const scale = ((img.width * img.height) / (img.originalWidth * img.originalHeight) * 100).toFixed(1);
    return { scale, megapixels: ((img.width * img.height) / 1_000_000).toFixed(2) };
  }, [img]);

  return (
    <>
      <Navbar />
      <ToolLayout id="image-resizer">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>IMAGE SOURCE</Label>
              <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              <div
                onClick={() => inputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="mt-1 border-2 border-dashed border-border p-6 text-center cursor-pointer hover:border-accent transition-colors"
              >
                <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">DROP IMAGE OR CLICK TO UPLOAD</p>
              </div>
            </div>

            {img && (
              <>
                <div>
                  <Label>ORIGINAL — {img.originalWidth}×{img.originalHeight}</Label>
                  <div className="flex gap-1 mt-1">
                    <div className="flex-1">
                      <Label className="text-[8px]">WIDTH</Label>
                      <input type="number" value={img.width} onChange={(e) => updateSize("width", parseInt(e.target.value) || 1)} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
                    </div>
                    <div className="flex-1">
                      <Label className="text-[8px]">HEIGHT</Label>
                      <input type="number" value={img.height} onChange={(e) => updateSize("height", parseInt(e.target.value) || 1)} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
                    </div>
                  </div>
                </div>

                <div>
                  <Label>LOCK ASPECT RATIO</Label>
                  <button onClick={() => setImg({ ...img, lockRatio: !img.lockRatio })} aria-pressed={img.lockRatio} className={`mt-1 border-2 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${img.lockRatio ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                    {img.lockRatio ? "LOCKED" : "UNLOCKED"}
                  </button>
                </div>

                <div>
                  <Label>TRANSFORMS</Label>
                  <div className="flex gap-1 mt-1">
                    <button onClick={() => setImg({ ...img, rotation: (img.rotation + 90) % 360 })} className="border-2 border-border p-2 text-muted-foreground hover:border-accent transition-colors" aria-label="Rotate 90°"><RotateCw className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setImg({ ...img, flipH: !img.flipH })} aria-pressed={img.flipH} className={`border-2 p-2 transition-colors ${img.flipH ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-label="Flip horizontal"><FlipHorizontal className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setImg({ ...img, flipV: !img.flipV })} aria-pressed={img.flipV} className={`border-2 p-2 transition-colors ${img.flipV ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-label="Flip vertical"><FlipVertical className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                <div>
                  <Label>OUTPUT FORMAT</Label>
                  <div className="flex gap-1 mt-1">
                    {FORMATS.map((f) => (
                      <button key={f} onClick={() => setImg({ ...img, format: f })} aria-pressed={img.format === f} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${img.format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                    ))}
                  </div>
                </div>

                {img.format !== "png" && (
                  <div>
                    <Label>QUALITY — {img.quality}%</Label>
                    <input type="range" min={10} max={100} step={1} value={img.quality} onChange={(e) => setImg({ ...img, quality: parseInt(e.target.value) })} className="w-full mt-1 accent-[hsl(var(--accent))]" />
                  </div>
                )}

                <div>
                  <Label>SIZE PRESETS</Label>
                  <div className="grid grid-cols-3 gap-1 mt-1">
                    {PRESETS.map((p) => (
                      <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-1">
                  <Button onClick={processAndDownload} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
                  <Button variant="outline" onClick={() => setImg({ ...img, width: img.originalWidth, height: img.originalHeight, rotation: 0, flipH: false, flipV: false, quality: 92, format: "png", lockRatio: true })}><RotateCcw className="w-3.5 h-3.5" /></Button>
                </div>
              </>
            )}
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>PREVIEW</Label>
              {sizeInfo && (
                <span className="text-[9px] font-mono text-muted-foreground">{img?.width}×{img?.height} • {sizeInfo.scale}% SCALE • {sizeInfo.megapixels} MP</span>
              )}
            </div>
            <div className="flex-1 border-2 border-border flex items-center justify-center overflow-hidden bg-[repeating-conic-gradient(#27272A_0%_25%,transparent_0%_50%)_0_0/20px_20px]">
              {img ? (
                <img
                  src={img.src}
                  alt="Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    width: Math.min(img.width, 800),
                    height: "auto",
                    transform: `rotate(${img.rotation}deg) scaleX(${img.flipH ? -1 : 1}) scaleY(${img.flipV ? -1 : 1})`,
                    imageRendering: img.width < img.originalWidth ? "auto" : "pixelated",
                  }}
                />
              ) : (
                <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">UPLOAD AN IMAGE TO START</p>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

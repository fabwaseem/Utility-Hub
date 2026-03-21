import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, ArrowLeftRight } from "lucide-react";

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

interface Ratio { name: string; w: number; h: number; desc: string; }

const COMMON_RATIOS: Ratio[] = [
  { name: "1:1", w: 1, h: 1, desc: "Square — Instagram, profile pics" },
  { name: "4:3", w: 4, h: 3, desc: "Classic TV, iPad" },
  { name: "3:2", w: 3, h: 2, desc: "35mm film, DSLR photos" },
  { name: "16:9", w: 16, h: 9, desc: "Widescreen, YouTube, 1080p" },
  { name: "16:10", w: 16, h: 10, desc: "MacBook display" },
  { name: "21:9", w: 21, h: 9, desc: "Ultra-widescreen cinema" },
  { name: "9:16", w: 9, h: 16, desc: "Stories, TikTok, Reels" },
  { name: "4:5", w: 4, h: 5, desc: "Instagram portrait" },
  { name: "2:3", w: 2, h: 3, desc: "Pinterest pin" },
  { name: "3:1", w: 3, h: 1, desc: "Twitter header, panorama" },
  { name: "2:1", w: 2, h: 1, desc: "Univisium, 18:9 mobile" },
  { name: "1.85:1", w: 185, h: 100, desc: "US widescreen cinema" },
];

const DEVICE_PRESETS = [
  { name: "iPhone 15", w: 1179, h: 2556 },
  { name: "iPad Pro 11", w: 2388, h: 1668 },
  { name: "MacBook Pro 14", w: 3024, h: 1964 },
  { name: "4K UHD", w: 3840, h: 2160 },
  { name: "1080p FHD", w: 1920, h: 1080 },
  { name: "720p HD", w: 1280, h: 720 },
  { name: "Instagram Post", w: 1080, h: 1080 },
  { name: "Twitter Post", w: 1200, h: 675 },
  { name: "Facebook Cover", w: 820, h: 312 },
  { name: "YouTube Thumb", w: 1280, h: 720 },
  { name: "OG Image", w: 1200, h: 630 },
  { name: "Favicon", w: 512, h: 512 },
];

export default function AspectRatio() {
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [lockRatio, setLockRatio] = useState(false);
  const [lockedRatio, setLockedRatio] = useState(16 / 9);

  const ratio = useMemo(() => {
    if (!width || !height) return { str: "—", decimal: 0, percentage: "0%" };
    const g = gcd(width, height);
    const rw = width / g;
    const rh = height / g;
    const decimal = width / height;
    return {
      str: `${rw}:${rh}`,
      decimal: decimal,
      percentage: `${(height / width * 100).toFixed(2)}%`,
    };
  }, [width, height]);

  const swap = () => { setWidth(height); setHeight(width); };

  const setFromRatio = (rw: number, rh: number) => {
    const baseWidth = 1920;
    setWidth(baseWidth);
    setHeight(Math.round(baseWidth * (rh / rw)));
    setLockedRatio(rw / rh);
  };

  const setFromDevice = (w: number, h: number) => {
    setWidth(w);
    setHeight(h);
  };

  const handleWidthChange = (w: number) => {
    setWidth(w);
    if (lockRatio && w > 0) setHeight(Math.round(w / lockedRatio));
  };

  const handleHeightChange = (h: number) => {
    setHeight(h);
    if (lockRatio && h > 0) setWidth(Math.round(h * lockedRatio));
  };

  const toggleLock = () => {
    if (!lockRatio && width > 0 && height > 0) {
      setLockedRatio(width / height);
    }
    setLockRatio(!lockRatio);
  };

  const css = `aspect-ratio: ${width} / ${height};`;
  const cssPadding = `padding-bottom: ${ratio.percentage}; /* ${ratio.str} */`;
  const tailwindClass = `aspect-[${width}/${height}]`;

  return (
    <>
      <Navbar />
      <ToolLayout id="aspect-ratio">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => { setWidth(1920); setHeight(1080); setLockRatio(false); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="border-2 border-accent p-4 text-center">
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">ASPECT RATIO</div>
              <div className="text-4xl font-bold font-mono text-accent tracking-wider">{ratio.str}</div>
              <div className="text-sm font-mono text-muted-foreground mt-1">{ratio.decimal.toFixed(4)} ({ratio.percentage})</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>WIDTH</Label>
                <Input type="number" value={width} onChange={e => handleWidthChange(+e.target.value)} className="mt-1 font-mono" min={1} />
              </div>
              <div>
                <Label>HEIGHT</Label>
                <Input type="number" value={height} onChange={e => handleHeightChange(+e.target.value)} className="mt-1 font-mono" min={1} />
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={swap}><ArrowLeftRight className="w-3 h-3 mr-1" /> SWAP</Button>
              <Button variant={lockRatio ? "default" : "outline"} size="sm" className="flex-1" onClick={toggleLock}>{lockRatio ? "LOCKED" : "LOCK RATIO"}</Button>
            </div>

            <div>
              <Label>COMMON RATIOS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {COMMON_RATIOS.map(r => (
                  <button key={r.name} onClick={() => setFromRatio(r.w, r.h)} className={`border-2 border-border px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-accent hover:text-accent-foreground hover:border-accent ${ratio.str === r.name ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground"}`}>{r.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>DEVICE PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {DEVICE_PRESETS.map(d => (
                  <button key={d.name} onClick={() => setFromDevice(d.w, d.h)} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{d.name}</button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <pre className="bg-muted border-2 border-border p-3 text-xs font-mono">{css}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
              <div className="relative">
                <pre className="bg-muted border-2 border-border p-3 text-xs font-mono">{tailwindClass}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy Tailwind" className="absolute top-1 right-1" onClick={() => { copyToClipboard(tailwindClass); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col items-center justify-center p-8">
            <div className="border-2 border-accent/40 bg-accent/5 flex items-center justify-center" style={{
              width: "100%",
              maxWidth: "500px",
              aspectRatio: `${width} / ${height}`,
              maxHeight: "400px",
            }}>
              <div className="text-center">
                <div className="text-3xl font-bold font-mono text-accent">{width} × {height}</div>
                <div className="text-sm font-bold uppercase tracking-widest text-muted-foreground mt-2">{ratio.str}</div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-6 gap-3">
              {COMMON_RATIOS.slice(0, 6).map(r => (
                <button key={r.name} onClick={() => setFromRatio(r.w, r.h)} className="text-center group">
                  <div className="w-full border border-border/40 bg-accent/5 mx-auto mb-1" style={{ aspectRatio: `${r.w}/${r.h}`, maxHeight: "40px", minWidth: "20px" }} />
                  <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-accent transition-colors">{r.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Minus } from "lucide-react";

interface PlaceholderState {
  width: number;
  height: number;
  bg: string;
  fg: string;
  text: string;
  format: string;
  count: number;
}

const DEFAULT: PlaceholderState = {
  width: 400, height: 300, bg: "27272A", fg: "A1A1AA", text: "", format: "png", count: 1,
};

const SIZE_PRESETS = [
  { name: "THUMBNAIL", w: 150, h: 150 },
  { name: "AVATAR", w: 80, h: 80 },
  { name: "CARD", w: 400, h: 300 },
  { name: "HERO", w: 1200, h: 600 },
  { name: "OG IMAGE", w: 1200, h: 630 },
  { name: "BANNER", w: 728, h: 90 },
  { name: "SQUARE", w: 500, h: 500 },
  { name: "16:9", w: 1920, h: 1080 },
  { name: "ICON SM", w: 32, h: 32 },
  { name: "ICON MD", w: 64, h: 64 },
  { name: "ICON LG", w: 128, h: 128 },
  { name: "MOBILE", w: 375, h: 812 },
];

const COLOR_PRESETS = [
  { name: "DARK", bg: "09090B", fg: "FAFAFA" },
  { name: "LIGHT", bg: "F5F5F5", fg: "404040" },
  { name: "ACCENT", bg: "DFE104", fg: "09090B" },
  { name: "BLUE", bg: "3B82F6", fg: "FFFFFF" },
  { name: "RED", bg: "EF4444", fg: "FFFFFF" },
  { name: "GREEN", bg: "22C55E", fg: "FFFFFF" },
  { name: "PURPLE", bg: "8B5CF6", fg: "FFFFFF" },
  { name: "MUTED", bg: "27272A", fg: "A1A1AA" },
];

function escapeSvgText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function generateSvgPlaceholder(w: number, h: number, bg: string, fg: string, text: string): string {
  const displayText = escapeSvgText(text || `${w}×${h}`);
  const safeBg = bg.replace(/[^a-fA-F0-9]/g, "");
  const safeFg = fg.replace(/[^a-fA-F0-9]/g, "");
  const fontSize = Math.max(12, Math.min(w, h) / 8);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect fill="#${safeBg}" width="${w}" height="${h}"/>
  <text fill="#${safeFg}" font-family="monospace" font-size="${fontSize}" font-weight="bold" x="50%" y="50%" text-anchor="middle" dominant-baseline="central">${displayText}</text>
</svg>`;
}

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export default function Placeholder() {
  const [state, setState] = useState<PlaceholderState>(DEFAULT);
  const update = (patch: Partial<PlaceholderState>) => setState(s => ({ ...s, ...patch }));
  const reset = () => setState(DEFAULT);

  const items = useMemo(() => {
    return Array.from({ length: state.count }, (_, i) => {
      const w = state.width;
      const h = state.height;
      const svg = generateSvgPlaceholder(w, h, state.bg, state.fg, state.text);
      const dataUri = svgToDataUri(svg);
      const placehold = `https://placehold.co/${w}x${h}/${state.bg}/${state.fg}${state.format !== "png" ? `.${state.format}` : ""}${state.text ? `?text=${encodeURIComponent(state.text)}` : ""}`;
      const imgTag = `<img src="${placehold}" alt="Placeholder ${w}x${h}" width="${w}" height="${h}" />`;
      return { svg, dataUri, placehold, imgTag, w, h, id: i };
    });
  }, [state]);

  return (
    <>
      <Navbar />
      <ToolLayout id="placeholder">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>WIDTH — {state.width}px</Label>
                <Input type="number" value={state.width} onChange={e => update({ width: +e.target.value })} className="mt-1 font-mono" min={1} max={4000} />
              </div>
              <div>
                <Label>HEIGHT — {state.height}px</Label>
                <Input type="number" value={state.height} onChange={e => update({ height: +e.target.value })} className="mt-1 font-mono" min={1} max={4000} />
              </div>
            </div>

            <div>
              <Label>SIZE PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {SIZE_PRESETS.map(p => (
                  <button key={p.name} onClick={() => update({ width: p.w, height: p.h })} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>BG COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={`#${state.bg}`} onChange={e => update({ bg: e.target.value.replace("#", "") })} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <Input value={state.bg} onChange={e => update({ bg: e.target.value.replace("#", "") })} className="font-mono text-xs flex-1" />
                </div>
              </div>
              <div>
                <Label>TEXT COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={`#${state.fg}`} onChange={e => update({ fg: e.target.value.replace("#", "") })} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <Input value={state.fg} onChange={e => update({ fg: e.target.value.replace("#", "") })} className="font-mono text-xs flex-1" />
                </div>
              </div>
            </div>

            <div>
              <Label>COLOR PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {COLOR_PRESETS.map(p => (
                  <button key={p.name} onClick={() => update({ bg: p.bg, fg: p.fg })} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>CUSTOM TEXT</Label>
              <Input value={state.text} onChange={e => update({ text: e.target.value })} className="mt-1 font-mono" placeholder="Leave empty for WxH" spellCheck={false} />
            </div>

            <div>
              <Label>COUNT — {state.count}</Label>
              <div className="flex items-center gap-2 mt-1">
                <Button variant="outline" size="icon" className="w-8 h-8" aria-label="Decrease count" onClick={() => state.count > 1 && update({ count: state.count - 1 })}><Minus className="w-3 h-3" /></Button>
                <input type="range" min="1" max="12" value={state.count} onChange={e => update({ count: +e.target.value })} className="flex-1 accent-accent" />
                <Button variant="outline" size="icon" className="w-8 h-8" aria-label="Increase count" onClick={() => state.count < 12 && update({ count: state.count + 1 })}><Plus className="w-3 h-3" /></Button>
              </div>
            </div>

            <div className="space-y-2">
              <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(items[0].placehold); toast.success("URL copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY URL</Button>
              <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(items[0].imgTag); toast.success("IMG tag copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY IMG TAG</Button>
              <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(items[0].svg); toast.success("SVG copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY SVG</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW — {state.width}×{state.height}</span>
              <span className="text-xs font-mono text-muted-foreground">{state.count} image{state.count > 1 ? "s" : ""}</span>
            </div>
            <div className="flex-1 p-6 overflow-auto">
              <div className="flex flex-wrap gap-4 justify-center items-center">
                {items.map(item => (
                  <div key={item.id} className="border-2 border-border">
                    <img src={item.dataUri} alt={`Placeholder ${item.w}x${item.h}`} className="block" style={{ maxWidth: "100%", maxHeight: "300px" }} />
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t-2 border-border p-4">
              <Label>URL</Label>
              <pre className="bg-muted border-2 border-border p-2 text-xs font-mono mt-1 overflow-x-auto break-all">{items[0]?.placehold}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

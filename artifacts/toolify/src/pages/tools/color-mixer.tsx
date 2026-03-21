import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

type BlendMode = "rgb" | "hsl" | "multiply" | "screen" | "overlay";

interface ColorStop {
  id: number;
  hex: string;
  weight: number;
}

let nextId = 1;
const genId = () => nextId++;

function sanitizeHex(hex: string): string {
  const h = hex.replace("#", "");
  return /^[0-9a-fA-F]{6}$/.test(h) ? `#${h}` : "#000000";
}

function hexToRGB(hex: string): [number, number, number] {
  const h = sanitizeHex(hex).replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("")}`;
}

function rgbToHSL(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s * 100, l * 100];
}

function hslToRGB(h: number, s: number, l: number): [number, number, number] {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [Math.round(hue2rgb(p, q, h + 1 / 3) * 255), Math.round(hue2rgb(p, q, h) * 255), Math.round(hue2rgb(p, q, h - 1 / 3) * 255)];
}

function mixRGB(colors: ColorStop[]): string {
  const totalWeight = colors.reduce((s, c) => s + c.weight, 0) || 1;
  let r = 0, g = 0, b = 0;
  for (const c of colors) {
    const [cr, cg, cb] = hexToRGB(c.hex);
    const w = c.weight / totalWeight;
    r += cr * w; g += cg * w; b += cb * w;
  }
  return rgbToHex(r, g, b);
}

function mixHSL(colors: ColorStop[]): string {
  const totalWeight = colors.reduce((s, c) => s + c.weight, 0) || 1;
  let h = 0, s = 0, l = 0;
  for (const c of colors) {
    const [cr, cg, cb] = hexToRGB(c.hex);
    const [ch, cs, cl] = rgbToHSL(cr, cg, cb);
    const w = c.weight / totalWeight;
    h += ch * w; s += cs * w; l += cl * w;
  }
  const [r, g, b] = hslToRGB(h, s, l);
  return rgbToHex(r, g, b);
}

function blendMultiply(colors: ColorStop[]): string {
  let [r, g, b] = hexToRGB(colors[0]?.hex || "#000000");
  for (let i = 1; i < colors.length; i++) {
    const [cr, cg, cb] = hexToRGB(colors[i].hex);
    r = (r * cr) / 255; g = (g * cg) / 255; b = (b * cb) / 255;
  }
  return rgbToHex(r, g, b);
}

function blendScreen(colors: ColorStop[]): string {
  let [r, g, b] = hexToRGB(colors[0]?.hex || "#FFFFFF");
  for (let i = 1; i < colors.length; i++) {
    const [cr, cg, cb] = hexToRGB(colors[i].hex);
    r = 255 - ((255 - r) * (255 - cr)) / 255;
    g = 255 - ((255 - g) * (255 - cg)) / 255;
    b = 255 - ((255 - b) * (255 - cb)) / 255;
  }
  return rgbToHex(r, g, b);
}

function blendOverlay(colors: ColorStop[]): string {
  let [r, g, b] = hexToRGB(colors[0]?.hex || "#808080");
  for (let i = 1; i < colors.length; i++) {
    const [cr, cg, cb] = hexToRGB(colors[i].hex);
    const ov = (a: number, bb: number) => a < 128 ? (2 * a * bb) / 255 : 255 - (2 * (255 - a) * (255 - bb)) / 255;
    r = ov(r, cr); g = ov(g, cg); b = ov(b, cb);
  }
  return rgbToHex(r, g, b);
}

function mixColors(colors: ColorStop[], mode: BlendMode): string {
  if (colors.length === 0) return "#000000";
  if (colors.length === 1) return colors[0].hex;
  switch (mode) {
    case "rgb": return mixRGB(colors);
    case "hsl": return mixHSL(colors);
    case "multiply": return blendMultiply(colors);
    case "screen": return blendScreen(colors);
    case "overlay": return blendOverlay(colors);
  }
}

function generateSteps(c1: string, c2: string, steps: number, mode: BlendMode): string[] {
  const result: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const colors: ColorStop[] = [
      { id: 0, hex: c1, weight: 1 - t },
      { id: 1, hex: c2, weight: t },
    ];
    result.push(mode === "hsl" ? mixHSL(colors) : mixRGB(colors));
  }
  return result;
}

const BLEND_MODES: BlendMode[] = ["rgb", "hsl", "multiply", "screen", "overlay"];

const PRESETS = [
  { name: "RED + BLUE", colors: ["#FF0000", "#0000FF"] },
  { name: "WARM SUNSET", colors: ["#FF6B35", "#F7C59F"] },
  { name: "OCEAN", colors: ["#006994", "#00D2FF"] },
  { name: "FOREST", colors: ["#2D5016", "#90EE90"] },
  { name: "PURPLE HAZE", colors: ["#6A0572", "#AB83A1"] },
  { name: "FIRE", colors: ["#FF0000", "#FF9900", "#FFFF00"] },
  { name: "NEON", colors: ["#FF00FF", "#00FFFF"] },
  { name: "EARTH", colors: ["#8B4513", "#DEB887", "#556B2F"] },
  { name: "PASTEL", colors: ["#FFB3BA", "#BAFFC9", "#BAE1FF"] },
  { name: "MONO", colors: ["#000000", "#FFFFFF"] },
  { name: "GOLD", colors: ["#FFD700", "#B8860B"] },
  { name: "CANDY", colors: ["#FF69B4", "#FF1493", "#FF6347"] },
];

export default function ColorMixer() {
  const [colors, setColors] = useState<ColorStop[]>([
    { id: genId(), hex: "#FF0000", weight: 50 },
    { id: genId(), hex: "#0000FF", weight: 50 },
  ]);
  const [mode, setMode] = useState<BlendMode>("rgb");
  const [steps, setSteps] = useState(8);

  const result = useMemo(() => mixColors(colors, mode), [colors, mode]);
  const [r, g, b] = useMemo(() => hexToRGB(result), [result]);
  const [h, s, l] = useMemo(() => rgbToHSL(r, g, b), [r, g, b]);

  const gradient = useMemo(() => {
    if (colors.length < 2) return [];
    return generateSteps(colors[0].hex, colors[colors.length - 1].hex, steps, mode);
  }, [colors, steps, mode]);

  const addColor = () => setColors([...colors, { id: genId(), hex: "#808080", weight: 50 }]);
  const removeColor = (id: number) => { if (colors.length > 2) setColors(colors.filter((c) => c.id !== id)); };
  const updateColor = (id: number, updates: Partial<ColorStop>) => setColors(colors.map((c) => c.id === id ? { ...c, ...updates } : c));

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setColors(p.colors.map((hex) => ({ id: genId(), hex, weight: 50 })));
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="color-mixer">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>BLEND MODE</Label>
              <div className="flex gap-1 mt-1">
                {BLEND_MODES.map((m) => (
                  <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>COLORS — {colors.length}</Label>
                <button onClick={addColor} className="text-[9px] font-bold text-accent hover:underline flex items-center gap-0.5"><Plus className="w-3 h-3" />ADD</button>
              </div>
              <div className="space-y-2 mt-1">
                {colors.map((c) => (
                  <div key={c.id} className="border-2 border-border p-2">
                    <div className="flex items-center gap-2">
                      <input type="color" value={c.hex} onChange={(e) => updateColor(c.id, { hex: e.target.value })} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                      <input value={c.hex} onChange={(e) => updateColor(c.id, { hex: e.target.value })} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
                      <button onClick={() => removeColor(c.id)} disabled={colors.length <= 2} aria-label="Remove color" className="text-muted-foreground hover:text-red-400 disabled:opacity-30"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="mt-1">
                      <label className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">WEIGHT — {c.weight}%</label>
                      <input type="range" min={1} max={100} value={c.weight} onChange={(e) => updateColor(c.id, { weight: parseInt(e.target.value) })} className="w-full accent-[hsl(var(--accent))]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>INTERPOLATION STEPS — {steps}</Label>
              <div className="flex gap-1 mt-1">
                {[4, 6, 8, 10, 12, 16].map((n) => (
                  <button key={n} onClick={() => setSteps(n)} aria-pressed={steps === n} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${steps === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(result); toast.success("Color copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY RESULT</Button>
              <Button variant="outline" onClick={() => { setColors([{ id: genId(), hex: "#FF0000", weight: 50 }, { id: genId(), hex: "#0000FF", weight: 50 }]); setMode("rgb"); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">MIXED RESULT</Label>
            <div className="border-2 border-border h-32 mb-2" style={{ backgroundColor: result }} />
            <div className="grid grid-cols-3 gap-1 mb-4">
              <button onClick={() => { copyToClipboard(result); toast.success("Copied"); }} className="border-2 border-border p-2 text-center hover:border-accent transition-colors">
                <div className="text-sm font-mono font-bold text-foreground">{result.toUpperCase()}</div>
                <div className="text-[7px] uppercase tracking-widest text-muted-foreground">HEX</div>
              </button>
              <button onClick={() => { copyToClipboard(`rgb(${r}, ${g}, ${b})`); toast.success("Copied"); }} className="border-2 border-border p-2 text-center hover:border-accent transition-colors">
                <div className="text-sm font-mono font-bold text-foreground">{r}, {g}, {b}</div>
                <div className="text-[7px] uppercase tracking-widest text-muted-foreground">RGB</div>
              </button>
              <button onClick={() => { copyToClipboard(`hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`); toast.success("Copied"); }} className="border-2 border-border p-2 text-center hover:border-accent transition-colors">
                <div className="text-sm font-mono font-bold text-foreground">{Math.round(h)}° {Math.round(s)}% {Math.round(l)}%</div>
                <div className="text-[7px] uppercase tracking-widest text-muted-foreground">HSL</div>
              </button>
            </div>

            <Label className="mb-1">INTERPOLATION — {gradient.length} STEPS</Label>
            <div className="flex h-16 border-2 border-border mb-2">
              {gradient.map((c, i) => (
                <button key={i} onClick={() => { copyToClipboard(c); toast.success(`Copied ${c}`); }} className="flex-1 hover:opacity-80 transition-opacity" style={{ backgroundColor: c }} title={c} />
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {gradient.map((c, i) => (
                <button key={i} onClick={() => { copyToClipboard(c); toast.success("Copied"); }} className="border-2 border-border px-1.5 py-0.5 text-[7px] font-mono text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{c.toUpperCase()}</button>
              ))}
            </div>

            <Label className="mt-4 mb-1">ALL BLEND RESULTS</Label>
            <div className="border-2 border-border">
              {BLEND_MODES.map((m) => {
                const mixed = mixColors(colors, m);
                return (
                  <button key={m} onClick={() => { copyToClipboard(mixed); toast.success("Copied"); }} className="flex items-center w-full border-b-2 border-border last:border-b-0 hover:bg-muted/50 transition-colors">
                    <div className="w-12 h-8" style={{ backgroundColor: mixed }} />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground px-3 w-24">{m}</span>
                    <span className="text-xs font-mono text-foreground">{mixed.toUpperCase()}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

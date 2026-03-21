import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy } from "lucide-react";

function hexToHSL(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

const PRESET_COLORS = [
  { name: "ACID YELLOW", hex: "#DFE104" },
  { name: "CRIMSON", hex: "#DC143C" },
  { name: "OCEAN", hex: "#0077B6" },
  { name: "EMERALD", hex: "#50C878" },
  { name: "VIOLET", hex: "#7C3AED" },
  { name: "CORAL", hex: "#FF6B6B" },
  { name: "TEAL", hex: "#14B8A6" },
  { name: "AMBER", hex: "#F59E0B" },
  { name: "INDIGO", hex: "#4F46E5" },
  { name: "ROSE", hex: "#F43F5E" },
  { name: "SLATE", hex: "#64748B" },
  { name: "LIME", hex: "#84CC16" },
];

const SHADE_COUNTS = [5, 7, 9, 11, 13];

type OutputFormat = "hex" | "hsl" | "rgb" | "tailwind" | "css-vars";

export default function ColorShadesTool() {
  const [baseColor, setBaseColor] = useState("#4F46E5");
  const [count, setCount] = useState(11);
  const [format, setFormat] = useState<OutputFormat>("hex");
  const [includeBlackWhite, setIncludeBlackWhite] = useState(false);

  const shades = useMemo(() => {
    const [h, s] = hexToHSL(baseColor);
    const results: { hex: string; lightness: number; label: string }[] = [];
    const steps = includeBlackWhite ? count : count;
    const minL = includeBlackWhite ? 0 : 5;
    const maxL = includeBlackWhite ? 100 : 95;

    for (let i = 0; i < steps; i++) {
      const l = Math.round(maxL - (i / (steps - 1)) * (maxL - minL));
      const hex = hslToHex(h, s, l);
      const label = String(Math.round((i / (steps - 1)) * 900 + 50));
      results.push({ hex, lightness: l, label });
    }
    return results;
  }, [baseColor, count, includeBlackWhite]);

  const formatColor = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const [h, s, l] = hexToHSL(hex);
    switch (format) {
      case "hex": return hex;
      case "hsl": return `hsl(${h}, ${s}%, ${l}%)`;
      case "rgb": return `rgb(${r}, ${g}, ${b})`;
      default: return hex;
    }
  };

  const exportAll = useMemo(() => {
    if (format === "tailwind") {
      const lines = shades.map(s => `  '${s.label}': '${s.hex}',`);
      return `colors: {\n  'custom': {\n${lines.join("\n")}\n  }\n}`;
    }
    if (format === "css-vars") {
      return `:root {\n${shades.map(s => `  --color-${s.label}: ${s.hex};`).join("\n")}\n}`;
    }
    return shades.map(s => formatColor(s.hex)).join("\n");
  }, [shades, format]);

  const textColor = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 128 ? "#000" : "#fff";
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="color-shades">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div>
              <Label>BASE COLOR</Label>
              <div className="flex gap-2 mt-1 items-center">
                <input type="color" value={baseColor} onChange={e => setBaseColor(e.target.value)} className="w-10 h-10 border-2 border-border cursor-pointer bg-transparent" />
                <input value={baseColor} onChange={e => { if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) setBaseColor(e.target.value); }} className="bg-muted border-2 border-border px-3 py-2 text-sm font-mono flex-1 focus:outline-none focus:border-accent text-foreground uppercase" spellCheck={false} maxLength={7} />
              </div>
            </div>

            <div>
              <Label>SHADE COUNT — {count}</Label>
              <div className="flex gap-1 mt-1">
                {SHADE_COUNTS.map(n => (
                  <button key={n} onClick={() => setCount(n)} aria-pressed={count === n} className={`flex-1 border-2 py-1.5 text-[9px] font-bold tracking-widest transition-colors ${count === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>OUTPUT FORMAT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {(["hex", "hsl", "rgb", "tailwind", "css-vars"] as OutputFormat[]).map(f => (
                  <button key={f} onClick={() => setFormat(f)} aria-pressed={format === f} className={`border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f === "css-vars" ? "CSS VARS" : f.toUpperCase()}</button>
                ))}
              </div>
            </div>

            <button onClick={() => setIncludeBlackWhite(!includeBlackWhite)} className={`w-full border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${includeBlackWhite ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={includeBlackWhite}>INCLUDE PURE BLACK/WHITE</button>

            <div>
              <Label>PRESET COLORS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESET_COLORS.map(p => (
                  <button key={p.name} onClick={() => setBaseColor(p.hex)} className="border-2 border-border flex items-center gap-1 px-1 py-1.5 hover:border-accent transition-colors">
                    <span className="w-3 h-3 border border-border shrink-0" style={{ background: p.hex }} />
                    <span className="text-[6px] font-bold uppercase tracking-widest text-muted-foreground truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(exportAll); toast.success("All shades copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY ALL</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">SHADES — {count} steps</span>
              <span className="text-[9px] font-mono text-muted-foreground">{baseColor.toUpperCase()}</span>
            </div>

            <div className="flex-1">
              {shades.map(shade => (
                <button key={shade.label} onClick={() => { copyToClipboard(formatColor(shade.hex)); toast.success(`${shade.label} copied`); }} className="w-full flex items-center hover:opacity-90 transition-opacity" style={{ background: shade.hex, color: textColor(shade.hex) }}>
                  <span className="w-16 py-3 text-center text-[10px] font-bold uppercase tracking-widest">{shade.label}</span>
                  <span className="flex-1 py-3 text-xs font-mono">{formatColor(shade.hex)}</span>
                  <span className="py-3 pr-4 text-[9px] opacity-60">L:{shade.lightness}%</span>
                </button>
              ))}
            </div>

            {(format === "tailwind" || format === "css-vars") && (
              <div className="border-t-2 border-border p-4">
                <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto whitespace-pre-wrap max-h-[200px]">{exportAll}</pre>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

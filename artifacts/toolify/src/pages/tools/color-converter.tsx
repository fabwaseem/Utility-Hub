import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw } from "lucide-react";

interface Color {
  r: number; g: number; b: number; a: number;
}

function hexToColor(hex: string): Color | null {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i);
  if (!m) {
    const s = hex.replace("#", "").match(/^([0-9a-f])([0-9a-f])([0-9a-f])$/i);
    if (!s) return null;
    return { r: parseInt(s[1] + s[1], 16), g: parseInt(s[2] + s[2], 16), b: parseInt(s[3] + s[3], 16), a: 1 };
  }
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16), a: m[4] ? parseInt(m[4], 16) / 255 : 1 };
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

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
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

function rgbToHwb(r: number, g: number, b: number): [number, number, number] {
  const [h] = rgbToHsl(r, g, b);
  const w = Math.min(r, g, b) / 255 * 100;
  const bl = (1 - Math.max(r, g, b) / 255) * 100;
  return [h, Math.round(w), Math.round(bl)];
}

function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  if (r === 0 && g === 0 && b === 0) return [0, 0, 0, 100];
  const c = 1 - r / 255, m = 1 - g / 255, y = 1 - b / 255;
  const k = Math.min(c, m, y);
  return [Math.round((c - k) / (1 - k) * 100), Math.round((m - k) / (1 - k) * 100), Math.round((y - k) / (1 - k) * 100), Math.round(k * 100)];
}

const PRESETS = [
  { name: "ACID YELLOW", hex: "#DFE104" },
  { name: "PURE RED", hex: "#FF0000" },
  { name: "PURE GREEN", hex: "#00FF00" },
  { name: "PURE BLUE", hex: "#0000FF" },
  { name: "WHITE", hex: "#FFFFFF" },
  { name: "BLACK", hex: "#000000" },
  { name: "CORAL", hex: "#FF6B6B" },
  { name: "TEAL", hex: "#2DD4BF" },
  { name: "VIOLET", hex: "#8B5CF6" },
  { name: "SLATE", hex: "#64748B" },
  { name: "AMBER", hex: "#F59E0B" },
  { name: "ROSE", hex: "#F43F5E" },
];

export default function ColorConverter() {
  const [hex, setHex] = useState("#DFE104");

  const color = useMemo(() => hexToColor(hex), [hex]);
  const isValid = color !== null;

  const formats = useMemo(() => {
    if (!color) return null;
    const { r, g, b, a } = color;
    const [h, s, l] = rgbToHsl(r, g, b);
    const [hw, wh, bl] = rgbToHwb(r, g, b);
    const [c, m, y, k] = rgbToCmyk(r, g, b);
    const hexStr = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;

    return {
      hex: hexStr.toUpperCase(),
      hex8: a < 1 ? `${hexStr}${Math.round(a * 255).toString(16).padStart(2, "0")}`.toUpperCase() : hexStr.toUpperCase(),
      rgb: `rgb(${r}, ${g}, ${b})`,
      rgba: `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`,
      hsl: `hsl(${h}, ${s}%, ${l}%)`,
      hsla: `hsla(${h}, ${s}%, ${l}%, ${a.toFixed(2)})`,
      hwb: `hwb(${hw} ${wh}% ${bl}%)`,
      cmyk: `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`,
      cssVar: `--color: ${hexStr};`,
      tailwind: `bg-[${hexStr}]`,
      values: { r, g, b, a, h, s, l, hw, wh, bl, c, m, y, k },
    };
  }, [color]);

  const randomize = () => {
    const bytes = new Uint8Array(3);
    crypto.getRandomValues(bytes);
    setHex(`#${Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("")}`);
  };

  const FormatRow = ({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) => (
    <button onClick={() => { copyToClipboard(value); toast.success(`${label} copied`); }} className="w-full flex items-center justify-between py-2.5 border-b border-border group hover:bg-accent/10 transition-colors px-1">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-20 text-left">{label}</span>
      <span className={`font-mono text-sm ${accent ? "text-accent" : "text-foreground"} group-hover:text-accent transition-colors text-right`}>{value}</span>
    </button>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="color-converter">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={randomize}><Shuffle className="w-3 h-3 mr-1" /> RANDOM</Button>
              <Button variant="outline" size="sm" onClick={() => setHex("#DFE104")}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>COLOR INPUT</Label>
              <div className="flex gap-2 mt-1">
                <input type="color" value={isValid ? formats?.hex || "#000000" : "#000000"} onChange={e => setHex(e.target.value)} className="w-16 h-16 border-2 border-border cursor-pointer bg-transparent" />
                <div className="flex-1 space-y-1">
                  <Input value={hex} onChange={e => setHex(e.target.value)} className="font-mono" spellCheck={false} placeholder="#DFE104" />
                  <p className="text-[10px] text-muted-foreground">HEX, RGB, or HSL</p>
                </div>
              </div>
            </div>

            {isValid && formats && (
              <div className="border-2 border-accent p-4">
                <div className="w-full h-20 border-2 border-border mb-3" style={{ backgroundColor: formats.hex }} />
                <div className="grid grid-cols-4 gap-px bg-border text-center">
                  <div className="bg-background p-2"><div className="text-sm font-bold font-mono text-accent">{formats.values.r}</div><div className="text-[8px] text-muted-foreground">R</div></div>
                  <div className="bg-background p-2"><div className="text-sm font-bold font-mono text-accent">{formats.values.g}</div><div className="text-[8px] text-muted-foreground">G</div></div>
                  <div className="bg-background p-2"><div className="text-sm font-bold font-mono text-accent">{formats.values.b}</div><div className="text-[8px] text-muted-foreground">B</div></div>
                  <div className="bg-background p-2"><div className="text-sm font-bold font-mono text-accent">{formats.values.a.toFixed(2)}</div><div className="text-[8px] text-muted-foreground">A</div></div>
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setHex(p.hex)} className="border-2 border-border aspect-square relative group hover:border-accent transition-colors" style={{ backgroundColor: p.hex }}>
                    <span className="absolute inset-0 flex items-center justify-center text-[7px] font-bold tracking-widest text-white opacity-0 group-hover:opacity-100 bg-black/60 transition-opacity">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {isValid && formats && (
              <Button variant="outline" className="w-full" onClick={() => {
                const all = `HEX: ${formats.hex}\nRGB: ${formats.rgb}\nHSL: ${formats.hsl}\nHWB: ${formats.hwb}\nCMYK: ${formats.cmyk}`;
                copyToClipboard(all); toast.success("All formats copied");
              }}><Copy className="w-3 h-3 mr-2" /> COPY ALL</Button>
            )}
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            {isValid && formats ? (
              <>
                <div className="border-b-2 border-border p-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent">ALL FORMATS</span>
                </div>
                <div className="flex-1 p-6 space-y-0">
                  <FormatRow label="HEX" value={formats.hex} accent />
                  <FormatRow label="HEX8" value={formats.hex8} />
                  <FormatRow label="RGB" value={formats.rgb} accent />
                  <FormatRow label="RGBA" value={formats.rgba} />
                  <FormatRow label="HSL" value={formats.hsl} accent />
                  <FormatRow label="HSLA" value={formats.hsla} />
                  <FormatRow label="HWB" value={formats.hwb} />
                  <FormatRow label="CMYK" value={formats.cmyk} />
                  <FormatRow label="CSS VAR" value={formats.cssVar} />
                  <FormatRow label="TAILWIND" value={formats.tailwind} />
                </div>
                <div className="border-t-2 border-border p-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">CHANNEL VALUES</span>
                  <div className="grid grid-cols-7 gap-px bg-border">
                    {[
                      { l: "H", v: formats.values.h + "°" },
                      { l: "S", v: formats.values.s + "%" },
                      { l: "L", v: formats.values.l + "%" },
                      { l: "C", v: formats.values.c + "%" },
                      { l: "M", v: formats.values.m + "%" },
                      { l: "Y", v: formats.values.y + "%" },
                      { l: "K", v: formats.values.k + "%" },
                    ].map(item => (
                      <div key={item.l} className="bg-background p-2 text-center">
                        <div className="text-sm font-bold font-mono text-accent">{item.v}</div>
                        <div className="text-[8px] text-muted-foreground">{item.l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p className="text-sm font-bold uppercase tracking-widest">Enter a valid color</p>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

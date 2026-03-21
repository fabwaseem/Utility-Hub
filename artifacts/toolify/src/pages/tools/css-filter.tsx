import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

interface FilterConfig {
  blur: number;
  brightness: number;
  contrast: number;
  grayscale: number;
  hueRotate: number;
  invert: number;
  opacity: number;
  saturate: number;
  sepia: number;
  dropShadowX: number;
  dropShadowY: number;
  dropShadowBlur: number;
  dropShadowColor: string;
  useDropShadow: boolean;
}

const DEFAULT: FilterConfig = {
  blur: 0, brightness: 100, contrast: 100, grayscale: 0, hueRotate: 0,
  invert: 0, opacity: 100, saturate: 100, sepia: 0,
  dropShadowX: 4, dropShadowY: 4, dropShadowBlur: 0, dropShadowColor: "#DFE104",
  useDropShadow: false,
};

const PRESETS = [
  { name: "NONE", config: DEFAULT },
  { name: "GRAYSCALE", config: { ...DEFAULT, grayscale: 100 } },
  { name: "SEPIA", config: { ...DEFAULT, sepia: 80 } },
  { name: "INVERT", config: { ...DEFAULT, invert: 100 } },
  { name: "HIGH CONTRAST", config: { ...DEFAULT, contrast: 200, brightness: 110 } },
  { name: "BLUR", config: { ...DEFAULT, blur: 5 } },
  { name: "VINTAGE", config: { ...DEFAULT, sepia: 50, contrast: 120, brightness: 90, saturate: 80 } },
  { name: "BRIGHT VIVID", config: { ...DEFAULT, brightness: 130, saturate: 150, contrast: 110 } },
  { name: "DUOTONE", config: { ...DEFAULT, grayscale: 100, contrast: 150, brightness: 120 } },
  { name: "HUE SHIFT", config: { ...DEFAULT, hueRotate: 180 } },
  { name: "FADED", config: { ...DEFAULT, opacity: 60, brightness: 110, saturate: 70 } },
  { name: "SHADOW", config: { ...DEFAULT, useDropShadow: true, dropShadowX: 4, dropShadowY: 4, dropShadowBlur: 0, dropShadowColor: "#DFE104" } },
  { name: "DARK", config: { ...DEFAULT, brightness: 50, contrast: 130 } },
  { name: "WARM", config: { ...DEFAULT, sepia: 30, hueRotate: -15, saturate: 130 } },
  { name: "COOL", config: { ...DEFAULT, hueRotate: 210, saturate: 80 } },
  { name: "COMIC", config: { ...DEFAULT, contrast: 200, saturate: 200, brightness: 110 } },
];

const SLIDERS: { key: keyof FilterConfig; label: string; min: number; max: number; unit: string; defaultVal: number }[] = [
  { key: "blur", label: "BLUR", min: 0, max: 20, unit: "px", defaultVal: 0 },
  { key: "brightness", label: "BRIGHTNESS", min: 0, max: 300, unit: "%", defaultVal: 100 },
  { key: "contrast", label: "CONTRAST", min: 0, max: 300, unit: "%", defaultVal: 100 },
  { key: "grayscale", label: "GRAYSCALE", min: 0, max: 100, unit: "%", defaultVal: 0 },
  { key: "hueRotate", label: "HUE ROTATE", min: -180, max: 180, unit: "deg", defaultVal: 0 },
  { key: "invert", label: "INVERT", min: 0, max: 100, unit: "%", defaultVal: 0 },
  { key: "opacity", label: "OPACITY", min: 0, max: 100, unit: "%", defaultVal: 100 },
  { key: "saturate", label: "SATURATE", min: 0, max: 300, unit: "%", defaultVal: 100 },
  { key: "sepia", label: "SEPIA", min: 0, max: 100, unit: "%", defaultVal: 0 },
];

export default function CSSFilterTool() {
  const [config, setConfig] = useState<FilterConfig>(DEFAULT);
  const update = (patch: Partial<FilterConfig>) => setConfig(c => ({ ...c, ...patch }));

  const filterValue = useMemo(() => {
    const parts: string[] = [];
    if (config.blur > 0) parts.push(`blur(${config.blur}px)`);
    if (config.brightness !== 100) parts.push(`brightness(${config.brightness}%)`);
    if (config.contrast !== 100) parts.push(`contrast(${config.contrast}%)`);
    if (config.grayscale > 0) parts.push(`grayscale(${config.grayscale}%)`);
    if (config.hueRotate !== 0) parts.push(`hue-rotate(${config.hueRotate}deg)`);
    if (config.invert > 0) parts.push(`invert(${config.invert}%)`);
    if (config.opacity < 100) parts.push(`opacity(${config.opacity}%)`);
    if (config.saturate !== 100) parts.push(`saturate(${config.saturate}%)`);
    if (config.sepia > 0) parts.push(`sepia(${config.sepia}%)`);
    if (config.useDropShadow) parts.push(`drop-shadow(${config.dropShadowX}px ${config.dropShadowY}px ${config.dropShadowBlur}px ${config.dropShadowColor})`);
    return parts.length > 0 ? parts.join(" ") : "none";
  }, [config]);

  const css = `filter: ${filterValue};`;
  const activeCount = SLIDERS.filter(s => config[s.key] !== s.defaultVal).length + (config.useDropShadow ? 1 : 0);

  return (
    <>
      <Navbar />
      <ToolLayout id="css-filter">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Filters — {activeCount} active</span>
              <Button variant="outline" size="sm" onClick={() => setConfig(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            {SLIDERS.map(s => (
              <div key={s.key}>
                <div className="flex items-center justify-between">
                  <Label>{s.label}</Label>
                  <span className="text-[9px] font-mono text-muted-foreground">{config[s.key] as number}{s.unit}</span>
                </div>
                <input type="range" min={s.min} max={s.max} value={config[s.key] as number} onChange={e => update({ [s.key]: +e.target.value })} className="w-full accent-accent" />
              </div>
            ))}

            <div className="border-2 border-border p-3 space-y-2">
              <button onClick={() => update({ useDropShadow: !config.useDropShadow })} className={`w-full border-2 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${config.useDropShadow ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={config.useDropShadow}>DROP SHADOW</button>
              {config.useDropShadow && (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[8px] text-muted-foreground">X: {config.dropShadowX}px</span>
                      <input type="range" min="-20" max="20" value={config.dropShadowX} onChange={e => update({ dropShadowX: +e.target.value })} className="w-full accent-accent" />
                    </div>
                    <div>
                      <span className="text-[8px] text-muted-foreground">Y: {config.dropShadowY}px</span>
                      <input type="range" min="-20" max="20" value={config.dropShadowY} onChange={e => update({ dropShadowY: +e.target.value })} className="w-full accent-accent" />
                    </div>
                    <div>
                      <span className="text-[8px] text-muted-foreground">BLUR: {config.dropShadowBlur}px</span>
                      <input type="range" min="0" max="20" value={config.dropShadowBlur} onChange={e => update({ dropShadowBlur: +e.target.value })} className="w-full accent-accent" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="color" value={config.dropShadowColor} onChange={e => update({ dropShadowColor: e.target.value })} className="w-6 h-6 border border-border cursor-pointer bg-transparent" />
                    <span className="text-[9px] font-mono text-muted-foreground">{config.dropShadowColor}</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setConfig(p.config)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
            </div>
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="grid grid-cols-2 gap-6 w-full max-w-lg">
                <div className="text-center">
                  <div className="w-full aspect-square bg-gradient-to-br from-accent via-blue-500 to-purple-600 border-2 border-border flex items-center justify-center">
                    <span className="text-4xl font-black uppercase text-white">A</span>
                  </div>
                  <span className="text-[8px] text-muted-foreground mt-1 block">ORIGINAL</span>
                </div>
                <div className="text-center">
                  <div className="w-full aspect-square bg-gradient-to-br from-accent via-blue-500 to-purple-600 border-2 border-border flex items-center justify-center" style={{ filter: filterValue }}>
                    <span className="text-4xl font-black uppercase text-white">A</span>
                  </div>
                  <span className="text-[8px] text-muted-foreground mt-1 block">FILTERED</span>
                </div>
              </div>
            </div>
            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto whitespace-pre-wrap">{css}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

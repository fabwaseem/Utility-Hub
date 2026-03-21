import { useState, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, Undo2, Redo2 } from "lucide-react";

interface FilterState {
  blur: number;
  brightness: number;
  contrast: number;
  saturate: number;
  hueRotate: number;
  grayscale: number;
  sepia: number;
  invert: number;
  opacity: number;
}

const DEFAULT: FilterState = {
  blur: 0, brightness: 100, contrast: 100, saturate: 100,
  hueRotate: 0, grayscale: 0, sepia: 0, invert: 0, opacity: 100,
};

const PRESETS: { name: string; state: Partial<FilterState> }[] = [
  { name: "NONE", state: DEFAULT },
  { name: "VINTAGE", state: { sepia: 60, contrast: 110, brightness: 90, saturate: 80 } },
  { name: "NEON", state: { brightness: 130, contrast: 150, saturate: 200, hueRotate: 20 } },
  { name: "GRAYSCALE", state: { grayscale: 100, contrast: 120 } },
  { name: "FADED", state: { brightness: 120, contrast: 80, saturate: 60, sepia: 20 } },
  { name: "DRAMATIC", state: { contrast: 180, brightness: 90, saturate: 130 } },
  { name: "COLD", state: { hueRotate: 180, brightness: 110, saturate: 80 } },
  { name: "WARM", state: { hueRotate: 15, brightness: 105, saturate: 130, sepia: 15 } },
  { name: "INVERTED", state: { invert: 100 } },
  { name: "BLUR", state: { blur: 5, brightness: 110 } },
];

export default function CSSFilters() {
  const [state, setState] = useState<FilterState>(DEFAULT);
  const [history, setHistory] = useState<FilterState[]>([DEFAULT]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const push = useCallback((s: FilterState) => {
    const h = history.slice(0, historyIdx + 1);
    h.push(s);
    if (h.length > 50) h.shift();
    setHistory(h);
    setHistoryIdx(h.length - 1);
  }, [history, historyIdx]);

  const update = useCallback((patch: Partial<FilterState>) => {
    const n = { ...state, ...patch };
    setState(n);
    push(n);
  }, [state, push]);

  const undo = () => { if (historyIdx > 0) { setHistoryIdx(historyIdx - 1); setState(history[historyIdx - 1]); } };
  const redo = () => { if (historyIdx < history.length - 1) { setHistoryIdx(historyIdx + 1); setState(history[historyIdx + 1]); } };
  const reset = () => update(DEFAULT);
  const randomize = () => update({
    blur: Math.floor(Math.random() * 10),
    brightness: 50 + Math.floor(Math.random() * 100),
    contrast: 50 + Math.floor(Math.random() * 150),
    saturate: Math.floor(Math.random() * 200),
    hueRotate: Math.floor(Math.random() * 360),
    grayscale: Math.floor(Math.random() * 100),
    sepia: Math.floor(Math.random() * 100),
    invert: Math.random() > 0.8 ? 100 : 0,
    opacity: 70 + Math.floor(Math.random() * 30),
  });

  const filterValue = useMemo(() => {
    const parts: string[] = [];
    if (state.blur > 0) parts.push(`blur(${state.blur}px)`);
    if (state.brightness !== 100) parts.push(`brightness(${state.brightness}%)`);
    if (state.contrast !== 100) parts.push(`contrast(${state.contrast}%)`);
    if (state.saturate !== 100) parts.push(`saturate(${state.saturate}%)`);
    if (state.hueRotate !== 0) parts.push(`hue-rotate(${state.hueRotate}deg)`);
    if (state.grayscale > 0) parts.push(`grayscale(${state.grayscale}%)`);
    if (state.sepia > 0) parts.push(`sepia(${state.sepia}%)`);
    if (state.invert > 0) parts.push(`invert(${state.invert}%)`);
    if (state.opacity < 100) parts.push(`opacity(${state.opacity}%)`);
    return parts.length > 0 ? parts.join(" ") : "none";
  }, [state]);

  const css = `filter: ${filterValue};`;
  const tailwind = filterValue === "none" ? "filter-none" : `[filter:${filterValue.replace(/\s/g, "_")}]`;

  const Slider = ({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) => (
    <div>
      <Label>{label} — {value}{unit}</Label>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(+e.target.value)} className="w-full accent-accent mt-1" />
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="css-filters">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Undo" onClick={undo} disabled={historyIdx <= 0}><Undo2 className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" aria-label="Redo" onClick={redo} disabled={historyIdx >= history.length - 1}><Redo2 className="w-4 h-4" /></Button>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={randomize}><Shuffle className="w-3 h-3 mr-1" /> RANDOM</Button>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <Slider label="BLUR" value={state.blur} min={0} max={20} unit="px" onChange={v => update({ blur: v })} />
            <Slider label="BRIGHTNESS" value={state.brightness} min={0} max={200} unit="%" onChange={v => update({ brightness: v })} />
            <Slider label="CONTRAST" value={state.contrast} min={0} max={200} unit="%" onChange={v => update({ contrast: v })} />
            <Slider label="SATURATE" value={state.saturate} min={0} max={300} unit="%" onChange={v => update({ saturate: v })} />
            <Slider label="HUE ROTATE" value={state.hueRotate} min={0} max={360} unit="°" onChange={v => update({ hueRotate: v })} />
            <Slider label="GRAYSCALE" value={state.grayscale} min={0} max={100} unit="%" onChange={v => update({ grayscale: v })} />
            <Slider label="SEPIA" value={state.sepia} min={0} max={100} unit="%" onChange={v => update({ sepia: v })} />
            <Slider label="INVERT" value={state.invert} min={0} max={100} unit="%" onChange={v => update({ invert: v })} />
            <Slider label="OPACITY" value={state.opacity} min={0} max={100} unit="%" onChange={v => update({ opacity: v })} />

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => update({ ...DEFAULT, ...p.state })} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <Tabs defaultValue="css">
              <TabsList className="w-full"><TabsTrigger value="css" className="flex-1">CSS</TabsTrigger><TabsTrigger value="tailwind" className="flex-1">TAILWIND</TabsTrigger></TabsList>
              <TabsContent value="css">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto">{css}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
              <TabsContent value="tailwind">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto">{tailwind}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy Tailwind" className="absolute top-1 right-1" onClick={() => { copyToClipboard(tailwind); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8 relative overflow-hidden">
            <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
              <div className="aspect-square bg-gradient-to-br from-accent via-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center">
                <span className="text-xs font-bold uppercase tracking-widest text-accent-foreground opacity-60">ORIGINAL</span>
              </div>
              <div className="aspect-square bg-gradient-to-br from-accent via-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center" style={{ filter: filterValue }}>
                <span className="text-xs font-bold uppercase tracking-widest text-accent-foreground opacity-60">FILTERED</span>
              </div>
              <div className="aspect-square border-2 border-border flex items-center justify-center p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold tracking-tighter uppercase mb-1">TOOLIFY</div>
                  <div className="text-xs text-muted-foreground">Original Text</div>
                </div>
              </div>
              <div className="aspect-square border-2 border-border flex items-center justify-center p-4" style={{ filter: filterValue }}>
                <div className="text-center">
                  <div className="text-2xl font-bold tracking-tighter uppercase mb-1">TOOLIFY</div>
                  <div className="text-xs text-muted-foreground">Filtered Text</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

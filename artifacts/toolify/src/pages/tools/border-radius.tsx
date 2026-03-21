import { useState, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, Link2, Unlink2, Undo2, Redo2 } from "lucide-react";

interface RadiusState {
  tl: number; tr: number; br: number; bl: number;
  tlX: number; tlY: number; trX: number; trY: number;
  brX: number; brY: number; blX: number; blY: number;
  linked: boolean;
  elliptical: boolean;
  previewColor: string;
  previewSize: number;
}

const DEFAULT: RadiusState = {
  tl: 20, tr: 20, br: 20, bl: 20,
  tlX: 20, tlY: 20, trX: 20, trY: 20,
  brX: 20, brY: 20, blX: 20, blY: 20,
  linked: true, elliptical: false,
  previewColor: "#DFE104", previewSize: 240,
};

const PRESETS: { name: string; state: Partial<RadiusState> }[] = [
  { name: "PILL", state: { tl: 999, tr: 999, br: 999, bl: 999, linked: true, elliptical: false } },
  { name: "CARD", state: { tl: 12, tr: 12, br: 12, bl: 12, linked: true, elliptical: false } },
  { name: "CIRCLE", state: { tl: 50, tr: 50, br: 50, bl: 50, linked: true, elliptical: false } },
  { name: "DROP", state: { elliptical: true, tlX: 50, tlY: 0, trX: 50, trY: 50, brX: 50, brY: 50, blX: 0, blY: 50, linked: false } },
  { name: "LEAF", state: { tl: 50, tr: 0, br: 50, bl: 0, linked: false, elliptical: false } },
  { name: "DIALOG", state: { tl: 16, tr: 16, br: 0, bl: 0, linked: false, elliptical: false } },
  { name: "BADGE", state: { tl: 4, tr: 20, br: 4, bl: 20, linked: false, elliptical: false } },
  { name: "BLOB", state: { elliptical: true, tlX: 70, tlY: 30, trX: 30, trY: 70, brX: 70, brY: 30, blX: 30, blY: 70, linked: false } },
];

export default function BorderRadius() {
  const [state, setState] = useState<RadiusState>(DEFAULT);
  const [history, setHistory] = useState<RadiusState[]>([DEFAULT]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const push = useCallback((s: RadiusState) => {
    const h = history.slice(0, historyIdx + 1);
    h.push(s);
    if (h.length > 50) h.shift();
    setHistory(h);
    setHistoryIdx(h.length - 1);
  }, [history, historyIdx]);

  const update = useCallback((patch: Partial<RadiusState>) => {
    const n = { ...state, ...patch };
    setState(n);
    push(n);
  }, [state, push]);

  const updateCorner = (corner: string, value: number) => {
    if (state.linked) {
      update({ tl: value, tr: value, br: value, bl: value });
    } else {
      update({ [corner]: value } as any);
    }
  };

  const updateElliptical = (key: string, value: number) => {
    update({ [key]: value } as any);
  };

  const undo = () => { if (historyIdx > 0) { setHistoryIdx(historyIdx - 1); setState(history[historyIdx - 1]); } };
  const redo = () => { if (historyIdx < history.length - 1) { setHistoryIdx(historyIdx + 1); setState(history[historyIdx + 1]); } };
  const reset = () => update(DEFAULT);
  const randomize = () => {
    if (state.elliptical) {
      update({
        tlX: Math.round(Math.random() * 100), tlY: Math.round(Math.random() * 100),
        trX: Math.round(Math.random() * 100), trY: Math.round(Math.random() * 100),
        brX: Math.round(Math.random() * 100), brY: Math.round(Math.random() * 100),
        blX: Math.round(Math.random() * 100), blY: Math.round(Math.random() * 100),
        linked: false,
      });
    } else {
      update({
        tl: Math.round(Math.random() * 50), tr: Math.round(Math.random() * 50),
        br: Math.round(Math.random() * 50), bl: Math.round(Math.random() * 50),
        linked: false,
      });
    }
  };

  const radiusValue = useMemo(() => {
    if (state.elliptical) {
      return `${state.tlX}% ${state.trX}% ${state.brX}% ${state.blX}% / ${state.tlY}% ${state.trY}% ${state.brY}% ${state.blY}%`;
    }
    if (state.tl === state.tr && state.tr === state.br && state.br === state.bl) {
      return `${state.tl}px`;
    }
    return `${state.tl}px ${state.tr}px ${state.br}px ${state.bl}px`;
  }, [state]);

  const css = `border-radius: ${radiusValue};`;

  const Slider = ({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (v: number) => void }) => (
    <div>
      <Label>{label} — {value}{state.elliptical ? "%" : "PX"}</Label>
      <input type="range" min="0" max={max} value={value} onChange={e => onChange(+e.target.value)} className="w-full accent-accent mt-1" />
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="border-radius">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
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
              <Button variant={state.linked ? "default" : "outline"} size="sm" onClick={() => update({ linked: !state.linked })}>
                {state.linked ? <Link2 className="w-3 h-3 mr-1" /> : <Unlink2 className="w-3 h-3 mr-1" />} LINK
              </Button>
            </div>

            <div className="flex gap-2">
              <button onClick={() => update({ elliptical: false })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors flex-1 ${!state.elliptical ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>SIMPLE</button>
              <button onClick={() => update({ elliptical: true })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors flex-1 ${state.elliptical ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>ELLIPTICAL</button>
            </div>

            {!state.elliptical ? (
              <div className="grid grid-cols-2 gap-3">
                <Slider label="TOP LEFT" value={state.tl} max={200} onChange={v => updateCorner("tl", v)} />
                <Slider label="TOP RIGHT" value={state.tr} max={200} onChange={v => updateCorner("tr", v)} />
                <Slider label="BOTTOM LEFT" value={state.bl} max={200} onChange={v => updateCorner("bl", v)} />
                <Slider label="BOTTOM RIGHT" value={state.br} max={200} onChange={v => updateCorner("br", v)} />
              </div>
            ) : (
              <div className="space-y-3">
                <Label>TOP LEFT</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Slider label="X" value={state.tlX} max={100} onChange={v => updateElliptical("tlX", v)} />
                  <Slider label="Y" value={state.tlY} max={100} onChange={v => updateElliptical("tlY", v)} />
                </div>
                <Label>TOP RIGHT</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Slider label="X" value={state.trX} max={100} onChange={v => updateElliptical("trX", v)} />
                  <Slider label="Y" value={state.trY} max={100} onChange={v => updateElliptical("trY", v)} />
                </div>
                <Label>BOTTOM RIGHT</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Slider label="X" value={state.brX} max={100} onChange={v => updateElliptical("brX", v)} />
                  <Slider label="Y" value={state.brY} max={100} onChange={v => updateElliptical("brY", v)} />
                </div>
                <Label>BOTTOM LEFT</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Slider label="X" value={state.blX} max={100} onChange={v => updateElliptical("blX", v)} />
                  <Slider label="Y" value={state.blY} max={100} onChange={v => updateElliptical("blY", v)} />
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => update({ ...state, ...p.state })} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="relative">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto">{css}</pre>
              <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8">
            <div className="relative">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "20px 20px" }} />
              <div
                className="transition-all duration-200"
                style={{
                  width: state.previewSize,
                  height: state.previewSize,
                  background: state.previewColor,
                  borderRadius: radiusValue,
                }}
              />
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

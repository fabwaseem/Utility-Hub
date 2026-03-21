import { useState, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, Plus, Minus, Undo2, Redo2 } from "lucide-react";

interface FlexState {
  direction: "row" | "column" | "row-reverse" | "column-reverse";
  justifyContent: string;
  alignItems: string;
  flexWrap: "nowrap" | "wrap" | "wrap-reverse";
  gap: number;
  itemCount: number;
  alignContent: string;
}

const DEFAULT: FlexState = {
  direction: "row",
  justifyContent: "flex-start",
  alignItems: "stretch",
  flexWrap: "nowrap",
  gap: 12,
  itemCount: 5,
  alignContent: "stretch",
};

const PRESETS: { name: string; state: Partial<FlexState> }[] = [
  { name: "NAVBAR", state: { direction: "row", justifyContent: "space-between", alignItems: "center", gap: 16, itemCount: 4 } },
  { name: "CENTER ALL", state: { direction: "row", justifyContent: "center", alignItems: "center", gap: 8 } },
  { name: "SIDEBAR", state: { direction: "column", justifyContent: "flex-start", alignItems: "stretch", gap: 4, itemCount: 6 } },
  { name: "GRID WRAP", state: { direction: "row", flexWrap: "wrap", justifyContent: "flex-start", gap: 12, itemCount: 9 } },
  { name: "SPREAD", state: { direction: "row", justifyContent: "space-around", alignItems: "center", gap: 0 } },
  { name: "REVERSE", state: { direction: "row-reverse", justifyContent: "flex-end", alignItems: "center", gap: 8 } },
];

const JC_OPTIONS = ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"];
const AI_OPTIONS = ["flex-start", "center", "flex-end", "stretch", "baseline"];

export default function Flexbox() {
  const [state, setState] = useState<FlexState>(DEFAULT);
  const [history, setHistory] = useState<FlexState[]>([DEFAULT]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [explainMode, setExplainMode] = useState(false);

  const push = useCallback((s: FlexState) => {
    const h = history.slice(0, historyIdx + 1);
    h.push(s);
    if (h.length > 50) h.shift();
    setHistory(h);
    setHistoryIdx(h.length - 1);
  }, [history, historyIdx]);

  const update = useCallback((patch: Partial<FlexState>) => {
    const n = { ...state, ...patch };
    setState(n);
    push(n);
  }, [state, push]);

  const undo = () => { if (historyIdx > 0) { setHistoryIdx(historyIdx - 1); setState(history[historyIdx - 1]); } };
  const redo = () => { if (historyIdx < history.length - 1) { setHistoryIdx(historyIdx + 1); setState(history[historyIdx + 1]); } };
  const reset = () => update(DEFAULT);
  const randomize = () => {
    update({
      direction: (["row", "column", "row-reverse", "column-reverse"] as const)[Math.floor(Math.random() * 4)],
      justifyContent: JC_OPTIONS[Math.floor(Math.random() * JC_OPTIONS.length)],
      alignItems: AI_OPTIONS[Math.floor(Math.random() * AI_OPTIONS.length)],
      gap: Math.floor(Math.random() * 32),
      itemCount: 3 + Math.floor(Math.random() * 6),
      flexWrap: Math.random() > 0.5 ? "wrap" : "nowrap",
    });
  };

  const explanations: Record<string, string> = {
    "flex-start": "Items pack toward the start of the main axis",
    center: "Items center along the main axis",
    "flex-end": "Items pack toward the end of the main axis",
    "space-between": "Items evenly distributed; first item at start, last at end",
    "space-around": "Items evenly distributed with equal space around each",
    "space-evenly": "Items evenly distributed with equal space between all",
    stretch: "Items stretch to fill the container",
    baseline: "Items align along their text baseline",
    row: "Main axis is horizontal, left to right",
    column: "Main axis is vertical, top to bottom",
    "row-reverse": "Main axis is horizontal, right to left",
    "column-reverse": "Main axis is vertical, bottom to top",
    wrap: "Items wrap to the next line when they overflow",
    nowrap: "All items stay on one line",
    "wrap-reverse": "Items wrap in reverse order",
  };

  const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: state.direction,
    justifyContent: state.justifyContent,
    alignItems: state.alignItems,
    flexWrap: state.flexWrap,
    gap: `${state.gap}px`,
    alignContent: state.alignContent,
  };

  const generateCSS = () => [
    `display: flex;`,
    `flex-direction: ${state.direction};`,
    `justify-content: ${state.justifyContent};`,
    `align-items: ${state.alignItems};`,
    `flex-wrap: ${state.flexWrap};`,
    `gap: ${state.gap}px;`,
  ].join("\n");

  const generateTailwind = () => {
    const dirMap: Record<string, string> = { row: "flex-row", column: "flex-col", "row-reverse": "flex-row-reverse", "column-reverse": "flex-col-reverse" };
    const jcMap: Record<string, string> = { "flex-start": "justify-start", center: "justify-center", "flex-end": "justify-end", "space-between": "justify-between", "space-around": "justify-around", "space-evenly": "justify-evenly" };
    const aiMap: Record<string, string> = { "flex-start": "items-start", center: "items-center", "flex-end": "items-end", stretch: "items-stretch", baseline: "items-baseline" };
    const wrapMap: Record<string, string> = { nowrap: "flex-nowrap", wrap: "flex-wrap", "wrap-reverse": "flex-wrap-reverse" };
    return `flex ${dirMap[state.direction]} ${jcMap[state.justifyContent] || ""} ${aiMap[state.alignItems] || ""} ${wrapMap[state.flexWrap] || ""} gap-[${state.gap}px]`.replace(/\s+/g, " ").trim();
  };

  const Btn = ({ label, value, current, onClick }: { label: string; value: string; current: string; onClick: () => void }) => (
    <button onClick={onClick} className={`border-2 px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${current === value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
      {label}
    </button>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="flexbox">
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
              <Button variant={explainMode ? "default" : "outline"} size="sm" onClick={() => setExplainMode(!explainMode)}>EXPLAIN</Button>
            </div>

            <div>
              <Label>DIRECTION</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {(["row", "column", "row-reverse", "column-reverse"] as const).map(d => (
                  <Btn key={d} label={d} value={d} current={state.direction} onClick={() => update({ direction: d })} />
                ))}
              </div>
              {explainMode && <p className="text-[10px] text-accent mt-1">{explanations[state.direction]}</p>}
            </div>

            <div>
              <Label>JUSTIFY CONTENT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {JC_OPTIONS.map(j => (
                  <Btn key={j} label={j.replace("flex-", "").replace("space-", "")} value={j} current={state.justifyContent} onClick={() => update({ justifyContent: j })} />
                ))}
              </div>
              {explainMode && <p className="text-[10px] text-accent mt-1">{explanations[state.justifyContent]}</p>}
            </div>

            <div>
              <Label>ALIGN ITEMS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {AI_OPTIONS.map(a => (
                  <Btn key={a} label={a.replace("flex-", "")} value={a} current={state.alignItems} onClick={() => update({ alignItems: a })} />
                ))}
              </div>
              {explainMode && <p className="text-[10px] text-accent mt-1">{explanations[state.alignItems]}</p>}
            </div>

            <div>
              <Label>WRAP</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {(["nowrap", "wrap", "wrap-reverse"] as const).map(w => (
                  <Btn key={w} label={w} value={w} current={state.flexWrap} onClick={() => update({ flexWrap: w })} />
                ))}
              </div>
            </div>

            <div>
              <Label>GAP — {state.gap}PX</Label>
              <input type="range" min="0" max="48" value={state.gap} onChange={e => update({ gap: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>ITEMS — {state.itemCount}</Label>
              <div className="flex gap-2 mt-1">
                <Button variant="outline" size="icon" onClick={() => update({ itemCount: Math.max(1, state.itemCount - 1) })}><Minus className="w-3 h-3" /></Button>
                <Button variant="outline" size="icon" onClick={() => update({ itemCount: Math.min(12, state.itemCount + 1) })}><Plus className="w-3 h-3" /></Button>
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => update({ ...state, ...p.state })} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <Tabs defaultValue="css">
              <TabsList className="w-full"><TabsTrigger value="css" className="flex-1">CSS</TabsTrigger><TabsTrigger value="tailwind" className="flex-1">TAILWIND</TabsTrigger></TabsList>
              <TabsContent value="css">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto max-h-40">{generateCSS()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(generateCSS()); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
              <TabsContent value="tailwind">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto max-h-40">{generateTailwind()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy Tailwind" className="absolute top-1 right-1" onClick={() => { copyToClipboard(generateTailwind()); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8">
            <div className="w-full max-w-2xl border-2 border-dashed border-accent/30 p-4 min-h-[300px] relative" style={containerStyle}>
              {Array.from({ length: state.itemCount }, (_, i) => {
                const heights = [60, 80, 50, 70, 90, 55, 75, 65, 85, 45, 95, 72];
                return (
                  <div key={i} className="border-2 border-border bg-muted/40 min-w-[60px] flex items-center justify-center px-4 transition-all" style={{ minHeight: `${heights[i % heights.length]}px` }}>
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{i + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

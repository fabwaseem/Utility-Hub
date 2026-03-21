import { useState, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Undo2, Redo2 } from "lucide-react";

interface SpacingState {
  paddingTop: number;
  paddingRight: number;
  paddingBottom: number;
  paddingLeft: number;
  marginTop: number;
  marginRight: number;
  marginBottom: number;
  marginLeft: number;
  gap: number;
  display: "flex" | "grid";
  flexDirection: "row" | "column";
  justifyContent: string;
  alignItems: string;
  flexWrap: "nowrap" | "wrap";
  gridCols: number;
  childCount: number;
}

const DEFAULT: SpacingState = {
  paddingTop: 24,
  paddingRight: 24,
  paddingBottom: 24,
  paddingLeft: 24,
  marginTop: 0,
  marginRight: 0,
  marginBottom: 0,
  marginLeft: 0,
  gap: 16,
  display: "flex",
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  flexWrap: "nowrap",
  gridCols: 3,
  childCount: 4,
};

const PRESETS: { name: string; state: Partial<SpacingState> }[] = [
  { name: "CARD", state: { paddingTop: 24, paddingRight: 24, paddingBottom: 24, paddingLeft: 24, gap: 16, display: "flex", flexDirection: "column" } },
  { name: "NAVBAR", state: { paddingTop: 16, paddingRight: 32, paddingBottom: 16, paddingLeft: 32, gap: 24, display: "flex", flexDirection: "row", justifyContent: "space-between" } },
  { name: "GRID 3x", state: { display: "grid", gridCols: 3, gap: 16, paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 } },
  { name: "STACK", state: { display: "flex", flexDirection: "column", gap: 8, paddingTop: 16, paddingRight: 16, paddingBottom: 16, paddingLeft: 16 } },
  { name: "CENTER", state: { display: "flex", justifyContent: "center", alignItems: "center", gap: 0 } },
  { name: "SPACIOUS", state: { paddingTop: 48, paddingRight: 48, paddingBottom: 48, paddingLeft: 48, gap: 32 } },
];

export default function Spacing() {
  const [state, setState] = useState<SpacingState>(DEFAULT);
  const [history, setHistory] = useState<SpacingState[]>([DEFAULT]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const pushHistory = useCallback((s: SpacingState) => {
    const h = history.slice(0, historyIndex + 1);
    h.push(s);
    setHistory(h);
    setHistoryIndex(h.length - 1);
  }, [history, historyIndex]);

  const update = useCallback((patch: Partial<SpacingState>) => {
    const n = { ...state, ...patch };
    setState(n);
    pushHistory(n);
  }, [state, pushHistory]);

  const undo = () => { if (historyIndex > 0) { setHistoryIndex(historyIndex - 1); setState(history[historyIndex - 1]); } };
  const redo = () => { if (historyIndex < history.length - 1) { setHistoryIndex(historyIndex + 1); setState(history[historyIndex + 1]); } };

  const containerStyle: React.CSSProperties = {
    display: state.display,
    gap: `${state.gap}px`,
    padding: `${state.paddingTop}px ${state.paddingRight}px ${state.paddingBottom}px ${state.paddingLeft}px`,
    margin: `${state.marginTop}px ${state.marginRight}px ${state.marginBottom}px ${state.marginLeft}px`,
    ...(state.display === "flex"
      ? { flexDirection: state.flexDirection, justifyContent: state.justifyContent, alignItems: state.alignItems, flexWrap: state.flexWrap }
      : { gridTemplateColumns: `repeat(${state.gridCols}, 1fr)` }),
  };

  const generateCSS = () => {
    const lines = [
      `display: ${state.display};`,
      `gap: ${state.gap}px;`,
      `padding: ${state.paddingTop}px ${state.paddingRight}px ${state.paddingBottom}px ${state.paddingLeft}px;`,
    ];
    if (state.marginTop || state.marginRight || state.marginBottom || state.marginLeft) {
      lines.push(`margin: ${state.marginTop}px ${state.marginRight}px ${state.marginBottom}px ${state.marginLeft}px;`);
    }
    if (state.display === "flex") {
      lines.push(`flex-direction: ${state.flexDirection};`, `justify-content: ${state.justifyContent};`, `align-items: ${state.alignItems};`);
      if (state.flexWrap === "wrap") lines.push(`flex-wrap: wrap;`);
    } else {
      lines.push(`grid-template-columns: repeat(${state.gridCols}, 1fr);`);
    }
    return lines.join("\n");
  };

  const generateTailwind = () => {
    const ptMap: Record<number, string> = { 0: "0", 4: "1", 8: "2", 12: "3", 16: "4", 20: "5", 24: "6", 32: "8", 40: "10", 48: "12", 64: "16" };
    const gap = ptMap[state.gap] || `[${state.gap}px]`;
    const pt = ptMap[state.paddingTop] || `[${state.paddingTop}px]`;
    const pr = ptMap[state.paddingRight] || `[${state.paddingRight}px]`;
    const pb = ptMap[state.paddingBottom] || `[${state.paddingBottom}px]`;
    const pl = ptMap[state.paddingLeft] || `[${state.paddingLeft}px]`;

    const classes = [`${state.display}`, `gap-${gap}`];
    if (pt === pr && pr === pb && pb === pl) {
      classes.push(`p-${pt}`);
    } else {
      classes.push(`pt-${pt} pr-${pr} pb-${pb} pl-${pl}`);
    }
    if (state.display === "flex") {
      if (state.flexDirection === "column") classes.push("flex-col");
      const jcMap: Record<string, string> = { "flex-start": "justify-start", center: "justify-center", "flex-end": "justify-end", "space-between": "justify-between", "space-around": "justify-around" };
      const aiMap: Record<string, string> = { "flex-start": "items-start", center: "items-center", "flex-end": "items-end", stretch: "items-stretch" };
      classes.push(jcMap[state.justifyContent] || "justify-start");
      classes.push(aiMap[state.alignItems] || "items-stretch");
      if (state.flexWrap === "wrap") classes.push("flex-wrap");
    } else {
      classes.push(`grid-cols-${state.gridCols}`);
    }
    return classes.join(" ");
  };

  const SliderRow = ({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) => (
    <div>
      <Label>{label} — {value}PX</Label>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-accent mt-1" />
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="spacing">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Undo" onClick={undo} disabled={historyIndex <= 0}><Undo2 className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" aria-label="Redo" onClick={redo} disabled={historyIndex >= history.length - 1}><Redo2 className="w-4 h-4" /></Button>
              </div>
            </div>

            <div>
              <Label>LAYOUT MODE</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {(["flex", "grid"] as const).map((d) => (
                  <button key={d} onClick={() => update({ display: d })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.display === d ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>PADDING</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <SliderRow label="TOP" value={state.paddingTop} min={0} max={80} onChange={(v) => update({ paddingTop: v })} />
                <SliderRow label="RIGHT" value={state.paddingRight} min={0} max={80} onChange={(v) => update({ paddingRight: v })} />
                <SliderRow label="BOTTOM" value={state.paddingBottom} min={0} max={80} onChange={(v) => update({ paddingBottom: v })} />
                <SliderRow label="LEFT" value={state.paddingLeft} min={0} max={80} onChange={(v) => update({ paddingLeft: v })} />
              </div>
            </div>

            <SliderRow label="GAP" value={state.gap} min={0} max={64} onChange={(v) => update({ gap: v })} />
            <SliderRow label="CHILDREN" value={state.childCount} min={1} max={12} onChange={(v) => update({ childCount: v })} />

            {state.display === "flex" && (
              <>
                <div>
                  <Label>DIRECTION</Label>
                  <div className="grid grid-cols-2 gap-1 mt-2">
                    {(["row", "column"] as const).map((d) => (
                      <button key={d} onClick={() => update({ flexDirection: d })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.flexDirection === d ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>JUSTIFY</Label>
                  <div className="grid grid-cols-3 gap-1 mt-2">
                    {["flex-start", "center", "flex-end", "space-between", "space-around"].map((j) => (
                      <button key={j} onClick={() => update({ justifyContent: j })} className={`border-2 px-2 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${state.justifyContent === j ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                        {j.replace("flex-", "").replace("space-", "")}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>ALIGN</Label>
                  <div className="grid grid-cols-4 gap-1 mt-2">
                    {["flex-start", "center", "flex-end", "stretch"].map((a) => (
                      <button key={a} onClick={() => update({ alignItems: a })} className={`border-2 px-2 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${state.alignItems === a ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                        {a.replace("flex-", "")}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => update({ flexWrap: state.flexWrap === "wrap" ? "nowrap" : "wrap" })} className={`border-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.flexWrap === "wrap" ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground hover:border-accent"}`}>
                    WRAP
                  </button>
                </div>
              </>
            )}

            {state.display === "grid" && (
              <SliderRow label="COLUMNS" value={state.gridCols} min={1} max={6} onChange={(v) => update({ gridCols: v })} />
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => update({ ...state, ...p.state })} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <Tabs defaultValue="css">
              <TabsList className="w-full">
                <TabsTrigger value="css" className="flex-1">CSS</TabsTrigger>
                <TabsTrigger value="tailwind" className="flex-1">TAILWIND</TabsTrigger>
              </TabsList>
              <TabsContent value="css">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{generateCSS()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-2 right-2" onClick={() => { copyToClipboard(generateCSS()); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
              <TabsContent value="tailwind">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{generateTailwind()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy Tailwind" className="absolute top-2 right-2" onClick={() => { copyToClipboard(generateTailwind()); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8">
            <div className="relative w-full max-w-xl">
              <div className="absolute inset-0 border-2 border-dashed border-accent/20 pointer-events-none" style={{ margin: `${state.marginTop}px ${state.marginRight}px ${state.marginBottom}px ${state.marginLeft}px` }} />

              <div className="border-2 border-accent/40 relative" style={containerStyle}>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full text-[10px] font-bold tracking-widest text-accent/60 pb-1">{state.paddingTop}px</div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full text-[10px] font-bold tracking-widest text-accent/60 pt-1">{state.paddingBottom}px</div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full text-[10px] font-bold tracking-widest text-accent/60 pr-1 [writing-mode:vertical-lr]">{state.paddingLeft}px</div>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full text-[10px] font-bold tracking-widest text-accent/60 pl-1 [writing-mode:vertical-lr]">{state.paddingRight}px</div>

                {Array.from({ length: state.childCount }, (_, i) => (
                  <div key={i} className="border-2 border-border bg-muted/50 min-w-[60px] min-h-[60px] flex items-center justify-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

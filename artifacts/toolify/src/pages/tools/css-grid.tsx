import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, Plus, Minus } from "lucide-react";

interface GridState {
  cols: number;
  rows: number;
  colSizes: string[];
  rowSizes: string[];
  gap: number;
  rowGap: number;
  colGap: number;
  uniformGap: boolean;
  items: number;
  justifyItems: string;
  alignItems: string;
  justifyContent: string;
  alignContent: string;
}

const DEFAULT: GridState = {
  cols: 3, rows: 3,
  colSizes: ["1fr", "1fr", "1fr"],
  rowSizes: ["1fr", "1fr", "1fr"],
  gap: 16, rowGap: 16, colGap: 16, uniformGap: true,
  items: 6,
  justifyItems: "stretch", alignItems: "stretch",
  justifyContent: "stretch", alignContent: "stretch",
};

const PRESETS = [
  { name: "HOLY GRAIL", cols: 3, rows: 3, colSizes: ["200px", "1fr", "200px"], rowSizes: ["auto", "1fr", "auto"], items: 5, gap: 0 },
  { name: "SIDEBAR", cols: 2, rows: 1, colSizes: ["280px", "1fr"], rowSizes: ["1fr"], items: 2, gap: 0 },
  { name: "CARD GRID", cols: 3, rows: 2, colSizes: ["1fr", "1fr", "1fr"], rowSizes: ["1fr", "1fr"], items: 6, gap: 24 },
  { name: "DASHBOARD", cols: 4, rows: 3, colSizes: ["1fr", "1fr", "1fr", "1fr"], rowSizes: ["auto", "1fr", "auto"], items: 8, gap: 16 },
  { name: "MASONRY 2", cols: 2, rows: 3, colSizes: ["1fr", "1fr"], rowSizes: ["auto", "auto", "auto"], items: 4, gap: 12 },
  { name: "EQUAL 4×4", cols: 4, rows: 4, colSizes: ["1fr", "1fr", "1fr", "1fr"], rowSizes: ["1fr", "1fr", "1fr", "1fr"], items: 16, gap: 8 },
];

const SIZE_OPTIONS = ["1fr", "2fr", "auto", "100px", "150px", "200px", "250px", "300px", "minmax(100px,1fr)", "min-content", "max-content"];
const ALIGN_OPTIONS = ["stretch", "start", "center", "end"];

export default function CSSGrid() {
  const [state, setState] = useState<GridState>(DEFAULT);

  const update = (patch: Partial<GridState>) => setState(s => ({ ...s, ...patch }));

  const setCols = (n: number) => {
    const colSizes = Array.from({ length: n }, (_, i) => state.colSizes[i] || "1fr");
    update({ cols: n, colSizes });
  };

  const setRows = (n: number) => {
    const rowSizes = Array.from({ length: n }, (_, i) => state.rowSizes[i] || "1fr");
    update({ rows: n, rowSizes });
  };

  const updateColSize = (i: number, v: string) => {
    const sizes = [...state.colSizes];
    sizes[i] = v;
    update({ colSizes: sizes });
  };

  const updateRowSize = (i: number, v: string) => {
    const sizes = [...state.rowSizes];
    sizes[i] = v;
    update({ rowSizes: sizes });
  };

  const css = useMemo(() => {
    const lines: string[] = ["display: grid;"];
    lines.push(`grid-template-columns: ${state.colSizes.join(" ")};`);
    lines.push(`grid-template-rows: ${state.rowSizes.join(" ")};`);
    if (state.uniformGap) {
      lines.push(`gap: ${state.gap}px;`);
    } else {
      lines.push(`row-gap: ${state.rowGap}px;`);
      lines.push(`column-gap: ${state.colGap}px;`);
    }
    if (state.justifyItems !== "stretch") lines.push(`justify-items: ${state.justifyItems};`);
    if (state.alignItems !== "stretch") lines.push(`align-items: ${state.alignItems};`);
    if (state.justifyContent !== "stretch") lines.push(`justify-content: ${state.justifyContent};`);
    if (state.alignContent !== "stretch") lines.push(`align-content: ${state.alignContent};`);
    return lines.join("\n");
  }, [state]);

  const tailwind = useMemo(() => {
    const parts = ["grid"];
    parts.push(`grid-cols-${state.cols}`);
    parts.push(`grid-rows-${state.rows}`);
    const g = state.uniformGap ? state.gap : null;
    if (g !== null) parts.push(`gap-[${g}px]`);
    return parts.join(" ");
  }, [state]);

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: state.colSizes.join(" "),
    gridTemplateRows: state.rowSizes.join(" "),
    gap: state.uniformGap ? state.gap : undefined,
    rowGap: !state.uniformGap ? state.rowGap : undefined,
    columnGap: !state.uniformGap ? state.colGap : undefined,
    justifyItems: state.justifyItems as any,
    alignItems: state.alignItems as any,
    justifyContent: state.justifyContent as any,
    alignContent: state.alignContent as any,
  };

  const reset = () => setState(DEFAULT);
  const applyPreset = (p: typeof PRESETS[0]) => {
    setState({ ...DEFAULT, cols: p.cols, rows: p.rows, colSizes: [...p.colSizes], rowSizes: [...p.rowSizes], items: p.items, gap: p.gap, rowGap: p.gap, colGap: p.gap });
  };

  const Selector = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) => (
    <div>
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1 mt-1">
        {options.map(o => (
          <button key={o} onClick={() => onChange(o)} className={`border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${value === o ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{o}</button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="css-grid">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>COLUMNS — {state.cols}</Label>
                <div className="flex items-center gap-1 mt-1">
                  <Button variant="outline" size="icon" className="w-8 h-8" aria-label="Decrease columns" onClick={() => state.cols > 1 && setCols(state.cols - 1)}><Minus className="w-3 h-3" /></Button>
                  <span className="text-lg font-bold font-mono text-accent w-8 text-center">{state.cols}</span>
                  <Button variant="outline" size="icon" className="w-8 h-8" aria-label="Increase columns" onClick={() => state.cols < 12 && setCols(state.cols + 1)}><Plus className="w-3 h-3" /></Button>
                </div>
              </div>
              <div>
                <Label>ROWS — {state.rows}</Label>
                <div className="flex items-center gap-1 mt-1">
                  <Button variant="outline" size="icon" className="w-8 h-8" aria-label="Decrease rows" onClick={() => state.rows > 1 && setRows(state.rows - 1)}><Minus className="w-3 h-3" /></Button>
                  <span className="text-lg font-bold font-mono text-accent w-8 text-center">{state.rows}</span>
                  <Button variant="outline" size="icon" className="w-8 h-8" aria-label="Increase rows" onClick={() => state.rows < 12 && setRows(state.rows + 1)}><Plus className="w-3 h-3" /></Button>
                </div>
              </div>
            </div>

            <div>
              <Label>COLUMN SIZES</Label>
              <div className="space-y-1 mt-1">
                {state.colSizes.map((s, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-muted-foreground w-6">{i + 1}</span>
                    <select value={SIZE_OPTIONS.includes(s) ? s : ""} onChange={e => updateColSize(i, e.target.value)} className="bg-muted border-2 border-border px-2 py-1 text-xs font-mono flex-1 focus:outline-none focus:border-accent text-foreground">
                      {SIZE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <Input value={s} onChange={e => updateColSize(i, e.target.value)} className="font-mono text-xs w-24" />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>ROW SIZES</Label>
              <div className="space-y-1 mt-1">
                {state.rowSizes.map((s, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-muted-foreground w-6">{i + 1}</span>
                    <select value={SIZE_OPTIONS.includes(s) ? s : ""} onChange={e => updateRowSize(i, e.target.value)} className="bg-muted border-2 border-border px-2 py-1 text-xs font-mono flex-1 focus:outline-none focus:border-accent text-foreground">
                      {SIZE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <Input value={s} onChange={e => updateRowSize(i, e.target.value)} className="font-mono text-xs w-24" />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>GAP — {state.uniformGap ? `${state.gap}px` : `${state.rowGap}×${state.colGap}px`}</Label>
                <button onClick={() => update({ uniformGap: !state.uniformGap })} className="text-[9px] font-bold uppercase tracking-widest text-accent">{state.uniformGap ? "SPLIT" : "UNIFORM"}</button>
              </div>
              {state.uniformGap ? (
                <input type="range" min="0" max="64" value={state.gap} onChange={e => update({ gap: +e.target.value, rowGap: +e.target.value, colGap: +e.target.value })} className="w-full accent-accent mt-1" />
              ) : (
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div><span className="text-[9px] text-muted-foreground">ROW</span><input type="range" min="0" max="64" value={state.rowGap} onChange={e => update({ rowGap: +e.target.value })} className="w-full accent-accent" /></div>
                  <div><span className="text-[9px] text-muted-foreground">COL</span><input type="range" min="0" max="64" value={state.colGap} onChange={e => update({ colGap: +e.target.value })} className="w-full accent-accent" /></div>
                </div>
              )}
            </div>

            <div>
              <Label>ITEMS — {state.items}</Label>
              <input type="range" min="1" max={state.cols * state.rows} value={state.items} onChange={e => update({ items: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <Selector label="JUSTIFY ITEMS" value={state.justifyItems} options={ALIGN_OPTIONS} onChange={v => update({ justifyItems: v })} />
            <Selector label="ALIGN ITEMS" value={state.alignItems} options={ALIGN_OPTIONS} onChange={v => update({ alignItems: v })} />

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-2 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-1" /> CSS</Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(tailwind); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3 mr-1" /> TW</Button>
            </div>

            <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto">{css}</pre>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW — {state.cols}×{state.rows}</span>
              <span className="text-xs font-mono text-muted-foreground">{state.items} items</span>
            </div>
            <div className="flex-1 p-8 flex items-center justify-center">
              <div className="w-full max-w-2xl aspect-video border-2 border-border p-4">
                <div style={gridStyle} className="w-full h-full">
                  {Array.from({ length: state.items }, (_, i) => (
                    <div key={i} className="border-2 border-accent/40 bg-accent/10 flex items-center justify-center min-h-[40px]">
                      <span className="text-xs font-bold font-mono text-accent">{i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const SAMPLE_TEXT = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.

Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.`;

const RULE_STYLES = ["none", "solid", "dashed", "dotted", "double", "groove", "ridge"];

const PRESETS = [
  { name: "NEWSPAPER", count: 3, gap: 40, ruleStyle: "solid", ruleWidth: 1, ruleColor: "#3F3F46", fill: "balance" },
  { name: "MAGAZINE", count: 2, gap: 60, ruleStyle: "none", ruleWidth: 0, ruleColor: "#3F3F46", fill: "auto" },
  { name: "WIDE 4-COL", count: 4, gap: 30, ruleStyle: "dashed", ruleWidth: 1, ruleColor: "#27272A", fill: "balance" },
  { name: "MINIMAL", count: 2, gap: 40, ruleStyle: "none", ruleWidth: 0, ruleColor: "#3F3F46", fill: "auto" },
  { name: "RULED", count: 3, gap: 30, ruleStyle: "solid", ruleWidth: 2, ruleColor: "#DFE104", fill: "balance" },
  { name: "DENSE", count: 5, gap: 20, ruleStyle: "dotted", ruleWidth: 1, ruleColor: "#3F3F46", fill: "auto" },
  { name: "ACCENT", count: 2, gap: 50, ruleStyle: "double", ruleWidth: 3, ruleColor: "#DFE104", fill: "balance" },
  { name: "WIDE GAP", count: 3, gap: 80, ruleStyle: "none", ruleWidth: 0, ruleColor: "#3F3F46", fill: "auto" },
];

export default function CSSColumnsPage() {
  const [count, setCount] = useState(3);
  const [gap, setGap] = useState(40);
  const [ruleStyle, setRuleStyle] = useState("solid");
  const [ruleWidth, setRuleWidth] = useState(1);
  const [ruleColor, setRuleColor] = useState("#3F3F46");
  const [fill, setFill] = useState<"auto" | "balance">("balance");
  const [columnWidth, setColumnWidth] = useState(0);
  const [spanAll, setSpanAll] = useState(false);
  const [text, setText] = useState(SAMPLE_TEXT);

  const css = useMemo(() => {
    const lines: string[] = [];
    if (columnWidth > 0) {
      lines.push(`column-width: ${columnWidth}px;`);
    } else {
      lines.push(`column-count: ${count};`);
    }
    lines.push(`column-gap: ${gap}px;`);
    if (ruleStyle !== "none") {
      lines.push(`column-rule: ${ruleWidth}px ${ruleStyle} ${ruleColor};`);
    }
    lines.push(`column-fill: ${fill};`);
    return lines.join("\n");
  }, [count, gap, ruleStyle, ruleWidth, ruleColor, fill, columnWidth]);

  const previewStyle: React.CSSProperties = {
    columnCount: columnWidth > 0 ? undefined : count,
    columnWidth: columnWidth > 0 ? `${columnWidth}px` : undefined,
    columnGap: `${gap}px`,
    columnRule: ruleStyle !== "none" ? `${ruleWidth}px ${ruleStyle} ${ruleColor}` : undefined,
    columnFill: fill,
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setCount(p.count);
    setGap(p.gap);
    setRuleStyle(p.ruleStyle);
    setRuleWidth(p.ruleWidth);
    setRuleColor(p.ruleColor);
    setFill(p.fill as "auto" | "balance");
    setColumnWidth(0);
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="css-columns">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => applyPreset(PRESETS[0])}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="flex gap-1">
              <button onClick={() => setColumnWidth(0)} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${columnWidth === 0 ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>BY COUNT</button>
              <button onClick={() => setColumnWidth(200)} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${columnWidth > 0 ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>BY WIDTH</button>
            </div>

            {columnWidth === 0 ? (
              <div>
                <Label>COLUMN COUNT — {count}</Label>
                <input type="range" min="1" max="6" value={count} onChange={e => setCount(+e.target.value)} className="w-full accent-accent mt-1" />
              </div>
            ) : (
              <div>
                <Label>COLUMN WIDTH — {columnWidth}px</Label>
                <input type="range" min="100" max="400" step="10" value={columnWidth} onChange={e => setColumnWidth(+e.target.value)} className="w-full accent-accent mt-1" />
              </div>
            )}

            <div>
              <Label>GAP — {gap}px</Label>
              <input type="range" min="0" max="100" value={gap} onChange={e => setGap(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>COLUMN RULE</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {RULE_STYLES.map(s => (
                  <button key={s} onClick={() => setRuleStyle(s)} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${ruleStyle === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            {ruleStyle !== "none" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>RULE WIDTH — {ruleWidth}px</Label>
                  <input type="range" min="1" max="10" value={ruleWidth} onChange={e => setRuleWidth(+e.target.value)} className="w-full accent-accent mt-1" />
                </div>
                <div>
                  <Label>RULE COLOR</Label>
                  <div className="flex gap-1 mt-1">
                    <input type="color" value={ruleColor} onChange={e => setRuleColor(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                    <span className="text-xs font-mono text-muted-foreground self-center">{ruleColor}</span>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label>COLUMN FILL</Label>
              <div className="flex gap-1 mt-1">
                {(["auto", "balance"] as const).map(f => (
                  <button key={f} onClick={() => setFill(f)} className={`flex-1 border-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${fill === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
            </div>

            <button onClick={() => setSpanAll(!spanAll)} className={`w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${spanAll ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>FIRST PARAGRAPH SPAN ALL</button>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW — {columnWidth > 0 ? `${columnWidth}px width` : `${count} columns`}</span>
            </div>
            <div className="flex-1 p-8 overflow-auto">
              <div style={previewStyle} className="text-foreground/80 text-sm leading-relaxed">
                {text.split("\n\n").map((para, i) => (
                  <p key={i} className="mb-4" style={i === 0 && spanAll ? { columnSpan: "all", fontWeight: 700, fontSize: "1.1rem", marginBottom: "1rem" } : undefined}>{para}</p>
                ))}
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

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, X } from "lucide-react";

type Feature = "min-width" | "max-width" | "min-height" | "max-height" | "orientation" | "prefers-color-scheme" | "prefers-reduced-motion" | "hover" | "pointer" | "resolution" | "aspect-ratio" | "display-mode";

interface QueryCondition {
  feature: Feature;
  value: string;
}

interface MediaQuery {
  conditions: QueryCondition[];
  operator: "and" | "or";
  cssContent: string;
}

const FEATURES: { value: Feature; label: string; options?: string[] }[] = [
  { value: "min-width", label: "MIN WIDTH" },
  { value: "max-width", label: "MAX WIDTH" },
  { value: "min-height", label: "MIN HEIGHT" },
  { value: "max-height", label: "MAX HEIGHT" },
  { value: "orientation", label: "ORIENTATION", options: ["portrait", "landscape"] },
  { value: "prefers-color-scheme", label: "COLOR SCHEME", options: ["dark", "light"] },
  { value: "prefers-reduced-motion", label: "REDUCED MOTION", options: ["reduce", "no-preference"] },
  { value: "hover", label: "HOVER", options: ["hover", "none"] },
  { value: "pointer", label: "POINTER", options: ["fine", "coarse", "none"] },
  { value: "resolution", label: "RESOLUTION" },
  { value: "aspect-ratio", label: "ASPECT RATIO" },
  { value: "display-mode", label: "DISPLAY MODE", options: ["fullscreen", "standalone", "minimal-ui", "browser"] },
];

const DEVICE_PRESETS = [
  { name: "MOBILE", conditions: [{ feature: "max-width" as Feature, value: "767px" }], css: "/* Mobile styles */\n  font-size: 14px;\n  padding: 16px;" },
  { name: "TABLET", conditions: [{ feature: "min-width" as Feature, value: "768px" }, { feature: "max-width" as Feature, value: "1023px" }], css: "/* Tablet styles */\n  font-size: 16px;\n  padding: 24px;" },
  { name: "DESKTOP", conditions: [{ feature: "min-width" as Feature, value: "1024px" }], css: "/* Desktop styles */\n  font-size: 18px;\n  max-width: 1200px;" },
  { name: "LARGE SCREEN", conditions: [{ feature: "min-width" as Feature, value: "1440px" }], css: "/* Large screen */\n  max-width: 1400px;" },
  { name: "DARK MODE", conditions: [{ feature: "prefers-color-scheme" as Feature, value: "dark" }], css: "/* Dark mode */\n  background: #09090b;\n  color: #fafafa;" },
  { name: "LIGHT MODE", conditions: [{ feature: "prefers-color-scheme" as Feature, value: "light" }], css: "/* Light mode */\n  background: #ffffff;\n  color: #09090b;" },
  { name: "PORTRAIT", conditions: [{ feature: "orientation" as Feature, value: "portrait" }], css: "/* Portrait layout */\n  flex-direction: column;" },
  { name: "LANDSCAPE", conditions: [{ feature: "orientation" as Feature, value: "landscape" }], css: "/* Landscape layout */\n  flex-direction: row;" },
  { name: "RETINA", conditions: [{ feature: "resolution" as Feature, value: "2dppx" }], css: "/* Retina display */\n  background-image: url('image@2x.png');" },
  { name: "TOUCH", conditions: [{ feature: "pointer" as Feature, value: "coarse" }], css: "/* Touch devices */\n  min-height: 44px;\n  padding: 12px;" },
  { name: "NO MOTION", conditions: [{ feature: "prefers-reduced-motion" as Feature, value: "reduce" }], css: "/* Reduced motion */\n  animation: none;\n  transition: none;" },
  { name: "PWA", conditions: [{ feature: "display-mode" as Feature, value: "standalone" }], css: "/* PWA standalone */\n  padding-top: env(safe-area-inset-top);" },
];

const BREAKPOINT_SYSTEMS = [
  { name: "TAILWIND", breakpoints: [{ label: "sm", width: "640px" }, { label: "md", width: "768px" }, { label: "lg", width: "1024px" }, { label: "xl", width: "1280px" }, { label: "2xl", width: "1536px" }] },
  { name: "BOOTSTRAP", breakpoints: [{ label: "sm", width: "576px" }, { label: "md", width: "768px" }, { label: "lg", width: "992px" }, { label: "xl", width: "1200px" }, { label: "xxl", width: "1400px" }] },
  { name: "MATERIAL", breakpoints: [{ label: "xs", width: "0px" }, { label: "sm", width: "600px" }, { label: "md", width: "900px" }, { label: "lg", width: "1200px" }, { label: "xl", width: "1536px" }] },
];

let nextId = 0;
function getNextId() { return ++nextId; }

export default function MediaQueryTool() {
  const [queries, setQueries] = useState<(MediaQuery & { id: number })[]>([
    { id: getNextId(), conditions: [{ feature: "max-width", value: "767px" }], operator: "and", cssContent: "/* Mobile styles */\n  font-size: 14px;" },
    { id: getNextId(), conditions: [{ feature: "min-width", value: "768px" }], operator: "and", cssContent: "/* Desktop styles */\n  font-size: 18px;" },
  ]);
  const [activeBreakpoints, setActiveBreakpoints] = useState("TAILWIND");

  const output = useMemo(() => {
    return queries.map((q) => {
      const conditionStr = q.conditions.map((c) => {
        const feat = FEATURES.find((f) => f.value === c.feature);
        if (feat?.options) return `(${c.feature}: ${c.value})`;
        if (c.feature === "resolution") return `(min-resolution: ${c.value})`;
        return `(${c.feature}: ${c.value})`;
      }).join(q.operator === "and" ? " and " : ", ");
      return `@media ${conditionStr} {\n  .element {\n  ${q.cssContent}\n  }\n}`;
    }).join("\n\n");
  }, [queries]);

  const addQuery = () => {
    setQueries([...queries, { id: getNextId(), conditions: [{ feature: "min-width", value: "768px" }], operator: "and", cssContent: "/* styles */" }]);
  };

  const removeQuery = (id: number) => {
    if (queries.length > 1) setQueries(queries.filter((q) => q.id !== id));
  };

  const updateQuery = (id: number, updates: Partial<MediaQuery>) => {
    setQueries(queries.map((q) => q.id === id ? { ...q, ...updates } : q));
  };

  const addCondition = (queryId: number) => {
    setQueries(queries.map((q) => q.id === queryId ? { ...q, conditions: [...q.conditions, { feature: "min-width", value: "768px" }] } : q));
  };

  const removeCondition = (queryId: number, condIdx: number) => {
    setQueries(queries.map((q) => {
      if (q.id !== queryId || q.conditions.length <= 1) return q;
      return { ...q, conditions: q.conditions.filter((_, i) => i !== condIdx) };
    }));
  };

  const updateCondition = (queryId: number, condIdx: number, updates: Partial<QueryCondition>) => {
    setQueries(queries.map((q) => {
      if (q.id !== queryId) return q;
      const conditions = q.conditions.map((c, i) => i === condIdx ? { ...c, ...updates } : c);
      return { ...q, conditions };
    }));
  };

  const applyPreset = (p: typeof DEVICE_PRESETS[0]) => {
    setQueries([{ id: getNextId(), conditions: [...p.conditions], operator: "and", cssContent: p.css }]);
  };

  const bp = BREAKPOINT_SYSTEMS.find((b) => b.name === activeBreakpoints);

  return (
    <>
      <Navbar />
      <ToolLayout id="media-query">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            {queries.map((q) => (
              <div key={q.id} className="border-2 border-border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <Label>QUERY #{q.id}</Label>
                  {queries.length > 1 && <button onClick={() => removeQuery(q.id)} aria-label="Remove query" className="text-muted-foreground hover:text-red-400"><X className="w-3 h-3" /></button>}
                </div>
                {q.conditions.map((c, ci) => (
                  <div key={ci} className="flex gap-1 items-center">
                    <select value={c.feature} onChange={(e) => updateCondition(q.id, ci, { feature: e.target.value as Feature, value: FEATURES.find((f) => f.value === e.target.value)?.options?.[0] || "768px" })} className="bg-muted border-2 border-border px-1 py-1 text-[8px] font-bold uppercase tracking-widest focus:outline-none focus:border-accent text-foreground flex-1">
                      {FEATURES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                    {FEATURES.find((f) => f.value === c.feature)?.options ? (
                      <select value={c.value} onChange={(e) => updateCondition(q.id, ci, { value: e.target.value })} className="bg-muted border-2 border-border px-1 py-1 text-[8px] font-mono focus:outline-none focus:border-accent text-foreground w-24">
                        {FEATURES.find((f) => f.value === c.feature)?.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input value={c.value} onChange={(e) => updateCondition(q.id, ci, { value: e.target.value })} className="bg-muted border-2 border-border px-1 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground w-20" />
                    )}
                    {q.conditions.length > 1 && <button onClick={() => removeCondition(q.id, ci)} aria-label="Remove condition" className="text-muted-foreground hover:text-red-400 text-xs">×</button>}
                  </div>
                ))}
                <div className="flex gap-1">
                  <button onClick={() => addCondition(q.id)} className="text-[8px] font-bold text-accent hover:underline">+ CONDITION</button>
                  {q.conditions.length > 1 && (
                    <div className="flex gap-1 ml-auto">
                      {(["and", "or"] as const).map((op) => (
                        <button key={op} onClick={() => updateQuery(q.id, { operator: op })} aria-pressed={q.operator === op} className={`border-2 px-2 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${q.operator === op ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{op}</button>
                      ))}
                    </div>
                  )}
                </div>
                <textarea value={q.cssContent} onChange={(e) => updateQuery(q.id, { cssContent: e.target.value })} rows={3} className="w-full bg-muted border-2 border-border px-2 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
              </div>
            ))}

            <button onClick={addQuery} className="w-full border-2 border-dashed border-border py-2 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors flex items-center justify-center gap-1"><Plus className="w-3 h-3" />ADD QUERY</button>

            <div>
              <Label>DEVICE PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {DEVICE_PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[6px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(output); toast.success("Copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY CSS</Button>
              <Button variant="outline" onClick={() => setQueries([{ id: getNextId(), conditions: [{ feature: "min-width", value: "768px" }], operator: "and", cssContent: "/* styles */" }])}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>CSS OUTPUT</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{queries.length} QUERIES • {output.split("\n").length} LINES</span>
            </div>
            <div className="border-2 border-border overflow-y-auto mb-4" style={{ maxHeight: "45%" }}>
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>

            <div className="flex items-center justify-between mb-1">
              <Label>BREAKPOINTS REFERENCE</Label>
              <div className="flex gap-1">
                {BREAKPOINT_SYSTEMS.map((b) => (
                  <button key={b.name} onClick={() => setActiveBreakpoints(b.name)} aria-pressed={activeBreakpoints === b.name} className={`border-2 px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-widest transition-colors ${activeBreakpoints === b.name ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{b.name}</button>
                ))}
              </div>
            </div>
            <div className="border-2 border-border">
              <div className="flex">
                {bp?.breakpoints.map((b) => (
                  <button key={b.label} onClick={() => { setQueries([{ id: getNextId(), conditions: [{ feature: "min-width", value: b.width }], operator: "and", cssContent: `/* ${b.label} breakpoint */` }]); }} className="flex-1 border-r-2 border-border last:border-r-0 p-2 text-center hover:bg-muted/50 transition-colors">
                    <div className="text-[9px] font-bold text-accent">{b.label}</div>
                    <div className="text-[8px] font-mono text-muted-foreground">{b.width}</div>
                  </button>
                ))}
              </div>
              <div className="h-6 relative border-t-2 border-border">
                {bp?.breakpoints.map((b, i) => {
                  const width = parseInt(b.width);
                  const maxW = parseInt(bp.breakpoints[bp.breakpoints.length - 1].width) + 200;
                  const pct = (width / maxW) * 100;
                  return <div key={b.label} className="absolute top-0 bottom-0 border-l-2 border-accent/30" style={{ left: `${pct}%` }} />;
                })}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

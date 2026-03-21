import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

interface SpecResult {
  selector: string;
  inline: number;
  ids: number;
  classes: number;
  elements: number;
  total: number;
}

function calcSpecificity(selector: string): SpecResult {
  let s = selector.trim();
  if (!s) return { selector: s, inline: 0, ids: 0, classes: 0, elements: 0, total: 0 };

  let ids = 0, classes = 0, elements = 0;

  let work = s;
  work = work.replace(/:not\(([^)]*)\)/g, (_, inner) => {
    const sub = calcSpecificity(inner);
    ids += sub.ids;
    classes += sub.classes;
    elements += sub.elements;
    return "";
  });
  work = work.replace(/:is\(([^)]*)\)/g, (_, inner) => {
    const sub = calcSpecificity(inner);
    ids += sub.ids;
    classes += sub.classes;
    elements += sub.elements;
    return "";
  });
  work = work.replace(/:where\([^)]*\)/g, "");

  const idMatches = work.match(/#[a-zA-Z_][\w-]*/g);
  if (idMatches) ids += idMatches.length;

  const classMatches = work.match(/\.[a-zA-Z_][\w-]*/g);
  if (classMatches) classes += classMatches.length;

  const attrMatches = work.match(/\[[^\]]*\]/g);
  if (attrMatches) classes += attrMatches.length;

  const pseudoClasses = work.match(/:(?!:)[a-zA-Z][\w-]*/g);
  if (pseudoClasses) classes += pseudoClasses.length;

  let stripped = work.replace(/#[a-zA-Z_][\w-]*/g, "")
    .replace(/\.[a-zA-Z_][\w-]*/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/::[a-zA-Z][\w-]*/g, (m) => { elements++; return ""; })
    .replace(/:[a-zA-Z][\w-]*/g, "")
    .replace(/[>+~\s]+/g, " ")
    .trim();

  const elMatches = stripped.match(/[a-zA-Z][\w-]*/g);
  if (elMatches) {
    for (const el of elMatches) {
      if (el !== "not" && el !== "is" && el !== "where" && el !== "has") elements++;
    }
  }

  const total = ids * 10000 + classes * 100 + elements;
  return { selector: s, inline: 0, ids, classes, elements, total };
}

const PRESETS = [
  { name: "ELEMENT", sel: "div" },
  { name: "CLASS", sel: ".card" },
  { name: "ID", sel: "#main" },
  { name: "NESTED CLASS", sel: ".nav .item" },
  { name: "ID + CLASS", sel: "#app .container" },
  { name: "PSEUDO-CLASS", sel: "a:hover" },
  { name: "PSEUDO-ELEM", sel: "p::first-line" },
  { name: "ATTRIBUTE", sel: "input[type='text']" },
  { name: "COMPLEX", sel: "#sidebar .widget > h3.title" },
  { name: "NOT SELECTOR", sel: "li:not(.active)" },
  { name: "BEM PATTERN", sel: ".block__element--modifier" },
  { name: "UNIVERSAL", sel: "* + *" },
  { name: "DEEP NEST", sel: "body #app .main > .content p.intro:first-child" },
  { name: "MULTI-CLASS", sel: ".a.b.c.d" },
  { name: "CHAINED PSEUDO", sel: "input:focus:valid" },
  { name: "SIBLING", sel: "h2 ~ p" },
];

let nextId = 1;
function genId() { return nextId++; }

export default function CSSSpecificity() {
  const [selectors, setSelectors] = useState<{ id: number; text: string }[]>([
    { id: genId(), text: ".nav .item" },
    { id: genId(), text: "#header .logo" },
    { id: genId(), text: "div p span" },
  ]);

  const results = useMemo(() => {
    return selectors
      .filter((s) => s.text.trim())
      .map((s) => calcSpecificity(s.text))
      .sort((a, b) => b.total - a.total);
  }, [selectors]);

  const maxTotal = useMemo(() => Math.max(1, ...results.map((r) => r.total)), [results]);

  const addSelector = () => setSelectors([...selectors, { id: genId(), text: "" }]);
  const removeSelector = (id: number) => setSelectors(selectors.filter((s) => s.id !== id));
  const updateSelector = (id: number, text: string) => setSelectors(selectors.map((s) => s.id === id ? { ...s, text } : s));

  const exportResults = () => {
    const lines = results.map((r) => `${r.selector} → (${r.ids}, ${r.classes}, ${r.elements}) = ${r.total}`).join("\n");
    copyToClipboard(lines);
    toast.success("Results copied");
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="css-specificity">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <div className="flex items-center justify-between">
                <Label>CSS SELECTORS</Label>
                <button onClick={addSelector} className="text-[9px] font-bold text-accent hover:underline flex items-center gap-0.5"><Plus className="w-3 h-3" />ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {selectors.map((s) => (
                  <div key={s.id} className="flex gap-1 items-center">
                    <input value={s.text} onChange={(e) => updateSelector(s.id, e.target.value)} className="flex-1 bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder=".class #id element" spellCheck={false} />
                    <button onClick={() => removeSelector(s.id)} aria-label="Remove selector" className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>QUICK ADD PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setSelectors([...selectors, { id: genId(), text: p.sel }])} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors text-left truncate" title={p.sel}>{p.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>SPECIFICITY LEGEND</Label>
              <div className="mt-1 space-y-1">
                <div className="flex items-center gap-2 text-[9px]"><span className="w-3 h-3 bg-red-500 inline-block border-2 border-red-500"></span><span className="font-mono text-muted-foreground">IDS (#) — ×10,000</span></div>
                <div className="flex items-center gap-2 text-[9px]"><span className="w-3 h-3 bg-amber-500 inline-block border-2 border-amber-500"></span><span className="font-mono text-muted-foreground">CLASSES (.) / ATTRS / PSEUDO — ×100</span></div>
                <div className="flex items-center gap-2 text-[9px]"><span className="w-3 h-3 bg-blue-500 inline-block border-2 border-blue-500"></span><span className="font-mono text-muted-foreground">ELEMENTS / PSEUDO-ELEM — ×1</span></div>
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={exportResults} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY ALL</Button>
              <Button variant="outline" onClick={() => setSelectors([{ id: genId(), text: "" }])}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>SPECIFICITY RANKING</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{results.length} SELECTORS</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              {results.length === 0 ? (
                <div className="flex items-center justify-center h-full"><p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">ADD SELECTORS TO COMPARE</p></div>
              ) : (
                <div className="divide-y divide-border">
                  {results.map((r, i) => {
                    const pct = (r.total / maxTotal) * 100;
                    return (
                      <div key={r.selector + i} className="p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <code className="text-sm font-mono text-foreground">{r.selector}</code>
                          <span className="text-[10px] font-mono font-bold text-accent">{r.total}</span>
                        </div>
                        <div className="flex gap-2 items-center">
                          <div className="flex gap-0.5 text-[9px] font-mono">
                            <span className="bg-red-500/20 text-red-400 px-1.5 py-0.5 border-2 border-red-500/30">{r.ids}</span>
                            <span className="bg-amber-500/20 text-amber-400 px-1.5 py-0.5 border-2 border-amber-500/30">{r.classes}</span>
                            <span className="bg-blue-500/20 text-blue-400 px-1.5 py-0.5 border-2 border-blue-500/30">{r.elements}</span>
                          </div>
                          <div className="flex-1 bg-muted h-3 border-2 border-border overflow-hidden">
                            <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                        <div className="text-[8px] font-mono text-muted-foreground tracking-widest">
                          ({r.ids},{r.classes},{r.elements}) — {r.ids > 0 ? `${r.ids} ID${r.ids > 1 ? "S" : ""}` : ""}{r.ids > 0 && r.classes > 0 ? " + " : ""}{r.classes > 0 ? `${r.classes} CLASS` : ""}{(r.ids > 0 || r.classes > 0) && r.elements > 0 ? " + " : ""}{r.elements > 0 ? `${r.elements} ELEM` : ""}{r.total === 0 ? "NO SPECIFICITY" : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

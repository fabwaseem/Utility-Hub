import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

interface TransitionItem {
  id: string;
  property: string;
  duration: number;
  timingFn: string;
  delay: number;
}

let _tid = 0;
function nextId(): string { return `t-${++_tid}`; }

const PROPERTIES = ["all", "opacity", "transform", "background-color", "color", "border-color", "box-shadow", "width", "height", "padding", "margin", "font-size", "border-radius", "left", "top", "right", "bottom"];
const TIMING_FNS = ["ease", "linear", "ease-in", "ease-out", "ease-in-out", "cubic-bezier(0.68,-0.55,0.27,1.55)", "cubic-bezier(0.22,1,0.36,1)", "steps(4,end)"];
const TIMING_LABELS: Record<string, string> = { "ease": "EASE", "linear": "LINEAR", "ease-in": "EASE-IN", "ease-out": "EASE-OUT", "ease-in-out": "EASE-IN-OUT", "cubic-bezier(0.68,-0.55,0.27,1.55)": "SPRING", "cubic-bezier(0.22,1,0.36,1)": "SMOOTH", "steps(4,end)": "STEPS" };

const DEFAULT: TransitionItem[] = [
  { id: nextId(), property: "all", duration: 300, timingFn: "ease", delay: 0 },
];

const PRESETS = [
  { name: "BASIC", items: [{ property: "all", duration: 300, timingFn: "ease", delay: 0 }] },
  { name: "SMOOTH", items: [{ property: "all", duration: 500, timingFn: "cubic-bezier(0.22,1,0.36,1)", delay: 0 }] },
  { name: "SPRING", items: [{ property: "transform", duration: 600, timingFn: "cubic-bezier(0.68,-0.55,0.27,1.55)", delay: 0 }] },
  { name: "STAGGER", items: [{ property: "opacity", duration: 300, timingFn: "ease-out", delay: 0 }, { property: "transform", duration: 500, timingFn: "ease-out", delay: 100 }] },
  { name: "MULTI", items: [{ property: "background-color", duration: 400, timingFn: "ease", delay: 0 }, { property: "color", duration: 200, timingFn: "ease", delay: 0 }, { property: "transform", duration: 300, timingFn: "ease-out", delay: 0 }] },
  { name: "SLOW", items: [{ property: "all", duration: 1000, timingFn: "ease-in-out", delay: 0 }] },
  { name: "FAST", items: [{ property: "all", duration: 150, timingFn: "ease", delay: 0 }] },
  { name: "STEPS", items: [{ property: "all", duration: 800, timingFn: "steps(4,end)", delay: 0 }] },
];

export default function CSSTransition() {
  const [items, setItems] = useState<TransitionItem[]>(DEFAULT);
  const [hovered, setHovered] = useState(false);

  const addItem = () => {
    setItems(its => [...its, { id: nextId(), property: "opacity", duration: 300, timingFn: "ease", delay: 0 }]);
  };

  const updateItem = (id: string, patch: Partial<TransitionItem>) => {
    setItems(its => its.map(it => it.id === id ? { ...it, ...patch } : it));
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(its => its.filter(it => it.id !== id));
  };

  const css = useMemo(() => {
    const value = items.map(it => `${it.property} ${it.duration}ms ${it.timingFn} ${it.delay}ms`).join(",\n    ");
    return `transition: ${value};`;
  }, [items]);

  const shorthand = useMemo(() => {
    return items.map(it => `${it.property} ${it.duration}ms ${it.timingFn}${it.delay > 0 ? ` ${it.delay}ms` : ""}`).join(", ");
  }, [items]);

  const transitionStyle = {
    transition: shorthand,
    ...(hovered ? {
      transform: "scale(1.1) translateY(-10px)",
      backgroundColor: "#DFE104",
      color: "#09090B",
      borderColor: "#DFE104",
      opacity: 1,
    } : {
      transform: "scale(1) translateY(0px)",
      backgroundColor: "#09090B",
      color: "#FAFAFA",
      borderColor: "#3F3F46",
      opacity: 0.8,
    }),
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setItems(p.items.map(it => ({ ...it, id: nextId() })));
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="css-transition">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Transitions — {items.length}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={addItem}><Plus className="w-3 h-3 mr-1" /> ADD</Button>
                <Button variant="outline" size="sm" onClick={() => setItems(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div className="space-y-3">
              {items.map(it => (
                <div key={it.id} className="border-2 border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-accent uppercase">{it.property}</span>
                    {items.length > 1 && (
                      <button onClick={() => removeItem(it.id)} aria-label={`Remove ${it.property} transition`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                    )}
                  </div>

                  <div>
                    <Label>PROPERTY</Label>
                    <select value={it.property} onChange={e => updateItem(it.id, { property: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground">
                      {PROPERTIES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>

                  <div>
                    <Label>DURATION — {it.duration}ms</Label>
                    <input type="range" min="0" max="3000" step="50" value={it.duration} onChange={e => updateItem(it.id, { duration: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>

                  <div>
                    <Label>TIMING</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {TIMING_FNS.map(tf => (
                        <button key={tf} onClick={() => updateItem(it.id, { timingFn: tf })} className={`border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${it.timingFn === tf ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{TIMING_LABELS[tf] || tf}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>DELAY — {it.delay}ms</Label>
                    <input type="range" min="0" max="2000" step="50" value={it.delay} onChange={e => updateItem(it.id, { delay: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">HOVER THE BOX TO PREVIEW</span>
            </div>
            <div className="flex-1 flex items-center justify-center p-8">
              <div
                className="w-48 h-48 border-2 flex items-center justify-center cursor-pointer select-none"
                style={transitionStyle}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                onFocus={() => setHovered(true)}
                onBlur={() => setHovered(false)}
                tabIndex={0}
                role="button"
                aria-pressed={hovered}
                aria-label="Transition preview element"
              >
                <span className="text-sm font-bold uppercase tracking-widest">{hovered ? "ACTIVE" : "HOVER / FOCUS ME"}</span>
              </div>
            </div>
            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto whitespace-pre-wrap">{css}</pre>
            </div>

            <div className="border-t-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">TIMING VISUALIZATION</span>
              <div className="space-y-1">
                {items.map(it => (
                  <div key={it.id} className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-muted-foreground w-24 shrink-0">{it.property}</span>
                    <div className="flex-1 h-6 bg-muted relative border border-border">
                      <div className="absolute top-0 h-full bg-accent/30" style={{ left: `${(it.delay / 3000) * 100}%`, width: `${(it.duration / 3000) * 100}%` }} />
                      <div className="absolute top-0 h-full border-l-2 border-accent" style={{ left: `${(it.delay / 3000) * 100}%` }} />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground w-16 text-right">{it.duration}ms</span>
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

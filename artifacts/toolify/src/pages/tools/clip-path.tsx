import { useState, useCallback, useMemo, useRef } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, Undo2, Redo2 } from "lucide-react";

interface Point { x: number; y: number }

interface ClipState {
  points: Point[];
}

const PRESETS: { name: string; points: Point[] }[] = [
  { name: "TRIANGLE", points: [{ x: 50, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }] },
  { name: "DIAMOND", points: [{ x: 50, y: 0 }, { x: 100, y: 50 }, { x: 50, y: 100 }, { x: 0, y: 50 }] },
  { name: "PENTAGON", points: [{ x: 50, y: 0 }, { x: 100, y: 38 }, { x: 82, y: 100 }, { x: 18, y: 100 }, { x: 0, y: 38 }] },
  { name: "STAR", points: [{ x: 50, y: 0 }, { x: 61, y: 35 }, { x: 98, y: 35 }, { x: 68, y: 57 }, { x: 79, y: 91 }, { x: 50, y: 70 }, { x: 21, y: 91 }, { x: 32, y: 57 }, { x: 2, y: 35 }, { x: 39, y: 35 }] },
  { name: "ARROW", points: [{ x: 40, y: 0 }, { x: 60, y: 0 }, { x: 60, y: 60 }, { x: 100, y: 60 }, { x: 50, y: 100 }, { x: 0, y: 60 }, { x: 40, y: 60 }] },
  { name: "HEXAGON", points: [{ x: 25, y: 0 }, { x: 75, y: 0 }, { x: 100, y: 50 }, { x: 75, y: 100 }, { x: 25, y: 100 }, { x: 0, y: 50 }] },
  { name: "CHEVRON", points: [{ x: 0, y: 0 }, { x: 75, y: 0 }, { x: 100, y: 50 }, { x: 75, y: 100 }, { x: 0, y: 100 }, { x: 25, y: 50 }] },
  { name: "CROSS", points: [{ x: 33, y: 0 }, { x: 66, y: 0 }, { x: 66, y: 33 }, { x: 100, y: 33 }, { x: 100, y: 66 }, { x: 66, y: 66 }, { x: 66, y: 100 }, { x: 33, y: 100 }, { x: 33, y: 66 }, { x: 0, y: 66 }, { x: 0, y: 33 }, { x: 33, y: 33 }] },
];

const DEFAULT: ClipState = { points: PRESETS[0].points };

export default function ClipPath() {
  const [state, setState] = useState<ClipState>(DEFAULT);
  const [history, setHistory] = useState<ClipState[]>([DEFAULT]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [bgMode, setBgMode] = useState<"grid" | "image">("grid");
  const canvasRef = useRef<HTMLDivElement>(null);

  const push = useCallback((s: ClipState) => {
    const h = history.slice(0, historyIdx + 1);
    h.push(s);
    if (h.length > 50) h.shift();
    setHistory(h);
    setHistoryIdx(h.length - 1);
  }, [history, historyIdx]);

  const update = useCallback((pts: Point[]) => {
    const s = { points: pts };
    setState(s);
    push(s);
  }, [push]);

  const undo = () => { if (historyIdx > 0) { setHistoryIdx(historyIdx - 1); setState(history[historyIdx - 1]); } };
  const redo = () => { if (historyIdx < history.length - 1) { setHistoryIdx(historyIdx + 1); setState(history[historyIdx + 1]); } };
  const reset = () => update(PRESETS[0].points);
  const randomize = () => {
    const n = 4 + Math.floor(Math.random() * 5);
    const pts: Point[] = Array.from({ length: n }, () => ({
      x: Math.round(Math.random() * 100),
      y: Math.round(Math.random() * 100),
    }));
    const cx = pts.reduce((s, p) => s + p.x, 0) / n;
    const cy = pts.reduce((s, p) => s + p.y, 0) / n;
    pts.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    update(pts);
  };

  const clipValue = useMemo(() => {
    return `polygon(${state.points.map(p => `${p.x}% ${p.y}%`).join(", ")})`;
  }, [state.points]);

  const css = `clip-path: ${clipValue};`;
  const tailwind = `[clip-path:${clipValue.replace(/\s/g, "_")}]`;
  const svgPath = useMemo(() => {
    if (state.points.length < 2) return "";
    return state.points.map((p, i) => `${i === 0 ? "M" : "L"}${(p.x / 100).toFixed(3)} ${(p.y / 100).toFixed(3)}`).join(" ") + " Z";
  }, [state.points]);

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const closest = state.points.findIndex(p => Math.abs(p.x - x) < 6 && Math.abs(p.y - y) < 6);
    if (closest >= 0) {
      setDragIdx(closest);
    } else {
      const newPts = [...state.points, { x, y }];
      update(newPts);
      setDragIdx(newPts.length - 1);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (dragIdx === null || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    const pts = [...state.points];
    pts[dragIdx] = { x, y };
    setState({ points: pts });
  };

  const handleCanvasMouseUp = () => {
    if (dragIdx !== null) {
      push(state);
      setDragIdx(null);
    }
  };

  const removePoint = (idx: number) => {
    if (state.points.length <= 3) return;
    update(state.points.filter((_, i) => i !== idx));
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="clip-path">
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
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => update(p.points)} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>POINTS ({state.points.length})</Label>
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {state.points.map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-accent w-6">{i + 1}</span>
                    <span className="text-muted-foreground">{p.x}% {p.y}%</span>
                    {state.points.length > 3 && (
                      <button onClick={() => removePoint(i)} className="ml-auto text-muted-foreground hover:text-red-400 text-xs">×</button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">Click canvas to add points. Drag to move.</p>
            </div>

            <div>
              <Label>BACKGROUND</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {(["grid", "image"] as const).map(m => (
                  <button key={m} onClick={() => setBgMode(m)} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${bgMode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>EXPORT</Label>
              <div className="relative">
                <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto">{css}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => { copyToClipboard(tailwind); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3 mr-1" /> Tailwind</Button>
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => { copyToClipboard(svgPath); toast.success("SVG path copied"); }}><Copy className="w-3 h-3 mr-1" /> SVG Path</Button>
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8">
            <div
              ref={canvasRef}
              className="relative w-80 h-80 cursor-crosshair select-none"
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
            >
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "20px 20px" }} />

              <div
                className="absolute inset-0"
                style={{
                  clipPath: clipValue,
                  background: bgMode === "image"
                    ? "linear-gradient(135deg, #DFE104 0%, #FF6B6B 50%, #4ECDC4 100%)"
                    : "var(--accent)",
                }}
              />

              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polygon
                  points={state.points.map(p => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  strokeDasharray="2 2"
                  className="text-muted-foreground"
                />
              </svg>

              {state.points.map((p, i) => (
                <div
                  key={i}
                  className="absolute w-4 h-4 border-2 border-accent bg-background -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing z-10"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-accent">{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

import { useState, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Download, Undo2, Redo2 } from "lucide-react";

type ShapeType = "wave" | "curve" | "zigzag" | "steps" | "blob-divider";

interface SVGState {
  shapeType: ShapeType;
  width: number;
  height: number;
  color: string;
  amplitude: number;
  frequency: number;
  flip: boolean;
  layers: number;
  opacity: number;
}

const DEFAULT: SVGState = {
  shapeType: "wave",
  width: 1440,
  height: 200,
  color: "#DFE104",
  amplitude: 40,
  frequency: 3,
  flip: false,
  layers: 1,
  opacity: 100,
};

const PRESETS: { name: string; state: Partial<SVGState> }[] = [
  { name: "GENTLE WAVE", state: { shapeType: "wave", amplitude: 30, frequency: 2, height: 150 } },
  { name: "SHARP ZIGZAG", state: { shapeType: "zigzag", amplitude: 50, frequency: 8, height: 120 } },
  { name: "SMOOTH CURVE", state: { shapeType: "curve", amplitude: 60, frequency: 1, height: 200 } },
  { name: "STAIRCASE", state: { shapeType: "steps", amplitude: 40, frequency: 6, height: 160 } },
  { name: "LAYERED", state: { shapeType: "wave", layers: 3, amplitude: 35, frequency: 3, opacity: 60 } },
  { name: "BLOB DIVIDER", state: { shapeType: "blob-divider", amplitude: 50, frequency: 4, height: 180 } },
];

function generatePath(state: SVGState, layerIndex: number = 0): string {
  const { shapeType, width, height, amplitude, frequency, flip, smooth } = state;
  const layerOffset = layerIndex * 15;
  const effectiveAmp = amplitude + layerOffset;
  const midY = flip ? effectiveAmp + 10 : height - effectiveAmp - 10;

  switch (shapeType) {
    case "wave": {
      const points: string[] = [`M0,${flip ? 0 : height}`];
      const segW = width / (frequency * 2);
      for (let i = 0; i <= frequency * 2; i++) {
        const x = i * segW;
        const y = i % 2 === 0 ? midY - effectiveAmp : midY + effectiveAmp;
        if (i === 0) {
          points.push(`L0,${midY}`);
        }
        const cpX = x - segW / 2;
        const prevY = (i - 1) % 2 === 0 ? midY - effectiveAmp : midY + effectiveAmp;
        points.push(`Q${cpX},${i === 0 ? midY : prevY} ${x},${y}`);
      }
      points.push(`L${width},${flip ? 0 : height}`);
      points.push("Z");
      return points.join(" ");
    }
    case "curve": {
      const cp1Y = midY - effectiveAmp * 2;
      const cp2Y = midY + effectiveAmp;
      return `M0,${flip ? 0 : height} L0,${midY} C${width * 0.3},${cp1Y} ${width * 0.7},${cp2Y} ${width},${midY} L${width},${flip ? 0 : height} Z`;
    }
    case "zigzag": {
      const points = [`M0,${flip ? 0 : height} L0,${midY}`];
      const segW = width / frequency;
      for (let i = 0; i < frequency; i++) {
        const x1 = i * segW + segW / 2;
        const x2 = (i + 1) * segW;
        points.push(`L${x1},${i % 2 === 0 ? midY - effectiveAmp : midY + effectiveAmp}`);
        points.push(`L${x2},${midY}`);
      }
      points.push(`L${width},${flip ? 0 : height} Z`);
      return points.join(" ");
    }
    case "steps": {
      const points = [`M0,${flip ? 0 : height} L0,${midY}`];
      const segW = width / frequency;
      for (let i = 0; i < frequency; i++) {
        const y = i % 2 === 0 ? midY - effectiveAmp : midY + effectiveAmp;
        points.push(`L${i * segW},${y}`);
        points.push(`L${(i + 1) * segW},${y}`);
      }
      points.push(`L${width},${midY} L${width},${flip ? 0 : height} Z`);
      return points.join(" ");
    }
    case "blob-divider": {
      const points: string[] = [`M0,${flip ? 0 : height} L0,${midY}`];
      const segW = width / (frequency * 2);
      for (let i = 0; i <= frequency * 2; i++) {
        const x = i * segW;
        const variation = Math.sin(i * 1.5 + layerIndex) * 20;
        const y = i % 2 === 0 ? midY - effectiveAmp + variation : midY + effectiveAmp - variation;
        const cpX = x - segW * 0.5;
        const prevY = (i - 1) % 2 === 0 ? midY - effectiveAmp : midY + effectiveAmp;
        if (i === 0) points.push(`C${width * 0.1},${midY - effectiveAmp} ${width * 0.15},${y} ${x},${y}`);
        else points.push(`S${cpX},${prevY} ${x},${y}`);
      }
      points.push(`L${width},${flip ? 0 : height} Z`);
      return points.join(" ");
    }
    default:
      return "";
  }
}

export default function SVGShapes() {
  const [state, setState] = useState<SVGState>(DEFAULT);
  const [history, setHistory] = useState<SVGState[]>([DEFAULT]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const pushHistory = useCallback((s: SVGState) => {
    const h = history.slice(0, historyIndex + 1);
    h.push(s);
    setHistory(h);
    setHistoryIndex(h.length - 1);
  }, [history, historyIndex]);

  const sanitizeColor = (c: string) => /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#DFE104";

  const update = useCallback((patch: Partial<SVGState>) => {
    if (patch.color !== undefined) patch.color = sanitizeColor(patch.color);
    const n = { ...state, ...patch };
    setState(n);
    pushHistory(n);
  }, [state, pushHistory]);

  const undo = () => { if (historyIndex > 0) { setHistoryIndex(historyIndex - 1); setState(history[historyIndex - 1]); } };
  const redo = () => { if (historyIndex < history.length - 1) { setHistoryIndex(historyIndex + 1); setState(history[historyIndex + 1]); } };

  const pathData = useMemo(() => {
    return Array.from({ length: state.layers }, (_, i) => {
      const d = generatePath(state, i);
      const layerOpacity = state.layers > 1 ? ((state.opacity / 100) * (state.layers - i)) / state.layers : state.opacity / 100;
      return { d, opacity: layerOpacity };
    });
  }, [state]);

  const safeColor = sanitizeColor(state.color);

  const svgContent = useMemo(() => {
    const paths = pathData.map(({ d, opacity }) =>
      `<path d="${d}" fill="${safeColor}" opacity="${opacity.toFixed(2)}" />`
    ).join("\n  ");
    return `<svg viewBox="0 0 ${state.width} ${state.height}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">\n  ${paths}\n</svg>`;
  }, [pathData, safeColor, state.width, state.height]);

  const cssBg = `background-image: url("data:image/svg+xml,${encodeURIComponent(svgContent)}");
background-size: cover;
background-repeat: no-repeat;`;

  return (
    <>
      <Navbar />
      <ToolLayout id="svg-shapes">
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
              <Label>SHAPE TYPE</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {(["wave", "curve", "zigzag", "steps", "blob-divider"] as ShapeType[]).map((t) => (
                  <button key={t} onClick={() => update({ shapeType: t })} className={`border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${state.shapeType === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>COLOR</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={state.color} onChange={(e) => update({ color: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                <Input value={state.color} onChange={(e) => update({ color: e.target.value })} className="flex-1" />
              </div>
            </div>

            <div>
              <Label>HEIGHT — {state.height}PX</Label>
              <input type="range" min="60" max="400" value={state.height} onChange={(e) => update({ height: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>AMPLITUDE — {state.amplitude}</Label>
              <input type="range" min="10" max="100" value={state.amplitude} onChange={(e) => update({ amplitude: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>FREQUENCY — {state.frequency}</Label>
              <input type="range" min="1" max="12" value={state.frequency} onChange={(e) => update({ frequency: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>LAYERS — {state.layers}</Label>
              <input type="range" min="1" max="5" value={state.layers} onChange={(e) => update({ layers: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>OPACITY — {state.opacity}%</Label>
              <input type="range" min="10" max="100" value={state.opacity} onChange={(e) => update({ opacity: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => update({ flip: !state.flip })} className={`border-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.flip ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground hover:border-accent"}`}>
                FLIP
              </button>
            </div>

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

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(svgContent); toast.success("SVG copied"); }}>
                <Copy className="w-4 h-4 mr-2" /> SVG
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(cssBg); toast.success("CSS copied"); }}>
                <Copy className="w-4 h-4 mr-2" /> CSS
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => { downloadFile(svgContent, "shape.svg", "image/svg+xml"); toast.success("Downloaded"); }}>
                <Download className="w-4 h-4 mr-2" /> .SVG
              </Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col justify-end min-h-[500px] relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "20px 20px" }} />
            <svg viewBox={`0 0 ${state.width} ${state.height}`} preserveAspectRatio="none" className="w-full">
              {pathData.map(({ d, opacity }, i) => (
                <path key={i} d={d} fill={safeColor} opacity={opacity.toFixed(2)} />
              ))}
            </svg>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

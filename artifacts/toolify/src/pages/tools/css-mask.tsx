import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type ShapeType = "circle" | "ellipse" | "inset" | "polygon";

interface ClipConfig {
  shape: ShapeType;
  circleRadius: number;
  circleX: number;
  circleY: number;
  ellipseRx: number;
  ellipseRy: number;
  ellipseX: number;
  ellipseY: number;
  insetTop: number;
  insetRight: number;
  insetBottom: number;
  insetLeft: number;
  insetRadius: number;
  polygonPreset: string;
}

const DEFAULT: ClipConfig = {
  shape: "circle", circleRadius: 50, circleX: 50, circleY: 50,
  ellipseRx: 50, ellipseRy: 30, ellipseX: 50, ellipseY: 50,
  insetTop: 10, insetRight: 10, insetBottom: 10, insetLeft: 10, insetRadius: 0,
  polygonPreset: "triangle",
};

const POLYGON_SHAPES: Record<string, string> = {
  triangle: "polygon(50% 0%, 0% 100%, 100% 100%)",
  rhombus: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
  pentagon: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
  hexagon: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
  star: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
  arrow: "polygon(40% 0%, 40% 20%, 100% 20%, 100% 80%, 40% 80%, 40% 100%, 0% 50%)",
  chevron: "polygon(75% 0%, 100% 50%, 75% 100%, 0% 100%, 25% 50%, 0% 0%)",
  cross: "polygon(10% 25%, 35% 25%, 35% 0%, 65% 0%, 65% 25%, 90% 25%, 90% 50%, 65% 50%, 65% 75%, 35% 75%, 35% 50%, 10% 50%)",
  trapezoid: "polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)",
  parallelogram: "polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)",
  octagon: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
  frame: "polygon(0% 0%, 0% 100%, 15% 100%, 15% 15%, 85% 15%, 85% 85%, 15% 85%, 15% 100%, 100% 100%, 100% 0%)",
};

const PRESETS = [
  { name: "CIRCLE", config: { ...DEFAULT, shape: "circle" as ShapeType } },
  { name: "ELLIPSE", config: { ...DEFAULT, shape: "ellipse" as ShapeType } },
  { name: "INSET", config: { ...DEFAULT, shape: "inset" as ShapeType } },
  { name: "ROUNDED INSET", config: { ...DEFAULT, shape: "inset" as ShapeType, insetRadius: 20 } },
  { name: "TRIANGLE", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "triangle" } },
  { name: "RHOMBUS", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "rhombus" } },
  { name: "PENTAGON", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "pentagon" } },
  { name: "HEXAGON", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "hexagon" } },
  { name: "STAR", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "star" } },
  { name: "ARROW", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "arrow" } },
  { name: "OCTAGON", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "octagon" } },
  { name: "FRAME", config: { ...DEFAULT, shape: "polygon" as ShapeType, polygonPreset: "frame" } },
];

export default function CSSMaskTool() {
  const [config, setConfig] = useState<ClipConfig>(DEFAULT);
  const update = (patch: Partial<ClipConfig>) => setConfig(c => ({ ...c, ...patch }));

  const clipPath = useMemo(() => {
    switch (config.shape) {
      case "circle":
        return `circle(${config.circleRadius}% at ${config.circleX}% ${config.circleY}%)`;
      case "ellipse":
        return `ellipse(${config.ellipseRx}% ${config.ellipseRy}% at ${config.ellipseX}% ${config.ellipseY}%)`;
      case "inset":
        return config.insetRadius > 0
          ? `inset(${config.insetTop}% ${config.insetRight}% ${config.insetBottom}% ${config.insetLeft}% round ${config.insetRadius}px)`
          : `inset(${config.insetTop}% ${config.insetRight}% ${config.insetBottom}% ${config.insetLeft}%)`;
      case "polygon":
        return POLYGON_SHAPES[config.polygonPreset] || POLYGON_SHAPES.triangle;
    }
  }, [config]);

  const css = `clip-path: ${clipPath};`;

  return (
    <>
      <Navbar />
      <ToolLayout id="css-mask">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => setConfig(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>SHAPE</Label>
              <div className="flex gap-1 mt-1">
                {(["circle", "ellipse", "inset", "polygon"] as ShapeType[]).map(s => (
                  <button key={s} onClick={() => update({ shape: s })} aria-pressed={config.shape === s} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${config.shape === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            {config.shape === "circle" && (
              <>
                <div>
                  <Label>RADIUS — {config.circleRadius}%</Label>
                  <input type="range" min="1" max="100" value={config.circleRadius} onChange={e => update({ circleRadius: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>CENTER X — {config.circleX}%</Label>
                    <input type="range" min="0" max="100" value={config.circleX} onChange={e => update({ circleX: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>CENTER Y — {config.circleY}%</Label>
                    <input type="range" min="0" max="100" value={config.circleY} onChange={e => update({ circleY: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                </div>
              </>
            )}

            {config.shape === "ellipse" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>RADIUS X — {config.ellipseRx}%</Label>
                    <input type="range" min="1" max="100" value={config.ellipseRx} onChange={e => update({ ellipseRx: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>RADIUS Y — {config.ellipseRy}%</Label>
                    <input type="range" min="1" max="100" value={config.ellipseRy} onChange={e => update({ ellipseRy: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>CENTER X — {config.ellipseX}%</Label>
                    <input type="range" min="0" max="100" value={config.ellipseX} onChange={e => update({ ellipseX: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>CENTER Y — {config.ellipseY}%</Label>
                    <input type="range" min="0" max="100" value={config.ellipseY} onChange={e => update({ ellipseY: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                </div>
              </>
            )}

            {config.shape === "inset" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>TOP — {config.insetTop}%</Label>
                    <input type="range" min="0" max="45" value={config.insetTop} onChange={e => update({ insetTop: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>RIGHT — {config.insetRight}%</Label>
                    <input type="range" min="0" max="45" value={config.insetRight} onChange={e => update({ insetRight: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>BOTTOM — {config.insetBottom}%</Label>
                    <input type="range" min="0" max="45" value={config.insetBottom} onChange={e => update({ insetBottom: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>LEFT — {config.insetLeft}%</Label>
                    <input type="range" min="0" max="45" value={config.insetLeft} onChange={e => update({ insetLeft: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                </div>
                <div>
                  <Label>BORDER RADIUS — {config.insetRadius}px</Label>
                  <input type="range" min="0" max="100" value={config.insetRadius} onChange={e => update({ insetRadius: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
              </>
            )}

            {config.shape === "polygon" && (
              <div>
                <Label>POLYGON SHAPE</Label>
                <div className="grid grid-cols-4 gap-1 mt-1">
                  {Object.keys(POLYGON_SHAPES).map(name => (
                    <button key={name} onClick={() => update({ polygonPreset: name })} aria-pressed={config.polygonPreset === name} className={`border-2 px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.polygonPreset === name ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{name}</button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setConfig(p.config)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
            </div>
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="relative w-80 h-80">
                <div className="absolute inset-0 border-2 border-dashed border-border/30" />
                <div className="absolute inset-0 bg-gradient-to-br from-accent to-accent/50" style={{ clipPath: clipPath }} />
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

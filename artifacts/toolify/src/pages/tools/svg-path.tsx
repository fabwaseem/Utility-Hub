import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

interface PathCmd {
  id: string;
  type: string;
  params: number[];
}

let _pid = 0;
function nextId(): string { return `p-${++_pid}`; }

const CMD_DEFS: Record<string, { name: string; paramNames: string[] }> = {
  M: { name: "Move To", paramNames: ["x", "y"] },
  L: { name: "Line To", paramNames: ["x", "y"] },
  H: { name: "Horiz Line", paramNames: ["x"] },
  V: { name: "Vert Line", paramNames: ["y"] },
  Q: { name: "Quad Curve", paramNames: ["cx", "cy", "x", "y"] },
  C: { name: "Cubic Curve", paramNames: ["cx1", "cy1", "cx2", "cy2", "x", "y"] },
  A: { name: "Arc", paramNames: ["rx", "ry", "rot", "large", "sweep", "x", "y"] },
  Z: { name: "Close Path", paramNames: [] },
};

const DEFAULT_CMDS: PathCmd[] = [
  { id: nextId(), type: "M", params: [10, 80] },
  { id: nextId(), type: "Q", params: [95, 10, 180, 80] },
  { id: nextId(), type: "L", params: [280, 80] },
  { id: nextId(), type: "Q", params: [320, 80, 350, 120] },
  { id: nextId(), type: "L", params: [350, 250] },
  { id: nextId(), type: "L", params: [10, 250] },
  { id: nextId(), type: "Z", params: [] },
];

const PRESETS = [
  { name: "WAVE", cmds: [{ type: "M", params: [0, 150] }, { type: "Q", params: [100, 50, 200, 150] }, { type: "Q", params: [300, 250, 400, 150] }] },
  { name: "HEART", cmds: [{ type: "M", params: [200, 300] }, { type: "C", params: [200, 300, 100, 100, 200, 200] }, { type: "C", params: [300, 100, 200, 300, 200, 300] }, { type: "Z", params: [] }] },
  { name: "STAR", cmds: [{ type: "M", params: [200, 50] }, { type: "L", params: [230, 150] }, { type: "L", params: [350, 150] }, { type: "L", params: [260, 220] }, { type: "L", params: [300, 340] }, { type: "L", params: [200, 260] }, { type: "L", params: [100, 340] }, { type: "L", params: [140, 220] }, { type: "L", params: [50, 150] }, { type: "L", params: [170, 150] }, { type: "Z", params: [] }] },
  { name: "ARROW", cmds: [{ type: "M", params: [50, 200] }, { type: "L", params: [250, 200] }, { type: "L", params: [250, 150] }, { type: "L", params: [350, 225] }, { type: "L", params: [250, 300] }, { type: "L", params: [250, 250] }, { type: "L", params: [50, 250] }, { type: "Z", params: [] }] },
  { name: "TRIANGLE", cmds: [{ type: "M", params: [200, 50] }, { type: "L", params: [350, 350] }, { type: "L", params: [50, 350] }, { type: "Z", params: [] }] },
  { name: "DIAMOND", cmds: [{ type: "M", params: [200, 20] }, { type: "L", params: [380, 200] }, { type: "L", params: [200, 380] }, { type: "L", params: [20, 200] }, { type: "Z", params: [] }] },
];

export default function SVGPath() {
  const [cmds, setCmds] = useState<PathCmd[]>(DEFAULT_CMDS);
  const [fill, setFill] = useState("none");
  const [stroke, setStroke] = useState("#DFE104");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [viewBox, setViewBox] = useState("0 0 400 400");

  const pathD = useMemo(() => {
    return cmds.map(c => `${c.type}${c.params.join(" ")}`).join(" ");
  }, [cmds]);

  const svgCode = useMemo(() => {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="400" height="400">\n  <path d="${pathD}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />\n</svg>`;
  }, [pathD, fill, stroke, strokeWidth, viewBox]);

  const addCmd = (type: string) => {
    const def = CMD_DEFS[type];
    const params = def.paramNames.map(() => 100);
    setCmds(cs => [...cs, { id: nextId(), type, params }]);
  };

  const updateParam = (id: string, paramIdx: number, value: number) => {
    setCmds(cs => cs.map(c => c.id === id ? { ...c, params: c.params.map((p, i) => i === paramIdx ? value : p) } : c));
  };

  const removeCmd = (id: string) => {
    setCmds(cs => cs.filter(c => c.id !== id));
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setCmds(p.cmds.map(c => ({ ...c, id: nextId() })));
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="svg-path">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Commands — {cmds.length}</span>
              <Button variant="outline" size="sm" onClick={() => setCmds(DEFAULT_CMDS)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>ADD COMMAND</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {Object.keys(CMD_DEFS).map(t => (
                  <button key={t} onClick={() => addCmd(t)} className="border-2 border-border px-2 py-1 text-[10px] font-bold font-mono uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{t}</button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {cmds.map(c => (
                <div key={c.id} className="border-2 border-border p-2">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-accent">{c.type}</span>
                      <span className="text-[9px] text-muted-foreground">{CMD_DEFS[c.type]?.name}</span>
                    </div>
                    <button onClick={() => removeCmd(c.id)} aria-label={`Remove ${c.type} command`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  {c.params.length > 0 && (
                    <div className="grid grid-cols-2 gap-1">
                      {c.params.map((p, i) => (
                        <div key={i} className="flex items-center gap-1">
                          <span className="text-[8px] font-mono text-muted-foreground w-6">{CMD_DEFS[c.type]?.paramNames[i]}</span>
                          <Input type="number" value={p} onChange={e => updateParam(c.id, i, +e.target.value)} className="font-mono text-xs h-7" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>FILL</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={fill === "none" ? "#000000" : fill} onChange={e => setFill(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <Input value={fill} onChange={e => setFill(e.target.value)} className="font-mono text-xs" spellCheck={false} />
                </div>
              </div>
              <div>
                <Label>STROKE</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={stroke} onChange={e => setStroke(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <Input value={stroke} onChange={e => setStroke(e.target.value)} className="font-mono text-xs" spellCheck={false} />
                </div>
              </div>
            </div>

            <div>
              <Label>STROKE WIDTH — {strokeWidth}</Label>
              <input type="range" min="0" max="10" step="0.5" value={strokeWidth} onChange={e => setStrokeWidth(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(pathD); toast.success("Path copied"); }}><Copy className="w-3 h-3 mr-1" /> PATH</Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(svgCode); toast.success("SVG copied"); }}><Copy className="w-3 h-3 mr-1" /> SVG</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
              <span className="text-xs font-mono text-muted-foreground truncate max-w-md">{pathD.slice(0, 60)}{pathD.length > 60 ? "..." : ""}</span>
            </div>
            <div className="flex-1 flex items-center justify-center p-8 bg-[#111]">
              <svg viewBox={viewBox} width="400" height="400" className="border-2 border-border/30">
                <defs>
                  <pattern id="svg-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#333" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#svg-grid)" />
                <path d={pathD} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
              </svg>
            </div>
            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[120px] whitespace-pre-wrap text-foreground/80">{svgCode}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

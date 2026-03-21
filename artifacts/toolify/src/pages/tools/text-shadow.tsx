import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  color: string;
}

let _sid = 0;
function nextId(): string { return `ts-${++_sid}`; }

const DEFAULT_LAYERS: ShadowLayer[] = [
  { id: nextId(), x: 2, y: 2, blur: 0, color: "#DFE104" },
  { id: nextId(), x: 4, y: 4, blur: 0, color: "#3F3F46" },
];

const PRESETS = [
  { name: "BRUTALIST", layers: [{ x: 3, y: 3, blur: 0, color: "#DFE104" }] },
  { name: "HARD STACK", layers: [{ x: 2, y: 2, blur: 0, color: "#DFE104" }, { x: 4, y: 4, blur: 0, color: "#3F3F46" }] },
  { name: "NEON GLOW", layers: [{ x: 0, y: 0, blur: 10, color: "#DFE104" }, { x: 0, y: 0, blur: 20, color: "#DFE10480" }, { x: 0, y: 0, blur: 40, color: "#DFE10440" }] },
  { name: "RETRO 3D", layers: [{ x: 1, y: 1, blur: 0, color: "#A1A1AA" }, { x: 2, y: 2, blur: 0, color: "#71717A" }, { x: 3, y: 3, blur: 0, color: "#52525B" }, { x: 4, y: 4, blur: 0, color: "#3F3F46" }, { x: 5, y: 5, blur: 0, color: "#27272A" }] },
  { name: "FIRE", layers: [{ x: 0, y: 0, blur: 4, color: "#FF4500" }, { x: 0, y: 0, blur: 11, color: "#FF8C00" }, { x: 0, y: 0, blur: 19, color: "#FFD700" }] },
  { name: "LONG SHADOW", layers: Array.from({ length: 10 }, (_, i) => ({ x: i + 1, y: i + 1, blur: 0, color: `rgba(0,0,0,${0.3 - i * 0.025})` })) },
  { name: "OUTLINE", layers: [{ x: -1, y: -1, blur: 0, color: "#DFE104" }, { x: 1, y: -1, blur: 0, color: "#DFE104" }, { x: -1, y: 1, blur: 0, color: "#DFE104" }, { x: 1, y: 1, blur: 0, color: "#DFE104" }] },
  { name: "SOFT GLOW", layers: [{ x: 0, y: 0, blur: 5, color: "#FAFAFA80" }, { x: 0, y: 0, blur: 15, color: "#FAFAFA40" }] },
  { name: "DOUBLE", layers: [{ x: -3, y: -3, blur: 0, color: "#DFE104" }, { x: 3, y: 3, blur: 0, color: "#A1A1AA" }] },
  { name: "EMBOSS", layers: [{ x: -1, y: -1, blur: 0, color: "#FAFAFA40" }, { x: 1, y: 1, blur: 0, color: "#00000060" }] },
];

export default function TextShadowTool() {
  const [layers, setLayers] = useState<ShadowLayer[]>(DEFAULT_LAYERS);
  const [text, setText] = useState("TOOLIFY");
  const [textColor, setTextColor] = useState("#FAFAFA");
  const [fontSize, setFontSize] = useState(72);
  const [fontWeight, setFontWeight] = useState(900);
  const [bgColor, setBgColor] = useState("#09090B");

  const addLayer = () => {
    setLayers(ls => [...ls, { id: nextId(), x: 2, y: 2, blur: 0, color: "#DFE104" }]);
  };

  const updateLayer = (id: string, patch: Partial<ShadowLayer>) => {
    setLayers(ls => ls.map(l => l.id === id ? { ...l, ...patch } : l));
  };

  const removeLayer = (id: string) => {
    setLayers(ls => ls.filter(l => l.id !== id));
  };

  const shadowValue = useMemo(() => {
    return layers.map(l => `${l.x}px ${l.y}px ${l.blur}px ${l.color}`).join(", ");
  }, [layers]);

  const css = useMemo(() => {
    return `text-shadow: ${shadowValue};\ncolor: ${textColor};\nfont-size: ${fontSize}px;\nfont-weight: ${fontWeight};`;
  }, [shadowValue, textColor, fontSize, fontWeight]);

  const applyPreset = (p: typeof PRESETS[0]) => {
    setLayers(p.layers.map(l => ({ ...l, id: nextId() })));
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="text-shadow">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Layers — {layers.length}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={addLayer}><Plus className="w-3 h-3 mr-1" /> ADD</Button>
                <Button variant="outline" size="sm" onClick={() => setLayers(DEFAULT_LAYERS)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div className="space-y-2">
              {layers.map((l, i) => (
                <div key={l.id} className="border-2 border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input type="color" value={l.color.slice(0, 7)} onChange={e => updateLayer(l.id, { color: e.target.value })} className="w-5 h-5 border border-border cursor-pointer bg-transparent" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-accent">LAYER {i + 1}</span>
                    </div>
                    <button onClick={() => removeLayer(l.id)} aria-label={`Remove layer ${i + 1}`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[8px] text-muted-foreground">X: {l.x}px</span>
                      <input type="range" min="-30" max="30" value={l.x} onChange={e => updateLayer(l.id, { x: +e.target.value })} className="w-full accent-accent" />
                    </div>
                    <div>
                      <span className="text-[8px] text-muted-foreground">Y: {l.y}px</span>
                      <input type="range" min="-30" max="30" value={l.y} onChange={e => updateLayer(l.id, { y: +e.target.value })} className="w-full accent-accent" />
                    </div>
                    <div>
                      <span className="text-[8px] text-muted-foreground">BLUR: {l.blur}px</span>
                      <input type="range" min="0" max="50" value={l.blur} onChange={e => updateLayer(l.id, { blur: +e.target.value })} className="w-full accent-accent" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Label>TEXT</Label>
              <input value={text} onChange={e => setText(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>TEXT COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground self-center">{textColor}</span>
                </div>
              </div>
              <div>
                <Label>BG COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground self-center">{bgColor}</span>
                </div>
              </div>
            </div>

            <div>
              <Label>FONT SIZE — {fontSize}px</Label>
              <input type="range" min="16" max="200" value={fontSize} onChange={e => setFontSize(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>FONT WEIGHT</Label>
              <div className="flex gap-1 mt-1">
                {[400, 700, 900].map(w => (
                  <button key={w} onClick={() => setFontWeight(w)} className={`flex-1 border-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${fontWeight === w ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{w === 400 ? "NORMAL" : w === 700 ? "BOLD" : "BLACK"}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-5 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
            </div>
            <div className="flex-1 flex items-center justify-center p-8 overflow-hidden" style={{ backgroundColor: bgColor }}>
              <span className="uppercase tracking-tighter text-center break-words max-w-full" style={{ textShadow: shadowValue, color: textColor, fontSize: `${fontSize}px`, fontWeight, fontFamily: "'Space Grotesk', sans-serif" }}>{text}</span>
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

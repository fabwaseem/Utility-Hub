import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map(c => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("");
}

type VisionType = "normal" | "protanopia" | "deuteranopia" | "tritanopia" | "protanomaly" | "deuteranomaly" | "tritanomaly" | "achromatopsia" | "achromatomaly";

const VISION_TYPES: { type: VisionType; name: string; description: string; prevalence: string }[] = [
  { type: "normal", name: "Normal Vision", description: "Trichromatic — full color perception", prevalence: "~92% of population" },
  { type: "protanopia", name: "Protanopia", description: "No red cones — red appears dark", prevalence: "~1% of males" },
  { type: "deuteranopia", name: "Deuteranopia", description: "No green cones — common red-green", prevalence: "~1% of males" },
  { type: "tritanopia", name: "Tritanopia", description: "No blue cones — blue-yellow confusion", prevalence: "~0.003%" },
  { type: "protanomaly", name: "Protanomaly", description: "Weak red cones — mild red-green", prevalence: "~1% of males" },
  { type: "deuteranomaly", name: "Deuteranomaly", description: "Weak green cones — most common CVD", prevalence: "~5% of males" },
  { type: "tritanomaly", name: "Tritanomaly", description: "Weak blue cones — rare blue-yellow", prevalence: "Very rare" },
  { type: "achromatopsia", name: "Achromatopsia", description: "Total color blindness — grayscale only", prevalence: "~0.003%" },
  { type: "achromatomaly", name: "Achromatomaly", description: "Partial color blindness — muted colors", prevalence: "Very rare" },
];

function simulateColorBlindness(r: number, g: number, b: number, type: VisionType): [number, number, number] {
  const matrices: Record<string, number[][]> = {
    normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
    deuteranopia: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
    tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]],
    protanomaly: [[0.817, 0.183, 0], [0.333, 0.667, 0], [0, 0.125, 0.875]],
    deuteranomaly: [[0.8, 0.2, 0], [0.258, 0.742, 0], [0, 0.142, 0.858]],
    tritanomaly: [[0.967, 0.033, 0], [0, 0.733, 0.267], [0, 0.183, 0.817]],
    achromatopsia: [[0.299, 0.587, 0.114], [0.299, 0.587, 0.114], [0.299, 0.587, 0.114]],
    achromatomaly: [[0.618, 0.320, 0.062], [0.163, 0.775, 0.062], [0.163, 0.320, 0.516]],
  };
  const m = matrices[type] || matrices.normal;
  return [
    m[0][0] * r + m[0][1] * g + m[0][2] * b,
    m[1][0] * r + m[1][1] * g + m[1][2] * b,
    m[2][0] * r + m[2][1] * g + m[2][2] * b,
  ];
}

let _cid = 0;
function nextId(): string { return `cb-${++_cid}`; }

interface PaletteColor { id: string; hex: string; name: string; }

const DEFAULT_PALETTE: PaletteColor[] = [
  { id: nextId(), hex: "#DFE104", name: "Accent" },
  { id: nextId(), hex: "#09090B", name: "Background" },
  { id: nextId(), hex: "#FAFAFA", name: "Foreground" },
  { id: nextId(), hex: "#27272A", name: "Muted" },
  { id: nextId(), hex: "#3F3F46", name: "Border" },
  { id: nextId(), hex: "#EF4444", name: "Red" },
  { id: nextId(), hex: "#22C55E", name: "Green" },
  { id: nextId(), hex: "#3B82F6", name: "Blue" },
];

const COLOR_PRESETS = [
  { name: "BRUTALIST", colors: [{ hex: "#DFE104", name: "Accent" }, { hex: "#09090B", name: "BG" }, { hex: "#FAFAFA", name: "FG" }, { hex: "#3F3F46", name: "Border" }] },
  { name: "WARM", colors: [{ hex: "#EF4444", name: "Red" }, { hex: "#F97316", name: "Orange" }, { hex: "#EAB308", name: "Yellow" }, { hex: "#84CC16", name: "Lime" }] },
  { name: "COOL", colors: [{ hex: "#06B6D4", name: "Cyan" }, { hex: "#3B82F6", name: "Blue" }, { hex: "#8B5CF6", name: "Violet" }, { hex: "#EC4899", name: "Pink" }] },
  { name: "TRAFFIC", colors: [{ hex: "#EF4444", name: "Stop" }, { hex: "#EAB308", name: "Caution" }, { hex: "#22C55E", name: "Go" }, { hex: "#6B7280", name: "Neutral" }] },
  { name: "RAINBOW", colors: [{ hex: "#EF4444", name: "Red" }, { hex: "#F97316", name: "Orange" }, { hex: "#EAB308", name: "Yellow" }, { hex: "#22C55E", name: "Green" }, { hex: "#3B82F6", name: "Blue" }, { hex: "#8B5CF6", name: "Purple" }] },
  { name: "MONO", colors: [{ hex: "#000000", name: "Black" }, { hex: "#4B5563", name: "Gray" }, { hex: "#9CA3AF", name: "Silver" }, { hex: "#FFFFFF", name: "White" }] },
];

export default function ColorBlindTool() {
  const [palette, setPalette] = useState<PaletteColor[]>(DEFAULT_PALETTE);
  const [activeVision, setActiveVision] = useState<VisionType>("normal");

  const addColor = () => {
    setPalette(p => [...p, { id: nextId(), hex: "#808080", name: `Color ${p.length + 1}` }]);
  };

  const updateColor = (id: string, patch: Partial<PaletteColor>) => {
    setPalette(p => p.map(c => c.id === id ? { ...c, ...patch } : c));
  };

  const removeColor = (id: string) => {
    setPalette(p => p.filter(c => c.id !== id));
  };

  const simulatedPalette = useMemo(() => {
    return palette.map(c => {
      const [r, g, b] = hexToRgb(c.hex);
      const [sr, sg, sb] = simulateColorBlindness(r, g, b, activeVision);
      return { ...c, simulated: rgbToHex(sr, sg, sb) };
    });
  }, [palette, activeVision]);

  return (
    <>
      <Navbar />
      <ToolLayout id="color-blind">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Palette — {palette.length}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={addColor}><Plus className="w-3 h-3 mr-1" /> ADD</Button>
                <Button variant="outline" size="sm" onClick={() => setPalette(DEFAULT_PALETTE)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div className="space-y-1">
              {palette.map(c => (
                <div key={c.id} className="flex items-center gap-2 border-2 border-border p-2">
                  <input type="color" value={c.hex} onChange={e => updateColor(c.id, { hex: e.target.value })} className="w-6 h-6 border border-border cursor-pointer bg-transparent shrink-0" />
                  <input value={c.name} onChange={e => updateColor(c.id, { name: e.target.value })} className="bg-transparent text-xs font-bold uppercase flex-1 focus:outline-none text-foreground" spellCheck={false} />
                  <span className="text-[9px] font-mono text-muted-foreground">{c.hex}</span>
                  <button onClick={() => removeColor(c.id)} aria-label={`Remove ${c.name}`} className="text-muted-foreground hover:text-red-400 shrink-0"><Trash2 className="w-3 h-3" /></button>
                </div>
              ))}
            </div>

            <div>
              <Label>COLOR PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {COLOR_PRESETS.map(p => (
                  <button key={p.name} onClick={() => setPalette(p.colors.map(c => ({ ...c, id: nextId() })))} className="border-2 border-border px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>VISION TYPE</Label>
              <div className="space-y-1 mt-2">
                {VISION_TYPES.map(v => (
                  <button key={v.type} onClick={() => setActiveVision(v.type)} className={`w-full text-left border-2 p-2 transition-colors ${activeVision === v.type ? "border-accent bg-accent/10" : "border-border hover:border-accent/50"}`}>
                    <span className="text-[10px] font-bold uppercase tracking-widest block">{v.name}</span>
                    <span className="text-[8px] text-muted-foreground">{v.prevalence}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{VISION_TYPES.find(v => v.type === activeVision)?.name.toUpperCase()}</span>
              <p className="text-[9px] text-muted-foreground mt-1">{VISION_TYPES.find(v => v.type === activeVision)?.description}</p>
            </div>

            <div className="border-b-2 border-border p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">ORIGINAL → SIMULATED</span>
              <div className="grid grid-cols-2 gap-4">
                {simulatedPalette.map(c => (
                  <div key={c.id} className="flex items-center gap-2">
                    <div className="w-10 h-10 border-2 border-border shrink-0" style={{ backgroundColor: c.hex }} />
                    <span className="text-lg font-bold text-muted-foreground">→</span>
                    <div className="w-10 h-10 border-2 border-border shrink-0" style={{ backgroundColor: c.simulated }} />
                    <div>
                      <span className="text-[9px] font-bold uppercase block text-foreground">{c.name}</span>
                      <span className="text-[8px] font-mono text-muted-foreground">{c.simulated}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-b-2 border-border p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">PALETTE COMPARISON</span>
              <div className="flex h-16 border-2 border-border overflow-hidden mb-2">
                {simulatedPalette.map(c => (
                  <div key={c.id + "-orig"} className="flex-1" style={{ backgroundColor: c.hex }} />
                ))}
              </div>
              <div className="text-[8px] text-muted-foreground text-center mb-3">ORIGINAL</div>
              <div className="flex h-16 border-2 border-border overflow-hidden mb-2">
                {simulatedPalette.map(c => (
                  <div key={c.id + "-sim"} className="flex-1" style={{ backgroundColor: c.simulated }} />
                ))}
              </div>
              <div className="text-[8px] text-muted-foreground text-center">SIMULATED ({VISION_TYPES.find(v => v.type === activeVision)?.name.toUpperCase()})</div>
            </div>

            <div className="flex-1 p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">UI PREVIEW</span>
              <div className="border-2 border-border p-4 space-y-3" style={{ backgroundColor: simulatedPalette[1]?.simulated || "#09090B" }}>
                <h3 className="text-lg font-bold uppercase" style={{ color: simulatedPalette[2]?.simulated || "#FFF" }}>Sample Heading</h3>
                <p className="text-sm" style={{ color: simulatedPalette[3]?.simulated || "#999" }}>This is body text with muted color.</p>
                <div className="flex gap-2">
                  <div className="px-3 py-1.5 text-xs font-bold uppercase" style={{ backgroundColor: simulatedPalette[0]?.simulated || "#DFE104", color: simulatedPalette[1]?.simulated || "#000" }}>PRIMARY</div>
                  <div className="px-3 py-1.5 text-xs font-bold uppercase border-2" style={{ borderColor: simulatedPalette[4]?.simulated || "#3F3F46", color: simulatedPalette[2]?.simulated || "#FFF" }}>SECONDARY</div>
                </div>
                {palette.length > 5 && (
                  <div className="flex gap-1">
                    {simulatedPalette.slice(5).map(c => (
                      <span key={c.id} className="text-xs font-bold px-2 py-0.5" style={{ color: c.simulated }}>LABEL</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

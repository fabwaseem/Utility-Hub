import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const CURSORS = [
  { name: "auto", category: "General" },
  { name: "default", category: "General" },
  { name: "none", category: "General" },
  { name: "pointer", category: "Links" },
  { name: "context-menu", category: "General" },
  { name: "help", category: "General" },
  { name: "progress", category: "General" },
  { name: "wait", category: "General" },
  { name: "cell", category: "Selection" },
  { name: "crosshair", category: "Selection" },
  { name: "text", category: "Selection" },
  { name: "vertical-text", category: "Selection" },
  { name: "alias", category: "Drag" },
  { name: "copy", category: "Drag" },
  { name: "move", category: "Drag" },
  { name: "no-drop", category: "Drag" },
  { name: "not-allowed", category: "Drag" },
  { name: "grab", category: "Drag" },
  { name: "grabbing", category: "Drag" },
  { name: "all-scroll", category: "Resize" },
  { name: "col-resize", category: "Resize" },
  { name: "row-resize", category: "Resize" },
  { name: "n-resize", category: "Resize" },
  { name: "e-resize", category: "Resize" },
  { name: "s-resize", category: "Resize" },
  { name: "w-resize", category: "Resize" },
  { name: "ne-resize", category: "Resize" },
  { name: "nw-resize", category: "Resize" },
  { name: "se-resize", category: "Resize" },
  { name: "sw-resize", category: "Resize" },
  { name: "ew-resize", category: "Resize" },
  { name: "ns-resize", category: "Resize" },
  { name: "nesw-resize", category: "Resize" },
  { name: "nwse-resize", category: "Resize" },
  { name: "zoom-in", category: "Zoom" },
  { name: "zoom-out", category: "Zoom" },
];

const CATEGORIES = ["All", ...Array.from(new Set(CURSORS.map((c) => c.category)))];

type CustomShape = "crosshair" | "circle" | "target" | "arrow" | "hand" | "pen";

const CUSTOM_SHAPES: { name: CustomShape; label: string }[] = [
  { name: "crosshair", label: "CROSSHAIR" },
  { name: "circle", label: "CIRCLE" },
  { name: "target", label: "TARGET" },
  { name: "arrow", label: "ARROW" },
  { name: "hand", label: "HAND" },
  { name: "pen", label: "PEN" },
];

function sanitizeColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

function buildCustomCursor(shape: CustomShape, color: string, size: number): string {
  const safe = sanitizeColor(color);
  const s = Math.max(8, Math.min(128, size));
  const half = s / 2;
  let svg = "";
  switch (shape) {
    case "crosshair":
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><line x1='${half}' y1='0' x2='${half}' y2='${s}' stroke='${safe}' stroke-width='2'/><line x1='0' y1='${half}' x2='${s}' y2='${half}' stroke='${safe}' stroke-width='2'/></svg>`;
      break;
    case "circle":
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><circle cx='${half}' cy='${half}' r='${half - 2}' fill='none' stroke='${safe}' stroke-width='2'/></svg>`;
      break;
    case "target":
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><circle cx='${half}' cy='${half}' r='${half - 2}' fill='none' stroke='${safe}' stroke-width='2'/><circle cx='${half}' cy='${half}' r='3' fill='${safe}'/></svg>`;
      break;
    case "arrow":
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><polygon points='${s * 0.1},${s * 0.1} ${s * 0.1},${s * 0.8} ${s * 0.35},${s * 0.6} ${s * 0.6},${s * 0.85}' fill='${safe}'/></svg>`;
      break;
    case "hand":
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><circle cx='${half}' cy='${s * 0.3}' r='${s * 0.15}' fill='${safe}'/><rect x='${half - s * 0.1}' y='${s * 0.4}' width='${s * 0.2}' height='${s * 0.4}' rx='${s * 0.05}' fill='${safe}'/></svg>`;
      break;
    case "pen":
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}'><polygon points='${half},${s * 0.1} ${s * 0.35},${s * 0.85} ${s * 0.65},${s * 0.85}' fill='${safe}'/></svg>`;
      break;
  }
  return svg;
}

export default function CSSCursor() {
  const [selected, setSelected] = useState("pointer");
  const [category, setCategory] = useState("All");
  const [useCustom, setUseCustom] = useState(false);
  const [customShape, setCustomShape] = useState<CustomShape>("crosshair");
  const [customColor, setCustomColor] = useState("#DFE104");
  const [customSize, setCustomSize] = useState(32);
  const [hotspotX, setHotspotX] = useState(16);
  const [hotspotY, setHotspotY] = useState(16);

  const filtered = useMemo(() => {
    if (category === "All") return CURSORS;
    return CURSORS.filter((c) => c.category === category);
  }, [category]);

  const customSvg = useMemo(() => buildCustomCursor(customShape, customColor, customSize), [customShape, customColor, customSize]);
  const customDataUri = useMemo(() => `url("data:image/svg+xml,${encodeURIComponent(customSvg)}") ${hotspotX} ${hotspotY}, auto`, [customSvg, hotspotX, hotspotY]);

  const cssOutput = useMemo(() => {
    if (useCustom) {
      return `.custom-cursor {\n  cursor: ${customDataUri};\n}`;
    }
    return `.element {\n  cursor: ${selected};\n}`;
  }, [useCustom, selected, customDataUri]);

  const currentCursor = useCustom ? customDataUri : selected;

  return (
    <>
      <Navbar />
      <ToolLayout id="css-cursor">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setUseCustom(false)} aria-pressed={!useCustom} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${!useCustom ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>CSS CURSORS</button>
                <button onClick={() => setUseCustom(true)} aria-pressed={useCustom} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${useCustom ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>CUSTOM SVG</button>
              </div>
            </div>

            {!useCustom ? (
              <>
                <div>
                  <Label>CATEGORY</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {CATEGORIES.map((c) => (
                      <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${category === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>CURSORS — {filtered.length}</Label>
                  <div className="grid grid-cols-3 gap-1 mt-1">
                    {filtered.map((c) => (
                      <button key={c.name} onClick={() => setSelected(c.name)} aria-pressed={selected === c.name} style={{ cursor: c.name }} className={`border-2 px-1.5 py-2 text-[7px] font-bold uppercase tracking-widest transition-colors ${selected === c.name ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c.name}</button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label>SHAPE</Label>
                  <div className="grid grid-cols-3 gap-1 mt-1">
                    {CUSTOM_SHAPES.map((s) => (
                      <button key={s.name} onClick={() => setCustomShape(s.name)} aria-pressed={customShape === s.name} className={`border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${customShape === s.name ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>COLOR</Label>
                  <div className="flex gap-1 mt-1 items-center">
                    <input type="color" value={customColor} onChange={(e) => setCustomColor(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                    <input value={customColor} onChange={(e) => setCustomColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
                  </div>
                </div>
                <div>
                  <Label>SIZE — {customSize}px</Label>
                  <input type="range" min={16} max={64} value={customSize} onChange={(e) => setCustomSize(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label>HOTSPOT X — {hotspotX}</Label>
                    <input type="range" min={0} max={customSize} value={hotspotX} onChange={(e) => setHotspotX(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
                  </div>
                  <div className="flex-1">
                    <Label>HOTSPOT Y — {hotspotY}</Label>
                    <input type="range" min={0} max={customSize} value={hotspotY} onChange={(e) => setHotspotY(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
                  </div>
                </div>
              </>
            )}

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(cssOutput); toast.success("CSS copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY CSS</Button>
              <Button variant="outline" onClick={() => { setSelected("pointer"); setUseCustom(false); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>CURSOR PREVIEW</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{useCustom ? `CUSTOM ${customShape.toUpperCase()} ${customSize}px` : selected.toUpperCase()}</span>
            </div>
            <div className="border-2 border-border h-64 flex items-center justify-center mb-4" style={{ cursor: currentCursor }}>
              <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest pointer-events-none">MOVE YOUR CURSOR HERE TO PREVIEW</p>
            </div>

            <Label>CSS OUTPUT</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto mt-1">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{cssOutput}</pre>
            </div>

            {useCustom && (
              <div className="mt-4">
                <Label>CURSOR SVG PREVIEW</Label>
                <div className="border-2 border-border p-4 mt-1 flex items-center justify-center bg-[repeating-conic-gradient(#27272A_0%_25%,transparent_0%_50%)_0_0/20px_20px]">
                  <img src={`data:image/svg+xml,${encodeURIComponent(customSvg)}`} alt="Cursor preview" style={{ width: customSize, height: customSize }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

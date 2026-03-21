import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

interface BorderSide {
  width: number;
  style: string;
  color: string;
}

interface BorderState {
  uniform: boolean;
  top: BorderSide;
  right: BorderSide;
  bottom: BorderSide;
  left: BorderSide;
  outlineWidth: number;
  outlineStyle: string;
  outlineColor: string;
  outlineOffset: number;
  showOutline: boolean;
}

const DEFAULT_SIDE: BorderSide = { width: 2, style: "solid", color: "#3F3F46" };

const DEFAULT: BorderState = {
  uniform: true,
  top: { ...DEFAULT_SIDE },
  right: { ...DEFAULT_SIDE },
  bottom: { ...DEFAULT_SIDE },
  left: { ...DEFAULT_SIDE },
  outlineWidth: 0,
  outlineStyle: "solid",
  outlineColor: "#DFE104",
  outlineOffset: 0,
  showOutline: false,
};

const STYLES = ["none", "solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset"];

const PRESETS = [
  { name: "BRUTALIST", state: { ...DEFAULT, uniform: true, top: { width: 2, style: "solid", color: "#3F3F46" } } },
  { name: "THICK", state: { ...DEFAULT, uniform: true, top: { width: 4, style: "solid", color: "#DFE104" } } },
  { name: "DASHED", state: { ...DEFAULT, uniform: true, top: { width: 2, style: "dashed", color: "#A1A1AA" } } },
  { name: "DOTTED", state: { ...DEFAULT, uniform: true, top: { width: 3, style: "dotted", color: "#DFE104" } } },
  { name: "DOUBLE", state: { ...DEFAULT, uniform: true, top: { width: 4, style: "double", color: "#FAFAFA" } } },
  { name: "BOTTOM ONLY", state: { ...DEFAULT, uniform: false, top: { width: 0, style: "none", color: "#3F3F46" }, right: { width: 0, style: "none", color: "#3F3F46" }, bottom: { width: 3, style: "solid", color: "#DFE104" }, left: { width: 0, style: "none", color: "#3F3F46" } } },
  { name: "LEFT ACCENT", state: { ...DEFAULT, uniform: false, top: { width: 1, style: "solid", color: "#27272A" }, right: { width: 1, style: "solid", color: "#27272A" }, bottom: { width: 1, style: "solid", color: "#27272A" }, left: { width: 4, style: "solid", color: "#DFE104" } } },
  { name: "OUTLINED", state: { ...DEFAULT, uniform: true, top: { width: 2, style: "solid", color: "#3F3F46" }, showOutline: true, outlineWidth: 2, outlineStyle: "solid", outlineColor: "#DFE104", outlineOffset: 4 } },
  { name: "RIDGE", state: { ...DEFAULT, uniform: true, top: { width: 4, style: "ridge", color: "#A1A1AA" } } },
  { name: "GROOVE", state: { ...DEFAULT, uniform: true, top: { width: 4, style: "groove", color: "#DFE104" } } },
  { name: "INSET", state: { ...DEFAULT, uniform: true, top: { width: 3, style: "inset", color: "#A1A1AA" } } },
  { name: "MIXED", state: { ...DEFAULT, uniform: false, top: { width: 2, style: "solid", color: "#DFE104" }, right: { width: 2, style: "dashed", color: "#A1A1AA" }, bottom: { width: 2, style: "dotted", color: "#FAFAFA" }, left: { width: 2, style: "double", color: "#3F3F46" } } },
];

export default function BorderGen() {
  const [state, setState] = useState<BorderState>(DEFAULT);

  const update = (patch: Partial<BorderState>) => setState(s => ({ ...s, ...patch }));
  const updateSide = (side: "top" | "right" | "bottom" | "left", patch: Partial<BorderSide>) => {
    if (state.uniform) {
      const newSide = { ...state.top, ...patch };
      update({ top: newSide, right: newSide, bottom: newSide, left: newSide });
    } else {
      update({ [side]: { ...state[side], ...patch } });
    }
  };

  const css = useMemo(() => {
    const lines: string[] = [];
    if (state.uniform) {
      const s = state.top;
      lines.push(`border: ${s.width}px ${s.style} ${s.color};`);
    } else {
      if (state.top.width > 0 || state.top.style !== "none") lines.push(`border-top: ${state.top.width}px ${state.top.style} ${state.top.color};`);
      if (state.right.width > 0 || state.right.style !== "none") lines.push(`border-right: ${state.right.width}px ${state.right.style} ${state.right.color};`);
      if (state.bottom.width > 0 || state.bottom.style !== "none") lines.push(`border-bottom: ${state.bottom.width}px ${state.bottom.style} ${state.bottom.color};`);
      if (state.left.width > 0 || state.left.style !== "none") lines.push(`border-left: ${state.left.width}px ${state.left.style} ${state.left.color};`);
    }
    if (state.showOutline) {
      lines.push(`outline: ${state.outlineWidth}px ${state.outlineStyle} ${state.outlineColor};`);
      if (state.outlineOffset !== 0) lines.push(`outline-offset: ${state.outlineOffset}px;`);
    }
    return lines.join("\n");
  }, [state]);

  const previewStyle: React.CSSProperties = {
    borderTop: `${state.top.width}px ${state.top.style} ${state.top.color}`,
    borderRight: `${state.right.width}px ${state.right.style} ${state.right.color}`,
    borderBottom: `${state.bottom.width}px ${state.bottom.style} ${state.bottom.color}`,
    borderLeft: `${state.left.width}px ${state.left.style} ${state.left.color}`,
    ...(state.showOutline ? { outline: `${state.outlineWidth}px ${state.outlineStyle} ${state.outlineColor}`, outlineOffset: state.outlineOffset } : {}),
  };

  const SideControl = ({ label, side, sideKey }: { label: string; side: BorderSide; sideKey: "top" | "right" | "bottom" | "left" }) => (
    <div className="border-2 border-border p-3 space-y-2">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="flex gap-1 items-center">
        <input type="color" value={side.color} onChange={e => updateSide(sideKey, { color: e.target.value })} className="w-6 h-6 border border-border cursor-pointer bg-transparent shrink-0" />
        <select value={side.style} onChange={e => updateSide(sideKey, { style: e.target.value })} className="bg-muted border border-border px-1 py-0.5 text-[9px] font-mono flex-1 focus:outline-none focus:border-accent text-foreground">
          {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <span className="text-[9px] text-muted-foreground">{side.width}px</span>
        <input type="range" min="0" max="20" value={side.width} onChange={e => updateSide(sideKey, { width: +e.target.value })} className="w-full accent-accent" />
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="border-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => setState(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <button onClick={() => update({ uniform: !state.uniform })} className={`w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.uniform ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{state.uniform ? "UNIFORM — ALL SIDES" : "INDIVIDUAL SIDES"}</button>

            {state.uniform ? (
              <SideControl label="ALL SIDES" side={state.top} sideKey="top" />
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <SideControl label="TOP" side={state.top} sideKey="top" />
                <SideControl label="RIGHT" side={state.right} sideKey="right" />
                <SideControl label="BOTTOM" side={state.bottom} sideKey="bottom" />
                <SideControl label="LEFT" side={state.left} sideKey="left" />
              </div>
            )}

            <button onClick={() => update({ showOutline: !state.showOutline })} className={`w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.showOutline ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>OUTLINE</button>

            {state.showOutline && (
              <div className="border-2 border-border p-3 space-y-2">
                <div className="flex gap-1 items-center">
                  <input type="color" value={state.outlineColor} onChange={e => update({ outlineColor: e.target.value })} className="w-6 h-6 border border-border cursor-pointer bg-transparent" />
                  <select value={state.outlineStyle} onChange={e => update({ outlineStyle: e.target.value })} className="bg-muted border border-border px-1 py-0.5 text-[9px] font-mono flex-1 focus:outline-none focus:border-accent text-foreground">
                    {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground">WIDTH {state.outlineWidth}px</span>
                  <input type="range" min="0" max="10" value={state.outlineWidth} onChange={e => update({ outlineWidth: +e.target.value })} className="w-full accent-accent" />
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground">OFFSET {state.outlineOffset}px</span>
                  <input type="range" min="-10" max="20" value={state.outlineOffset} onChange={e => update({ outlineOffset: +e.target.value })} className="w-full accent-accent" />
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => {
                    const s = p.state;
                    setState({ ...s, right: s.uniform ? s.top : s.right, bottom: s.uniform ? s.top : s.bottom, left: s.uniform ? s.top : s.left });
                  }} className="border-2 border-border px-1 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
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
              <div className="w-64 h-48 flex items-center justify-center bg-muted/30" style={previewStyle}>
                <span className="text-sm font-bold uppercase tracking-widest text-foreground/70">BORDER PREVIEW</span>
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

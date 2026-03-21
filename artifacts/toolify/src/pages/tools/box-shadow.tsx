import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ExportPanel } from "@/components/export-panel";
import { PresetPanel } from "@/components/preset-panel";
import { useToast } from "@/hooks/use-toast";
import { usePresets } from "@/hooks/use-presets";
import { useUndoRedo } from "@/hooks/use-undo-redo";
import { useUrlState } from "@/hooks/use-url-state";
import { copyToClipboard, rgbToString } from "@/lib/utils";
import { Plus, Trash2, Dices, Undo2, Redo2, Lightbulb, Copy as CopyIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

interface ShadowState {
  layers: ShadowLayer[];
  activeLayer: number;
  mode: 'custom' | 'neumorphism' | 'glass';
  previewShape: 'card' | 'button' | 'circle' | 'input';
  previewBg: string;
  lightAngle: number;
}

const defaultLayer: ShadowLayer = {
  id: '1', x: 0, y: 10, blur: 30, spread: -5, color: '#000000', opacity: 50, inset: false,
};

const NEUMORPHISM_PRESETS = {
  raised: (bg: string, angle: number): ShadowLayer[] => {
    const rad = (angle * Math.PI) / 180;
    const dist = 8;
    return [
      { id: 'n1', x: Math.round(Math.cos(rad) * -dist), y: Math.round(Math.sin(rad) * -dist), blur: 16, spread: 0, color: '#ffffff', opacity: 15, inset: false },
      { id: 'n2', x: Math.round(Math.cos(rad) * dist), y: Math.round(Math.sin(rad) * dist), blur: 16, spread: 0, color: '#000000', opacity: 30, inset: false },
    ];
  },
  pressed: (bg: string, angle: number): ShadowLayer[] => {
    const rad = (angle * Math.PI) / 180;
    const dist = 5;
    return [
      { id: 'n1', x: Math.round(Math.cos(rad) * -dist), y: Math.round(Math.sin(rad) * -dist), blur: 10, spread: 0, color: '#ffffff', opacity: 10, inset: true },
      { id: 'n2', x: Math.round(Math.cos(rad) * dist), y: Math.round(Math.sin(rad) * dist), blur: 10, spread: 0, color: '#000000', opacity: 25, inset: true },
    ];
  },
};

const GLASS_PRESETS: ShadowLayer[][] = [
  [
    { id: 'g1', x: 0, y: 8, blur: 32, spread: 0, color: '#000000', opacity: 25, inset: false },
    { id: 'g2', x: 0, y: 0, blur: 0, spread: 1, color: '#ffffff', opacity: 10, inset: true },
  ],
  [
    { id: 'g1', x: 0, y: 25, blur: 50, spread: -12, color: '#000000', opacity: 40, inset: false },
    { id: 'g2', x: 0, y: 1, blur: 0, spread: 0, color: '#ffffff', opacity: 8, inset: true },
  ],
];

const defaultState: ShadowState = {
  layers: [defaultLayer],
  activeLayer: 0,
  mode: 'custom',
  previewShape: 'card',
  previewBg: '#1a1a2e',
  lightAngle: 315,
};

export default function BoxShadow() {
  const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo<ShadowState>(defaultState);
  const { presets, addPreset, removePreset, toggleFavorite } = usePresets<ShadowState>('shadow');
  const { getShareUrl, updateUrl } = useUrlState(state, setState);
  const { toast } = useToast();

  const layer = state.layers[state.activeLayer] || state.layers[0];

  const updateState = useCallback((partial: Partial<ShadowState>) => {
    const newState = { ...state, ...partial };
    setState(newState);
    updateUrl(newState);
  }, [state, setState, updateUrl]);

  const updateLayer = useCallback((partial: Partial<ShadowLayer>) => {
    const newLayers = [...state.layers];
    newLayers[state.activeLayer] = { ...newLayers[state.activeLayer], ...partial };
    updateState({ layers: newLayers });
  }, [state, updateState]);

  const addLayer = () => {
    if (state.layers.length >= 6) return;
    const newLayer: ShadowLayer = { ...defaultLayer, id: Date.now().toString(36), y: 4, blur: 15, spread: 0, opacity: 30 };
    updateState({ layers: [...state.layers, newLayer], activeLayer: state.layers.length });
  };

  const removeLayer = (index: number) => {
    if (state.layers.length <= 1) return;
    const newLayers = state.layers.filter((_, i) => i !== index);
    updateState({ layers: newLayers, activeLayer: Math.min(state.activeLayer, newLayers.length - 1) });
  };

  const applyNeumorphism = (type: 'raised' | 'pressed') => {
    const layers = NEUMORPHISM_PRESETS[type](state.previewBg, state.lightAngle);
    updateState({ layers, activeLayer: 0, mode: 'neumorphism' });
  };

  const applyGlass = (index: number) => {
    updateState({ layers: GLASS_PRESETS[index], activeLayer: 0, mode: 'glass' });
  };

  const randomize = () => {
    const count = Math.floor(Math.random() * 3) + 1;
    const layers: ShadowLayer[] = [];
    for (let i = 0; i < count; i++) {
      layers.push({
        id: Date.now().toString(36) + i,
        x: Math.floor(Math.random() * 30) - 15,
        y: Math.floor(Math.random() * 30),
        blur: Math.floor(Math.random() * 60),
        spread: Math.floor(Math.random() * 20) - 10,
        color: '#000000',
        opacity: Math.floor(Math.random() * 40) + 15,
        inset: Math.random() > 0.7,
      });
    }
    updateState({ layers, activeLayer: 0, mode: 'custom' });
  };

  const boxShadowValue = useMemo(() => {
    return state.layers.map(l => {
      const rgb = rgbToString(l.color);
      return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px rgba(${rgb}, ${l.opacity / 100})`;
    }).join(', ');
  }, [state.layers]);

  const handleShare = async () => {
    const url = getShareUrl();
    await copyToClipboard(url);
    toast({ title: "Link copied!", description: "Share URL copied to clipboard." });
  };

  const exportFormats = useMemo(() => [
    { label: 'CSS', value: `box-shadow: ${boxShadowValue};` },
    { label: 'Tailwind', value: `shadow-[${state.layers.map(l => `${l.inset ? 'inset_' : ''}${l.x}px_${l.y}px_${l.blur}px_${l.spread}px_rgba(${rgbToString(l.color)},${(l.opacity / 100).toFixed(2)})`).join(',')}]` },
    { label: 'React', value: `<div style={{ boxShadow: '${boxShadowValue}' }}>\n  {/* content */}\n</div>` },
    { label: 'SCSS', value: `@mixin custom-shadow {\n  box-shadow: ${boxShadowValue};\n}\n\n$shadow: ${boxShadowValue};` },
    { label: 'JSON', value: JSON.stringify({ layers: state.layers, mode: state.mode }, null, 2) },
  ], [state, boxShadowValue]);

  const shapeClasses: Record<string, string> = {
    card: 'w-48 h-48 sm:w-64 sm:h-64 rounded-2xl',
    button: 'w-48 h-14 sm:w-64 sm:h-16 rounded-xl',
    circle: 'w-40 h-40 sm:w-56 sm:h-56 rounded-full',
    input: 'w-48 h-12 sm:w-64 sm:h-14 rounded-lg',
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="shadow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-card border border-border/50 p-5 rounded-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Controls</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={undo} disabled={!canUndo}><Undo2 className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={redo} disabled={!canRedo}><Redo2 className="w-4 h-4" /></Button>
                </div>
              </div>

              <div className="flex p-1 bg-background border border-border/50 rounded-lg">
                {(['custom', 'neumorphism', 'glass'] as const).map(m => (
                  <button key={m} onClick={() => {
                    if (m === 'neumorphism') applyNeumorphism('raised');
                    else if (m === 'glass') applyGlass(0);
                    else updateState({ mode: m });
                  }}
                    className={cn("flex-1 py-1.5 text-xs font-medium rounded-md transition-all capitalize",
                      state.mode === m ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
                    )}>{m}</button>
                ))}
              </div>

              {state.mode === 'neumorphism' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => applyNeumorphism('raised')}>Raised</Button>
                    <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => applyNeumorphism('pressed')}>Pressed</Button>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <Label className="text-xs flex items-center gap-1"><Lightbulb className="w-3 h-3" /> Light Angle</Label>
                      <span className="text-xs text-muted-foreground font-mono">{state.lightAngle}°</span>
                    </div>
                    <input type="range" min="0" max="360" value={state.lightAngle} onChange={(e) => {
                      updateState({ lightAngle: Number(e.target.value) });
                      applyNeumorphism(state.layers[0]?.inset ? 'pressed' : 'raised');
                    }} className="w-full" />
                  </div>
                </div>
              )}

              {state.mode === 'glass' && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => applyGlass(0)}>Subtle</Button>
                  <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => applyGlass(1)}>Elevated</Button>
                </div>
              )}

              {state.mode === 'custom' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Shadow Layers</Label>
                    <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={addLayer} disabled={state.layers.length >= 6}>
                      <Plus className="w-3 h-3 mr-1" /> Add
                    </Button>
                  </div>
                  <div className="space-y-1.5">
                    {state.layers.map((l, i) => (
                      <div key={l.id} onClick={() => updateState({ activeLayer: i })}
                        className={cn("flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all border",
                          state.activeLayer === i ? "border-primary/50 bg-primary/5" : "border-transparent hover:bg-white/5"
                        )}>
                        <div className="w-4 h-4 rounded border border-border/50" style={{ backgroundColor: l.color, opacity: l.opacity / 100 }} />
                        <span className="text-xs flex-1">{l.inset ? 'Inset ' : ''}Layer {i + 1}</span>
                        <span className="text-[10px] text-muted-foreground">{l.x},{l.y} b{l.blur}</span>
                        {state.layers.length > 1 && (
                          <button onClick={(e) => { e.stopPropagation(); removeLayer(i); }}>
                            <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-border/50">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateLayer({ inset: !layer.inset })}
                        className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                          layer.inset ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                        )}>Inset</button>
                    </div>

                    {[
                      { label: 'X Offset', key: 'x' as const, min: -50, max: 50 },
                      { label: 'Y Offset', key: 'y' as const, min: -50, max: 50 },
                      { label: 'Blur', key: 'blur' as const, min: 0, max: 100 },
                      { label: 'Spread', key: 'spread' as const, min: -50, max: 50 },
                    ].map(ctrl => (
                      <div key={ctrl.key} className="space-y-1">
                        <div className="flex justify-between">
                          <Label className="text-xs">{ctrl.label}</Label>
                          <span className="text-xs text-muted-foreground font-mono">{layer[ctrl.key]}px</span>
                        </div>
                        <input type="range" min={ctrl.min} max={ctrl.max} value={layer[ctrl.key]} onChange={(e) => updateLayer({ [ctrl.key]: Number(e.target.value) })} className="w-full" />
                      </div>
                    ))}

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Color</Label>
                        <div className="relative w-full h-9 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper">
                          <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: layer.color }} />
                          <input type="color" value={layer.color} onChange={(e) => updateLayer({ color: e.target.value })} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <Label className="text-xs">Opacity</Label>
                          <span className="text-xs text-muted-foreground font-mono">{layer.opacity}%</span>
                        </div>
                        <input type="range" min="0" max="100" value={layer.opacity} onChange={(e) => updateLayer({ opacity: Number(e.target.value) })} className="w-full mt-1.5" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button variant="outline" className="w-full bg-white/5 h-9 text-sm" onClick={randomize}>
                <Dices className="w-4 h-4 mr-2" /> Randomize
              </Button>
            </div>

            <div className="bg-card border border-border/50 p-5 rounded-2xl space-y-3">
              <Label className="text-xs text-muted-foreground">Preview Shape</Label>
              <div className="flex gap-1.5 flex-wrap">
                {(['card', 'button', 'circle', 'input'] as const).map(shape => (
                  <button key={shape} onClick={() => updateState({ previewShape: shape })}
                    className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize",
                      state.previewShape === shape ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                    )}>{shape}</button>
                ))}
              </div>
            </div>

            <div className="bg-card border border-border/50 p-5 rounded-2xl">
              <PresetPanel
                presets={presets}
                onSave={(name) => addPreset(name, state)}
                onLoad={(data) => { setState(data); updateUrl(data); }}
                onRemove={removePreset}
                onToggleFavorite={toggleFavorite}
              />
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="flex-1 rounded-2xl min-h-[400px] flex items-center justify-center relative overflow-hidden border border-border/50"
              style={{ backgroundColor: state.previewBg }}>
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '20px 20px' }} />
              <div
                className={cn("bg-card border border-white/5 transition-all duration-200 flex items-center justify-center relative z-10", shapeClasses[state.previewShape])}
                style={{ boxShadow: boxShadowValue }}
              >
                <div className="w-12 h-1 bg-white/10 rounded-full" />
              </div>
            </div>

            <ExportPanel
              formats={exportFormats}
              onShare={handleShare}
              filename="box-shadow"
            />
          </div>
        </div>
      </ToolLayout>
    </div>
  );
}

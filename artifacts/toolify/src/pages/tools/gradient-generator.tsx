import { useState, useMemo, useCallback, useRef } from "react";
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
import { copyToClipboard, svgToCanvas, downloadCanvas } from "@/lib/utils";
import { Plus, Trash2, Dices, Undo2, Redo2, Download, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface GradientStop {
  color: string;
  position: number;
}

interface GradientState {
  type: 'linear' | 'radial' | 'conic';
  angle: number;
  stops: GradientStop[];
  animated: boolean;
  noise: boolean;
  noiseOpacity: number;
}

const MOOD_PRESETS: Record<string, { stops: GradientStop[]; angle: number; label: string }> = {
  sunset: { stops: [{ color: '#FF6B6B', position: 0 }, { color: '#FFE66D', position: 50 }, { color: '#FF8E53', position: 100 }], angle: 135, label: 'Sunset' },
  ocean: { stops: [{ color: '#667EEA', position: 0 }, { color: '#764BA2', position: 100 }], angle: 135, label: 'Ocean' },
  cyberpunk: { stops: [{ color: '#FF006E', position: 0 }, { color: '#8338EC', position: 50 }, { color: '#3A86FF', position: 100 }], angle: 135, label: 'Cyberpunk' },
  forest: { stops: [{ color: '#134E5E', position: 0 }, { color: '#71B280', position: 100 }], angle: 135, label: 'Forest' },
  warm: { stops: [{ color: '#F093FB', position: 0 }, { color: '#F5576C', position: 100 }], angle: 135, label: 'Warm' },
  midnight: { stops: [{ color: '#0F2027', position: 0 }, { color: '#203A43', position: 50 }, { color: '#2C5364', position: 100 }], angle: 180, label: 'Midnight' },
  aurora: { stops: [{ color: '#00C9FF', position: 0 }, { color: '#92FE9D', position: 100 }], angle: 45, label: 'Aurora' },
  lava: { stops: [{ color: '#F12711', position: 0 }, { color: '#F5AF19', position: 100 }], angle: 135, label: 'Lava' },
};

const defaultState: GradientState = {
  type: 'linear',
  angle: 135,
  stops: [
    { color: '#6366F1', position: 0 },
    { color: '#22D3EE', position: 100 },
  ],
  animated: false,
  noise: false,
  noiseOpacity: 0.1,
};

export default function GradientGenerator() {
  const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo<GradientState>(defaultState);
  const { presets, addPreset, removePreset, toggleFavorite } = usePresets<GradientState>('gradient');
  const { getShareUrl, updateUrl } = useUrlState(state, setState);
  const { toast } = useToast();
  const previewRef = useRef<HTMLDivElement>(null);

  const updateState = useCallback((partial: Partial<GradientState>) => {
    const newState = { ...state, ...partial };
    setState(newState);
    updateUrl(newState);
  }, [state, setState, updateUrl]);

  const addStop = () => {
    if (state.stops.length >= 8) return;
    const pos = Math.round((state.stops[state.stops.length - 1].position + state.stops[0].position) / 2);
    const newStops = [...state.stops, { color: '#ffffff', position: pos }].sort((a, b) => a.position - b.position);
    updateState({ stops: newStops });
  };

  const removeStop = (index: number) => {
    if (state.stops.length <= 2) return;
    updateState({ stops: state.stops.filter((_, i) => i !== index) });
  };

  const updateStop = (index: number, key: 'color' | 'position', value: any) => {
    const newStops = [...state.stops];
    newStops[index] = { ...newStops[index], [key]: value };
    if (key === 'position') newStops.sort((a, b) => a.position - b.position);
    updateState({ stops: newStops });
  };

  const randomize = () => {
    const count = Math.floor(Math.random() * 3) + 2;
    const stops: GradientStop[] = [];
    for (let i = 0; i < count; i++) {
      stops.push({
        color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
        position: Math.round((i / (count - 1)) * 100),
      });
    }
    updateState({ stops, angle: Math.floor(Math.random() * 360) });
  };

  const cssValue = useMemo(() => {
    const stopsStr = state.stops.map(s => `${s.color} ${s.position}%`).join(', ');
    if (state.type === 'linear') return `linear-gradient(${state.angle}deg, ${stopsStr})`;
    if (state.type === 'radial') return `radial-gradient(circle, ${stopsStr})`;
    return `conic-gradient(from ${state.angle}deg, ${stopsStr})`;
  }, [state]);

  const animationCSS = useMemo(() => {
    if (!state.animated) return '';
    return `@keyframes gradient-shift {\n  0% { background-position: 0% 50%; }\n  50% { background-position: 100% 50%; }\n  100% { background-position: 0% 50%; }\n}\n\n.animated-gradient {\n  background: ${cssValue};\n  background-size: 200% 200%;\n  animation: gradient-shift 6s ease infinite;\n}`;
  }, [state.animated, cssValue]);

  const tailwindClass = useMemo(() => {
    if (state.type !== 'linear') return `/* Use inline style */\nstyle={{ background: '${cssValue}' }}`;
    const angleMap: Record<number, string> = { 0: 'bg-gradient-to-t', 45: 'bg-gradient-to-tr', 90: 'bg-gradient-to-r', 135: 'bg-gradient-to-br', 180: 'bg-gradient-to-b', 225: 'bg-gradient-to-bl', 270: 'bg-gradient-to-l', 315: 'bg-gradient-to-tl' };
    const closest = Object.keys(angleMap).reduce((prev, curr) => Math.abs(Number(curr) - state.angle) < Math.abs(Number(prev) - state.angle) ? curr : prev);
    const dir = angleMap[Number(closest)];
    const fromColor = state.stops[0]?.color || '#000';
    const toColor = state.stops[state.stops.length - 1]?.color || '#fff';
    const viaColor = state.stops.length > 2 ? state.stops[Math.floor(state.stops.length / 2)]?.color : null;
    let cls = `${dir} from-[${fromColor}] to-[${toColor}]`;
    if (viaColor) cls += ` via-[${viaColor}]`;
    return cls;
  }, [state, cssValue]);

  const exportFormats = useMemo(() => [
    { label: 'CSS', value: `background: ${cssValue};${state.animated ? '\n\n' + animationCSS : ''}` },
    { label: 'Tailwind', value: tailwindClass },
    { label: 'React', value: `export function GradientBg({ children }: { children?: React.ReactNode }) {\n  return (\n    <div style={{ background: '${cssValue}' }}${state.animated ? "\n      className=\"animate-gradient\"" : ""}>\n      {children}\n    </div>\n  );\n}` },
    { label: 'SCSS', value: `$gradient: ${cssValue};\n\n@mixin gradient-bg {\n  background: $gradient;\n${state.animated ? '  background-size: 200% 200%;\n  animation: gradient-shift 6s ease infinite;\n' : ''}}` },
    { label: 'JSON', value: JSON.stringify({ type: state.type, angle: state.angle, stops: state.stops, animated: state.animated }, null, 2) },
  ], [state, cssValue, tailwindClass, animationCSS]);

  const handleShare = async () => {
    const url = getShareUrl();
    await copyToClipboard(url);
    toast({ title: "Link copied!", description: "Share URL copied to clipboard." });
  };

  const handleDownloadImage = async (format: 'png' | 'jpg' | 'webp') => {
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d')!;
    const stops = state.stops;
    let gradient: CanvasGradient;
    if (state.type === 'radial') {
      gradient = ctx.createRadialGradient(960, 540, 0, 960, 540, 960);
    } else {
      const rad = (state.angle - 90) * Math.PI / 180;
      const x1 = 960 + Math.cos(rad + Math.PI) * 960;
      const y1 = 540 + Math.sin(rad + Math.PI) * 540;
      const x2 = 960 + Math.cos(rad) * 960;
      const y2 = 540 + Math.sin(rad) * 540;
      gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    }
    stops.forEach(s => gradient.addColorStop(s.position / 100, s.color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1920, 1080);
    downloadCanvas(canvas, `gradient.${format}`, format);
    toast({ description: `Downloaded as ${format.toUpperCase()}` });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="gradient">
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
                {(['linear', 'radial', 'conic'] as const).map(t => (
                  <button key={t} onClick={() => updateState({ type: t })}
                    className={cn("flex-1 py-1.5 text-xs font-medium rounded-md transition-all capitalize",
                      state.type === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
                    )}>{t}</button>
                ))}
              </div>

              {(state.type === 'linear' || state.type === 'conic') && (
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <Label className="text-xs">Angle</Label>
                    <span className="text-xs text-muted-foreground font-mono">{state.angle}°</span>
                  </div>
                  <input type="range" min="0" max="360" step="1" value={state.angle} onChange={(e) => updateState({ angle: Number(e.target.value) })} className="w-full" />
                </div>
              )}

              <div className="space-y-3 pt-3 border-t border-border/50">
                <div className="flex justify-between items-center">
                  <Label className="text-xs">Color Stops</Label>
                  <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={addStop} disabled={state.stops.length >= 8}>
                    <Plus className="w-3 h-3 mr-1" /> Add
                  </Button>
                </div>

                <div className="w-full h-8 rounded-lg border border-border/50 overflow-hidden relative" style={{ background: cssValue }} />

                {state.stops.map((stop, i) => (
                  <div key={i} className="flex items-center gap-2 bg-background border border-border/50 p-2 rounded-lg">
                    <div className="relative w-7 h-7 rounded-md overflow-hidden color-picker-wrapper shrink-0">
                      <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: stop.color }} />
                      <input type="color" value={stop.color} onChange={(e) => updateStop(i, 'color', e.target.value)} />
                    </div>
                    <div className="flex-1">
                      <input type="range" min="0" max="100" value={stop.position} onChange={(e) => updateStop(i, 'position', Number(e.target.value))} className="w-full" />
                    </div>
                    <span className="text-[10px] font-mono w-8 text-right text-muted-foreground">{stop.position}%</span>
                    <Button variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => removeStop(i)} disabled={state.stops.length <= 2}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-border/50">
                <button onClick={() => updateState({ animated: !state.animated })}
                  className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                    state.animated ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                  )}>Animated</button>
                <button onClick={() => updateState({ noise: !state.noise })}
                  className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                    state.noise ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                  )}>Grain</button>
              </div>

              <Button variant="outline" className="w-full bg-white/5 h-9 text-sm" onClick={randomize}>
                <Dices className="w-4 h-4 mr-2" /> Randomize
              </Button>
            </div>

            <div className="bg-card border border-border/50 p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="w-4 h-4 text-primary" /> Mood Presets</div>
              <div className="grid grid-cols-4 gap-1.5">
                {Object.entries(MOOD_PRESETS).map(([key, preset]) => {
                  const bg = `linear-gradient(135deg, ${preset.stops.map(s => `${s.color} ${s.position}%`).join(', ')})`;
                  return (
                    <button key={key} onClick={() => updateState({ stops: preset.stops, angle: preset.angle })}
                      className="group flex flex-col items-center gap-1">
                      <div className="w-full aspect-square rounded-lg border border-border/50 group-hover:border-primary/50 transition-all group-hover:scale-105" style={{ background: bg }} />
                      <span className="text-[10px] text-muted-foreground group-hover:text-foreground">{preset.label}</span>
                    </button>
                  );
                })}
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
            <div ref={previewRef}
              className={cn("flex-1 rounded-2xl min-h-[400px] shadow-2xl border border-border/50 relative overflow-hidden",
                state.animated && "animate-gradient-shift"
              )}
              style={{
                background: cssValue,
                ...(state.animated ? { backgroundSize: '200% 200%' } : {}),
              }}
            >
              <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none" />
              {state.noise && (
                <div className="absolute inset-0 pointer-events-none" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='${state.noiseOpacity}'/%3E%3C/svg%3E")`,
                  backgroundSize: '128px 128px',
                  opacity: 0.4,
                }} />
              )}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => handleDownloadImage('png')}>
                <Download className="w-3.5 h-3.5" /> PNG
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => handleDownloadImage('jpg')}>
                <Download className="w-3.5 h-3.5" /> JPG
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => handleDownloadImage('webp')}>
                <Download className="w-3.5 h-3.5" /> WebP
              </Button>
            </div>

            <ExportPanel
              formats={exportFormats}
              onShare={handleShare}
              filename="gradient"
            />
          </div>
        </div>
      </ToolLayout>
    </div>
  );
}

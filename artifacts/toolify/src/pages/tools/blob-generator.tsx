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
import { copyToClipboard, downloadFile, svgToCanvas, downloadCanvas } from "@/lib/utils";
import { Dices, Undo2, Redo2, Download, Lock, Unlock, Play, Pause, Plus, Trash2, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface BlobLayer {
  id: string;
  color: string;
  opacity: number;
  seed: number;
  complexity: number;
  randomness: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  blendMode: string;
}

interface BlobState {
  layers: BlobLayer[];
  activeLayer: number;
  bgColor: string;
  useGradientFill: boolean;
  gradientColor1: string;
  gradientColor2: string;
  animated: boolean;
  style: string;
}

const BLEND_MODES = ['normal', 'multiply', 'screen', 'overlay', 'soft-light'];

const BLOB_STYLES: Record<string, { complexity: number; randomness: number; label: string }> = {
  organic: { complexity: 6, randomness: 0.5, label: 'Organic' },
  liquid: { complexity: 8, randomness: 0.7, label: 'Liquid' },
  sharp: { complexity: 4, randomness: 0.3, label: 'Sharp' },
  abstract: { complexity: 10, randomness: 0.9, label: 'Abstract' },
  smooth: { complexity: 5, randomness: 0.2, label: 'Smooth' },
};

function generateBlobPath(points: number, radius: number, randomness: number, seedOffset: number) {
  const angleStep = (Math.PI * 2) / points;
  const pathPoints = [];
  for (let i = 1; i <= points; i++) {
    const xRand = Math.sin(i * seedOffset * 1.3) * randomness;
    const r = radius + xRand * radius * 0.4;
    const theta = i * angleStep;
    const x = 200 + r * Math.cos(theta);
    const y = 200 + r * Math.sin(theta);
    pathPoints.push({ x, y });
  }
  let path = `M ${pathPoints[0].x.toFixed(2)} ${pathPoints[0].y.toFixed(2)}`;
  for (let i = 0; i < points; i++) {
    const p0 = pathPoints[(i - 1 + points) % points];
    const p1 = pathPoints[i];
    const p2 = pathPoints[(i + 1) % points];
    const p3 = pathPoints[(i + 2) % points];
    const cp1x = p1.x + (p2.x - p0.x) * 0.15;
    const cp1y = p1.y + (p2.y - p0.y) * 0.15;
    const cp2x = p2.x - (p3.x - p1.x) * 0.15;
    const cp2y = p2.y - (p3.y - p1.y) * 0.15;
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  path += ' Z';
  return path;
}

const defaultLayer: BlobLayer = {
  id: '1', color: '#6366F1', opacity: 100, seed: 42,
  complexity: 6, randomness: 0.5, offsetX: 0, offsetY: 0, scale: 1, blendMode: 'normal',
};

const defaultState: BlobState = {
  layers: [defaultLayer],
  activeLayer: 0,
  bgColor: 'transparent',
  useGradientFill: false,
  gradientColor1: '#6366F1',
  gradientColor2: '#22D3EE',
  animated: false,
  style: 'organic',
};

export default function BlobGenerator() {
  const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo<BlobState>(defaultState);
  const { presets, addPreset, removePreset, toggleFavorite } = usePresets<BlobState>('blob');
  const { getShareUrl, updateUrl } = useUrlState(state, setState);
  const { toast } = useToast();
  const svgRef = useRef<SVGSVGElement>(null);
  const [lockedProps, setLockedProps] = useState<Set<string>>(new Set());

  const layer = state.layers[state.activeLayer] || state.layers[0];

  const updateState = useCallback((partial: Partial<BlobState>) => {
    const newState = { ...state, ...partial };
    setState(newState);
    updateUrl(newState);
  }, [state, setState, updateUrl]);

  const updateLayer = useCallback((partial: Partial<BlobLayer>) => {
    const newLayers = [...state.layers];
    newLayers[state.activeLayer] = { ...newLayers[state.activeLayer], ...partial };
    updateState({ layers: newLayers });
  }, [state, updateState]);

  const addLayer = () => {
    const newLayer: BlobLayer = {
      ...defaultLayer,
      id: Date.now().toString(36),
      seed: Math.random() * 1000,
      color: ['#22D3EE', '#F59E0B', '#EC4899', '#10B981'][state.layers.length % 4],
      opacity: 60,
      scale: 0.9,
      blendMode: 'screen',
    };
    updateState({ layers: [...state.layers, newLayer], activeLayer: state.layers.length });
  };

  const removeLayer = (index: number) => {
    if (state.layers.length <= 1) return;
    const newLayers = state.layers.filter((_, i) => i !== index);
    updateState({ layers: newLayers, activeLayer: Math.min(state.activeLayer, newLayers.length - 1) });
  };

  const randomize = () => {
    const newLayers = state.layers.map(l => ({
      ...l,
      seed: lockedProps.has('seed') ? l.seed : Math.random() * 1000,
      complexity: lockedProps.has('complexity') ? l.complexity : Math.floor(Math.random() * 8) + 4,
      randomness: lockedProps.has('randomness') ? l.randomness : Math.random() * 0.7 + 0.2,
      color: lockedProps.has('color') ? l.color : '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
    }));
    updateState({ layers: newLayers });
  };

  const applyStyle = (styleKey: string) => {
    const s = BLOB_STYLES[styleKey];
    updateLayer({ complexity: s.complexity, randomness: s.randomness, seed: Math.random() * 1000 });
    updateState({ style: styleKey });
  };

  const toggleLock = (prop: string) => {
    const next = new Set(lockedProps);
    next.has(prop) ? next.delete(prop) : next.add(prop);
    setLockedProps(next);
  };

  const buildSvg = (exportMode = false) => {
    const w = 400, h = 400;
    let defs = '';
    if (state.useGradientFill) {
      defs = `<defs><linearGradient id="blobGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${state.gradientColor1}"/><stop offset="100%" stop-color="${state.gradientColor2}"/></linearGradient></defs>`;
    }
    let paths = '';
    for (const l of state.layers) {
      const path = generateBlobPath(l.complexity, 130 * l.scale, l.randomness, l.seed);
      const fill = state.useGradientFill && l === state.layers[0] ? 'url(#blobGrad)' : l.color;
      const transform = l.offsetX || l.offsetY ? ` transform="translate(${l.offsetX},${l.offsetY})"` : '';
      paths += `  <path fill="${fill}" opacity="${l.opacity / 100}" style="mix-blend-mode:${l.blendMode}"${transform} d="${path}" />\n`;
    }
    const bg = state.bgColor !== 'transparent' ? `  <rect width="${w}" height="${h}" fill="${state.bgColor}" />\n` : '';
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">\n${defs}${bg}${paths}</svg>`;
  };

  const svgCode = useMemo(() => buildSvg(), [state]);
  const blobPath = useMemo(() => generateBlobPath(layer.complexity, 130 * layer.scale, layer.randomness, layer.seed), [layer]);

  const cssClipPath = useMemo(() => {
    const pts: string[] = [];
    const path = generateBlobPath(layer.complexity, 50, layer.randomness, layer.seed);
    const coords = path.match(/[\d.]+/g);
    if (coords) {
      for (let i = 0; i < coords.length; i += 2) {
        pts.push(`${(parseFloat(coords[i]) / 4).toFixed(1)}% ${(parseFloat(coords[i+1]) / 4).toFixed(1)}%`);
      }
    }
    return `clip-path: polygon(${pts.slice(0, 12).join(', ')});`;
  }, [layer]);

  const exportFormats = useMemo(() => [
    { label: 'CSS', value: `/* Blob as clip-path */\n.blob {\n  width: 400px;\n  height: 400px;\n  background: ${layer.color};\n  border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;\n}` },
    { label: 'React', value: `export function Blob() {\n  return (\n    <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">\n${state.layers.map(l => `      <path fill="${l.color}" opacity={${l.opacity / 100}} d="${generateBlobPath(l.complexity, 130 * l.scale, l.randomness, l.seed)}" />`).join('\n')}\n    </svg>\n  );\n}` },
    { label: 'Tailwind', value: `<!-- Use with arbitrary values -->\n<div class="w-[400px] h-[400px] bg-[${layer.color}]" style="${cssClipPath}"></div>` },
    { label: 'JSON', value: JSON.stringify({ layers: state.layers, bgColor: state.bgColor, useGradientFill: state.useGradientFill }, null, 2) },
  ], [state, layer, blobPath, cssClipPath]);

  const handleShare = async () => {
    const url = getShareUrl();
    await copyToClipboard(url);
    toast({ title: "Link copied!", description: "Share URL copied to clipboard." });
  };

  const handleDownloadImage = async (format: 'png' | 'jpg' | 'webp') => {
    const canvas = await svgToCanvas(svgCode, 800, 800);
    downloadCanvas(canvas, `blob.${format}`, format);
    toast({ description: `Downloaded as ${format.toUpperCase()}` });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="blob">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-card border border-border/50 p-5 rounded-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Controls</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
                    <Undo2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
                    <Redo2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Style Presets</Label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(BLOB_STYLES).map(([key, s]) => (
                    <button
                      key={key}
                      onClick={() => applyStyle(key)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
                        state.style === key ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground hover:border-border"
                      )}
                    >{s.label}</button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Complexity</Label>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground font-mono">{layer.complexity}</span>
                      <button onClick={() => toggleLock('complexity')} className="text-muted-foreground/50 hover:text-foreground">
                        {lockedProps.has('complexity') ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                  <input type="range" min="3" max="12" step="1" value={layer.complexity} onChange={(e) => updateLayer({ complexity: Number(e.target.value) })} className="w-full" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Randomness</Label>
                    <span className="text-xs text-muted-foreground font-mono">{Math.round(layer.randomness * 100)}%</span>
                  </div>
                  <input type="range" min="0" max="1" step="0.05" value={layer.randomness} onChange={(e) => updateLayer({ randomness: Number(e.target.value) })} className="w-full" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Scale</Label>
                    <span className="text-xs text-muted-foreground font-mono">{Math.round(layer.scale * 100)}%</span>
                  </div>
                  <input type="range" min="0.3" max="1.5" step="0.05" value={layer.scale} onChange={(e) => updateLayer({ scale: Number(e.target.value) })} className="w-full" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Fill</Label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateState({ useGradientFill: !state.useGradientFill })}
                    className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                      state.useGradientFill ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                    )}
                  >Gradient</button>
                </div>
                {state.useGradientFill ? (
                  <div className="flex gap-2">
                    <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper shrink-0">
                      <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: state.gradientColor1 }} />
                      <input type="color" value={state.gradientColor1} onChange={(e) => updateState({ gradientColor1: e.target.value })} />
                    </div>
                    <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper shrink-0">
                      <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: state.gradientColor2 }} />
                      <input type="color" value={state.gradientColor2} onChange={(e) => updateState({ gradientColor2: e.target.value })} />
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper shrink-0">
                      <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: layer.color }} />
                      <input type="color" value={layer.color} onChange={(e) => updateLayer({ color: e.target.value })} />
                    </div>
                    <div className="flex-1 bg-background border border-border/50 rounded-lg px-3 py-1.5 text-xs font-mono flex items-center">
                      {layer.color.toUpperCase()}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <Label className="text-xs">Opacity</Label>
                  <span className="text-xs text-muted-foreground font-mono">{layer.opacity}%</span>
                </div>
                <input type="range" min="10" max="100" value={layer.opacity} onChange={(e) => updateLayer({ opacity: Number(e.target.value) })} className="w-full" />
              </div>

              <div className="pt-3 border-t border-border/50 space-y-2">
                <Button variant="outline" className="w-full bg-white/5 h-9 text-sm" onClick={randomize}>
                  <Dices className="w-4 h-4 mr-2" /> Randomize
                </Button>
              </div>
            </div>

            <div className="bg-card border border-border/50 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-2"><Layers className="w-4 h-4" /> Layers</span>
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={addLayer} disabled={state.layers.length >= 5}>
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
              <div className="space-y-1.5">
                {state.layers.map((l, i) => (
                  <div
                    key={l.id}
                    onClick={() => updateState({ activeLayer: i })}
                    className={cn(
                      "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all border",
                      state.activeLayer === i ? "border-primary/50 bg-primary/5" : "border-transparent hover:bg-white/5"
                    )}
                  >
                    <div className="w-5 h-5 rounded border border-border/50" style={{ backgroundColor: l.color, opacity: l.opacity / 100 }} />
                    <span className="text-xs flex-1">Layer {i + 1}</span>
                    <span className="text-[10px] text-muted-foreground">{l.blendMode}</span>
                    {state.layers.length > 1 && (
                      <button onClick={(e) => { e.stopPropagation(); removeLayer(i); }}>
                        <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {state.activeLayer > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs">Blend Mode</Label>
                  <div className="flex flex-wrap gap-1">
                    {BLEND_MODES.map(bm => (
                      <button key={bm} onClick={() => updateLayer({ blendMode: bm })}
                        className={cn("px-2 py-1 rounded text-[10px] font-medium border transition-all capitalize",
                          layer.blendMode === bm ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                        )}>{bm}</button>
                    ))}
                  </div>
                </div>
              )}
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
            <div className="flex-1 bg-card border border-border/50 rounded-2xl min-h-[400px] flex items-center justify-center relative overflow-hidden"
              style={{ background: state.bgColor !== 'transparent' ? state.bgColor : undefined }}
            >
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '20px 20px' }} />
              <svg ref={svgRef} viewBox="0 0 400 400" className="w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] drop-shadow-2xl relative z-10">
                {state.useGradientFill && (
                  <defs>
                    <linearGradient id="blobGradPreview" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={state.gradientColor1} />
                      <stop offset="100%" stopColor={state.gradientColor2} />
                    </linearGradient>
                  </defs>
                )}
                {state.layers.map((l, i) => {
                  const p = generateBlobPath(l.complexity, 130 * l.scale, l.randomness, l.seed);
                  const fill = state.useGradientFill && i === 0 ? 'url(#blobGradPreview)' : l.color;
                  return (
                    <motion.path
                      key={l.id}
                      fill={fill}
                      opacity={l.opacity / 100}
                      d={p}
                      style={{ mixBlendMode: l.blendMode as any }}
                      transform={`translate(${l.offsetX}, ${l.offsetY})`}
                      initial={false}
                      animate={{ d: p }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                    />
                  );
                })}
              </svg>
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
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => downloadFile(svgCode, 'blob.svg', 'image/svg+xml')}>
                <Download className="w-3.5 h-3.5" /> SVG
              </Button>
            </div>

            <ExportPanel
              formats={exportFormats}
              svgContent={svgCode}
              onShare={handleShare}
              filename="blob"
            />
          </div>
        </div>
      </ToolLayout>
    </div>
  );
}

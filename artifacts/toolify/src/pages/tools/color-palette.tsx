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
import { copyToClipboard, hexToHSL, hslToHex, getContrastRatio } from "@/lib/utils";
import { Copy, Dices, Undo2, Redo2, Eye, Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

type HarmonyMode = 'analogous' | 'complementary' | 'triadic' | 'split-complementary' | 'monochromatic' | 'tetradic';

interface PaletteState {
  baseHex: string;
  harmony: HarmonyMode;
  showShades: boolean;
  lockedColors: number[];
}

const HARMONY_MODES: { value: HarmonyMode; label: string; desc: string }[] = [
  { value: 'analogous', label: 'Analogous', desc: 'Adjacent hues' },
  { value: 'complementary', label: 'Complementary', desc: 'Opposite hues' },
  { value: 'triadic', label: 'Triadic', desc: 'Three evenly spaced' },
  { value: 'split-complementary', label: 'Split Comp.', desc: 'Opposite neighbors' },
  { value: 'monochromatic', label: 'Monochrome', desc: 'Same hue, varied' },
  { value: 'tetradic', label: 'Tetradic', desc: 'Four colors, two pairs' },
];

function generatePalette(baseHex: string, harmony: HarmonyMode): string[] {
  const { h, s, l } = hexToHSL(baseHex);
  switch (harmony) {
    case 'analogous':
      return [
        hslToHex((h - 40 + 360) % 360, s, l),
        hslToHex((h - 20 + 360) % 360, s, l),
        baseHex,
        hslToHex((h + 20) % 360, s, l),
        hslToHex((h + 40) % 360, s, l),
      ];
    case 'complementary':
      return [
        hslToHex(h, Math.max(10, s - 30), Math.max(20, l - 15)),
        baseHex,
        hslToHex(h, s, Math.min(90, l + 20)),
        hslToHex((h + 180) % 360, s, l),
        hslToHex((h + 180) % 360, Math.max(10, s - 20), Math.min(90, l + 15)),
      ];
    case 'triadic':
      return [
        baseHex,
        hslToHex((h + 120) % 360, s, l),
        hslToHex((h + 240) % 360, s, l),
        hslToHex((h + 120) % 360, Math.max(10, s - 20), Math.min(85, l + 15)),
        hslToHex((h + 240) % 360, Math.max(10, s - 20), Math.min(85, l + 15)),
      ];
    case 'split-complementary':
      return [
        baseHex,
        hslToHex(h, Math.max(10, s - 20), Math.min(85, l + 20)),
        hslToHex((h + 150) % 360, s, l),
        hslToHex((h + 210) % 360, s, l),
        hslToHex((h + 180) % 360, Math.max(10, s - 30), Math.min(90, l + 25)),
      ];
    case 'monochromatic':
      return [
        hslToHex(h, s, Math.max(10, l - 30)),
        hslToHex(h, s, Math.max(20, l - 15)),
        baseHex,
        hslToHex(h, s, Math.min(80, l + 15)),
        hslToHex(h, s, Math.min(95, l + 30)),
      ];
    case 'tetradic':
      return [
        baseHex,
        hslToHex((h + 90) % 360, s, l),
        hslToHex((h + 180) % 360, s, l),
        hslToHex((h + 270) % 360, s, l),
        hslToHex(h, Math.max(10, s - 25), Math.min(85, l + 20)),
      ];
    default:
      return [baseHex];
  }
}

function generateShades(hex: string): string[] {
  const { h, s } = hexToHSL(hex);
  return [95, 85, 75, 65, 55, 45, 35, 25, 15, 5].map(l => hslToHex(h, s, l));
}

function getWCAGLabel(ratio: number): { label: string; color: string } {
  if (ratio >= 7) return { label: 'AAA', color: 'text-green-400' };
  if (ratio >= 4.5) return { label: 'AA', color: 'text-green-400' };
  if (ratio >= 3) return { label: 'AA Large', color: 'text-amber-400' };
  return { label: 'Fail', color: 'text-red-400' };
}

const defaultState: PaletteState = {
  baseHex: '#6366F1',
  harmony: 'analogous',
  showShades: false,
  lockedColors: [],
};

export default function ColorPalette() {
  const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo<PaletteState>(defaultState);
  const { presets, addPreset, removePreset, toggleFavorite } = usePresets<PaletteState>('palette');
  const { getShareUrl, updateUrl } = useUrlState(state, setState);
  const { toast } = useToast();
  const [contrastCheck, setContrastCheck] = useState<{ fg: string; bg: string } | null>(null);
  const [showAccessibility, setShowAccessibility] = useState(false);

  const updateState = useCallback((partial: Partial<PaletteState>) => {
    const newState = { ...state, ...partial };
    setState(newState);
    updateUrl(newState);
  }, [state, setState, updateUrl]);

  const palette = useMemo(() => generatePalette(state.baseHex, state.harmony), [state.baseHex, state.harmony]);

  const shades = useMemo(() => {
    if (!state.showShades) return {};
    const result: Record<string, string[]> = {};
    palette.forEach(hex => { result[hex] = generateShades(hex); });
    return result;
  }, [palette, state.showShades]);

  const randomize = () => {
    const randomHex = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    updateState({ baseHex: randomHex.toUpperCase() });
  };

  const handleShare = async () => {
    const url = getShareUrl();
    await copyToClipboard(url);
    toast({ title: "Link copied!", description: "Share URL copied to clipboard." });
  };

  const cssVars = palette.map((hex, i) => `  --color-${i + 1}: ${hex};`).join('\n');
  const tailwindConfig = `colors: {\n  custom: {\n${palette.map((hex, i) => `    '${(i + 1) * 100}': '${hex}',`).join('\n')}\n  }\n}`;

  const exportFormats = useMemo(() => [
    { label: 'CSS', value: `:root {\n${cssVars}\n}` },
    { label: 'Tailwind', value: tailwindConfig },
    { label: 'SCSS', value: palette.map((hex, i) => `$color-${i + 1}: ${hex};`).join('\n') },
    { label: 'JSON', value: JSON.stringify({ palette, harmony: state.harmony, baseColor: state.baseHex }, null, 2) },
    { label: 'React', value: `export const palette = {\n${palette.map((hex, i) => `  color${i + 1}: '${hex}',`).join('\n')}\n} as const;` },
  ], [palette, state, cssVars, tailwindConfig]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="palette">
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

              <div className="space-y-2">
                <Label className="text-xs">Base Color</Label>
                <div className="flex gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-border/50 color-picker-wrapper shrink-0 shadow-sm">
                    <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: state.baseHex }} />
                    <input type="color" value={state.baseHex} onChange={(e) => updateState({ baseHex: e.target.value.toUpperCase() })} />
                  </div>
                  <div className="flex-1 bg-background border border-border/50 rounded-xl px-4 py-3 text-base font-mono flex items-center tracking-wider">
                    {state.baseHex}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Harmony Mode</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {HARMONY_MODES.map(mode => (
                    <button key={mode.value} onClick={() => updateState({ harmony: mode.value })}
                      className={cn(
                        "px-3 py-2 rounded-xl text-left transition-all border",
                        state.harmony === mode.value
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-background border-border/50 text-muted-foreground hover:border-border"
                      )}
                    >
                      <div className="text-xs font-medium">{mode.label}</div>
                      <div className="text-[10px] opacity-60">{mode.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-border/50">
                <Button variant="outline" className="flex-1 bg-white/5 h-9 text-sm" onClick={randomize}>
                  <Dices className="w-4 h-4 mr-2" /> Random
                </Button>
                <Button variant="outline" className="h-9 text-sm px-3"
                  onClick={() => updateState({ showShades: !state.showShades })}>
                  {state.showShades ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="bg-card border border-border/50 p-5 rounded-2xl">
              <button onClick={() => setShowAccessibility(!showAccessibility)}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full">
                <Eye className="w-4 h-4" />
                WCAG Contrast Checker
              </button>
              {showAccessibility && (
                <div className="mt-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                  <div className="text-xs text-muted-foreground">Click two colors from the palette to check contrast</div>
                  <div className="flex gap-2">
                    <div className="flex-1 space-y-1">
                      <Label className="text-[10px]">Foreground</Label>
                      <div className="flex gap-1.5">
                        {palette.map((hex, i) => (
                          <button key={i} onClick={() => setContrastCheck(prev => ({ fg: hex, bg: prev?.bg || '#FFFFFF' }))}
                            className={cn("w-7 h-7 rounded-md border-2 transition-all",
                              contrastCheck?.fg === hex ? "border-primary scale-110" : "border-border/50"
                            )} style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    </div>
                    <div className="flex-1 space-y-1">
                      <Label className="text-[10px]">Background</Label>
                      <div className="flex gap-1.5">
                        {['#FFFFFF', '#000000', ...palette].map((hex, i) => (
                          <button key={i} onClick={() => setContrastCheck(prev => ({ fg: prev?.fg || '#000000', bg: hex }))}
                            className={cn("w-7 h-7 rounded-md border-2 transition-all",
                              contrastCheck?.bg === hex ? "border-primary scale-110" : "border-border/50"
                            )} style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    </div>
                  </div>
                  {contrastCheck && (() => {
                    const ratio = getContrastRatio(contrastCheck.fg, contrastCheck.bg);
                    const wcag = getWCAGLabel(ratio);
                    return (
                      <div className="bg-background border border-border/50 rounded-xl p-3 flex items-center gap-3">
                        <div className="w-16 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
                          style={{ backgroundColor: contrastCheck.bg, color: contrastCheck.fg }}>Aa</div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">Ratio: {ratio.toFixed(2)}:1</div>
                          <div className={cn("text-xs font-medium", wcag.color)}>{wcag.label}</div>
                        </div>
                        {ratio >= 4.5 ? <Check className="w-5 h-5 text-green-400" /> : <X className="w-5 h-5 text-red-400" />}
                      </div>
                    );
                  })()}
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
            <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
              <div className="flex min-h-[300px]">
                {palette.map((hex, i) => (
                  <div key={i} className="flex-1 group relative transition-all duration-300 hover:flex-[1.5] cursor-pointer"
                    onClick={() => { copyToClipboard(hex); toast({ description: `Copied ${hex}` }); }}>
                    <div className="absolute inset-0" style={{ backgroundColor: hex }} />
                    <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end h-32">
                      <div className="bg-white/20 backdrop-blur-md text-white px-3 py-1.5 rounded-lg font-mono text-sm flex items-center gap-2 mb-1 transition-colors">
                        <Copy className="w-3 h-3" /> {hex}
                      </div>
                      {(() => {
                        const { h, s, l } = hexToHSL(hex);
                        return <span className="text-[10px] text-white/60 font-mono">HSL({h}, {s}%, {l}%)</span>;
                      })()}
                      {hex === state.baseHex && <span className="text-[10px] font-bold uppercase tracking-wider text-white/70 mt-1">Base</span>}
                    </div>
                  </div>
                ))}
              </div>

              {state.showShades && (
                <div className="border-t border-border/50">
                  {palette.map((hex, pi) => (
                    <div key={pi} className="flex">
                      {generateShades(hex).map((shade, si) => (
                        <button key={si} className="flex-1 h-8 group relative transition-all hover:scale-y-150 origin-top"
                          style={{ backgroundColor: shade }}
                          onClick={() => { copyToClipboard(shade); toast({ description: `Copied ${shade}` }); }}
                        >
                          <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: si > 4 ? '#fff' : '#000' }}>{shade}</span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-5 gap-2">
              {palette.map((hex, i) => {
                const { h, s, l } = hexToHSL(hex);
                return (
                  <div key={i} className="bg-card border border-border/50 rounded-xl p-3 text-center space-y-1">
                    <div className="w-full h-8 rounded-lg mb-2" style={{ backgroundColor: hex }} />
                    <div className="text-xs font-mono font-medium">{hex}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">HSL({h}, {s}%, {l}%)</div>
                  </div>
                );
              })}
            </div>

            <ExportPanel
              formats={exportFormats}
              onShare={handleShare}
              filename="palette"
            />
          </div>
        </div>
      </ToolLayout>
    </div>
  );
}

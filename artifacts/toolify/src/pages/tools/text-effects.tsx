import { useState, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Undo2, Redo2 } from "lucide-react";

type EffectType = "stroke" | "gradient" | "shadow" | "glow" | "retro";

interface TextEffectState {
  text: string;
  fontSize: number;
  fontWeight: number;
  effectType: EffectType;
  strokeColor: string;
  strokeWidth: number;
  gradientFrom: string;
  gradientTo: string;
  gradientAngle: number;
  shadowColor: string;
  shadowX: number;
  shadowY: number;
  shadowBlur: number;
  glowColor: string;
  glowSpread: number;
  retroLayers: number;
  retroColor: string;
  letterSpacing: number;
  uppercase: boolean;
}

const DEFAULT_STATE: TextEffectState = {
  text: "TOOLIFY",
  fontSize: 96,
  fontWeight: 700,
  effectType: "gradient",
  strokeColor: "#DFE104",
  strokeWidth: 2,
  gradientFrom: "#DFE104",
  gradientTo: "#FF6B6B",
  gradientAngle: 135,
  shadowColor: "#DFE104",
  shadowX: 4,
  shadowY: 4,
  shadowBlur: 0,
  glowColor: "#DFE104",
  glowSpread: 20,
  retroLayers: 5,
  retroColor: "#DFE104",
  letterSpacing: -2,
  uppercase: true,
};

const PRESETS: { name: string; state: Partial<TextEffectState> }[] = [
  { name: "NEON GLOW", state: { effectType: "glow", glowColor: "#00FF88", glowSpread: 30, text: "NEON" } },
  { name: "ACID STROKE", state: { effectType: "stroke", strokeColor: "#DFE104", strokeWidth: 3, text: "STROKE" } },
  { name: "SUNSET", state: { effectType: "gradient", gradientFrom: "#FF6B6B", gradientTo: "#FFE66D", gradientAngle: 135 } },
  { name: "CYBER", state: { effectType: "gradient", gradientFrom: "#00F5FF", gradientTo: "#FF00FF", gradientAngle: 90 } },
  { name: "RETRO STACK", state: { effectType: "retro", retroLayers: 6, retroColor: "#DFE104" } },
  { name: "HARD SHADOW", state: { effectType: "shadow", shadowColor: "#DFE104", shadowX: 6, shadowY: 6, shadowBlur: 0 } },
];

export default function TextEffects() {
  const [state, setState] = useState<TextEffectState>(DEFAULT_STATE);
  const [history, setHistory] = useState<TextEffectState[]>([DEFAULT_STATE]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const pushHistory = useCallback(
    (newState: TextEffectState) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newState);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    },
    [history, historyIndex]
  );

  const update = useCallback(
    (patch: Partial<TextEffectState>) => {
      const newState = { ...state, ...patch };
      setState(newState);
      pushHistory(newState);
    },
    [state, pushHistory]
  );

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setState(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setState(history[historyIndex + 1]);
    }
  };

  const textStyle = useMemo(() => {
    const base: React.CSSProperties = {
      fontSize: `${state.fontSize}px`,
      fontWeight: state.fontWeight,
      letterSpacing: `${state.letterSpacing}px`,
      lineHeight: 1,
      fontFamily: "'Space Grotesk', sans-serif",
    };

    if (state.uppercase) base.textTransform = "uppercase";

    switch (state.effectType) {
      case "stroke":
        return {
          ...base,
          WebkitTextStroke: `${state.strokeWidth}px ${state.strokeColor}`,
          color: "transparent",
        };
      case "gradient":
        return {
          ...base,
          background: `linear-gradient(${state.gradientAngle}deg, ${state.gradientFrom}, ${state.gradientTo})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        };
      case "shadow":
        return {
          ...base,
          color: "#FAFAFA",
          textShadow: `${state.shadowX}px ${state.shadowY}px ${state.shadowBlur}px ${state.shadowColor}`,
        };
      case "glow":
        return {
          ...base,
          color: state.glowColor,
          textShadow: `0 0 ${state.glowSpread}px ${state.glowColor}, 0 0 ${state.glowSpread * 2}px ${state.glowColor}40, 0 0 ${state.glowSpread * 3}px ${state.glowColor}20`,
        };
      case "retro":
        const shadows = Array.from({ length: state.retroLayers }, (_, i) => {
          const offset = (i + 1) * 2;
          const opacity = Math.round(255 * (1 - i / state.retroLayers))
            .toString(16)
            .padStart(2, "0");
          return `${offset}px ${offset}px 0px ${state.retroColor}${opacity}`;
        }).join(", ");
        return { ...base, color: "#FAFAFA", textShadow: shadows };
      default:
        return base;
    }
  }, [state]);

  const generateCSS = () => {
    const lines: string[] = [`font-size: ${state.fontSize}px;`, `font-weight: ${state.fontWeight};`, `letter-spacing: ${state.letterSpacing}px;`];
    if (state.uppercase) lines.push("text-transform: uppercase;");

    switch (state.effectType) {
      case "stroke":
        lines.push(`-webkit-text-stroke: ${state.strokeWidth}px ${state.strokeColor};`, `color: transparent;`);
        break;
      case "gradient":
        lines.push(`background: linear-gradient(${state.gradientAngle}deg, ${state.gradientFrom}, ${state.gradientTo});`, `-webkit-background-clip: text;`, `-webkit-text-fill-color: transparent;`, `background-clip: text;`);
        break;
      case "shadow":
        lines.push(`color: #FAFAFA;`, `text-shadow: ${state.shadowX}px ${state.shadowY}px ${state.shadowBlur}px ${state.shadowColor};`);
        break;
      case "glow":
        lines.push(`color: ${state.glowColor};`, `text-shadow: 0 0 ${state.glowSpread}px ${state.glowColor}, 0 0 ${state.glowSpread * 2}px ${state.glowColor}40;`);
        break;
      case "retro": {
        const shadows = Array.from({ length: state.retroLayers }, (_, i) => {
          const offset = (i + 1) * 2;
          return `${offset}px ${offset}px 0px ${state.retroColor}`;
        }).join(",\n    ");
        lines.push(`color: #FAFAFA;`, `text-shadow: ${shadows};`);
        break;
      }
    }
    return lines.join("\n");
  };

  const generateTailwind = () => {
    const classes = [`text-[${state.fontSize}px]`, `font-[${state.fontWeight}]`, `tracking-[${state.letterSpacing}px]`];
    if (state.uppercase) classes.push("uppercase");
    return classes.join(" ") + "\n/* Apply effect via inline style or custom CSS */";
  };

  const copyCSS = () => {
    copyToClipboard(generateCSS());
    toast.success("CSS copied");
  };

  const copyTailwind = () => {
    copyToClipboard(generateTailwind());
    toast.success("Tailwind copied");
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="text-effect">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                Controls
              </span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Undo" onClick={undo} disabled={historyIndex <= 0}>
                  <Undo2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Redo" onClick={redo} disabled={historyIndex >= history.length - 1}>
                  <Redo2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label>TEXT</Label>
              <Input value={state.text} onChange={(e) => update({ text: e.target.value })} className="mt-1" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>FONT SIZE — {state.fontSize}PX</Label>
                <input type="range" min="24" max="200" value={state.fontSize} onChange={(e) => update({ fontSize: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
              <div>
                <Label>WEIGHT — {state.fontWeight}</Label>
                <input type="range" min="100" max="900" step="100" value={state.fontWeight} onChange={(e) => update({ fontWeight: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
            </div>

            <div>
              <Label>LETTER SPACING — {state.letterSpacing}PX</Label>
              <input type="range" min="-10" max="20" value={state.letterSpacing} onChange={(e) => update({ letterSpacing: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => update({ uppercase: !state.uppercase })}
                className={`border-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.uppercase ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground hover:border-accent"}`}
              >
                UPPERCASE
              </button>
            </div>

            <div>
              <Label>EFFECT TYPE</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {(["stroke", "gradient", "shadow", "glow", "retro"] as EffectType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => update({ effectType: type })}
                    className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.effectType === type ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {state.effectType === "stroke" && (
              <div className="space-y-4">
                <div>
                  <Label>STROKE COLOR</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="color" value={state.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                    <Input value={state.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} className="flex-1" />
                  </div>
                </div>
                <div>
                  <Label>STROKE WIDTH — {state.strokeWidth}PX</Label>
                  <input type="range" min="1" max="10" value={state.strokeWidth} onChange={(e) => update({ strokeWidth: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
              </div>
            )}

            {state.effectType === "gradient" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>FROM</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input type="color" value={state.gradientFrom} onChange={(e) => update({ gradientFrom: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                      <Input value={state.gradientFrom} onChange={(e) => update({ gradientFrom: e.target.value })} className="flex-1" />
                    </div>
                  </div>
                  <div>
                    <Label>TO</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input type="color" value={state.gradientTo} onChange={(e) => update({ gradientTo: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                      <Input value={state.gradientTo} onChange={(e) => update({ gradientTo: e.target.value })} className="flex-1" />
                    </div>
                  </div>
                </div>
                <div>
                  <Label>ANGLE — {state.gradientAngle}°</Label>
                  <input type="range" min="0" max="360" value={state.gradientAngle} onChange={(e) => update({ gradientAngle: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
              </div>
            )}

            {state.effectType === "shadow" && (
              <div className="space-y-4">
                <div>
                  <Label>SHADOW COLOR</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="color" value={state.shadowColor} onChange={(e) => update({ shadowColor: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                    <Input value={state.shadowColor} onChange={(e) => update({ shadowColor: e.target.value })} className="flex-1" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>X — {state.shadowX}</Label>
                    <input type="range" min="-20" max="20" value={state.shadowX} onChange={(e) => update({ shadowX: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>Y — {state.shadowY}</Label>
                    <input type="range" min="-20" max="20" value={state.shadowY} onChange={(e) => update({ shadowY: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                  <div>
                    <Label>BLUR — {state.shadowBlur}</Label>
                    <input type="range" min="0" max="30" value={state.shadowBlur} onChange={(e) => update({ shadowBlur: +e.target.value })} className="w-full accent-accent mt-1" />
                  </div>
                </div>
              </div>
            )}

            {state.effectType === "glow" && (
              <div className="space-y-4">
                <div>
                  <Label>GLOW COLOR</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="color" value={state.glowColor} onChange={(e) => update({ glowColor: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                    <Input value={state.glowColor} onChange={(e) => update({ glowColor: e.target.value })} className="flex-1" />
                  </div>
                </div>
                <div>
                  <Label>SPREAD — {state.glowSpread}PX</Label>
                  <input type="range" min="5" max="60" value={state.glowSpread} onChange={(e) => update({ glowSpread: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
              </div>
            )}

            {state.effectType === "retro" && (
              <div className="space-y-4">
                <div>
                  <Label>LAYER COLOR</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="color" value={state.retroColor} onChange={(e) => update({ retroColor: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                    <Input value={state.retroColor} onChange={(e) => update({ retroColor: e.target.value })} className="flex-1" />
                  </div>
                </div>
                <div>
                  <Label>LAYERS — {state.retroLayers}</Label>
                  <input type="range" min="2" max="12" value={state.retroLayers} onChange={(e) => update({ retroLayers: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => update({ ...state, ...preset.state })}
                    className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <Tabs defaultValue="css">
              <TabsList className="w-full">
                <TabsTrigger value="css" className="flex-1">CSS</TabsTrigger>
                <TabsTrigger value="tailwind" className="flex-1">TAILWIND</TabsTrigger>
              </TabsList>
              <TabsContent value="css">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{generateCSS()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-2 right-2" onClick={copyCSS}>
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="tailwind">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{generateTailwind()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy Tailwind" className="absolute top-2 right-2" onClick={copyTailwind}>
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8 overflow-hidden">
            <div
              className="text-center break-words max-w-full select-none"
              style={textStyle as React.CSSProperties}
            >
              {state.text}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

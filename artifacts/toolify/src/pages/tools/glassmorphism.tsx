import { useState, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Undo2, Redo2 } from "lucide-react";

interface GlassState {
  blur: number;
  opacity: number;
  borderOpacity: number;
  borderWidth: number;
  bgColor: string;
  borderColor: string;
  saturation: number;
  bgImage: string;
  cardWidth: number;
  cardHeight: number;
}

const DEFAULT: GlassState = {
  blur: 16,
  opacity: 15,
  borderOpacity: 20,
  borderWidth: 1,
  bgColor: "#FFFFFF",
  borderColor: "#FFFFFF",
  saturation: 120,
  bgImage: "linear-gradient(135deg, #DFE104 0%, #FF6B6B 50%, #4ECDC4 100%)",
  cardWidth: 380,
  cardHeight: 260,
};

const PRESETS: { name: string; state: Partial<GlassState> }[] = [
  { name: "FROSTED", state: { blur: 20, opacity: 10, borderOpacity: 15, bgColor: "#FFFFFF" } },
  { name: "DARK GLASS", state: { blur: 12, opacity: 30, borderOpacity: 10, bgColor: "#000000" } },
  { name: "ACID", state: { blur: 24, opacity: 8, borderOpacity: 25, bgColor: "#DFE104" } },
  { name: "SUBTLE", state: { blur: 8, opacity: 5, borderOpacity: 8, bgColor: "#FFFFFF" } },
  { name: "HEAVY", state: { blur: 40, opacity: 25, borderOpacity: 30, bgColor: "#FFFFFF" } },
  { name: "NEON", state: { blur: 16, opacity: 12, borderOpacity: 40, bgColor: "#00FF88", borderColor: "#00FF88" } },
];

function hexToRgba(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function Glassmorphism() {
  const [state, setState] = useState<GlassState>(DEFAULT);
  const [history, setHistory] = useState<GlassState[]>([DEFAULT]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const pushHistory = useCallback(
    (s: GlassState) => {
      const h = history.slice(0, historyIndex + 1);
      h.push(s);
      setHistory(h);
      setHistoryIndex(h.length - 1);
    },
    [history, historyIndex]
  );

  const update = useCallback(
    (patch: Partial<GlassState>) => {
      const n = { ...state, ...patch };
      setState(n);
      pushHistory(n);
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

  const glassCSS = `background: ${hexToRgba(state.bgColor, state.opacity / 100)};
backdrop-filter: blur(${state.blur}px) saturate(${state.saturation}%);
-webkit-backdrop-filter: blur(${state.blur}px) saturate(${state.saturation}%);
border: ${state.borderWidth}px solid ${hexToRgba(state.borderColor, state.borderOpacity / 100)};`;

  const tailwindCSS = `bg-[${state.bgColor}]/${state.opacity} backdrop-blur-[${state.blur}px] backdrop-saturate-[${state.saturation}%] border-[${state.borderWidth}px] border-[${state.borderColor}]/${state.borderOpacity}`;

  const reactCSS = `{
  background: "${hexToRgba(state.bgColor, state.opacity / 100)}",
  backdropFilter: "blur(${state.blur}px) saturate(${state.saturation}%)",
  WebkitBackdropFilter: "blur(${state.blur}px) saturate(${state.saturation}%)",
  border: "${state.borderWidth}px solid ${hexToRgba(state.borderColor, state.borderOpacity / 100)}"
}`;

  return (
    <>
      <Navbar />
      <ToolLayout id="glassmorphism">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Undo" onClick={undo} disabled={historyIndex <= 0}><Undo2 className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" aria-label="Redo" onClick={redo} disabled={historyIndex >= history.length - 1}><Redo2 className="w-4 h-4" /></Button>
              </div>
            </div>

            <div>
              <Label>BLUR — {state.blur}PX</Label>
              <input type="range" min="0" max="60" value={state.blur} onChange={(e) => update({ blur: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>TRANSPARENCY — {state.opacity}%</Label>
              <input type="range" min="0" max="100" value={state.opacity} onChange={(e) => update({ opacity: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>SATURATION — {state.saturation}%</Label>
              <input type="range" min="100" max="200" value={state.saturation} onChange={(e) => update({ saturation: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>BACKGROUND COLOR</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={state.bgColor} onChange={(e) => update({ bgColor: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                <Input value={state.bgColor} onChange={(e) => update({ bgColor: e.target.value })} className="flex-1" />
              </div>
            </div>

            <div>
              <Label>BORDER WIDTH — {state.borderWidth}PX</Label>
              <input type="range" min="0" max="4" value={state.borderWidth} onChange={(e) => update({ borderWidth: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>BORDER OPACITY — {state.borderOpacity}%</Label>
              <input type="range" min="0" max="100" value={state.borderOpacity} onChange={(e) => update({ borderOpacity: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>BORDER COLOR</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={state.borderColor} onChange={(e) => update({ borderColor: e.target.value })} className="w-10 h-10 border-2 border-border bg-transparent cursor-pointer" />
                <Input value={state.borderColor} onChange={(e) => update({ borderColor: e.target.value })} className="flex-1" />
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => update({ ...state, ...p.state })} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <Tabs defaultValue="css">
              <TabsList className="w-full">
                <TabsTrigger value="css" className="flex-1">CSS</TabsTrigger>
                <TabsTrigger value="tailwind" className="flex-1">TAILWIND</TabsTrigger>
                <TabsTrigger value="react" className="flex-1">REACT</TabsTrigger>
              </TabsList>
              <TabsContent value="css">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{glassCSS}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-2 right-2" onClick={() => { copyToClipboard(glassCSS); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
              <TabsContent value="tailwind">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{tailwindCSS}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy Tailwind" className="absolute top-2 right-2" onClick={() => { copyToClipboard(tailwindCSS); toast.success("Tailwind copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
              <TabsContent value="react">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-x-auto max-h-48">{reactCSS}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy React" className="absolute top-2 right-2" onClick={() => { copyToClipboard(reactCSS); toast.success("React copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="bg-background border-2 border-border flex items-center justify-center min-h-[500px] p-8 relative overflow-hidden">
            <div className="absolute inset-0" style={{ background: state.bgImage }} />
            <div className="absolute inset-0">
              <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-accent opacity-60" style={{ transform: "rotate(45deg)" }} />
              <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-[#FF6B6B] opacity-50" style={{ borderRadius: "30% 70% 70% 30% / 30% 30% 70% 70%" }} />
              <div className="absolute top-1/3 right-1/3 w-24 h-24 bg-[#4ECDC4] opacity-40" />
            </div>
            <div
              className="relative z-10"
              style={{
                width: state.cardWidth,
                height: state.cardHeight,
                background: hexToRgba(state.bgColor, state.opacity / 100),
                backdropFilter: `blur(${state.blur}px) saturate(${state.saturation}%)`,
                WebkitBackdropFilter: `blur(${state.blur}px) saturate(${state.saturation}%)`,
                border: `${state.borderWidth}px solid ${hexToRgba(state.borderColor, state.borderOpacity / 100)}`,
              }}
            >
              <div className="p-8">
                <div className="w-10 h-10 border-2 border-white/30 mb-4 flex items-center justify-center">
                  <span className="text-white/80 text-lg font-bold">G</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tighter">Glass Card</h3>
                <p className="text-sm text-white/60 tracking-tight">A frosted glass effect for modern UI components and overlays.</p>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type AnimationType = "fade-in" | "slide-up" | "slide-left" | "slide-right" | "scale-up" | "rotate" | "blur-in" | "flip";
type TriggerType = "scroll" | "viewport" | "load";

interface AnimConfig {
  type: AnimationType;
  duration: number;
  delay: number;
  easing: string;
  trigger: TriggerType;
  threshold: number;
  distance: number;
  once: boolean;
}

const ANIM_TYPES: { value: AnimationType; label: string }[] = [
  { value: "fade-in", label: "Fade In" },
  { value: "slide-up", label: "Slide Up" },
  { value: "slide-left", label: "Slide Left" },
  { value: "slide-right", label: "Slide Right" },
  { value: "scale-up", label: "Scale Up" },
  { value: "rotate", label: "Rotate In" },
  { value: "blur-in", label: "Blur In" },
  { value: "flip", label: "Flip" },
];

const EASINGS = ["ease", "ease-in", "ease-out", "ease-in-out", "linear", "cubic-bezier(0.68,-0.55,0.27,1.55)", "cubic-bezier(0.22,1,0.36,1)"];
const EASING_LABELS: Record<string, string> = { "ease": "EASE", "ease-in": "EASE-IN", "ease-out": "EASE-OUT", "ease-in-out": "EASE-IN-OUT", "linear": "LINEAR", "cubic-bezier(0.68,-0.55,0.27,1.55)": "SPRING", "cubic-bezier(0.22,1,0.36,1)": "SMOOTH" };

const DEFAULT: AnimConfig = {
  type: "fade-in", duration: 600, delay: 0, easing: "ease-out",
  trigger: "scroll", threshold: 0.2, distance: 30, once: true,
};

const PRESETS = [
  { name: "FADE IN", config: { ...DEFAULT, type: "fade-in" as AnimationType } },
  { name: "SLIDE UP", config: { ...DEFAULT, type: "slide-up" as AnimationType, distance: 40 } },
  { name: "SLIDE LEFT", config: { ...DEFAULT, type: "slide-left" as AnimationType, distance: 60 } },
  { name: "SCALE UP", config: { ...DEFAULT, type: "scale-up" as AnimationType, duration: 500 } },
  { name: "SPRING UP", config: { ...DEFAULT, type: "slide-up" as AnimationType, easing: "cubic-bezier(0.68,-0.55,0.27,1.55)", duration: 800 } },
  { name: "BLUR IN", config: { ...DEFAULT, type: "blur-in" as AnimationType, duration: 800 } },
  { name: "STAGGER", config: { ...DEFAULT, type: "slide-up" as AnimationType, delay: 100 } },
  { name: "FLIP", config: { ...DEFAULT, type: "flip" as AnimationType, duration: 800 } },
];

function getKeyframes(type: AnimationType, distance: number): { from: Record<string, string>; to: Record<string, string> } {
  switch (type) {
    case "fade-in": return { from: { opacity: "0" }, to: { opacity: "1" } };
    case "slide-up": return { from: { opacity: "0", transform: `translateY(${distance}px)` }, to: { opacity: "1", transform: "translateY(0)" } };
    case "slide-left": return { from: { opacity: "0", transform: `translateX(${distance}px)` }, to: { opacity: "1", transform: "translateX(0)" } };
    case "slide-right": return { from: { opacity: "0", transform: `translateX(-${distance}px)` }, to: { opacity: "1", transform: "translateX(0)" } };
    case "scale-up": return { from: { opacity: "0", transform: "scale(0.8)" }, to: { opacity: "1", transform: "scale(1)" } };
    case "rotate": return { from: { opacity: "0", transform: "rotate(-10deg) scale(0.9)" }, to: { opacity: "1", transform: "rotate(0) scale(1)" } };
    case "blur-in": return { from: { opacity: "0", filter: "blur(10px)" }, to: { opacity: "1", filter: "blur(0)" } };
    case "flip": return { from: { opacity: "0", transform: "perspective(600px) rotateX(90deg)" }, to: { opacity: "1", transform: "perspective(600px) rotateX(0)" } };
  }
}

export default function ScrollAnimationTool() {
  const [config, setConfig] = useState<AnimConfig>(DEFAULT);
  const [playing, setPlaying] = useState(false);
  const [playKey, setPlayKey] = useState(0);

  const update = (patch: Partial<AnimConfig>) => setConfig(c => ({ ...c, ...patch }));

  const kf = useMemo(() => getKeyframes(config.type, config.distance), [config.type, config.distance]);

  const cssCode = useMemo(() => {
    const fromProps = Object.entries(kf.from).map(([k, v]) => `    ${k}: ${v};`).join("\n");
    const toProps = Object.entries(kf.to).map(([k, v]) => `    ${k}: ${v};`).join("\n");
    return `@keyframes scroll-reveal {\n  from {\n${fromProps}\n  }\n  to {\n${toProps}\n  }\n}\n\n.scroll-reveal {\n  animation: scroll-reveal ${config.duration}ms ${config.easing} ${config.delay}ms both;\n}`;
  }, [kf, config]);

  const jsCode = useMemo(() => {
    return `const observer = new IntersectionObserver(\n  (entries) => {\n    entries.forEach((entry) => {\n      if (entry.isIntersecting) {\n        entry.target.classList.add("scroll-reveal");\n${config.once ? '        observer.unobserve(entry.target);\n' : ''}\
      }\n    });\n  },\n  { threshold: ${config.threshold} }\n);\n\ndocument.querySelectorAll("[data-scroll]").forEach((el) => {\n  observer.observe(el);\n});`;
  }, [config]);

  const play = () => {
    setPlaying(false);
    setPlayKey(k => k + 1);
    requestAnimationFrame(() => setPlaying(true));
  };

  const previewStyle: React.CSSProperties = playing ? {
    animation: `scroll-reveal-preview ${config.duration}ms ${config.easing} ${config.delay}ms both`,
  } : {
    ...Object.fromEntries(Object.entries(kf.from)),
  };

  const keyframesCSS = `@keyframes scroll-reveal-preview {\n  from { ${Object.entries(kf.from).map(([k, v]) => `${k}: ${v}`).join("; ")} }\n  to { ${Object.entries(kf.to).map(([k, v]) => `${k}: ${v}`).join("; ")} }\n}`;

  return (
    <>
      <Navbar />
      <ToolLayout id="scroll-animation">
        <style>{keyframesCSS}</style>
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => setConfig(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>ANIMATION TYPE</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {ANIM_TYPES.map(a => (
                  <button key={a.value} onClick={() => update({ type: a.value })} className={`border-2 px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.type === a.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{a.label}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>DURATION — {config.duration}ms</Label>
              <input type="range" min="100" max="2000" step="50" value={config.duration} onChange={e => update({ duration: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>DELAY — {config.delay}ms</Label>
              <input type="range" min="0" max="1000" step="50" value={config.delay} onChange={e => update({ delay: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>DISTANCE — {config.distance}px</Label>
              <input type="range" min="10" max="100" value={config.distance} onChange={e => update({ distance: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>EASING</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {EASINGS.map(e => (
                  <button key={e} onClick={() => update({ easing: e })} className={`border px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.easing === e ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{EASING_LABELS[e] || e.slice(0, 8)}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>TRIGGER THRESHOLD — {config.threshold}</Label>
              <input type="range" min="0" max="1" step="0.1" value={config.threshold} onChange={e => update({ threshold: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <button onClick={() => update({ once: !config.once })} className={`w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${config.once ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>ANIMATE ONCE: {config.once ? "YES" : "NO"}</button>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setConfig(p.config)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(cssCode); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-1" /> CSS</Button>
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(jsCode); toast.success("JS copied"); }}><Copy className="w-3 h-3 mr-1" /> JS</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
              <Button variant="outline" size="sm" onClick={play}>PLAY</Button>
            </div>
            <div className="flex-1 flex items-center justify-center p-8">
              <div key={playKey} className="w-64 h-40 border-2 border-border flex items-center justify-center bg-muted/20" style={previewStyle}>
                <span className="text-sm font-bold uppercase tracking-widest text-foreground/70">SCROLL REVEAL</span>
              </div>
            </div>
            <div className="border-t-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">CSS</span>
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[120px] whitespace-pre-wrap">{cssCode}</pre>
            </div>
            <div className="border-t-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">INTERSECTION OBSERVER (JS)</span>
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[120px] whitespace-pre-wrap">{jsCode}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

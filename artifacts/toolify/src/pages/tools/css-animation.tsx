import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Play, Pause } from "lucide-react";

interface Keyframe {
  id: string;
  offset: number;
  transform: string;
  opacity: number;
}

let _kfId = 0;
function nextKfId(): string { return `kf-${++_kfId}`; }

interface AnimState {
  name: string;
  duration: number;
  timingFn: string;
  delay: number;
  iterationCount: string;
  direction: string;
  fillMode: string;
  keyframes: Keyframe[];
  playing: boolean;
}

const DEFAULT_KEYFRAMES: Keyframe[] = [
  { id: nextKfId(), offset: 0, transform: "translateY(0px)", opacity: 1 },
  { id: nextKfId(), offset: 50, transform: "translateY(-20px)", opacity: 0.8 },
  { id: nextKfId(), offset: 100, transform: "translateY(0px)", opacity: 1 },
];

const DEFAULT: AnimState = {
  name: "bounce",
  duration: 1000,
  timingFn: "ease",
  delay: 0,
  iterationCount: "infinite",
  direction: "normal",
  fillMode: "none",
  keyframes: DEFAULT_KEYFRAMES,
  playing: true,
};

const TIMING_FUNCTIONS = ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "cubic-bezier(0.68,-0.55,0.27,1.55)"];
const DIRECTIONS = ["normal", "reverse", "alternate", "alternate-reverse"];
const FILL_MODES = ["none", "forwards", "backwards", "both"];
const ITERATIONS = ["1", "2", "3", "5", "infinite"];

const PRESETS: { name: string; keyframes: Keyframe[]; duration: number; timing: string; dir: string; animName: string }[] = [
  { name: "BOUNCE", animName: "bounce", duration: 1000, timing: "ease", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "translateY(0px)", opacity: 1 }, { id: nextKfId(), offset: 50, transform: "translateY(-30px)", opacity: 1 }, { id: nextKfId(), offset: 100, transform: "translateY(0px)", opacity: 1 }] },
  { name: "FADE IN", animName: "fadeIn", duration: 800, timing: "ease-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "translateY(0px)", opacity: 0 }, { id: nextKfId(), offset: 100, transform: "translateY(0px)", opacity: 1 }] },
  { name: "SLIDE RIGHT", animName: "slideRight", duration: 600, timing: "ease-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "translateX(-100px)", opacity: 0 }, { id: nextKfId(), offset: 100, transform: "translateX(0px)", opacity: 1 }] },
  { name: "PULSE", animName: "pulse", duration: 1500, timing: "ease-in-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "scale(1)", opacity: 1 }, { id: nextKfId(), offset: 50, transform: "scale(1.05)", opacity: 0.8 }, { id: nextKfId(), offset: 100, transform: "scale(1)", opacity: 1 }] },
  { name: "SPIN", animName: "spin", duration: 1000, timing: "linear", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "rotate(0deg)", opacity: 1 }, { id: nextKfId(), offset: 100, transform: "rotate(360deg)", opacity: 1 }] },
  { name: "SHAKE", animName: "shake", duration: 500, timing: "ease-in-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "translateX(0px)", opacity: 1 }, { id: nextKfId(), offset: 25, transform: "translateX(-10px)", opacity: 1 }, { id: nextKfId(), offset: 50, transform: "translateX(10px)", opacity: 1 }, { id: nextKfId(), offset: 75, transform: "translateX(-10px)", opacity: 1 }, { id: nextKfId(), offset: 100, transform: "translateX(0px)", opacity: 1 }] },
  { name: "ZOOM IN", animName: "zoomIn", duration: 600, timing: "ease-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "scale(0)", opacity: 0 }, { id: nextKfId(), offset: 100, transform: "scale(1)", opacity: 1 }] },
  { name: "FLIP", animName: "flip", duration: 800, timing: "ease-in-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "rotateY(0deg)", opacity: 1 }, { id: nextKfId(), offset: 50, transform: "rotateY(90deg)", opacity: 0.5 }, { id: nextKfId(), offset: 100, transform: "rotateY(0deg)", opacity: 1 }] },
  { name: "SWING", animName: "swing", duration: 1000, timing: "ease-in-out", dir: "normal", keyframes: [{ id: nextKfId(), offset: 0, transform: "rotate(0deg)", opacity: 1 }, { id: nextKfId(), offset: 20, transform: "rotate(15deg)", opacity: 1 }, { id: nextKfId(), offset: 40, transform: "rotate(-10deg)", opacity: 1 }, { id: nextKfId(), offset: 60, transform: "rotate(5deg)", opacity: 1 }, { id: nextKfId(), offset: 80, transform: "rotate(-5deg)", opacity: 1 }, { id: nextKfId(), offset: 100, transform: "rotate(0deg)", opacity: 1 }] },
  { name: "FLOAT", animName: "float", duration: 3000, timing: "ease-in-out", dir: "alternate", keyframes: [{ id: nextKfId(), offset: 0, transform: "translateY(0px)", opacity: 1 }, { id: nextKfId(), offset: 100, transform: "translateY(-15px)", opacity: 1 }] },
];

export default function CSSAnimation() {
  const [state, setState] = useState<AnimState>(DEFAULT);
  const update = (patch: Partial<AnimState>) => setState(s => ({ ...s, ...patch }));

  const updateKeyframe = (i: number, patch: Partial<Keyframe>) => {
    const kfs = [...state.keyframes];
    kfs[i] = { ...kfs[i], ...patch };
    update({ keyframes: kfs });
  };

  const addKeyframe = () => {
    const last = state.keyframes[state.keyframes.length - 1];
    const newOffset = last ? Math.min(100, last.offset + 10) : 50;
    update({ keyframes: [...state.keyframes, { id: nextKfId(), offset: newOffset, transform: "translateY(0px)", opacity: 1 }] });
  };

  const removeKeyframe = (i: number) => {
    if (state.keyframes.length <= 2) return;
    update({ keyframes: state.keyframes.filter((_, idx) => idx !== i) });
  };

  const css = useMemo(() => {
    const sorted = [...state.keyframes].sort((a, b) => a.offset - b.offset);
    let code = `@keyframes ${state.name} {\n`;
    for (const kf of sorted) {
      code += `  ${kf.offset}% {\n`;
      code += `    transform: ${kf.transform};\n`;
      code += `    opacity: ${kf.opacity};\n`;
      code += `  }\n`;
    }
    code += `}\n\n`;
    code += `.${state.name} {\n`;
    code += `  animation: ${state.name} ${state.duration}ms ${state.timingFn} ${state.delay}ms ${state.iterationCount} ${state.direction} ${state.fillMode};\n`;
    code += `}`;
    return code;
  }, [state]);

  const keyframeStyle = useMemo(() => {
    const sorted = [...state.keyframes].sort((a, b) => a.offset - b.offset);
    const kfStr = sorted.map(kf => `${kf.offset}% { transform: ${kf.transform}; opacity: ${kf.opacity}; }`).join(" ");
    return `@keyframes ${state.name} { ${kfStr} }`;
  }, [state.keyframes, state.name]);

  const animStyle = state.playing ? {
    animation: `${state.name} ${state.duration}ms ${state.timingFn} ${state.delay}ms ${state.iterationCount} ${state.direction} ${state.fillMode}`,
  } : {};

  const applyPreset = (p: typeof PRESETS[0]) => {
    update({ name: p.animName, keyframes: p.keyframes, duration: p.duration, timingFn: p.timing, direction: p.dir });
  };

  const reset = () => setState(DEFAULT);

  return (
    <>
      <Navbar />
      <ToolLayout id="css-animation">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" aria-label={state.playing ? "Pause animation" : "Play animation"} onClick={() => update({ playing: !state.playing })}>{state.playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}</Button>
                <Button variant="outline" size="sm" aria-label="Reset animation" onClick={reset}><RotateCcw className="w-3 h-3" /></Button>
              </div>
            </div>

            <div>
              <Label>NAME</Label>
              <Input value={state.name} onChange={e => update({ name: e.target.value.replace(/[^a-zA-Z0-9-_]/g, "") })} className="mt-1 font-mono" spellCheck={false} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>DURATION — {state.duration}ms</Label>
                <input type="range" min="100" max="5000" step="100" value={state.duration} onChange={e => update({ duration: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
              <div>
                <Label>DELAY — {state.delay}ms</Label>
                <input type="range" min="0" max="3000" step="100" value={state.delay} onChange={e => update({ delay: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
            </div>

            <div>
              <Label>TIMING FUNCTION</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {TIMING_FUNCTIONS.map(tf => (
                  <button key={tf} onClick={() => update({ timingFn: tf })} className={`border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${state.timingFn === tf ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{tf.includes("cubic") ? "SPRING" : tf.toUpperCase()}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label>ITERATION</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {ITERATIONS.map(it => (
                    <button key={it} onClick={() => update({ iterationCount: it })} className={`border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${state.iterationCount === it ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{it === "infinite" ? "∞" : it}</button>
                  ))}
                </div>
              </div>
              <div>
                <Label>DIRECTION</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {DIRECTIONS.map(d => (
                    <button key={d} onClick={() => update({ direction: d })} className={`border px-1 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${state.direction === d ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{d.slice(0, 4)}</button>
                  ))}
                </div>
              </div>
              <div>
                <Label>FILL</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {FILL_MODES.map(f => (
                    <button key={f} onClick={() => update({ fillMode: f })} className={`border px-1 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${state.fillMode === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f.slice(0, 4)}</button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>KEYFRAMES ({state.keyframes.length})</Label>
                <Button variant="ghost" size="sm" onClick={addKeyframe}>+ ADD</Button>
              </div>
              <div className="space-y-2 mt-2">
                {state.keyframes.map((kf, i) => (
                  <div key={kf.id} className="border-2 border-border p-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-accent">{kf.offset}%</span>
                      {state.keyframes.length > 2 && (
                        <button onClick={() => removeKeyframe(i)} className="text-[9px] text-red-400 hover:text-red-300">REMOVE</button>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Input type="number" value={kf.offset} onChange={e => updateKeyframe(i, { offset: Math.max(0, Math.min(100, +e.target.value)) })} className="font-mono text-xs w-16" min={0} max={100} />
                      <Input value={kf.transform} onChange={e => updateKeyframe(i, { transform: e.target.value })} className="font-mono text-xs flex-1" spellCheck={false} />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] text-muted-foreground w-16">OPACITY</span>
                      <input type="range" min="0" max="1" step="0.05" value={kf.opacity} onChange={e => updateKeyframe(i, { opacity: +e.target.value })} className="flex-1 accent-accent" />
                      <span className="text-[9px] font-mono text-muted-foreground w-8">{kf.opacity}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-5 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-center">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{state.playing ? "PLAYING" : "PAUSED"}</span>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY CSS</Button>
            </div>

            <style>{keyframeStyle}</style>
            <div className="flex-1 flex items-center justify-center p-8">
              <div
                className="w-32 h-32 border-2 border-accent bg-accent/20 flex items-center justify-center"
                style={animStyle}
                key={state.playing ? "playing" : "paused"}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-accent">{state.name}</span>
              </div>
            </div>

            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[200px] whitespace-pre-wrap">{css}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

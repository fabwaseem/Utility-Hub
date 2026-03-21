import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2, Play, Pause } from "lucide-react";

interface Keyframe {
  id: number;
  offset: number;
  transform: string;
  opacity: string;
  backgroundColor: string;
  scale: string;
  rotate: string;
  translateX: string;
  translateY: string;
  borderRadius: string;
  customCSS: string;
}

let nextId = 1;
const genId = () => nextId++;

const EASINGS = ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "cubic-bezier(0.68, -0.55, 0.27, 1.55)", "cubic-bezier(0.25, 0.46, 0.45, 0.94)", "steps(4, end)"];
const EASING_LABELS: Record<string, string> = { "linear": "LINEAR", "ease": "EASE", "ease-in": "EASE-IN", "ease-out": "EASE-OUT", "ease-in-out": "EASE-IN-OUT", "cubic-bezier(0.68, -0.55, 0.27, 1.55)": "BOUNCE", "cubic-bezier(0.25, 0.46, 0.45, 0.94)": "SMOOTH", "steps(4, end)": "STEPS" };
const FILL_MODES = ["none", "forwards", "backwards", "both"];
const DIRECTIONS = ["normal", "reverse", "alternate", "alternate-reverse"];

const defaultKf = (offset: number): Keyframe => ({
  id: genId(), offset, transform: "", opacity: "1", backgroundColor: "", scale: "1", rotate: "0", translateX: "0", translateY: "0", borderRadius: "0", customCSS: "",
});

const PRESETS = [
  {
    name: "FADE IN",
    kfs: [{ ...defaultKf(0), opacity: "0" }, { ...defaultKf(100), opacity: "1" }],
    duration: 0.6, easing: "ease-out",
  },
  {
    name: "SLIDE UP",
    kfs: [{ ...defaultKf(0), translateY: "30", opacity: "0" }, { ...defaultKf(100), translateY: "0", opacity: "1" }],
    duration: 0.5, easing: "ease-out",
  },
  {
    name: "SCALE BOUNCE",
    kfs: [{ ...defaultKf(0), scale: "0" }, { ...defaultKf(60), scale: "1.15" }, { ...defaultKf(100), scale: "1" }],
    duration: 0.6, easing: "cubic-bezier(0.68, -0.55, 0.27, 1.55)",
  },
  {
    name: "ROTATE 360",
    kfs: [{ ...defaultKf(0), rotate: "0" }, { ...defaultKf(100), rotate: "360" }],
    duration: 1, easing: "linear",
  },
  {
    name: "PULSE",
    kfs: [{ ...defaultKf(0), scale: "1" }, { ...defaultKf(50), scale: "1.1" }, { ...defaultKf(100), scale: "1" }],
    duration: 0.8, easing: "ease-in-out",
  },
  {
    name: "SHAKE",
    kfs: [{ ...defaultKf(0), translateX: "0" }, { ...defaultKf(25), translateX: "-10" }, { ...defaultKf(50), translateX: "10" }, { ...defaultKf(75), translateX: "-5" }, { ...defaultKf(100), translateX: "0" }],
    duration: 0.5, easing: "ease-in-out",
  },
  {
    name: "MORPH",
    kfs: [{ ...defaultKf(0), borderRadius: "0" }, { ...defaultKf(50), borderRadius: "50" }, { ...defaultKf(100), borderRadius: "0" }],
    duration: 1.5, easing: "ease-in-out",
  },
  {
    name: "FLIP",
    kfs: [{ ...defaultKf(0), rotate: "0", scale: "1" }, { ...defaultKf(50), rotate: "180", scale: "0.8" }, { ...defaultKf(100), rotate: "360", scale: "1" }],
    duration: 0.8, easing: "ease-in-out",
  },
  {
    name: "SLIDE LEFT",
    kfs: [{ ...defaultKf(0), translateX: "100", opacity: "0" }, { ...defaultKf(100), translateX: "0", opacity: "1" }],
    duration: 0.5, easing: "ease-out",
  },
  {
    name: "ZOOM OUT",
    kfs: [{ ...defaultKf(0), scale: "1.5", opacity: "0" }, { ...defaultKf(100), scale: "1", opacity: "1" }],
    duration: 0.6, easing: "ease-out",
  },
  {
    name: "SWING",
    kfs: [{ ...defaultKf(0), rotate: "0" }, { ...defaultKf(20), rotate: "15" }, { ...defaultKf(40), rotate: "-10" }, { ...defaultKf(60), rotate: "5" }, { ...defaultKf(80), rotate: "-5" }, { ...defaultKf(100), rotate: "0" }],
    duration: 1, easing: "ease-in-out",
  },
  {
    name: "DROP IN",
    kfs: [{ ...defaultKf(0), translateY: "-200", opacity: "0" }, { ...defaultKf(60), translateY: "10" }, { ...defaultKf(80), translateY: "-5" }, { ...defaultKf(100), translateY: "0", opacity: "1" }],
    duration: 0.7, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  },
];

export default function KeyframeAnimator() {
  const [name, setName] = useState("myAnimation");
  const [keyframes, setKeyframes] = useState<Keyframe[]>([
    { ...defaultKf(0), opacity: "0", translateY: "20" },
    { ...defaultKf(100), opacity: "1", translateY: "0" },
  ]);
  const [duration, setDuration] = useState(0.6);
  const [easing, setEasing] = useState("ease-out");
  const [iterations, setIterations] = useState("1");
  const [direction, setDirection] = useState("normal");
  const [fillMode, setFillMode] = useState("forwards");
  const [playing, setPlaying] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const sorted = useMemo(() => [...keyframes].sort((a, b) => a.offset - b.offset), [keyframes]);

  const buildTransform = (kf: Keyframe) => {
    const parts: string[] = [];
    if (kf.translateX !== "0") parts.push(`translateX(${kf.translateX}px)`);
    if (kf.translateY !== "0") parts.push(`translateY(${kf.translateY}px)`);
    if (kf.scale !== "1") parts.push(`scale(${kf.scale})`);
    if (kf.rotate !== "0") parts.push(`rotate(${kf.rotate}deg)`);
    if (kf.transform) parts.push(kf.transform);
    return parts.length ? parts.join(" ") : undefined;
  };

  const cssOutput = useMemo(() => {
    const kfLines = sorted.map((kf) => {
      const props: string[] = [];
      const t = buildTransform(kf);
      if (t) props.push(`    transform: ${t};`);
      if (kf.opacity !== "1") props.push(`    opacity: ${kf.opacity};`);
      if (kf.backgroundColor) props.push(`    background-color: ${kf.backgroundColor};`);
      if (kf.borderRadius !== "0") props.push(`    border-radius: ${kf.borderRadius}%;`);
      if (kf.customCSS) kf.customCSS.split(";").filter(Boolean).forEach((c) => props.push(`    ${c.trim()};`));
      return `  ${kf.offset}% {\n${props.join("\n")}\n  }`;
    }).join("\n");

    const shorthand = `animation: ${name} ${duration}s ${easing} ${iterations === "infinite" ? "infinite" : iterations} ${direction} ${fillMode};`;

    return `@keyframes ${name} {\n${kfLines}\n}\n\n.animated {\n  ${shorthand}\n}`;
  }, [sorted, name, duration, easing, iterations, direction, fillMode]);

  const addKeyframe = () => {
    const maxOffset = Math.max(...keyframes.map((k) => k.offset));
    const newOffset = Math.min(100, maxOffset + 10);
    setKeyframes([...keyframes, defaultKf(newOffset)]);
  };

  const removeKeyframe = (id: number) => {
    if (keyframes.length <= 2) return;
    setKeyframes(keyframes.filter((k) => k.id !== id));
  };

  const updateKeyframe = (id: number, updates: Partial<Keyframe>) => {
    setKeyframes(keyframes.map((k) => k.id === id ? { ...k, ...updates } : k));
  };

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setKeyframes(p.kfs.map((kf) => ({ ...kf, id: genId() })));
    setDuration(p.duration);
    setEasing(p.easing);
    setName(p.name.toLowerCase().replace(/\s+/g, "-"));
    setPlaying(false);
  }, []);

  const togglePlay = () => {
    setPlaying((p) => !p);
    setAnimKey((k) => k + 1);
  };

  const animStyle = useMemo(() => {
    if (!playing) return {};
    const kfArray = sorted.map((kf) => {
      const style: Record<string, string> = {};
      const t = buildTransform(kf);
      if (t) style.transform = t;
      if (kf.opacity !== "1") style.opacity = kf.opacity;
      if (kf.borderRadius !== "0") style.borderRadius = `${kf.borderRadius}%`;
      if (kf.backgroundColor) style.backgroundColor = kf.backgroundColor;
      return { offset: kf.offset / 100, ...style };
    });
    return { kfArray };
  }, [playing, sorted]);

  return (
    <>
      <Navbar />
      <ToolLayout id="keyframe-animator">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>ANIMATION NAME</Label>
              <input value={name} onChange={(e) => setName(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ""))} className="w-full bg-muted border-2 border-border px-3 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>DURATION — {duration}s</Label>
                <input type="range" min={0.1} max={5} step={0.1} value={duration} onChange={(e) => setDuration(parseFloat(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
              </div>
              <div className="flex-1">
                <Label>ITERATIONS</Label>
                <div className="flex gap-1 mt-1">
                  {["1", "2", "3", "infinite"].map((v) => (
                    <button key={v} onClick={() => setIterations(v)} aria-pressed={iterations === v} className={`flex-1 border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${iterations === v ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{v === "infinite" ? "∞" : v}</button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <Label>EASING</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {EASINGS.map((e) => (
                  <button key={e} onClick={() => setEasing(e)} aria-pressed={easing === e} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${easing === e ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{EASING_LABELS[e] || e}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>DIRECTION</Label>
                <div className="grid grid-cols-2 gap-1 mt-1">
                  {DIRECTIONS.map((d) => (
                    <button key={d} onClick={() => setDirection(d)} aria-pressed={direction === d} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${direction === d ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{d.replace("alternate-reverse", "ALT-REV").replace("alternate", "ALT")}</button>
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <Label>FILL MODE</Label>
                <div className="grid grid-cols-2 gap-1 mt-1">
                  {FILL_MODES.map((f) => (
                    <button key={f} onClick={() => setFillMode(f)} aria-pressed={fillMode === f} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${fillMode === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>KEYFRAMES — {keyframes.length}</Label>
                <button onClick={addKeyframe} className="text-[9px] font-bold text-accent hover:underline flex items-center gap-0.5"><Plus className="w-3 h-3" />ADD</button>
              </div>
              <div className="space-y-2 mt-1">
                {sorted.map((kf) => (
                  <div key={kf.id} className="border-2 border-border p-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-accent">{kf.offset}%</span>
                      <div className="flex gap-1">
                        <input type="range" min={0} max={100} value={kf.offset} onChange={(e) => updateKeyframe(kf.id, { offset: parseInt(e.target.value) })} className="w-20 accent-[hsl(var(--accent))]" />
                        <button onClick={() => removeKeyframe(kf.id)} disabled={keyframes.length <= 2} aria-label="Remove keyframe" className="text-muted-foreground hover:text-red-400 disabled:opacity-30"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(["translateX", "translateY", "scale", "rotate", "opacity", "borderRadius"] as const).map((prop) => (
                        <div key={prop}>
                          <label className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">{prop}</label>
                          <input value={kf[prop]} onChange={(e) => updateKeyframe(kf.id, { [prop]: e.target.value })} className="w-full bg-muted border-2 border-border px-1 py-0.5 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>PREVIEW & OUTPUT</Label>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={togglePlay}>{playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}</Button>
                <Button variant="outline" size="sm" onClick={() => { copyToClipboard(cssOutput); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
            </div>

            <div className="border-2 border-border h-48 flex items-center justify-center mb-4 overflow-hidden">
              <style>{`@keyframes preview-${animKey} { ${sorted.map((kf) => {
                const parts: string[] = [];
                const t = buildTransform(kf);
                if (t) parts.push(`transform: ${t}`);
                if (kf.opacity !== "1") parts.push(`opacity: ${kf.opacity}`);
                if (kf.borderRadius !== "0") parts.push(`border-radius: ${kf.borderRadius}%`);
                if (kf.backgroundColor) parts.push(`background-color: ${kf.backgroundColor}`);
                return `${kf.offset}% { ${parts.join("; ")} }`;
              }).join(" ")} }`}</style>
              <div
                key={animKey}
                className="w-20 h-20 bg-accent"
                style={playing ? {
                  animation: `preview-${animKey} ${duration}s ${easing} ${iterations === "infinite" ? "infinite" : iterations} ${direction} ${fillMode}`,
                } : undefined}
              />
            </div>

            <div className="flex items-center justify-between mb-1">
              <Label>CSS OUTPUT</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{cssOutput.split("\n").length} LINES</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{cssOutput}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard } from "@/lib/utils";
import { Copy, Plus, Trash2, Code } from "lucide-react";

export default function GradientGenerator() {
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(90);
  const [stops, setStops] = useState([
    { color: '#6366F1', position: 0 },
    { color: '#22D3EE', position: 100 }
  ]);
  const { toast } = useToast();

  const addStop = () => {
    if (stops.length >= 5) return;
    const pos = Math.round((stops[stops.length-1].position + stops[0].position) / 2);
    setStops([...stops, { color: '#ffffff', position: pos }].sort((a,b) => a.position - b.position));
  };

  const removeStop = (index: number) => {
    if (stops.length <= 2) return;
    setStops(stops.filter((_, i) => i !== index));
  };

  const updateStop = (index: number, key: 'color' | 'position', value: any) => {
    const newStops = [...stops];
    newStops[index] = { ...newStops[index], [key]: value };
    // Keep array sorted by position for valid CSS
    if (key === 'position') newStops.sort((a,b) => a.position - b.position);
    setStops(newStops);
  };

  const cssValue = useMemo(() => {
    const stopsStr = stops.map(s => `${s.color} ${s.position}%`).join(', ');
    if (type === 'linear') {
      return `linear-gradient(${angle}deg, ${stopsStr})`;
    } else {
      return `radial-gradient(circle, ${stopsStr})`;
    }
  }, [type, angle, stops]);

  const handleCopyCSS = async () => {
    await copyToClipboard(`background: ${cssValue};`);
    toast({ title: "Copied CSS!", description: "Gradient CSS copied to clipboard." });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="gradient">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Controls */}
          <div className="lg:col-span-4 space-y-6 bg-card border border-border/50 p-6 rounded-2xl h-fit">
            
            <div className="flex p-1 bg-background border border-border/50 rounded-lg">
              <button 
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${type === 'linear' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                onClick={() => setType('linear')}
              >Linear</button>
              <button 
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${type === 'radial' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                onClick={() => setType('radial')}
              >Radial</button>
            </div>

            {type === 'linear' && (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Angle</Label>
                  <span className="text-xs text-muted-foreground">{angle}°</span>
                </div>
                <input 
                  type="range" min="0" max="360" step="1" 
                  value={angle} onChange={(e) => setAngle(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}

            <div className="space-y-4 pt-4 border-t border-border/50">
              <div className="flex justify-between items-center">
                <Label>Color Stops</Label>
                <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={addStop} disabled={stops.length >= 5}>
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>

              {stops.map((stop, i) => (
                <div key={i} className="flex items-center gap-3 bg-background border border-border/50 p-2 rounded-lg">
                  <div className="relative w-8 h-8 rounded-md overflow-hidden color-picker-wrapper shrink-0">
                    <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: stop.color }}></div>
                    <input type="color" value={stop.color} onChange={(e) => updateStop(i, 'color', e.target.value)} />
                  </div>
                  <div className="flex-1">
                    <input 
                      type="range" min="0" max="100" 
                      value={stop.position} onChange={(e) => updateStop(i, 'position', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <span className="text-xs font-mono w-8 text-right text-muted-foreground">{stop.position}%</span>
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-destructive shrink-0" 
                    onClick={() => removeStop(i)} disabled={stops.length <= 2}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Preview & Output */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div 
              className="flex-1 rounded-2xl min-h-[400px] shadow-2xl border border-border/50 relative overflow-hidden"
              style={{ background: cssValue }}
            >
              {/* Inner highlight ring */}
              <div className="absolute inset-0 rounded-2xl border border-white/20 pointer-events-none"></div>
            </div>

            <div className="bg-card border border-border/50 rounded-2xl p-6 flex flex-col gap-4">
              <div className="bg-background rounded-lg p-4 font-mono text-sm border border-border/50 overflow-x-auto whitespace-pre">
                <span className="text-cyan-400">background</span>: {cssValue};
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => {
                  toast({ description: "Tailwind class copy requires more complex parsing. Using raw CSS copy." })
                }}>
                  <Code className="w-4 h-4 mr-2" /> Copy Tailwind
                </Button>
                <Button onClick={handleCopyCSS}>
                  <Copy className="w-4 h-4 mr-2" /> Copy CSS
                </Button>
              </div>
            </div>
          </div>

        </div>
      </ToolLayout>
    </div>
  );
}

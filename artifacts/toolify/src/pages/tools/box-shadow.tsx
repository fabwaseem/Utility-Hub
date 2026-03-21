import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

export default function BoxShadow() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(10);
  const [blur, setBlur] = useState(30);
  const [spread, setSpread] = useState(-5);
  const [color, setColor] = useState("#000000");
  const [opacity, setOpacity] = useState(50);
  
  const { toast } = useToast();

  // Convert hex to rgb for rgba shadow
  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  };

  const boxShadowValue = `${x}px ${y}px ${blur}px ${spread}px rgba(${hexToRgb(color)}, ${opacity / 100})`;

  const handleCopy = async () => {
    await copyToClipboard(`box-shadow: ${boxShadowValue};`);
    toast({ title: "Copied!", description: "CSS rule copied." });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="shadow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Controls */}
          <div className="lg:col-span-4 space-y-6 bg-card border border-border/50 p-6 rounded-2xl h-fit">
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>X Offset</Label>
                  <span className="text-xs text-muted-foreground">{x}px</span>
                </div>
                <input type="range" min="-50" max="50" value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Y Offset</Label>
                  <span className="text-xs text-muted-foreground">{y}px</span>
                </div>
                <input type="range" min="-50" max="50" value={y} onChange={(e) => setY(Number(e.target.value))} className="w-full" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Blur Radius</Label>
                  <span className="text-xs text-muted-foreground">{blur}px</span>
                </div>
                <input type="range" min="0" max="100" value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Spread Radius</Label>
                  <span className="text-xs text-muted-foreground">{spread}px</span>
                </div>
                <input type="range" min="-50" max="50" value={spread} onChange={(e) => setSpread(Number(e.target.value))} className="w-full" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Color</Label>
                  <div className="relative w-full h-10 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper">
                    <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: color }}></div>
                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Opacity</Label>
                    <span className="text-xs text-muted-foreground">{opacity}%</span>
                  </div>
                  <input type="range" min="0" max="100" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full mt-2" />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Preview & Output */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex-1 bg-background border border-border/50 rounded-2xl min-h-[400px] flex items-center justify-center relative overflow-hidden pattern-dots pattern-border pattern-bg-background pattern-size-4">
              
              <div 
                className="w-48 h-48 sm:w-64 sm:h-64 bg-card rounded-2xl border border-white/5 transition-shadow duration-100 flex items-center justify-center"
                style={{ boxShadow: boxShadowValue }}
              >
                <div className="w-12 h-1 bg-white/10 rounded-full"></div>
              </div>

            </div>

            <div className="bg-card border border-border/50 rounded-2xl p-6 flex flex-col gap-4">
              <div className="bg-background rounded-lg p-4 font-mono text-sm border border-border/50 overflow-x-auto whitespace-pre">
                <span className="text-cyan-400">box-shadow</span>: {boxShadowValue};
              </div>
              <div className="flex justify-end">
                <Button onClick={handleCopy}>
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

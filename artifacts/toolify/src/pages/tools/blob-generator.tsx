import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard } from "@/lib/utils";
import { Dices, Copy, RefreshCcw } from "lucide-react";

// Helper to generate blob points
function generateBlobPath(points: number, radius: number, randomness: number, seedOffset: number) {
  const angleStep = (Math.PI * 2) / points;
  const pathPoints = [];
  
  for (let i = 1; i <= points; i++) {
    // Pseudo-random based on seed offset so it doesn't jitter crazily on slider move
    const xRand = Math.sin(i * seedOffset * 1.3) * randomness;
    const yRand = Math.cos(i * seedOffset * 1.7) * randomness;
    
    const r = radius + (xRand * radius * 0.4);
    const theta = i * angleStep;
    
    const x = 200 + r * Math.cos(theta); // Center at 200,200
    const y = 200 + r * Math.sin(theta);
    
    pathPoints.push({ x, y });
  }

  // Generate smooth cubic bezier path
  let path = `M ${pathPoints[0].x} ${pathPoints[0].y}`;
  for (let i = 0; i < points; i++) {
    const p0 = pathPoints[(i - 1 + points) % points];
    const p1 = pathPoints[i];
    const p2 = pathPoints[(i + 1) % points];
    const p3 = pathPoints[(i + 2) % points];
    
    // Calculate control points
    const cp1x = p1.x + (p2.x - p0.x) * 0.15; // Smoothness factor fixed for stability
    const cp1y = p1.y + (p2.y - p0.y) * 0.15;
    const cp2x = p2.x - (p3.x - p1.x) * 0.15;
    const cp2y = p2.y - (p3.y - p1.y) * 0.15;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export default function BlobGenerator() {
  const [complexity, setComplexity] = useState(6);
  const [randomness, setRandomness] = useState(0.5);
  const [color, setColor] = useState("#6366F1");
  const [seed, setSeed] = useState(Math.random());
  const { toast } = useToast();

  const svgPath = useMemo(() => generateBlobPath(complexity, 130, randomness, seed), [complexity, randomness, seed]);
  
  const svgCode = `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
  <path fill="${color}" d="${svgPath}" />
</svg>`;

  const handleCopy = async () => {
    await copyToClipboard(svgCode);
    toast({
      title: "Copied!",
      description: "SVG code copied to clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="blob">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Controls */}
          <div className="lg:col-span-4 space-y-6 bg-card border border-border/50 p-6 rounded-2xl h-fit">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Complexity</Label>
                  <span className="text-xs text-muted-foreground">{complexity}</span>
                </div>
                <input 
                  type="range" min="3" max="12" step="1" 
                  value={complexity} onChange={(e) => setComplexity(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Randomness</Label>
                  <span className="text-xs text-muted-foreground">{Math.round(randomness * 100)}%</span>
                </div>
                <input 
                  type="range" min="0" max="1" step="0.05" 
                  value={randomness} onChange={(e) => setRandomness(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label>Fill Color</Label>
                <div className="flex gap-3">
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper shrink-0 shadow-sm">
                    <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: color }}></div>
                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                  </div>
                  <div className="flex-1 bg-background border border-border/50 rounded-lg px-3 py-2 text-sm font-mono flex items-center">
                    {color.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border/50">
              <Button variant="outline" className="w-full bg-white/5" onClick={() => setSeed(Math.random())}>
                <Dices className="w-4 h-4 mr-2" /> Roll New Shape
              </Button>
            </div>
          </div>

          {/* RIGHT: Preview & Output */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex-1 bg-card border border-border/50 rounded-2xl min-h-[400px] flex items-center justify-center relative overflow-hidden pattern-dots pattern-border pattern-bg-background pattern-size-4">
              <svg viewBox="0 0 400 400" className="w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] drop-shadow-2xl transition-all duration-300">
                <path fill={color} d={svgPath} className="transition-all duration-300 ease-out" />
              </svg>
            </div>

            <div className="bg-card border border-border/50 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="text-sm text-muted-foreground font-mono truncate max-w-[200px] sm:max-w-md">
                {`<svg...><path d="${svgPath.substring(0, 20)}..."/></svg>`}
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button variant="ghost" size="icon" onClick={() => { setComplexity(6); setRandomness(0.5); setColor("#6366F1"); }} title="Reset">
                  <RefreshCcw className="w-4 h-4" />
                </Button>
                <Button className="w-full sm:w-auto" onClick={handleCopy}>
                  <Copy className="w-4 h-4 mr-2" /> Copy SVG
                </Button>
              </div>
            </div>
          </div>

        </div>
      </ToolLayout>
    </div>
  );
}

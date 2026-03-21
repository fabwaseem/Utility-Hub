import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard } from "@/lib/utils";
import { Copy, Dices, Settings2 } from "lucide-react";

// Tiny color util
function hexToHSL(hex: string) {
  let r = 0, g = 0, b = 0;
  if (hex.length == 4) {
    r = "0x" + hex[1] + hex[1];
    g = "0x" + hex[2] + hex[2];
    b = "0x" + hex[3] + hex[3];
  } else if (hex.length == 7) {
    r = "0x" + hex[1] + hex[2];
    g = "0x" + hex[3] + hex[4];
    b = "0x" + hex[5] + hex[6];
  }
  r /= 255; g /= 255; b /= 255;
  let cmin = Math.min(r,g,b), cmax = Math.max(r,g,b), delta = cmax - cmin, h = 0, s = 0, l = 0;
  if (delta == 0) h = 0;
  else if (cmax == r) h = ((g - b) / delta) % 6;
  else if (cmax == g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  l = (cmax + cmin) / 2;
  s = delta == 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  s = +(s * 100).toFixed(1);
  l = +(l * 100).toFixed(1);
  return { h, s, l };
}

function HSLToHex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  let c = (1 - Math.abs(2 * l - 1)) * s,
      x = c * (1 - Math.abs((h / 60) % 2 - 1)),
      m = l - c/2, r = 0, g = 0, b = 0;
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
}

export default function ColorPalette() {
  const [baseHex, setBaseHex] = useState("#6366F1");
  const [harmony, setHarmony] = useState<'analogous' | 'complementary' | 'monochromatic'>('analogous');
  const { toast } = useToast();

  const generatePalette = () => {
    const { h, s, l } = hexToHSL(baseHex);
    let colors = [baseHex];

    if (harmony === 'analogous') {
      colors.push(HSLToHex((h + 30) % 360, s, l));
      colors.push(HSLToHex((h + 60) % 360, s, l));
      colors.unshift(HSLToHex((h - 30 + 360) % 360, s, l));
      colors.unshift(HSLToHex((h - 60 + 360) % 360, s, l));
    } else if (harmony === 'complementary') {
      colors.push(HSLToHex(h, Math.max(10, s - 40), Math.max(10, l - 20)));
      colors.push(HSLToHex((h + 180) % 360, s, l));
      colors.push(HSLToHex((h + 180) % 360, Math.max(10, s - 30), Math.min(90, l + 20)));
      colors.push(HSLToHex(h, Math.min(100, s + 20), Math.min(90, l + 30)));
    } else { // monochromatic
      colors = [
        HSLToHex(h, s, Math.max(10, l - 40)),
        HSLToHex(h, s, Math.max(20, l - 20)),
        baseHex,
        HSLToHex(h, s, Math.min(80, l + 20)),
        HSLToHex(h, s, Math.min(95, l + 40)),
      ];
    }
    return colors;
  };

  const palette = generatePalette();

  const handleCopyAll = async () => {
    await copyToClipboard(palette.join(", "));
    toast({ title: "Copied!", description: "All hex codes copied." });
  };

  const generateRandom = () => {
    const randomHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
    setBaseHex(randomHex.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ToolLayout id="palette">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Controls */}
          <div className="lg:col-span-4 space-y-6 bg-card border border-border/50 p-6 rounded-2xl h-fit">
            
            <div className="space-y-2">
              <Label>Base Color</Label>
              <div className="flex gap-3">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-border/50 color-picker-wrapper shrink-0">
                  <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: baseHex }}></div>
                  <input type="color" value={baseHex} onChange={(e) => setBaseHex(e.target.value.toUpperCase())} />
                </div>
                <div className="flex-1 bg-background border border-border/50 rounded-lg px-4 py-3 text-lg font-mono flex items-center tracking-wider">
                  {baseHex}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Label>Harmony Rule</Label>
              <div className="grid gap-2">
                {['analogous', 'complementary', 'monochromatic'].map(rule => (
                  <button
                    key={rule}
                    onClick={() => setHarmony(rule as any)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-all text-left capitalize border ${
                      harmony === rule 
                        ? 'bg-primary/10 border-primary text-primary' 
                        : 'bg-background border-border/50 text-muted-foreground hover:border-border'
                    }`}
                  >
                    {rule}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border/50">
              <Button className="w-full" onClick={generateRandom}>
                <Dices className="w-4 h-4 mr-2" /> Generate Random
              </Button>
            </div>
          </div>

          {/* RIGHT: Preview & Output */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex-1 bg-card border border-border/50 rounded-2xl overflow-hidden flex min-h-[400px]">
              {palette.map((hex, i) => (
                <div key={i} className="flex-1 group relative transition-all duration-300 hover:flex-[1.5]">
                  <div className="absolute inset-0" style={{ backgroundColor: hex }}></div>
                  
                  {/* Label overlay (always visible at bottom, fades in fully on hover) */}
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end h-32">
                    <button 
                      onClick={() => { copyToClipboard(hex); toast({ description: `Copied ${hex}` }) }}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-3 py-1.5 rounded-lg font-mono text-sm flex items-center gap-2 mb-2 transition-colors"
                    >
                      <Copy className="w-3 h-3" /> {hex}
                    </button>
                    {hex === baseHex && <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">Base</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border/50 rounded-2xl p-4 flex justify-between items-center">
              <div className="text-sm text-muted-foreground hidden sm:block">
                Click any color to copy hex value
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto" onClick={handleCopyAll}>
                  <Settings2 className="w-4 h-4 mr-2" /> Copy CSS Vars
                </Button>
                <Button className="w-full sm:w-auto" onClick={handleCopyAll}>
                  <Copy className="w-4 h-4 mr-2" /> Copy All Hex
                </Button>
              </div>
            </div>
          </div>

        </div>
      </ToolLayout>
    </div>
  );
}

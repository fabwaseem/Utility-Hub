import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

interface FontPairing {
  heading: string;
  body: string;
  category: string;
  description: string;
}

const PAIRINGS: FontPairing[] = [
  { heading: "Space Grotesk", body: "Inter", category: "Modern", description: "Clean geometric pairing for tech products" },
  { heading: "Playfair Display", body: "Source Sans 3", category: "Editorial", description: "High contrast for editorial content" },
  { heading: "Montserrat", body: "Open Sans", category: "Clean", description: "Versatile sans-serif combination" },
  { heading: "Oswald", body: "Lato", category: "Bold", description: "Strong condensed heading with friendly body" },
  { heading: "Poppins", body: "Roboto", category: "Modern", description: "Geometric heading with humanist body" },
  { heading: "Raleway", body: "Merriweather", category: "Contrast", description: "Light sans with readable serif body" },
  { heading: "DM Sans", body: "DM Mono", category: "Minimal", description: "Matching sans and mono family" },
  { heading: "Archivo Black", body: "Archivo", category: "Bold", description: "Ultra-bold heading with clean body" },
  { heading: "Bebas Neue", body: "Montserrat", category: "Impact", description: "Tall condensed display with geometric body" },
  { heading: "Crimson Text", body: "Work Sans", category: "Classic", description: "Classic serif heading with modern body" },
  { heading: "Fira Sans", body: "Fira Mono", category: "Developer", description: "Developer-oriented sans and mono pair" },
  { heading: "Vollkorn", body: "Lato", category: "Warm", description: "Warm serif heading with clean sans body" },
  { heading: "JetBrains Mono", body: "Inter", category: "Tech", description: "Mono heading for developer branding" },
  { heading: "Sora", body: "DM Sans", category: "Modern", description: "Futuristic geometric pairing" },
  { heading: "Cormorant Garamond", body: "Proza Libre", category: "Elegant", description: "Elegant serif with balanced body" },
  { heading: "IBM Plex Sans", body: "IBM Plex Serif", category: "Corporate", description: "Professional IBM Plex family" },
];

const CATEGORIES = ["All", ...Array.from(new Set(PAIRINGS.map((p) => p.category)))];

const FONT_SIZES = [14, 16, 18, 20, 24, 32, 40, 48, 56, 64, 72, 80];
const HEADING_WEIGHTS = [400, 500, 600, 700, 800, 900];
const BODY_WEIGHTS = [300, 400, 500, 600];

const SAMPLE_TEXTS: { name: string; heading: string; body: string }[] = [
  { name: "MARKETING", heading: "Build something amazing today", body: "Create beautiful, responsive websites with our intuitive platform. Start your free trial and see results in minutes." },
  { name: "BLOG", heading: "The Future of Web Development", body: "Modern frameworks have revolutionized how we build for the web. From component-based architectures to server-side rendering, the landscape continues to evolve." },
  { name: "SAAS", heading: "Streamline your workflow", body: "Our all-in-one platform helps teams collaborate, automate tasks, and ship faster. Join 10,000+ teams already using our tools." },
  { name: "PORTFOLIO", heading: "Design. Develop. Deploy.", body: "Full-stack developer with 8 years of experience building scalable web applications. Passionate about clean code and great user experiences." },
  { name: "E-COMMERCE", heading: "Summer Sale — Up to 50% Off", body: "Shop our curated collection of premium products. Free shipping on orders over $75. Limited time offer." },
  { name: "NEWS", heading: "Breaking: Major Update Released", body: "The latest version introduces groundbreaking features including real-time collaboration, advanced analytics, and improved performance across all devices." },
];

export default function FontPairTool() {
  const [selectedPairing, setSelectedPairing] = useState(0);
  const [category, setCategory] = useState("All");
  const [headingSize, setHeadingSize] = useState(48);
  const [bodySize, setBodySize] = useState(16);
  const [headingWeight, setHeadingWeight] = useState(700);
  const [bodyWeight, setBodyWeight] = useState(400);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [sampleText, setSampleText] = useState(0);
  const [bgDark, setBgDark] = useState(true);

  const filtered = useMemo(() => {
    if (category === "All") return PAIRINGS;
    return PAIRINGS.filter((p) => p.category === category);
  }, [category]);

  const pair = filtered[selectedPairing % filtered.length] || PAIRINGS[0];
  const sample = SAMPLE_TEXTS[sampleText];

  const googleFontsUrl = useMemo(() => {
    const h = pair.heading.replace(/\s+/g, "+");
    const b = pair.body.replace(/\s+/g, "+");
    return `https://fonts.googleapis.com/css2?family=${h}:wght@${headingWeight}&family=${b}:wght@${bodyWeight}&display=swap`;
  }, [pair, headingWeight, bodyWeight]);

  const cssOutput = useMemo(() => {
    return `/* Google Fonts import */\n@import url('${googleFontsUrl}');\n\nh1, h2, h3 {\n  font-family: "${pair.heading}", sans-serif;\n  font-weight: ${headingWeight};\n  letter-spacing: ${letterSpacing}px;\n}\n\nbody, p {\n  font-family: "${pair.body}", sans-serif;\n  font-weight: ${bodyWeight};\n  line-height: ${lineHeight};\n}`;
  }, [pair, headingWeight, bodyWeight, lineHeight, letterSpacing, googleFontsUrl]);

  return (
    <>
      <Navbar />
      <link href={googleFontsUrl} rel="stylesheet" />
      <ToolLayout id="font-pair">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>CATEGORY</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {CATEGORIES.map((c) => (
                  <button key={c} onClick={() => { setCategory(c); setSelectedPairing(0); }} aria-pressed={category === c} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${category === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PAIRINGS — {filtered.length}</Label>
              <div className="space-y-1 mt-1 max-h-40 overflow-y-auto">
                {filtered.map((p, i) => (
                  <button key={`${p.heading}-${p.body}`} onClick={() => setSelectedPairing(i)} aria-pressed={selectedPairing === i} className={`flex items-center w-full border-2 px-2 py-1.5 transition-colors text-left ${selectedPairing === i ? "border-accent bg-accent/10" : "border-border hover:border-accent"}`}>
                    <div className="flex-1 min-w-0">
                      <div className="text-[9px] font-bold text-foreground">{p.heading} + {p.body}</div>
                      <div className="text-[7px] text-muted-foreground">{p.description}</div>
                    </div>
                    <span className="text-[6px] font-bold uppercase tracking-widest text-accent ml-2">{p.category}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>HEADING SIZE — {headingSize}px</Label>
              <div className="flex gap-1 mt-1">
                {[32, 40, 48, 56, 64, 72].map((s) => (
                  <button key={s} onClick={() => setHeadingSize(s)} aria-pressed={headingSize === s} className={`flex-1 border-2 py-1 text-[7px] font-bold tracking-widest transition-colors ${headingSize === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>HEADING WEIGHT</Label>
              <div className="flex gap-1 mt-1">
                {HEADING_WEIGHTS.map((w) => (
                  <button key={w} onClick={() => setHeadingWeight(w)} aria-pressed={headingWeight === w} className={`flex-1 border-2 py-1 text-[7px] font-bold tracking-widest transition-colors ${headingWeight === w ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{w}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>BODY SIZE — {bodySize}px</Label>
              <div className="flex gap-1 mt-1">
                {[14, 16, 18, 20].map((s) => (
                  <button key={s} onClick={() => setBodySize(s)} aria-pressed={bodySize === s} className={`flex-1 border-2 py-1 text-[7px] font-bold tracking-widest transition-colors ${bodySize === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>LINE HEIGHT — {lineHeight}</Label>
              <input type="range" min={1.2} max={2.0} step={0.1} value={lineHeight} onChange={(e) => setLineHeight(parseFloat(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>LETTER SPACING — {letterSpacing}px</Label>
              <input type="range" min={-2} max={10} value={letterSpacing} onChange={(e) => setLetterSpacing(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>SAMPLE TEXT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {SAMPLE_TEXTS.map((s, i) => (
                  <button key={s.name} onClick={() => setSampleText(i)} aria-pressed={sampleText === i} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${sampleText === i ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => setBgDark(!bgDark)} variant="outline" className="flex-1 text-[9px]">{bgDark ? "LIGHT BG" : "DARK BG"}</Button>
              <Button onClick={() => { copyToClipboard(cssOutput); toast.success("CSS copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY CSS</Button>
              <Button variant="outline" onClick={() => { setSelectedPairing(0); setHeadingSize(48); setBodySize(16); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">PREVIEW — {pair.heading} + {pair.body}</Label>
            <div className="border-2 border-border p-8 mb-4" style={{ backgroundColor: bgDark ? "#09090B" : "#FFFFFF", minHeight: "220px" }}>
              <p style={{ fontFamily: `"${pair.heading}", sans-serif`, fontSize: `${headingSize}px`, fontWeight: headingWeight, letterSpacing: `${letterSpacing}px`, lineHeight: 1.1, color: bgDark ? "#FAFAFA" : "#09090B" }}>{sample.heading}</p>
              <p style={{ fontFamily: `"${pair.body}", sans-serif`, fontSize: `${bodySize}px`, fontWeight: bodyWeight, lineHeight, color: bgDark ? "#A1A1AA" : "#52525B", marginTop: "16px" }}>{sample.body}</p>
            </div>

            <div className="grid grid-cols-2 gap-1 mb-4">
              <div className="border-2 border-border p-3 text-center">
                <p style={{ fontFamily: `"${pair.heading}", sans-serif`, fontWeight: headingWeight }} className="text-xl text-foreground">{pair.heading}</p>
                <span className="text-[7px] font-bold uppercase tracking-widest text-accent">HEADING</span>
              </div>
              <div className="border-2 border-border p-3 text-center">
                <p style={{ fontFamily: `"${pair.body}", sans-serif`, fontWeight: bodyWeight }} className="text-xl text-foreground">{pair.body}</p>
                <span className="text-[7px] font-bold uppercase tracking-widest text-accent">BODY</span>
              </div>
            </div>

            <Label className="mb-1">CSS OUTPUT</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{cssOutput}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

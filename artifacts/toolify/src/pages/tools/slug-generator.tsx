import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type CaseMode = "lower" | "upper" | "capitalize";
type Separator = "-" | "_" | "." | "~";

const TRANSLITERATIONS: Record<string, string> = {
  "à": "a", "á": "a", "â": "a", "ã": "a", "ä": "a", "å": "a", "æ": "ae",
  "ç": "c", "è": "e", "é": "e", "ê": "e", "ë": "e", "ì": "i", "í": "i",
  "î": "i", "ï": "i", "ñ": "n", "ò": "o", "ó": "o", "ô": "o", "õ": "o",
  "ö": "o", "ø": "o", "ù": "u", "ú": "u", "û": "u", "ü": "u", "ý": "y",
  "ÿ": "y", "ß": "ss", "ð": "d", "þ": "th", "Ð": "D", "Þ": "Th",
  "&": "and", "@": "at", "#": "hash", "$": "dollar", "%": "percent",
};

function transliterate(str: string): string {
  return str.split("").map((c) => TRANSLITERATIONS[c.toLowerCase()] || c).join("");
}

function generateSlug(input: string, separator: Separator, caseMode: CaseMode, maxLength: number, prefix: string, suffix: string, removeStopWords: boolean, trim: boolean): string {
  let slug = transliterate(input);
  slug = slug.replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, " ").trim();

  if (removeStopWords) {
    const stopWords = new Set(["a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by", "is", "it", "as", "be", "was", "are", "were", "been", "has", "have", "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "can", "shall", "this", "that", "these", "those", "from", "not", "no", "nor", "so", "yet", "if", "than", "then", "too", "very"]);
    slug = slug.split(" ").filter((w) => !stopWords.has(w.toLowerCase())).join(" ");
  }

  slug = slug.replace(/\s+/g, separator);

  switch (caseMode) {
    case "lower": slug = slug.toLowerCase(); break;
    case "upper": slug = slug.toUpperCase(); break;
    case "capitalize": slug = slug.split(separator).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(separator); break;
  }

  if (maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength);
    if (trim) {
      const lastSep = slug.lastIndexOf(separator);
      if (lastSep > 0) slug = slug.slice(0, lastSep);
    }
  }

  if (prefix) slug = prefix + separator + slug;
  if (suffix) slug = slug + separator + suffix;

  slug = slug.replace(new RegExp(`[${separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]+`, "g"), separator);
  slug = slug.replace(new RegExp(`^[${separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]+|[${separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]+$`, "g"), "");

  return slug;
}

const PRESETS = [
  { name: "BLOG POST", input: "How to Build a React App with TypeScript in 2024" },
  { name: "E-COMMERCE", input: "Nike Air Max 90 — Men's Running Shoes (Black/White)" },
  { name: "DOCS PAGE", input: "Getting Started: Installation & Configuration Guide" },
  { name: "NEWS ARTICLE", input: "Breaking: The EU Passes New AI Regulation — What It Means for Developers" },
  { name: "PRODUCT FEATURE", input: "Advanced Analytics Dashboard v2.0 — Real-time Data Visualization" },
  { name: "TUTORIAL", input: "Beginner's Guide to CSS Grid: Everything You Need to Know" },
  { name: "UNICODE", input: "Café résumé: naïve über-cool straße" },
  { name: "SPECIAL CHARS", input: "100% Off! Best Deal @ $9.99 — Don't Miss #1 Sale & More" },
  { name: "LONG TITLE", input: "The Complete and Comprehensive Guide to Understanding Modern JavaScript Frameworks and Libraries for Frontend Web Development in the Year 2024" },
  { name: "API ENDPOINT", input: "User Profile Settings Page" },
  { name: "FILE NAME", input: "2024_Q1_Financial_Report_v3_FINAL.pdf" },
  { name: "MULTILINGUAL", input: "Ángel García's café: über delicious résumé" },
];

export default function SlugGenerator() {
  const [input, setInput] = useState(PRESETS[0].input);
  const [separator, setSeparator] = useState<Separator>("-");
  const [caseMode, setCaseMode] = useState<CaseMode>("lower");
  const [maxLength, setMaxLength] = useState(0);
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [trimToWord, setTrimToWord] = useState(true);

  const slug = useMemo(() => generateSlug(input, separator, caseMode, maxLength, prefix, suffix, removeStopWords, trimToWord), [input, separator, caseMode, maxLength, prefix, suffix, removeStopWords, trimToWord]);

  const fullUrl = useMemo(() => `https://example.com/${slug}`, [slug]);

  const variants = useMemo(() => {
    const seps: Separator[] = ["-", "_", ".", "~"];
    const cases: CaseMode[] = ["lower", "upper", "capitalize"];
    return seps.flatMap((s) => cases.map((c) => ({
      separator: s,
      case: c,
      slug: generateSlug(input, s, c, maxLength, "", "", removeStopWords, trimToWord),
    })));
  }, [input, maxLength, removeStopWords, trimToWord]);

  return (
    <>
      <Navbar />
      <ToolLayout id="slug-generator">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>INPUT TEXT</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
            </div>

            <div>
              <Label>SEPARATOR</Label>
              <div className="flex gap-1 mt-1">
                {(["-", "_", ".", "~"] as Separator[]).map((s) => (
                  <button key={s} onClick={() => setSeparator(s)} aria-pressed={separator === s} className={`flex-1 border-2 py-1.5 text-sm font-mono font-bold transition-colors ${separator === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>CASE</Label>
              <div className="flex gap-1 mt-1">
                {(["lower", "upper", "capitalize"] as CaseMode[]).map((c) => (
                  <button key={c} onClick={() => setCaseMode(c)} aria-pressed={caseMode === c} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${caseMode === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>MAX LENGTH — {maxLength === 0 ? "UNLIMITED" : maxLength}</Label>
              <div className="flex gap-1 mt-1">
                {[0, 30, 50, 80, 100, 150].map((n) => (
                  <button key={n} onClick={() => setMaxLength(n)} aria-pressed={maxLength === n} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${maxLength === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n === 0 ? "∞" : n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>OPTIONS</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setRemoveStopWords(!removeStopWords)} aria-pressed={removeStopWords} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${removeStopWords ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>REMOVE STOP WORDS</button>
                <button onClick={() => setTrimToWord(!trimToWord)} aria-pressed={trimToWord} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${trimToWord ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>TRIM TO WORD</button>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>PREFIX</Label>
                <input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="blog" />
              </div>
              <div className="flex-1">
                <Label>SUFFIX</Label>
                <input value={suffix} onChange={(e) => setSuffix(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="html" />
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setInput(p.input)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(slug); toast.success("Slug copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY SLUG</Button>
              <Button variant="outline" onClick={() => { setInput(""); setPrefix(""); setSuffix(""); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">GENERATED SLUG</Label>
            <button onClick={() => { copyToClipboard(slug); toast.success("Copied"); }} className="border-2 border-border p-4 text-left hover:border-accent transition-colors mb-2">
              <span className="text-lg font-mono font-bold text-accent break-all">{slug || "—"}</span>
            </button>
            <button onClick={() => { copyToClipboard(fullUrl); toast.success("URL copied"); }} className="border-2 border-border p-3 text-left hover:border-accent transition-colors mb-4">
              <span className="text-xs font-mono text-muted-foreground">https://example.com/</span>
              <span className="text-xs font-mono text-foreground">{slug}</span>
            </button>

            <div className="grid grid-cols-4 gap-1 mb-4">
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{slug.length}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">CHARS</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{slug ? slug.split(separator).length : 0}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">WORDS</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{new Blob([slug]).size}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">BYTES</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{fullUrl.length}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">URL LEN</div>
              </div>
            </div>

            <Label className="mb-1">ALL VARIANTS</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <div className="divide-y-2 divide-border">
                {variants.map((v, i) => (
                  <button key={i} onClick={() => { copyToClipboard(v.slug); toast.success("Copied"); }} className="flex items-center w-full px-3 py-1.5 hover:bg-muted/50 transition-colors">
                    <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground w-6">{v.separator}</span>
                    <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground w-16">{v.case}</span>
                    <span className="text-[9px] font-mono text-foreground truncate flex-1 text-left">{v.slug}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

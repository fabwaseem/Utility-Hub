import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Search } from "lucide-react";

type Mode = "encode" | "decode" | "reference";

const NAMED_ENTITIES: { entity: string; char: string; name: string; category: string }[] = [
  { entity: "&amp;", char: "&", name: "Ampersand", category: "Punctuation" },
  { entity: "&lt;", char: "<", name: "Less Than", category: "Punctuation" },
  { entity: "&gt;", char: ">", name: "Greater Than", category: "Punctuation" },
  { entity: "&quot;", char: '"', name: "Double Quote", category: "Punctuation" },
  { entity: "&apos;", char: "'", name: "Apostrophe", category: "Punctuation" },
  { entity: "&nbsp;", char: " ", name: "Non-Breaking Space", category: "Whitespace" },
  { entity: "&copy;", char: "©", name: "Copyright", category: "Symbols" },
  { entity: "&reg;", char: "®", name: "Registered", category: "Symbols" },
  { entity: "&trade;", char: "™", name: "Trademark", category: "Symbols" },
  { entity: "&euro;", char: "€", name: "Euro Sign", category: "Currency" },
  { entity: "&pound;", char: "£", name: "Pound Sign", category: "Currency" },
  { entity: "&yen;", char: "¥", name: "Yen Sign", category: "Currency" },
  { entity: "&cent;", char: "¢", name: "Cent Sign", category: "Currency" },
  { entity: "&deg;", char: "°", name: "Degree Sign", category: "Symbols" },
  { entity: "&plusmn;", char: "±", name: "Plus-Minus", category: "Math" },
  { entity: "&times;", char: "×", name: "Multiplication", category: "Math" },
  { entity: "&divide;", char: "÷", name: "Division", category: "Math" },
  { entity: "&ne;", char: "≠", name: "Not Equal", category: "Math" },
  { entity: "&le;", char: "≤", name: "Less or Equal", category: "Math" },
  { entity: "&ge;", char: "≥", name: "Greater or Equal", category: "Math" },
  { entity: "&infin;", char: "∞", name: "Infinity", category: "Math" },
  { entity: "&sum;", char: "∑", name: "Sum", category: "Math" },
  { entity: "&radic;", char: "√", name: "Square Root", category: "Math" },
  { entity: "&pi;", char: "π", name: "Pi", category: "Math" },
  { entity: "&larr;", char: "←", name: "Left Arrow", category: "Arrows" },
  { entity: "&rarr;", char: "→", name: "Right Arrow", category: "Arrows" },
  { entity: "&uarr;", char: "↑", name: "Up Arrow", category: "Arrows" },
  { entity: "&darr;", char: "↓", name: "Down Arrow", category: "Arrows" },
  { entity: "&harr;", char: "↔", name: "Left-Right Arrow", category: "Arrows" },
  { entity: "&lArr;", char: "⇐", name: "Double Left Arrow", category: "Arrows" },
  { entity: "&rArr;", char: "⇒", name: "Double Right Arrow", category: "Arrows" },
  { entity: "&bull;", char: "•", name: "Bullet", category: "Punctuation" },
  { entity: "&hellip;", char: "…", name: "Ellipsis", category: "Punctuation" },
  { entity: "&mdash;", char: "—", name: "Em Dash", category: "Punctuation" },
  { entity: "&ndash;", char: "–", name: "En Dash", category: "Punctuation" },
  { entity: "&laquo;", char: "«", name: "Left Guillemet", category: "Punctuation" },
  { entity: "&raquo;", char: "»", name: "Right Guillemet", category: "Punctuation" },
  { entity: "&ldquo;", char: "\u201c", name: "Left Double Quote", category: "Punctuation" },
  { entity: "&rdquo;", char: "\u201d", name: "Right Double Quote", category: "Punctuation" },
  { entity: "&hearts;", char: "♥", name: "Heart", category: "Symbols" },
  { entity: "&spades;", char: "♠", name: "Spade", category: "Symbols" },
  { entity: "&clubs;", char: "♣", name: "Club", category: "Symbols" },
  { entity: "&diams;", char: "♦", name: "Diamond", category: "Symbols" },
  { entity: "&check;", char: "✓", name: "Check Mark", category: "Symbols" },
  { entity: "&cross;", char: "✗", name: "Cross Mark", category: "Symbols" },
  { entity: "&star;", char: "☆", name: "White Star", category: "Symbols" },
  { entity: "&female;", char: "♀", name: "Female", category: "Symbols" },
  { entity: "&male;", char: "♂", name: "Male", category: "Symbols" },
  { entity: "&sect;", char: "§", name: "Section Sign", category: "Symbols" },
  { entity: "&para;", char: "¶", name: "Pilcrow", category: "Symbols" },
  { entity: "&micro;", char: "µ", name: "Micro Sign", category: "Symbols" },
  { entity: "&frac12;", char: "½", name: "Half", category: "Fractions" },
  { entity: "&frac14;", char: "¼", name: "Quarter", category: "Fractions" },
  { entity: "&frac34;", char: "¾", name: "Three Quarters", category: "Fractions" },
  { entity: "&alpha;", char: "α", name: "Alpha", category: "Greek" },
  { entity: "&beta;", char: "β", name: "Beta", category: "Greek" },
  { entity: "&gamma;", char: "γ", name: "Gamma", category: "Greek" },
  { entity: "&delta;", char: "δ", name: "Delta", category: "Greek" },
  { entity: "&epsilon;", char: "ε", name: "Epsilon", category: "Greek" },
  { entity: "&lambda;", char: "λ", name: "Lambda", category: "Greek" },
  { entity: "&omega;", char: "ω", name: "Omega", category: "Greek" },
  { entity: "&theta;", char: "θ", name: "Theta", category: "Greek" },
  { entity: "&sigma;", char: "σ", name: "Sigma", category: "Greek" },
  { entity: "&phi;", char: "φ", name: "Phi", category: "Greek" },
];

const CATEGORIES = ["All", ...Array.from(new Set(NAMED_ENTITIES.map((e) => e.category)))];

function encodeHTML(text: string, mode: "named" | "decimal" | "hex"): string {
  return [...text].map((c) => {
    const cp = c.codePointAt(0)!;
    if (cp < 128 && c !== "&" && c !== "<" && c !== ">" && c !== '"' && c !== "'") return c;
    const named = NAMED_ENTITIES.find((e) => e.char === c);
    if (mode === "named" && named) return named.entity;
    if (mode === "hex") return `&#x${cp.toString(16).toUpperCase()};`;
    return `&#${cp};`;
  }).join("");
}

function decodeHTML(text: string): string {
  let result = text;
  for (const e of NAMED_ENTITIES) {
    result = result.split(e.entity).join(e.char);
  }
  result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  result = result.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec)));
  return result;
}

const PRESETS = [
  { name: "HTML TAGS", text: '<div class="container">Hello & Welcome</div>' },
  { name: "MATH EXPR", text: "x ≤ 5 × π + ∞" },
  { name: "CURRENCY", text: "Price: €100 or £80 or ¥1200" },
  { name: "ARROWS", text: "← Previous | Next →" },
  { name: "QUOTES", text: 'She said "hello" & he said \'goodbye\'' },
  { name: "LEGAL", text: "© 2024 Company™ — All Rights Reserved®" },
  { name: "GREEK", text: "α + β = γ, θ → ω" },
  { name: "ENCODED", text: "&lt;p&gt;Hello &amp; World&lt;/p&gt;" },
  { name: "MIXED", text: "Use &lt;br&gt; for line breaks &amp; &lt;hr&gt; for lines" },
  { name: "SYMBOLS", text: "♥ ♠ ♣ ♦ — • … § ¶" },
  { name: "FRACTIONS", text: "½ cup + ¼ teaspoon = ¾ total" },
  { name: "ACCENTS", text: "café résumé naïve über" },
];

export default function HTMLEntity() {
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState('<div class="hello">World & Friends</div>');
  const [encodeMode, setEncodeMode] = useState<"named" | "decimal" | "hex">("named");
  const [refSearch, setRefSearch] = useState("");
  const [refCategory, setRefCategory] = useState("All");

  const output = useMemo(() => {
    if (mode === "encode") return encodeHTML(input, encodeMode);
    if (mode === "decode") return decodeHTML(input);
    return "";
  }, [mode, input, encodeMode]);

  const charInfo = useMemo(() => {
    return [...input].map((c) => {
      const cp = c.codePointAt(0)!;
      const named = NAMED_ENTITIES.find((e) => e.char === c);
      return {
        char: c,
        codepoint: cp,
        hex: `&#x${cp.toString(16).toUpperCase()};`,
        decimal: `&#${cp};`,
        named: named?.entity || "—",
        name: named?.name || (cp < 128 ? "ASCII" : "Unicode"),
      };
    });
  }, [input]);

  const filteredRef = useMemo(() => {
    return NAMED_ENTITIES.filter((e) => {
      if (refCategory !== "All" && e.category !== refCategory) return false;
      if (!refSearch) return true;
      const q = refSearch.toLowerCase();
      return e.name.toLowerCase().includes(q) || e.entity.toLowerCase().includes(q) || e.char.includes(q);
    });
  }, [refSearch, refCategory]);

  return (
    <>
      <Navbar />
      <ToolLayout id="html-entity">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                {(["encode", "decode", "reference"] as Mode[]).map((m) => (
                  <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            {mode !== "reference" && (
              <>
                <div>
                  <Label>INPUT</Label>
                  <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={5} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
                </div>

                {mode === "encode" && (
                  <div>
                    <Label>ENCODE FORMAT</Label>
                    <div className="flex gap-1 mt-1">
                      {(["named", "decimal", "hex"] as const).map((m) => (
                        <button key={m} onClick={() => setEncodeMode(m)} aria-pressed={encodeMode === m} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${encodeMode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {mode === "reference" && (
              <>
                <div>
                  <Label>SEARCH ENTITIES</Label>
                  <div className="relative mt-1">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input value={refSearch} onChange={(e) => setRefSearch(e.target.value)} className="w-full bg-muted border-2 border-border pl-7 pr-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder="Search by name, entity, or char..." />
                  </div>
                </div>
                <div>
                  <Label>CATEGORY</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {CATEGORIES.map((c) => (
                      <button key={c} onClick={() => setRefCategory(c)} aria-pressed={refCategory === c} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${refCategory === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <Label>SAMPLE INPUTS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setInput(p.text)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            {mode !== "reference" && (
              <div className="flex gap-1">
                <Button onClick={() => { copyToClipboard(output); toast.success("Output copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY OUTPUT</Button>
                <Button variant="outline" onClick={() => setInput("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
              </div>
            )}
          </div>

          <div className="bg-background p-4 flex flex-col">
            {mode !== "reference" ? (
              <>
                <div className="flex items-center justify-between mb-2">
                  <Label>{mode === "encode" ? "ENCODED" : "DECODED"} OUTPUT</Label>
                  <span className="text-[9px] font-mono text-muted-foreground">{output.length} CHARS</span>
                </div>
                <div className="border-2 border-border p-3 mb-4">
                  <pre className="text-sm font-mono text-foreground whitespace-pre-wrap break-all">{output || "—"}</pre>
                </div>

                <Label>CHARACTER BREAKDOWN — {charInfo.length} CHARS</Label>
                <div className="flex-1 border-2 border-border overflow-y-auto mt-1">
                  <div className="divide-y divide-border">
                    {charInfo.map((c, i) => (
                      <div key={i} className="flex items-center px-3 py-1.5 hover:bg-muted/50 transition-colors">
                        <span className="text-lg w-8 text-center">{c.char === " " ? "␣" : c.char}</span>
                        <span className="text-[9px] font-mono text-muted-foreground w-16">U+{c.codepoint.toString(16).toUpperCase().padStart(4, "0")}</span>
                        <span className="text-[9px] font-mono text-accent flex-1">{c.named}</span>
                        <span className="text-[8px] font-mono text-muted-foreground">{c.decimal}</span>
                        <button onClick={() => { copyToClipboard(c.named !== "—" ? c.named : c.hex); toast.success("Copied"); }} className="ml-2 text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <Label>HTML ENTITY REFERENCE</Label>
                  <span className="text-[9px] font-mono text-muted-foreground">{filteredRef.length} ENTITIES</span>
                </div>
                <div className="flex-1 border-2 border-border overflow-y-auto">
                  <div className="divide-y divide-border">
                    {filteredRef.map((e) => (
                      <button key={e.entity} onClick={() => { copyToClipboard(e.entity); toast.success(`Copied ${e.entity}`); }} className="w-full flex items-center px-3 py-2 hover:bg-muted/50 transition-colors text-left">
                        <span className="text-2xl w-10 text-center">{e.char}</span>
                        <div className="flex-1 min-w-0 ml-2">
                          <div className="text-xs font-mono text-accent">{e.entity}</div>
                          <div className="text-[8px] text-muted-foreground uppercase tracking-widest">{e.name}</div>
                        </div>
                        <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground border-2 border-border px-1.5 py-0.5">{e.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

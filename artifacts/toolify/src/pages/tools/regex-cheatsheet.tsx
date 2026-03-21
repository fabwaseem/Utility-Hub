import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

interface PatternEntry {
  pattern: string;
  description: string;
  example: string;
  category: string;
}

const PATTERNS: PatternEntry[] = [
  { pattern: ".", description: "Any character except newline", example: "a.c → abc, a1c", category: "Basics" },
  { pattern: "\\d", description: "Any digit [0-9]", example: "\\d+ → 42, 100", category: "Basics" },
  { pattern: "\\D", description: "Any non-digit", example: "\\D+ → abc, !@#", category: "Basics" },
  { pattern: "\\w", description: "Word char [a-zA-Z0-9_]", example: "\\w+ → hello_42", category: "Basics" },
  { pattern: "\\W", description: "Non-word character", example: "\\W+ → !@# -", category: "Basics" },
  { pattern: "\\s", description: "Whitespace (space, tab, newline)", example: "a\\sb → a b", category: "Basics" },
  { pattern: "\\S", description: "Non-whitespace", example: "\\S+ → hello", category: "Basics" },
  { pattern: "^", description: "Start of string/line", example: "^Hello → Hello world", category: "Anchors" },
  { pattern: "$", description: "End of string/line", example: "world$ → Hello world", category: "Anchors" },
  { pattern: "\\b", description: "Word boundary", example: "\\bcat\\b → the cat sat", category: "Anchors" },
  { pattern: "\\B", description: "Non-word boundary", example: "\\Bcat → concatenate", category: "Anchors" },
  { pattern: "*", description: "0 or more", example: "ab*c → ac, abc, abbc", category: "Quantifiers" },
  { pattern: "+", description: "1 or more", example: "ab+c → abc, abbc", category: "Quantifiers" },
  { pattern: "?", description: "0 or 1 (optional)", example: "colou?r → color, colour", category: "Quantifiers" },
  { pattern: "{n}", description: "Exactly n times", example: "a{3} → aaa", category: "Quantifiers" },
  { pattern: "{n,m}", description: "Between n and m times", example: "a{2,4} → aa, aaa, aaaa", category: "Quantifiers" },
  { pattern: "{n,}", description: "n or more times", example: "a{2,} → aa, aaa, aaaa...", category: "Quantifiers" },
  { pattern: "*?", description: "Lazy 0 or more", example: "<.*?> → <p> in <p>text</p>", category: "Quantifiers" },
  { pattern: "[abc]", description: "Any of a, b, or c", example: "[aeiou] → vowels", category: "Groups" },
  { pattern: "[^abc]", description: "Not a, b, or c", example: "[^0-9] → non-digits", category: "Groups" },
  { pattern: "[a-z]", description: "Range a to z", example: "[a-z]+ → hello", category: "Groups" },
  { pattern: "(abc)", description: "Capture group", example: "(\\d+)-(\\d+) → 12-34", category: "Groups" },
  { pattern: "(?:abc)", description: "Non-capturing group", example: "(?:ab)+c → ababc", category: "Groups" },
  { pattern: "(?=abc)", description: "Positive lookahead", example: "\\d(?=px) → 5 in 5px", category: "Lookaround" },
  { pattern: "(?!abc)", description: "Negative lookahead", example: "\\d(?!px) → 5 in 5em", category: "Lookaround" },
  { pattern: "(?<=abc)", description: "Positive lookbehind", example: "(?<=\\$)\\d+ → 50 in $50", category: "Lookaround" },
  { pattern: "(?<!abc)", description: "Negative lookbehind", example: "(?<!\\$)\\d+ → 50 in €50", category: "Lookaround" },
  { pattern: "a|b", description: "a or b (alternation)", example: "cat|dog → cat, dog", category: "Logic" },
  { pattern: "\\1", description: "Backreference to group 1", example: "(\\w+)\\s\\1 → the the", category: "Logic" },
];

const COMMON_PATTERNS: { name: string; pattern: string; description: string }[] = [
  { name: "EMAIL", pattern: "^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$", description: "Email address" },
  { name: "URL", pattern: "https?:\\/\\/[\\w.-]+(?:\\.[\\w.-]+)+[\\w.,@?^=%&:/~+#-]*", description: "HTTP(S) URL" },
  { name: "IPv4", pattern: "^(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$", description: "IPv4 address" },
  { name: "HEX COLOR", pattern: "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", description: "Hex color code" },
  { name: "PHONE (US)", pattern: "^\\+?1?[-.\\s]?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}$", description: "US phone number" },
  { name: "DATE (ISO)", pattern: "^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$", description: "ISO date (YYYY-MM-DD)" },
  { name: "TIME (24H)", pattern: "^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d)?$", description: "24-hour time" },
  { name: "UUID", pattern: "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", description: "UUID v4" },
  { name: "SLUG", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$", description: "URL slug" },
  { name: "USERNAME", pattern: "^[a-zA-Z0-9_]{3,20}$", description: "Username (3-20 chars)" },
  { name: "PASSWORD", pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$", description: "Strong password" },
  { name: "HTML TAG", pattern: "<([a-z]+)([^>]*)>(.*?)<\\/\\1>", description: "HTML tag with content" },
  { name: "CSS PROP", pattern: "[a-z-]+:\\s*[^;]+;", description: "CSS property:value" },
  { name: "SEMVER", pattern: "^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-(\\w+))?$", description: "Semantic version" },
  { name: "JWT", pattern: "^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$", description: "JWT token format" },
  { name: "CREDIT CARD", pattern: "^(?:4\\d{12}(?:\\d{3})?|5[1-5]\\d{14}|3[47]\\d{13})$", description: "Credit card (Visa/MC/Amex)" },
];

const CATEGORIES = ["All", ...Array.from(new Set(PATTERNS.map((p) => p.category)))];

export default function RegexCheatsheet() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [testInput, setTestInput] = useState("hello@example.com test 123-456-7890");
  const [testPattern, setTestPattern] = useState("\\b[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}\\b");
  const [testFlags, setTestFlags] = useState("gi");

  const filtered = useMemo(() => {
    let items = PATTERNS;
    if (category !== "All") items = items.filter((p) => p.category === category);
    if (search) items = items.filter((p) => p.pattern.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()));
    return items;
  }, [category, search]);

  const testResult = useMemo(() => {
    try {
      const regex = new RegExp(testPattern, testFlags);
      const matches = [...testInput.matchAll(regex)];
      return { matches: matches.map((m) => ({ value: m[0], index: m.index || 0, groups: m.slice(1) })), error: null };
    } catch (e) {
      return { matches: [], error: (e as Error).message };
    }
  }, [testInput, testPattern, testFlags]);

  return (
    <>
      <Navbar />
      <ToolLayout id="regex-cheatsheet">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>LIVE TESTER</Label>
              <div className="mt-1">
                <input value={testPattern} onChange={(e) => setTestPattern(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder="Pattern" spellCheck={false} />
                <div className="flex gap-1 mt-1">
                  <input value={testFlags} onChange={(e) => setTestFlags(e.target.value)} className="w-16 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder="gi" />
                  <div className="flex gap-0.5">
                    {["g", "i", "m", "s", "u"].map((f) => (
                      <button key={f} onClick={() => setTestFlags(testFlags.includes(f) ? testFlags.replace(f, "") : testFlags + f)} aria-pressed={testFlags.includes(f)} className={`border-2 w-6 h-6 text-[9px] font-bold font-mono transition-colors ${testFlags.includes(f) ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                    ))}
                  </div>
                </div>
                <textarea value={testInput} onChange={(e) => setTestInput(e.target.value)} rows={3} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} placeholder="Test string" />
                {testResult.error && <p className="text-red-400 text-[9px] font-mono mt-1">{testResult.error}</p>}
                {!testResult.error && (
                  <div className="border-2 border-border p-2 mt-1">
                    <div className="text-[8px] font-bold uppercase tracking-widest text-accent mb-1">{testResult.matches.length} MATCH{testResult.matches.length !== 1 ? "ES" : ""}</div>
                    {testResult.matches.map((m, i) => (
                      <div key={i} className="text-[9px] font-mono text-foreground">
                        <span className="text-accent">[{m.index}]</span> <span className="text-green-400">{m.value}</span>
                        {m.groups.length > 0 && <span className="text-muted-foreground"> ({m.groups.join(", ")})</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label>COMMON PATTERNS — {COMMON_PATTERNS.length}</Label>
              <div className="space-y-1 mt-1 max-h-60 overflow-y-auto">
                {COMMON_PATTERNS.map((p) => (
                  <button key={p.name} onClick={() => { setTestPattern(p.pattern); copyToClipboard(p.pattern); toast.success(`${p.name} copied`); }} className="flex items-center w-full border-2 border-border px-2 py-1.5 hover:border-accent transition-colors text-left">
                    <span className="text-[7px] font-bold uppercase tracking-widest text-accent w-20 shrink-0">{p.name}</span>
                    <span className="text-[8px] font-mono text-foreground truncate flex-1">{p.pattern}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(testPattern); toast.success("Pattern copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY PATTERN</Button>
              <Button variant="outline" onClick={() => { setTestPattern(""); setTestInput(""); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>REGEX REFERENCE — {filtered.length}</Label>
              <input value={search} onChange={(e) => setSearch(e.target.value)} className="bg-muted border-2 border-border px-2 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground w-40" placeholder="SEARCH..." />
            </div>

            <div className="flex flex-wrap gap-1 mb-2">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${category === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
              ))}
            </div>

            <div className="flex-1 border-2 border-border overflow-y-auto">
              <div className="divide-y-2 divide-border">
                {filtered.map((p, i) => (
                  <button key={i} onClick={() => { setTestPattern(p.pattern.replace(/\\\\/g, "\\")); copyToClipboard(p.pattern); toast.success("Copied"); }} className="flex items-center w-full px-3 py-2 hover:bg-muted/50 transition-colors text-left">
                    <span className="text-sm font-mono font-bold text-accent w-24 shrink-0">{p.pattern}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-foreground">{p.description}</div>
                      <div className="text-[9px] font-mono text-muted-foreground">{p.example}</div>
                    </div>
                    <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground shrink-0 ml-2">{p.category}</span>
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

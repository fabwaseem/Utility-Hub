import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RefreshCw, Shield } from "lucide-react";

type Mode = "random" | "memorable";

const WORD_LIST = [
  "alpha", "bravo", "castle", "delta", "echo", "falcon", "garden", "harbor",
  "indigo", "jungle", "krypton", "laser", "mystic", "nebula", "orbit", "prism",
  "quartz", "rocket", "sigma", "thunder", "ultra", "violet", "wizard", "xenon",
  "yellow", "zenith", "aurora", "blaze", "cipher", "dynamo", "ember", "flare",
  "glacier", "horizon", "ignite", "jade", "kinetic", "lunar", "matrix", "nova",
  "obsidian", "phoenix", "quantum", "radiant", "stellar", "titan", "vortex", "wave",
];

function generatePassword(length: number, opts: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean }): string {
  let chars = "";
  if (opts.lower) chars += "abcdefghijklmnopqrstuvwxyz";
  if (opts.upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.numbers) chars += "0123456789";
  if (opts.symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => chars[b % chars.length]).join("");
}

function generateMemorable(wordCount: number, separator: string, capitalize: boolean): string {
  const bytes = new Uint8Array(wordCount);
  crypto.getRandomValues(bytes);
  const words = Array.from(bytes, b => WORD_LIST[b % WORD_LIST.length]);
  const numBytes = new Uint8Array(1);
  crypto.getRandomValues(numBytes);
  const num = (numBytes[0] % 900) + 100;
  const result = capitalize ? words.map(w => w.charAt(0).toUpperCase() + w.slice(1)) : words;
  return result.join(separator) + separator + num;
}

function calculateEntropy(password: string): number {
  const charsets: { test: RegExp; size: number }[] = [
    { test: /[a-z]/, size: 26 },
    { test: /[A-Z]/, size: 26 },
    { test: /[0-9]/, size: 10 },
    { test: /[^a-zA-Z0-9]/, size: 32 },
  ];
  const poolSize = charsets.reduce((sum, cs) => sum + (cs.test.test(password) ? cs.size : 0), 0);
  return poolSize > 0 ? Math.floor(password.length * Math.log2(poolSize)) : 0;
}

function strengthLabel(entropy: number): { label: string; color: string; width: number } {
  if (entropy < 28) return { label: "VERY WEAK", color: "bg-red-500", width: 15 };
  if (entropy < 36) return { label: "WEAK", color: "bg-orange-500", width: 30 };
  if (entropy < 60) return { label: "FAIR", color: "bg-yellow-500", width: 50 };
  if (entropy < 80) return { label: "STRONG", color: "bg-green-400", width: 75 };
  return { label: "VERY STRONG", color: "bg-accent", width: 100 };
}

export default function Password() {
  const [mode, setMode] = useState<Mode>("random");
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(true);
  const [count, setCount] = useState(5);
  const [passwords, setPasswords] = useState<string[]>([]);

  const generate = useCallback(() => {
    const newPws = Array.from({ length: count }, () => {
      if (mode === "memorable") return generateMemorable(wordCount, separator, capitalize);
      return generatePassword(length, { upper, lower, numbers, symbols });
    });
    setPasswords(newPws);
  }, [mode, length, upper, lower, numbers, symbols, wordCount, separator, capitalize, count]);

  const hasGenerated = useRef(false);
  if (!hasGenerated.current) {
    hasGenerated.current = true;
    const initPws = Array.from({ length: count }, () => {
      if (mode === "memorable") return generateMemorable(wordCount, separator, capitalize);
      return generatePassword(length, { upper, lower, numbers, symbols });
    });
    if (passwords.length === 0) setPasswords(initPws);
  }

  const entropy = passwords[0] ? calculateEntropy(passwords[0]) : 0;
  const strength = strengthLabel(entropy);

  const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!value)} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="password">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="grid grid-cols-2 gap-1">
              <button onClick={() => setMode("random")} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${mode === "random" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>RANDOM</button>
              <button onClick={() => setMode("memorable")} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${mode === "memorable" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>MEMORABLE</button>
            </div>

            {mode === "random" ? (
              <>
                <div>
                  <Label>LENGTH — {length}</Label>
                  <input type="range" min="8" max="128" value={length} onChange={e => setLength(+e.target.value)} className="w-full accent-accent mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <Toggle label="UPPERCASE" value={upper} onChange={setUpper} />
                  <Toggle label="LOWERCASE" value={lower} onChange={setLower} />
                  <Toggle label="NUMBERS" value={numbers} onChange={setNumbers} />
                  <Toggle label="SYMBOLS" value={symbols} onChange={setSymbols} />
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label>WORDS — {wordCount}</Label>
                  <input type="range" min="2" max="8" value={wordCount} onChange={e => setWordCount(+e.target.value)} className="w-full accent-accent mt-1" />
                </div>
                <div>
                  <Label>SEPARATOR</Label>
                  <div className="flex gap-1 mt-1">
                    {["-", ".", "_", " "].map(s => (
                      <button key={s} onClick={() => setSeparator(s)} className={`border-2 px-4 py-2 text-xs font-bold font-mono transition-colors ${separator === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s === " " ? "SPC" : s}</button>
                    ))}
                  </div>
                </div>
                <Toggle label="CAPITALIZE WORDS" value={capitalize} onChange={setCapitalize} />
              </>
            )}

            <div>
              <Label>COUNT — {count}</Label>
              <input type="range" min="1" max="20" value={count} onChange={e => setCount(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <Button className="w-full" onClick={generate}>
              <RefreshCw className="w-4 h-4 mr-2" /> GENERATE
            </Button>

            {passwords[0] && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">STRENGTH</span>
                  <span className={`text-xs font-bold uppercase tracking-widest ${entropy >= 80 ? "text-accent" : entropy >= 60 ? "text-green-400" : entropy >= 36 ? "text-yellow-400" : "text-red-400"}`}>{strength.label}</span>
                </div>
                <div className="w-full h-2 bg-muted border border-border">
                  <div className={`h-full transition-all ${strength.color}`} style={{ width: `${strength.width}%` }} />
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                  <Shield className="w-3 h-3" />
                  <span>{entropy} bits of entropy</span>
                </div>
              </div>
            )}

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(passwords.join("\n")); toast.success("All passwords copied"); }}>
              <Copy className="w-3 h-3 mr-2" /> COPY ALL
            </Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{passwords.length} PASSWORDS</span>
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{mode.toUpperCase()}</span>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <div className="space-y-0 divide-y divide-border">
                {passwords.map((pw, i) => (
                  <button
                    key={i}
                    onClick={() => { copyToClipboard(pw); toast.success("Password copied"); }}
                    className="w-full flex items-center gap-4 py-3 group hover:bg-accent/10 transition-colors text-left"
                  >
                    <span className="text-[10px] font-bold tracking-widest text-muted-foreground/50 w-6 text-right">{i + 1}</span>
                    <span className="font-mono text-sm text-foreground group-hover:text-accent transition-colors break-all">{pw}</span>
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

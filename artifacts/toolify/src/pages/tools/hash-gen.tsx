import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type Algorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

const ALGORITHMS: Algorithm[] = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
const ALGO_BITS: Record<Algorithm, number> = { "SHA-1": 160, "SHA-256": 256, "SHA-384": 384, "SHA-512": 512 };

async function computeHash(text: string, algo: Algorithm): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

const SAMPLE_TEXTS = [
  { name: "HELLO", text: "Hello, World!" },
  { name: "LOREM", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
  { name: "JSON", text: '{"name":"John","age":30,"city":"New York"}' },
  { name: "PASSWORD", text: "MySecureP@ssw0rd!" },
  { name: "EMPTY", text: "" },
  { name: "UUID", text: "550e8400-e29b-41d4-a716-446655440000" },
];

export default function HashGenTool() {
  const [input, setInput] = useState("Hello, World!");
  const [algo, setAlgo] = useState<Algorithm>("SHA-256");
  const [uppercase, setUppercase] = useState(false);
  const [hashes, setHashes] = useState<Record<Algorithm, string>>({ "SHA-1": "", "SHA-256": "", "SHA-384": "", "SHA-512": "" });
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const results: Record<string, string> = {};
      for (const a of ALGORITHMS) {
        results[a] = await computeHash(input, a);
      }
      if (!cancelled) setHashes(results as Record<Algorithm, string>);
    };
    run();
    return () => { cancelled = true; };
  }, [input]);

  const currentHash = uppercase ? hashes[algo].toUpperCase() : hashes[algo];
  const inputBytes = new TextEncoder().encode(input).length;
  const inputChars = input.length;

  return (
    <>
      <Navbar />
      <ToolLayout id="hash-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Input</span>
              <Button variant="outline" size="sm" onClick={() => setInput("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
            </div>

            <div>
              <Label>TEXT</Label>
              <textarea value={input} onChange={e => setInput(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none min-h-[120px]" spellCheck={false} placeholder="Enter text to hash..." />
              <div className="flex gap-3 mt-1">
                <span className="text-[9px] font-mono text-muted-foreground">{inputChars} chars</span>
                <span className="text-[9px] font-mono text-muted-foreground">{inputBytes} bytes</span>
              </div>
            </div>

            <div>
              <Label>ALGORITHM</Label>
              <div className="flex gap-1 mt-1">
                {ALGORITHMS.map(a => (
                  <button key={a} onClick={() => setAlgo(a)} aria-pressed={algo === a} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${algo === a ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{a}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={() => setUppercase(!uppercase)} className={`flex-1 border-2 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${uppercase ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={uppercase}>UPPERCASE</button>
              <button onClick={() => setShowAll(!showAll)} className={`flex-1 border-2 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${showAll ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={showAll}>SHOW ALL</button>
            </div>

            <div>
              <Label>SAMPLES</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {SAMPLE_TEXTS.map(s => (
                  <button key={s.name} onClick={() => setInput(s.text)} className="border-2 border-border px-2 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{s.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(currentHash); toast.success("Hash copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY {algo}</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{algo} — {ALGO_BITS[algo]} BITS</span>
            </div>
            <div className="border-b-2 border-border p-6">
              <pre className="bg-accent/10 border-2 border-accent/30 p-4 text-sm font-mono break-all text-accent">{currentHash || "(empty input)"}</pre>
            </div>

            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">HASH INFO</span>
              <div className="grid grid-cols-3 gap-2">
                <div className="border-2 border-border p-2 text-center">
                  <span className="text-lg font-mono font-bold text-accent block">{currentHash.length}</span>
                  <span className="text-[8px] text-muted-foreground">HEX CHARS</span>
                </div>
                <div className="border-2 border-border p-2 text-center">
                  <span className="text-lg font-mono font-bold text-accent block">{ALGO_BITS[algo]}</span>
                  <span className="text-[8px] text-muted-foreground">BITS</span>
                </div>
                <div className="border-2 border-border p-2 text-center">
                  <span className="text-lg font-mono font-bold text-accent block">{ALGO_BITS[algo] / 8}</span>
                  <span className="text-[8px] text-muted-foreground">BYTES</span>
                </div>
              </div>
            </div>

            {showAll && (
              <div className="flex-1 p-4 space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">ALL ALGORITHMS</span>
                {ALGORITHMS.map(a => {
                  const h = uppercase ? hashes[a].toUpperCase() : hashes[a];
                  return (
                    <div key={a} className="border-2 border-border p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-accent">{a} — {ALGO_BITS[a]}bit</span>
                        <button onClick={() => { copyToClipboard(h); toast.success(`${a} copied`); }} aria-label={`Copy ${a} hash`} className="text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                      </div>
                      <pre className="text-xs font-mono break-all text-foreground/80">{h || "(empty)"}</pre>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

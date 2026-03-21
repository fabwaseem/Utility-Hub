import { useState, useCallback, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, ArrowLeftRight, Undo2, Redo2 } from "lucide-react";

type Mode = "base64" | "url" | "html" | "hash";
type HashAlgo = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

interface EncodeState {
  mode: Mode;
  input: string;
  hashAlgo: HashAlgo;
}

const DEFAULT: EncodeState = {
  mode: "base64",
  input: "Hello, Toolify! 🚀",
  hashAlgo: "SHA-256",
};

async function hashText(text: string, algo: HashAlgo): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function base64Encode(text: string): string {
  try {
    return btoa(unescape(encodeURIComponent(text)));
  } catch {
    return "Error: Invalid input";
  }
}

function base64Decode(text: string): string {
  try {
    return decodeURIComponent(escape(atob(text)));
  } catch {
    return "Error: Invalid Base64";
  }
}

function htmlEncode(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function htmlDecode(text: string): string {
  const el = document.createElement("div");
  el.innerHTML = text;
  return el.textContent || "";
}

export default function HashEncode() {
  const [state, setState] = useState<EncodeState>(DEFAULT);
  const [output, setOutput] = useState("");
  const [isEncoding, setIsEncoding] = useState(true);
  const [history, setHistory] = useState<EncodeState[]>([DEFAULT]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const pushHistory = useCallback((s: EncodeState) => {
    const h = history.slice(0, historyIndex + 1);
    h.push(s);
    setHistory(h);
    setHistoryIndex(h.length - 1);
  }, [history, historyIndex]);

  const update = useCallback((patch: Partial<EncodeState>) => {
    const n = { ...state, ...patch };
    setState(n);
    pushHistory(n);
  }, [state, pushHistory]);

  const undo = () => { if (historyIndex > 0) { setHistoryIndex(historyIndex - 1); setState(history[historyIndex - 1]); } };
  const redo = () => { if (historyIndex < history.length - 1) { setHistoryIndex(historyIndex + 1); setState(history[historyIndex + 1]); } };

  useEffect(() => {
    const compute = async () => {
      const { input, mode, hashAlgo } = state;
      if (!input) {
        setOutput("");
        return;
      }

      switch (mode) {
        case "base64":
          setOutput(isEncoding ? base64Encode(input) : base64Decode(input));
          break;
        case "url":
          try {
            setOutput(isEncoding ? encodeURIComponent(input) : decodeURIComponent(input));
          } catch {
            setOutput("Error: Invalid URL-encoded input");
          }
          break;
        case "html":
          setOutput(isEncoding ? htmlEncode(input) : htmlDecode(input));
          break;
        case "hash":
          try {
            const result = await hashText(input, hashAlgo);
            setOutput(result);
          } catch {
            setOutput("Error computing hash");
          }
          break;
      }
    };
    compute();
  }, [state, isEncoding]);

  const swapIO = () => {
    if (state.mode === "hash") return;
    update({ input: output });
    setIsEncoding(!isEncoding);
  };

  const inputStats = {
    chars: state.input.length,
    bytes: new TextEncoder().encode(state.input).length,
    words: state.input.trim() ? state.input.trim().split(/\s+/).length : 0,
    lines: state.input ? state.input.split("\n").length : 0,
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="hash-encode">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Undo" onClick={undo} disabled={historyIndex <= 0}><Undo2 className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" aria-label="Redo" onClick={redo} disabled={historyIndex >= history.length - 1}><Redo2 className="w-4 h-4" /></Button>
              </div>
            </div>

            <div>
              <Label>MODE</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {(["base64", "url", "html", "hash"] as Mode[]).map((m) => (
                  <button key={m} onClick={() => update({ mode: m })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {state.mode === "hash" && (
              <div>
                <Label>ALGORITHM</Label>
                <div className="grid grid-cols-2 gap-1 mt-2">
                  {(["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as HashAlgo[]).map((a) => (
                    <button key={a} onClick={() => update({ hashAlgo: a })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${state.hashAlgo === a ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {state.mode !== "hash" && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsEncoding(!isEncoding)}
                  className={`border-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${isEncoding ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground hover:border-accent"}`}
                >
                  {isEncoding ? "ENCODE" : "DECODE"}
                </button>
                <Button variant="ghost" size="icon" onClick={swapIO} title="Swap input/output">
                  <ArrowLeftRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            <div className="border-2 border-border p-4">
              <Label className="mb-2 block">INPUT STATS</Label>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div><span className="text-muted-foreground">CHARS:</span> <span className="text-accent">{inputStats.chars}</span></div>
                <div><span className="text-muted-foreground">BYTES:</span> <span className="text-accent">{inputStats.bytes}</span></div>
                <div><span className="text-muted-foreground">WORDS:</span> <span className="text-accent">{inputStats.words}</span></div>
                <div><span className="text-muted-foreground">LINES:</span> <span className="text-accent">{inputStats.lines}</span></div>
              </div>
            </div>

            {output && (
              <div className="border-2 border-border p-4">
                <Label className="mb-2 block">OUTPUT STATS</Label>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div><span className="text-muted-foreground">CHARS:</span> <span className="text-accent">{output.length}</span></div>
                  <div><span className="text-muted-foreground">BYTES:</span> <span className="text-accent">{new TextEncoder().encode(output).length}</span></div>
                  {state.mode === "base64" && isEncoding && (
                    <div className="col-span-2"><span className="text-muted-foreground">RATIO:</span> <span className="text-accent">{state.input.length > 0 ? (output.length / state.input.length * 100).toFixed(0) : 0}%</span></div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="flex-1 flex flex-col">
              <div className="border-b-2 border-border p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {isEncoding ? "INPUT" : "ENCODED INPUT"}
                </span>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(state.input); toast.success("Input copied"); }}>
                  <Copy className="w-3 h-3 mr-1" /> COPY
                </Button>
              </div>
              <textarea
                value={state.input}
                onChange={(e) => update({ input: e.target.value })}
                className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none min-h-[200px] text-foreground placeholder:text-muted-foreground"
                placeholder="Enter text to encode/hash..."
                spellCheck={false}
              />
            </div>

            <div className="flex-1 flex flex-col border-t-2 border-border">
              <div className="border-b-2 border-border p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">
                  {state.mode === "hash" ? `${state.hashAlgo} HASH` : isEncoding ? "ENCODED OUTPUT" : "DECODED OUTPUT"}
                </span>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(output); toast.success("Output copied"); }}>
                  <Copy className="w-3 h-3 mr-1" /> COPY
                </Button>
              </div>
              <div className="flex-1 p-4 font-mono text-sm overflow-auto min-h-[200px] break-all text-foreground/80 select-all">
                {output || <span className="text-muted-foreground">Output will appear here...</span>}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

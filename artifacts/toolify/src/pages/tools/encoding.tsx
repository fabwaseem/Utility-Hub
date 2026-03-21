import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, ArrowDown } from "lucide-react";

type EncodingType = "text" | "binary" | "octal" | "decimal" | "hex" | "base64" | "url" | "html" | "unicode";

function textToBinary(s: string): string {
  return Array.from(new TextEncoder().encode(s)).map(b => b.toString(2).padStart(8, "0")).join(" ");
}
function binaryToText(s: string): string {
  try {
    const bytes = s.replace(/\s+/g, "").match(/.{1,8}/g)?.map(b => parseInt(b, 2)) || [];
    return new TextDecoder().decode(new Uint8Array(bytes));
  } catch { return "[Invalid binary]"; }
}
function textToOctal(s: string): string {
  return Array.from(new TextEncoder().encode(s)).map(b => b.toString(8).padStart(3, "0")).join(" ");
}
function octalToText(s: string): string {
  try {
    const bytes = s.trim().split(/\s+/).map(o => parseInt(o, 8));
    return new TextDecoder().decode(new Uint8Array(bytes));
  } catch { return "[Invalid octal]"; }
}
function textToDecimal(s: string): string {
  return Array.from(new TextEncoder().encode(s)).map(b => b.toString(10)).join(" ");
}
function decimalToText(s: string): string {
  try {
    const bytes = s.trim().split(/\s+/).map(d => parseInt(d, 10));
    return new TextDecoder().decode(new Uint8Array(bytes));
  } catch { return "[Invalid decimal]"; }
}
function textToHex(s: string): string {
  return Array.from(new TextEncoder().encode(s)).map(b => b.toString(16).padStart(2, "0")).join(" ");
}
function hexToText(s: string): string {
  try {
    const bytes = s.replace(/\s+/g, "").match(/.{1,2}/g)?.map(h => parseInt(h, 16)) || [];
    return new TextDecoder().decode(new Uint8Array(bytes));
  } catch { return "[Invalid hex]"; }
}
function textToUnicode(s: string): string {
  return Array.from(s).map(c => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`).join(" ");
}
function unicodeToText(s: string): string {
  try {
    return s.trim().split(/\s+/).map(u => String.fromCodePoint(parseInt(u.replace("U+", ""), 16))).join("");
  } catch { return "[Invalid unicode]"; }
}
function escapeHtmlChars(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function unescapeHtmlChars(s: string): string {
  const map: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
  return s.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g, m => map[m] || m);
}

function utf8ToBase64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}
function base64ToUtf8(s: string): string {
  try {
    const binary = atob(s);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch { return "[Invalid base64]"; }
}

function convert(input: string, from: EncodingType, to: EncodingType): string {
  let text: string;
  switch (from) {
    case "text": text = input; break;
    case "binary": text = binaryToText(input); break;
    case "octal": text = octalToText(input); break;
    case "decimal": text = decimalToText(input); break;
    case "hex": text = hexToText(input); break;
    case "base64": text = base64ToUtf8(input); break;
    case "url": try { text = decodeURIComponent(input); } catch { text = "[Invalid URL encoding]"; } break;
    case "html": text = unescapeHtmlChars(input); break;
    case "unicode": text = unicodeToText(input); break;
    default: text = input;
  }
  switch (to) {
    case "text": return text;
    case "binary": return textToBinary(text);
    case "octal": return textToOctal(text);
    case "decimal": return textToDecimal(text);
    case "hex": return textToHex(text);
    case "base64": return utf8ToBase64(text);
    case "url": return encodeURIComponent(text);
    case "html": return escapeHtmlChars(text);
    case "unicode": return textToUnicode(text);
    default: return text;
  }
}

const ENCODINGS: { value: EncodingType; label: string }[] = [
  { value: "text", label: "Plain Text" },
  { value: "binary", label: "Binary" },
  { value: "octal", label: "Octal" },
  { value: "decimal", label: "Decimal" },
  { value: "hex", label: "Hexadecimal" },
  { value: "base64", label: "Base64" },
  { value: "url", label: "URL Encode" },
  { value: "html", label: "HTML Entities" },
  { value: "unicode", label: "Unicode" },
];

const SAMPLES = [
  { name: "HELLO", text: "Hello, World!" },
  { name: "SPECIAL", text: "<script>alert('XSS')</script>" },
  { name: "EMOJI", text: "Hello 🌍🎉✨" },
  { name: "MATH", text: "x² + y² = z²" },
  { name: "JAPANESE", text: "こんにちは世界" },
  { name: "URL", text: "https://example.com?q=hello world&lang=en" },
];

export default function Encoding() {
  const [input, setInput] = useState("Hello, World!");
  const [fromEnc, setFromEnc] = useState<EncodingType>("text");
  const [toEnc, setToEnc] = useState<EncodingType>("binary");

  const result = useMemo(() => convert(input, fromEnc, toEnc), [input, fromEnc, toEnc]);

  const allFormats = useMemo(() => {
    return ENCODINGS.map(enc => ({
      label: enc.label,
      value: convert(input, fromEnc, enc.value),
    }));
  }, [input, fromEnc]);

  const swap = () => { setFromEnc(toEnc); setToEnc(fromEnc); setInput(result); };

  const stats = useMemo(() => {
    const text = fromEnc === "text" ? input : convert(input, fromEnc, "text");
    return { chars: text.length, bytes: new TextEncoder().encode(text).length, words: text.split(/\s+/).filter(Boolean).length };
  }, [input, fromEnc]);

  return (
    <>
      <Navbar />
      <ToolLayout id="encoding">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => { setInput("Hello, World!"); setFromEnc("text"); setToEnc("binary"); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>FROM</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {ENCODINGS.map(e => (
                  <button key={e.value} onClick={() => setFromEnc(e.value)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${fromEnc === e.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{e.label}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>INPUT</Label>
              <textarea value={input} onChange={e => setInput(e.target.value)} className="w-full bg-muted border-2 border-border p-3 text-sm font-mono resize-none min-h-[100px] mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} placeholder="Enter text to convert..." />
            </div>

            <div className="flex justify-center">
              <Button variant="outline" size="sm" onClick={swap}><ArrowDown className="w-3 h-3 mr-1" /> SWAP</Button>
            </div>

            <div>
              <Label>TO</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {ENCODINGS.map(e => (
                  <button key={e.value} onClick={() => setToEnc(e.value)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${toEnc === e.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{e.label}</button>
                ))}
              </div>
            </div>

            <div className="border-2 border-border p-3 grid grid-cols-3 gap-2 text-center">
              <div><div className="text-lg font-bold font-mono text-accent">{stats.chars}</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">CHARS</div></div>
              <div><div className="text-lg font-bold font-mono text-accent">{stats.bytes}</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">BYTES</div></div>
              <div><div className="text-lg font-bold font-mono text-accent">{stats.words}</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">WORDS</div></div>
            </div>

            <div>
              <Label>SAMPLES</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {SAMPLES.map(s => (
                  <button key={s.name} onClick={() => { setInput(s.text); setFromEnc("text"); }} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{s.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{ENCODINGS.find(e => e.value === toEnc)?.label.toUpperCase()} OUTPUT</span>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(result); toast.success("Result copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
            </div>
            <div className="border-b-2 border-border p-6">
              <pre className="font-mono text-sm whitespace-pre-wrap break-all text-foreground/90">{result}</pre>
            </div>

            <div className="flex-1 p-6 overflow-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">ALL FORMATS</span>
              <div className="space-y-0 divide-y divide-border">
                {allFormats.map(f => (
                  <button key={f.label} onClick={() => { copyToClipboard(f.value); toast.success(`${f.label} copied`); }} className="w-full flex items-start justify-between py-2.5 group hover:bg-accent/10 transition-colors text-left">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-24 shrink-0 pt-0.5">{f.label}</span>
                    <span className="font-mono text-xs text-foreground/70 group-hover:text-accent transition-colors break-all text-right">{f.value.length > 80 ? f.value.slice(0, 80) + "..." : f.value}</span>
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

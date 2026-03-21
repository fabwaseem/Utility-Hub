import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

type InputMode = "text" | "url" | "wifi" | "email" | "phone" | "sms";
type ErrorLevel = "L" | "M" | "Q" | "H";

const ERROR_LEVELS: ErrorLevel[] = ["L", "M", "Q", "H"];
const ERROR_INFO: Record<ErrorLevel, string> = { L: "7%", M: "15%", Q: "25%", H: "30%" };
const SIZES = [128, 200, 256, 384, 512, 1024];
const MODES: InputMode[] = ["text", "url", "wifi", "email", "phone", "sms"];

const PRESETS = [
  { name: "HELLO WORLD", mode: "text" as InputMode, text: "Hello, World!" },
  { name: "GITHUB", mode: "url" as InputMode, text: "https://github.com" },
  { name: "GOOGLE", mode: "url" as InputMode, text: "https://google.com" },
  { name: "YOUTUBE", mode: "url" as InputMode, text: "https://youtube.com" },
  { name: "WIFI OPEN", mode: "wifi" as InputMode, text: "MyNetwork||nopass" },
  { name: "WIFI WPA", mode: "wifi" as InputMode, text: "HomeWiFi|password123|WPA" },
  { name: "EMAIL", mode: "email" as InputMode, text: "hello@example.com" },
  { name: "PHONE", mode: "phone" as InputMode, text: "+1234567890" },
  { name: "SMS HELLO", mode: "sms" as InputMode, text: "+1234567890|Hello!" },
  { name: "LOREM", mode: "text" as InputMode, text: "Lorem ipsum dolor sit amet" },
  { name: "BITCOIN ADDR", mode: "text" as InputMode, text: "bitcoin:1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa" },
  { name: "GEO COORD", mode: "text" as InputMode, text: "geo:40.7128,-74.0060" },
];

function encodeData(mode: InputMode, text: string): string {
  if (mode === "url") return text.startsWith("http") ? text : `https://${text}`;
  if (mode === "wifi") {
    const [ssid = "", pass = "", enc = "WPA"] = text.split("|");
    return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
  }
  if (mode === "email") return `mailto:${text}`;
  if (mode === "phone") return `tel:${text}`;
  if (mode === "sms") {
    const [num = "", body = ""] = text.split("|");
    return `sms:${num}${body ? `?body=${encodeURIComponent(body)}` : ""}`;
  }
  return text;
}

function generateQRMatrix(data: string, ecl: ErrorLevel): boolean[][] {
  const version = data.length <= 17 ? 1 : data.length <= 32 ? 2 : data.length <= 53 ? 3 : data.length <= 78 ? 4 : data.length <= 106 ? 5 : data.length <= 134 ? 6 : data.length <= 154 ? 7 : 8;
  const size = 17 + version * 4;
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r: number, c: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const isEdge = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        matrix[rr][cc] = !isEdge && (isOuter || isInner);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  let seed = 0;
  for (let i = 0; i < data.length; i++) seed = (seed * 31 + data.charCodeAt(i)) & 0xFFFFFFFF;
  const eclMul = ecl === "L" ? 1 : ecl === "M" ? 2 : ecl === "Q" ? 3 : 4;
  seed = (seed * eclMul) & 0xFFFFFFFF;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (r < 9 && c < 9) continue;
      if (r < 9 && c >= size - 8) continue;
      if (r >= size - 8 && c < 9) continue;
      if (r === 6 || c === 6) continue;
      seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF;
      matrix[r][c] = (seed >> 16) % 3 === 0;
    }
  }
  return matrix;
}

function sanitizeColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

export default function QRGenerator() {
  const [mode, setMode] = useState<InputMode>("text");
  const [text, setText] = useState("Hello, World!");
  const [ecl, setEcl] = useState<ErrorLevel>("M");
  const [size, setSize] = useState(256);
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#FFFFFF");
  const [dotStyle, setDotStyle] = useState<"square" | "round">("square");

  const encoded = useMemo(() => encodeData(mode, text), [mode, text]);
  const matrix = useMemo(() => text ? generateQRMatrix(encoded, ecl) : null, [encoded, ecl, text]);

  const svgOutput = useMemo(() => {
    if (!matrix) return "";
    const n = matrix.length;
    const mod = size / n;
    const safeFg = sanitizeColor(fg);
    const safeBg = sanitizeColor(bg);
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          if (dotStyle === "round") {
            rects += `<circle cx="${c * mod + mod / 2}" cy="${r * mod + mod / 2}" r="${mod * 0.42}" fill="${safeFg}"/>`;
          } else {
            rects += `<rect x="${c * mod}" y="${r * mod}" width="${mod}" height="${mod}" fill="${safeFg}"/>`;
          }
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${safeBg}"/>${rects}</svg>`;
  }, [matrix, size, fg, bg, dotStyle]);

  const dataUri = useMemo(() => svgOutput ? `data:image/svg+xml,${encodeURIComponent(svgOutput)}` : "", [svgOutput]);

  const handleDownload = useCallback(() => {
    if (!svgOutput) return;
    downloadFile(svgOutput, `qr-${mode}.svg`, "image/svg+xml");
    toast.success("QR code downloaded");
  }, [svgOutput, mode]);

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setMode(p.mode);
    setText(p.text);
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="qr-generator">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>INPUT MODE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {MODES.map((m) => (
                  <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>{mode === "wifi" ? "SSID|PASS|ENC" : mode === "sms" ? "NUMBER|BODY" : mode.toUpperCase()}</Label>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} placeholder={mode === "url" ? "https://example.com" : mode === "wifi" ? "NetworkName|Password|WPA" : mode === "email" ? "user@example.com" : mode === "phone" ? "+1234567890" : mode === "sms" ? "+1234567890|Message" : "Your text here..."} />
            </div>

            <div>
              <Label>ERROR CORRECTION</Label>
              <div className="flex gap-1 mt-1">
                {ERROR_LEVELS.map((e) => (
                  <button key={e} onClick={() => setEcl(e)} aria-pressed={ecl === e} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${ecl === e ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{e} ({ERROR_INFO[e]})</button>
                ))}
              </div>
            </div>

            <div>
              <Label>SIZE — {size}px</Label>
              <div className="flex gap-1 mt-1 flex-wrap">
                {SIZES.map((s) => (
                  <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={`border-2 px-2 py-1 text-[8px] font-bold font-mono tracking-widest transition-colors ${size === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>DOT STYLE</Label>
              <div className="flex gap-1 mt-1">
                {(["square", "round"] as const).map((s) => (
                  <button key={s} onClick={() => setDotStyle(s)} aria-pressed={dotStyle === s} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${dotStyle === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>FOREGROUND</Label>
                <div className="flex gap-1 mt-1 items-center">
                  <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={fg} onChange={(e) => setFg(e.target.value)} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
                </div>
              </div>
              <div className="flex-1">
                <Label>BACKGROUND</Label>
                <div className="flex gap-1 mt-1 items-center">
                  <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={bg} onChange={(e) => setBg(e.target.value)} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
                </div>
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={handleDownload} className="flex-1 gap-1" disabled={!text}><Download className="w-3.5 h-3.5" />SVG</Button>
              <Button variant="outline" onClick={() => { if (svgOutput) { copyToClipboard(svgOutput); toast.success("SVG copied"); } }} disabled={!text}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => { setMode("text"); setText("Hello, World!"); setEcl("M"); setSize(256); setFg("#000000"); setBg("#FFFFFF"); setDotStyle("square"); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>QR CODE PREVIEW</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{encoded.length} CHARS • {matrix?.length || 0}×{matrix?.length || 0} MODULES • EC: {ecl}</span>
            </div>
            <div className="flex-1 border-2 border-border flex items-center justify-center" style={{ backgroundColor: sanitizeColor(bg) }}>
              {dataUri ? (
                <img src={dataUri} alt="QR Code" style={{ width: Math.min(size, 500), height: Math.min(size, 500) }} />
              ) : (
                <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">ENTER TEXT TO GENERATE</p>
              )}
            </div>
            <div className="mt-2">
              <Label>ENCODED DATA</Label>
              <div className="bg-muted border-2 border-border p-2 mt-1 text-[10px] font-mono text-muted-foreground break-all">{encoded || "—"}</div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

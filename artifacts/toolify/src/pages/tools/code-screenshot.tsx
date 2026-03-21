import { useState, useMemo, useRef, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, Camera } from "lucide-react";

function sanitizeColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

type Theme = "dark" | "light" | "monokai" | "solarized" | "nord" | "dracula";

const THEMES: Record<Theme, { bg: string; text: string; keyword: string; string: string; comment: string; number: string; function: string; border: string; name: string }> = {
  dark: { bg: "#1E1E1E", text: "#D4D4D4", keyword: "#569CD6", string: "#CE9178", comment: "#6A9955", number: "#B5CEA8", function: "#DCDCAA", border: "#3F3F46", name: "DARK" },
  light: { bg: "#FFFFFF", text: "#24292E", keyword: "#D73A49", string: "#032F62", comment: "#6A737D", number: "#005CC5", function: "#6F42C1", border: "#E1E4E8", name: "LIGHT" },
  monokai: { bg: "#272822", text: "#F8F8F2", keyword: "#F92672", string: "#E6DB74", comment: "#75715E", number: "#AE81FF", function: "#A6E22E", border: "#49483E", name: "MONOKAI" },
  solarized: { bg: "#002B36", text: "#839496", keyword: "#859900", string: "#2AA198", comment: "#586E75", number: "#D33682", function: "#268BD2", border: "#073642", name: "SOLARIZED" },
  nord: { bg: "#2E3440", text: "#D8DEE9", keyword: "#81A1C1", string: "#A3BE8C", comment: "#616E88", number: "#B48EAD", function: "#88C0D0", border: "#3B4252", name: "NORD" },
  dracula: { bg: "#282A36", text: "#F8F8F2", keyword: "#FF79C6", string: "#F1FA8C", comment: "#6272A4", number: "#BD93F9", function: "#50FA7B", border: "#44475A", name: "DRACULA" },
};

const GRADIENTS = [
  { name: "PURPLE", from: "#667eea", to: "#764ba2" },
  { name: "OCEAN", from: "#2193b0", to: "#6dd5ed" },
  { name: "SUNSET", from: "#f12711", to: "#f5af19" },
  { name: "ACID", from: "#DFE104", to: "#00FF00" },
  { name: "MINT", from: "#00b09b", to: "#96c93d" },
  { name: "ROSE", from: "#ee9ca7", to: "#ffdde1" },
  { name: "GREY", from: "#3F3F46", to: "#27272A" },
  { name: "NONE", from: "", to: "" },
];

const LANGUAGES = ["JavaScript", "TypeScript", "Python", "HTML", "CSS", "JSON", "Bash", "SQL", "Go", "Rust"];

const CODE_SAMPLES: { name: string; lang: string; code: string }[] = [
  { name: "REACT", lang: "TypeScript", code: `import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}` },
  { name: "NODE.JS", lang: "JavaScript", code: `const express = require('express');
const app = express();

app.use(express.json());

app.get('/api/users', async (req, res) => {
  const users = await db.users.findAll();
  res.json({ data: users, count: users.length });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});` },
  { name: "PYTHON", lang: "Python", code: `from dataclasses import dataclass
from typing import Optional

@dataclass
class User:
    name: str
    email: str
    age: Optional[int] = None

    def greet(self) -> str:
        return f"Hello, {self.name}!"

    @property
    def is_adult(self) -> bool:
        return self.age is not None and self.age >= 18` },
  { name: "CSS", lang: "CSS", code: `.container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  padding: 4rem;
}

.card {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 12px;
  padding: 2rem;
  color: white;
  transition: transform 0.2s ease;
}

.card:hover {
  transform: translateY(-4px);
}` },
  { name: "SQL", lang: "SQL", code: `SELECT
  u.name,
  u.email,
  COUNT(o.id) AS order_count,
  SUM(o.total) AS total_spent
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.created_at >= '2024-01-01'
GROUP BY u.id, u.name, u.email
HAVING COUNT(o.id) > 0
ORDER BY total_spent DESC
LIMIT 10;` },
  { name: "GO", lang: "Go", code: `package main

import (
    "fmt"
    "net/http"
    "encoding/json"
)

type Response struct {
    Message string \`json:"message"\`
    Status  int    \`json:"status"\`
}

func handler(w http.ResponseWriter, r *http.Request) {
    resp := Response{Message: "Hello, World!", Status: 200}
    json.NewEncoder(w).Encode(resp)
}` },
];

export default function CodeScreenshot() {
  const [code, setCode] = useState(CODE_SAMPLES[0].code);
  const [theme, setTheme] = useState<Theme>("dark");
  const [language, setLanguage] = useState("TypeScript");
  const [title, setTitle] = useState("app.tsx");
  const [padding, setPadding] = useState(32);
  const [fontSize, setFontSize] = useState(14);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [gradient, setGradient] = useState(GRADIENTS[0]);
  const [showHeader, setShowHeader] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);

  const t = THEMES[theme];
  const lines = code.split("\n");

  const exportAsSvg = useCallback(() => {
    const lineH = fontSize * 1.6;
    const headerH = showHeader ? 36 : 0;
    const codeH = lines.length * lineH + padding * 2;
    const totalH = codeH + headerH + padding * 2;
    const lineNumW = lineNumbers ? 40 : 0;
    const totalW = 680;

    let svgParts: string[] = [];
    svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}">`);

    if (gradient.from && gradient.to) {
      svgParts.push(`<defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:${sanitizeColor(gradient.from)}"/><stop offset="100%" style="stop-color:${sanitizeColor(gradient.to)}"/></linearGradient></defs>`);
      svgParts.push(`<rect width="${totalW}" height="${totalH}" fill="url(#bg)"/>`);
    }

    const codeX = padding;
    const codeY = padding;
    const codeW = totalW - padding * 2;
    svgParts.push(`<rect x="${codeX}" y="${codeY}" width="${codeW}" height="${codeH + headerH}" rx="8" fill="${sanitizeColor(t.bg)}"/>`);

    if (showHeader) {
      const dotY = codeY + 18;
      svgParts.push(`<circle cx="${codeX + 16}" cy="${dotY}" r="6" fill="#FF5F57"/>`);
      svgParts.push(`<circle cx="${codeX + 34}" cy="${dotY}" r="6" fill="#FEBC2E"/>`);
      svgParts.push(`<circle cx="${codeX + 52}" cy="${dotY}" r="6" fill="#28C840"/>`);
      if (title) {
        const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        svgParts.push(`<text x="${codeX + codeW / 2}" y="${dotY + 4}" text-anchor="middle" font-family="monospace" font-size="12" fill="${sanitizeColor(t.comment)}">${escaped}</text>`);
      }
    }

    lines.forEach((line, i) => {
      const y = codeY + headerH + padding + (i + 1) * lineH - fontSize * 0.3;
      if (lineNumbers) {
        svgParts.push(`<text x="${codeX + 12}" y="${y}" font-family="monospace" font-size="${fontSize}" fill="${sanitizeColor(t.comment)}" text-anchor="end">${i + 1}</text>`);
      }
      const escaped = line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      svgParts.push(`<text x="${codeX + lineNumW + 16}" y="${y}" font-family="monospace" font-size="${fontSize}" fill="${sanitizeColor(t.text)}">${escaped}</text>`);
    });

    svgParts.push(`</svg>`);
    const svgStr = svgParts.join("");
    downloadFile(svgStr, "code-screenshot.svg", "image/svg+xml");
    toast.success("SVG downloaded");
  }, [code, theme, lines, padding, fontSize, lineNumbers, gradient, showHeader, title, t]);

  return (
    <>
      <Navbar />
      <ToolLayout id="code-screenshot">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>CODE</Label>
              <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={10} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>TITLE</Label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
              <div className="flex-1">
                <Label>LANGUAGE</Label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-bold uppercase mt-1 focus:outline-none focus:border-accent text-foreground">
                  {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div>
              <Label>THEME</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {(Object.entries(THEMES) as [Theme, typeof THEMES[Theme]][]).map(([k, v]) => (
                  <button key={k} onClick={() => setTheme(k)} aria-pressed={theme === k} className={`border-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${theme === k ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{v.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>BACKGROUND</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {GRADIENTS.map((g) => (
                  <button key={g.name} onClick={() => setGradient(g)} aria-pressed={gradient.name === g.name} className={`border-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${gradient.name === g.name ? "border-accent" : "border-border hover:border-accent"}`} style={g.from ? { background: `linear-gradient(135deg, ${sanitizeColor(g.from)}, ${sanitizeColor(g.to)})`, color: "#fff" } : {}}>{g.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>FONT SIZE — {fontSize}px</Label>
              <div className="flex gap-1 mt-1">
                {[12, 14, 16, 18].map((s) => (
                  <button key={s} onClick={() => setFontSize(s)} aria-pressed={fontSize === s} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${fontSize === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PADDING — {padding}px</Label>
              <div className="flex gap-1 mt-1">
                {[16, 24, 32, 48, 64].map((p) => (
                  <button key={p} onClick={() => setPadding(p)} aria-pressed={padding === p} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${padding === p ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{p}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>OPTIONS</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setLineNumbers(!lineNumbers)} aria-pressed={lineNumbers} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${lineNumbers ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>LINE NUMBERS</button>
                <button onClick={() => setShowHeader(!showHeader)} aria-pressed={showHeader} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${showHeader ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>WINDOW HEADER</button>
              </div>
            </div>

            <div>
              <Label>CODE SAMPLES</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {CODE_SAMPLES.map((s) => (
                  <button key={s.name} onClick={() => { setCode(s.code); setLanguage(s.lang); setTitle(s.lang.toLowerCase().replace("typescript", "app.tsx").replace("javascript", "server.js").replace("python", "main.py").replace("css", "styles.css").replace("sql", "query.sql").replace("go", "main.go").replace("html", "index.html").replace("json", "data.json")); }} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{s.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={exportAsSvg} className="flex-1 gap-1"><Camera className="w-3.5 h-3.5" />EXPORT SVG</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(code); toast.success("Code copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setCode("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">PREVIEW</Label>
            <div className="flex-1 border-2 border-border overflow-auto flex items-start justify-center" style={{ backgroundColor: "#18181B" }}>
              <div ref={canvasRef} style={{ padding: `${padding}px`, background: gradient.from ? `linear-gradient(135deg, ${sanitizeColor(gradient.from)}, ${sanitizeColor(gradient.to)})` : "transparent", display: "inline-block", margin: "16px" }}>
                <div style={{ backgroundColor: sanitizeColor(t.bg), borderRadius: "8px", overflow: "hidden", minWidth: "400px" }}>
                  {showHeader && (
                    <div style={{ padding: "8px 16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: `1px solid ${sanitizeColor(t.border)}` }}>
                      <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F57" }} />
                      <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FEBC2E" }} />
                      <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#28C840" }} />
                      {title && <span style={{ flex: 1, textAlign: "center", fontSize: "12px", fontFamily: "monospace", color: t.comment }}>{title}</span>}
                    </div>
                  )}
                  <div style={{ padding: `${padding / 2}px`, fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: `${fontSize}px`, lineHeight: 1.6, whiteSpace: "pre" }}>
                    {lines.map((line, i) => (
                      <div key={i} style={{ display: "flex" }}>
                        {lineNumbers && (
                          <span style={{ color: t.comment, width: "30px", textAlign: "right", marginRight: "16px", userSelect: "none", flexShrink: 0 }}>{i + 1}</span>
                        )}
                        <span style={{ color: t.text }}>{line || " "}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

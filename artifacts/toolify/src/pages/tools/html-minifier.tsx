import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

type Mode = "minify" | "beautify";

function minifyHTML(html: string, removeComments: boolean, removeWhitespace: boolean, removeOptionalTags: boolean, collapseAttributes: boolean): string {
  let result = html;
  if (removeComments) {
    result = result.replace(/<!--[\s\S]*?-->/g, "");
  }
  if (removeWhitespace) {
    result = result.replace(/\s+/g, " ");
    result = result.replace(/>\s+</g, "><");
    result = result.replace(/^\s+|\s+$/g, "");
  }
  if (collapseAttributes) {
    result = result.replace(/\s+(checked|disabled|readonly|required|autofocus|autoplay|selected|multiple|hidden|novalidate|defer|async)="(true|checked|disabled|readonly|required|autofocus|autoplay|selected|multiple|hidden|novalidate|defer|async|)"/gi, " $1");
  }
  if (removeOptionalTags) {
    result = result.replace(/<\/?(html|head|body)>/gi, "");
  }
  return result;
}

function beautifyHTML(html: string, indentSize: number): string {
  const indent = " ".repeat(indentSize);
  let level = 0;
  const lines: string[] = [];
  const normalized = html.replace(/>\s+</g, ">\n<").replace(/></g, ">\n<");
  const parts = normalized.split("\n");

  const selfClosing = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const isClosing = /^<\//.test(trimmed);
    const isOpening = /^<[a-zA-Z]/.test(trimmed) && !isClosing;
    const isSelfClose = /\/>$/.test(trimmed);
    const tagMatch = trimmed.match(/^<\/?([a-zA-Z][a-zA-Z0-9]*)/);
    const tagName = tagMatch ? tagMatch[1].toLowerCase() : "";
    const isSelfClosingTag = selfClosing.has(tagName);

    if (isClosing) {
      level = Math.max(0, level - 1);
      lines.push(indent.repeat(level) + trimmed);
    } else if (isOpening && !isSelfClose && !isSelfClosingTag) {
      lines.push(indent.repeat(level) + trimmed);
      level++;
    } else {
      lines.push(indent.repeat(level) + trimmed);
    }
  }

  return lines.join("\n");
}

const PRESETS = [
  { name: "BASIC PAGE", input: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>My Page</title>\n  <link rel="stylesheet" href="styles.css">\n</head>\n<body>\n  <!-- Main Content -->\n  <header>\n    <nav>\n      <a href="/">Home</a>\n      <a href="/about">About</a>\n      <a href="/contact">Contact</a>\n    </nav>\n  </header>\n  <main>\n    <h1>Hello World</h1>\n    <p>Welcome to my website.</p>\n  </main>\n  <footer>\n    <p>&copy; 2024 My Site</p>\n  </footer>\n</body>\n</html>` },
  { name: "FORM", input: `<form action="/submit" method="post">\n  <div class="form-group">\n    <label for="name">Name:</label>\n    <input type="text" id="name" name="name" required="required" autofocus="autofocus">\n  </div>\n  <div class="form-group">\n    <label for="email">Email:</label>\n    <input type="email" id="email" name="email" required="required">\n  </div>\n  <div class="form-group">\n    <label for="message">Message:</label>\n    <textarea id="message" name="message" rows="4"></textarea>\n  </div>\n  <button type="submit" disabled="disabled">Submit</button>\n</form>` },
  { name: "CARD", input: `<div class="card">\n  <!-- Product Card -->\n  <img src="product.jpg" alt="Product">\n  <div class="card-body">\n    <h3 class="card-title">Product Name</h3>\n    <p class="card-text">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>\n    <span class="price">$29.99</span>\n    <button class="btn btn-primary">Add to Cart</button>\n  </div>\n</div>` },
  { name: "TABLE", input: `<table class="data-table">\n  <thead>\n    <tr>\n      <th>Name</th>\n      <th>Email</th>\n      <th>Role</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Alice</td>\n      <td>alice@example.com</td>\n      <td>Admin</td>\n    </tr>\n    <tr>\n      <td>Bob</td>\n      <td>bob@example.com</td>\n      <td>User</td>\n    </tr>\n  </tbody>\n</table>` },
  { name: "NAV", input: `<nav class="navbar">\n  <div class="navbar-brand">\n    <a href="/">MyApp</a>\n  </div>\n  <!-- Navigation Links -->\n  <ul class="navbar-nav">\n    <li class="nav-item active">\n      <a class="nav-link" href="/">Home</a>\n    </li>\n    <li class="nav-item">\n      <a class="nav-link" href="/features">Features</a>\n    </li>\n    <li class="nav-item">\n      <a class="nav-link" href="/pricing">Pricing</a>\n    </li>\n  </ul>\n</nav>` },
  { name: "MINIFIED", input: `<div class="container"><header><h1>Title</h1><p>Subtitle</p></header><main><section><h2>Section 1</h2><p>Content here</p></section><section><h2>Section 2</h2><ul><li>Item 1</li><li>Item 2</li><li>Item 3</li></ul></section></main><footer><p>Footer</p></footer></div>` },
];

export default function HtmlMinifier() {
  const [input, setInput] = useState(PRESETS[0].input);
  const [mode, setMode] = useState<Mode>("minify");
  const [removeComments, setRemoveComments] = useState(true);
  const [removeWhitespace, setRemoveWhitespace] = useState(true);
  const [removeOptionalTags, setRemoveOptionalTags] = useState(false);
  const [collapseAttributes, setCollapseAttributes] = useState(true);
  const [indentSize, setIndentSize] = useState(2);

  const { output, stats } = useMemo(() => {
    try {
      const result = mode === "minify"
        ? minifyHTML(input, removeComments, removeWhitespace, removeOptionalTags, collapseAttributes)
        : beautifyHTML(input, indentSize);
      const inputBytes = new Blob([input]).size;
      const outputBytes = new Blob([result]).size;
      const savings = inputBytes > 0 ? Math.round((1 - outputBytes / inputBytes) * 100) : 0;
      return {
        output: result,
        stats: { inputLines: input.split("\n").length, outputLines: result.split("\n").length, inputBytes, outputBytes, savings },
      };
    } catch {
      return { output: input, stats: { inputLines: 0, outputLines: 0, inputBytes: 0, outputBytes: 0, savings: 0 } };
    }
  }, [input, mode, removeComments, removeWhitespace, removeOptionalTags, collapseAttributes, indentSize]);

  const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!checked)} aria-pressed={checked} className={`border-2 px-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${checked ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="html-minifier">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setMode("minify")} aria-pressed={mode === "minify"} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${mode === "minify" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>MINIFY</button>
                <button onClick={() => setMode("beautify")} aria-pressed={mode === "beautify"} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${mode === "beautify" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>BEAUTIFY</button>
              </div>
            </div>

            <div>
              <Label>HTML INPUT</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={14} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
            </div>

            {mode === "minify" ? (
              <div>
                <Label>MINIFY OPTIONS</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  <Toggle label="REMOVE COMMENTS" checked={removeComments} onChange={setRemoveComments} />
                  <Toggle label="COLLAPSE WHITESPACE" checked={removeWhitespace} onChange={setRemoveWhitespace} />
                  <Toggle label="COLLAPSE ATTRS" checked={collapseAttributes} onChange={setCollapseAttributes} />
                  <Toggle label="REMOVE OPTIONAL TAGS" checked={removeOptionalTags} onChange={setRemoveOptionalTags} />
                </div>
              </div>
            ) : (
              <div>
                <Label>INDENT SIZE — {indentSize}</Label>
                <div className="flex gap-1 mt-1">
                  {[2, 4].map((n) => (
                    <button key={n} onClick={() => setIndentSize(n)} aria-pressed={indentSize === n} className={`flex-1 border-2 py-1.5 text-[9px] font-bold tracking-widest transition-colors ${indentSize === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n} SPACES</button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setInput(p.input)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(output); toast.success("Copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY</Button>
              <Button variant="outline" onClick={() => { downloadFile(output, "output.html", "text/html"); toast.success("Downloaded"); }}><Download className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setInput("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>{mode === "minify" ? "MINIFIED OUTPUT" : "BEAUTIFIED OUTPUT"}</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{stats.outputLines} LINES • {stats.outputBytes} B</span>
            </div>

            <div className="grid grid-cols-4 gap-1 mb-3">
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{stats.inputBytes}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">INPUT B</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{stats.outputBytes}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">OUTPUT B</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className={`text-sm font-bold font-mono ${stats.savings > 0 ? "text-green-400" : stats.savings < 0 ? "text-red-400" : "text-accent"}`}>{stats.savings}%</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">{mode === "minify" ? "SAVED" : "ADDED"}</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{stats.inputLines} → {stats.outputLines}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">LINES</div>
              </div>
            </div>

            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

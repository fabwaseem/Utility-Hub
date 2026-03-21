import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Maximize2, Minimize2 } from "lucide-react";

const SAMPLE_MD = `# Hello Toolify

## Features

- **Bold text** and *italic text*
- ~~Strikethrough~~ and \`inline code\`
- [Links](https://toolify.dev)

### Code Block

\`\`\`javascript
const greeting = "Hello, World!";
console.log(greeting);
\`\`\`

### Table

| Tool | Category | Status |
|------|----------|--------|
| Blob Generator | Design | ✅ |
| JSON Formatter | Dev | ✅ |
| Regex Tester | Dev | ✅ |

### Blockquote

> All your dev tools. One place.

### Checklist

- [x] Build tools
- [x] Add presets
- [ ] Take over the world

---

*Built with Toolify*`;

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || trimmed.startsWith("#") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return "#";
}

function parseMarkdown(md: string): string {
  let html = escapeHtml(md);

  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, _lang, code) =>
    `<pre class="bg-muted border-2 border-border p-4 overflow-x-auto my-4"><code class="text-xs font-mono">${code.trim()}</code></pre>`
  );
  html = html.replace(/`([^`]+)`/g, '<code class="bg-muted px-1.5 py-0.5 text-xs font-mono border border-border text-accent">$1</code>');
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-xl font-bold uppercase tracking-tighter mt-6 mb-3">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-2xl font-bold uppercase tracking-tighter mt-8 mb-4">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-4xl font-bold uppercase tracking-tighter mt-8 mb-4 text-accent">$1</h1>');
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-accent pl-4 my-4 text-muted-foreground italic">$1</blockquote>');
  html = html.replace(/^---$/gm, '<hr class="border-t-2 border-border my-6" />');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold">$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/~~([^~]+)~~/g, '<del class="text-muted-foreground">$1</del>');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
    const safeUrl = sanitizeUrl(url.replace(/&amp;/g, "&"));
    return `<a href="${escapeHtml(safeUrl)}" class="text-accent underline hover:text-accent/80" target="_blank" rel="noopener noreferrer">${text}</a>`;
  });
  html = html.replace(/^- \[x\] (.+)$/gm, '<div class="flex items-center gap-2 my-1"><span class="w-4 h-4 border-2 border-accent bg-accent text-accent-foreground flex items-center justify-center text-[10px]">✓</span><span>$1</span></div>');
  html = html.replace(/^- \[ \] (.+)$/gm, '<div class="flex items-center gap-2 my-1"><span class="w-4 h-4 border-2 border-border"></span><span>$1</span></div>');

  const tableRegex = /(\|.+\|)\n(\|[-:\s|]+\|)\n((?:\|.+\|\n?)+)/g;
  html = html.replace(tableRegex, (_, headerRow, __, bodyRows) => {
    const headers = headerRow.split("|").filter((c: string) => c.trim()).map((c: string) => `<th class="border-2 border-border px-4 py-2 text-left text-xs font-bold uppercase tracking-widest">${c.trim()}</th>`).join("");
    const rows = bodyRows.trim().split("\n").map((row: string) => {
      const cells = row.split("|").filter((c: string) => c.trim()).map((c: string) => `<td class="border-2 border-border px-4 py-2 text-sm">${c.trim()}</td>`).join("");
      return `<tr>${cells}</tr>`;
    }).join("");
    return `<table class="w-full border-collapse my-4"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
  });

  html = html.replace(/^- (.+)$/gm, '<li class="ml-4 my-1">• $1</li>');
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="ml-4 my-1 list-decimal">$1</li>');

  html = html.replace(/\n{2,}/g, '</p><p class="my-3">');
  html = `<p class="my-3">${html}</p>`;
  html = html.replace(/<p class="my-3">(<h[1-3]|<pre|<blockquote|<hr|<table|<div)/g, "$1");
  html = html.replace(/(<\/h[1-3]>|<\/pre>|<\/blockquote>|<hr[^>]*>|<\/table>|<\/div>)<\/p>/g, "$1");

  return html;
}

export default function Markdown() {
  const [md, setMd] = useState(SAMPLE_MD);
  const [fullPreview, setFullPreview] = useState(false);

  const html = useMemo(() => parseMarkdown(md), [md]);

  return (
    <>
      <Navbar />
      <ToolLayout id="markdown">
        <div className={`grid gap-px bg-border ${fullPreview ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2"}`}>
          {!fullPreview && (
            <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
              <div className="border-b-2 border-border p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">EDITOR</span>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setMd(SAMPLE_MD)}>SAMPLE</Button>
                  <Button variant="ghost" size="sm" onClick={() => setMd("")}>CLEAR</Button>
                </div>
              </div>
              <textarea
                value={md}
                onChange={e => setMd(e.target.value)}
                className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground"
                spellCheck={false}
                placeholder="Write your markdown here..."
              />
            </div>
          )}

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" aria-label="Toggle fullscreen" onClick={() => setFullPreview(!fullPreview)}>
                  {fullPreview ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(html); toast.success("HTML copied"); }}><Copy className="w-3 h-3 mr-1" /> HTML</Button>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(md); toast.success("Markdown copied"); }}><Copy className="w-3 h-3 mr-1" /> MD</Button>
              </div>
            </div>
            <div className="flex-1 p-6 overflow-auto text-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </div>

        <div className="mt-4 border-2 border-border p-4">
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span>{md.length} CHARS</span>
            <span>{md.trim() ? md.trim().split(/\s+/).length : 0} WORDS</span>
            <span>{md.split("\n").length} LINES</span>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

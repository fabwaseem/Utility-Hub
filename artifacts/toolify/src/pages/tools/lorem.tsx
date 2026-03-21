import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw } from "lucide-react";

type Mode = "paragraphs" | "sentences" | "words" | "lists" | "names" | "emails";
type Format = "plain" | "html" | "markdown";

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur",
  "sint", "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui",
  "officia", "deserunt", "mollit", "anim", "id", "est", "laborum", "at",
  "vero", "eos", "accusamus", "iusto", "odio", "dignissimos", "ducimus",
  "blanditiis", "praesentium", "voluptatum", "deleniti", "atque", "corrupti",
  "quos", "dolores", "quas", "molestias", "recusandae", "itaque", "earum",
  "rerum", "hic", "tenetur", "sapiente", "delectus", "reiciendis", "maiores",
  "alias", "perferendis", "doloribus", "asperiores", "repellat", "maxime",
  "placeat", "facere", "possimus", "omnis", "voluptas", "assumenda",
];

const FIRST_NAMES = ["Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Quinn", "Avery", "Blake", "Cameron", "Dakota", "Emery", "Finley", "Hayden", "Jamie", "Kendall"];
const LAST_NAMES = ["Smith", "Chen", "Williams", "Garcia", "Brown", "Davis", "Wilson", "Martinez", "Johnson", "Lee", "Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris"];
const DOMAINS = ["gmail.com", "outlook.com", "yahoo.com", "example.com", "company.io", "mail.com", "proton.me", "dev.to"];

function randomWords(count: number): string {
  return Array.from({ length: count }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]).join(" ");
}

function generateSentence(minWords = 6, maxWords = 16): string {
  const count = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
  const words = randomWords(count);
  return words.charAt(0).toUpperCase() + words.slice(1) + ".";
}

function generateParagraph(sentences = 4): string {
  return Array.from({ length: sentences }, () => generateSentence()).join(" ");
}

function generateContent(mode: Mode, count: number, format: Format, startWithLorem: boolean): string {
  let lines: string[] = [];

  switch (mode) {
    case "paragraphs":
      lines = Array.from({ length: count }, (_, i) => {
        if (i === 0 && startWithLorem) return "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " + generateParagraph(3);
        return generateParagraph(4);
      });
      if (format === "html") return lines.map(p => `<p>${p}</p>`).join("\n\n");
      if (format === "markdown") return lines.join("\n\n");
      return lines.join("\n\n");

    case "sentences":
      lines = Array.from({ length: count }, (_, i) => {
        if (i === 0 && startWithLorem) return "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
        return generateSentence();
      });
      if (format === "html") return `<p>${lines.join(" ")}</p>`;
      return lines.join(" ");

    case "words":
      const words = startWithLorem
        ? "lorem ipsum " + randomWords(Math.max(0, count - 2))
        : randomWords(count);
      return words;

    case "lists": {
      const items = Array.from({ length: count }, () => generateSentence(3, 8));
      if (format === "html") return `<ul>\n${items.map(i => `  <li>${i}</li>`).join("\n")}\n</ul>`;
      if (format === "markdown") return items.map(i => `- ${i}`).join("\n");
      return items.map((item, i) => `${i + 1}. ${item}`).join("\n");
    }

    case "names":
      return Array.from({ length: count }, () => {
        const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
        const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        return `${first} ${last}`;
      }).join("\n");

    case "emails":
      return Array.from({ length: count }, () => {
        const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)].toLowerCase();
        const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)].toLowerCase();
        const domain = DOMAINS[Math.floor(Math.random() * DOMAINS.length)];
        const sep = Math.random() > 0.5 ? "." : Math.random() > 0.5 ? "_" : "";
        const num = Math.random() > 0.6 ? Math.floor(Math.random() * 99) : "";
        return `${first}${sep}${last}${num}@${domain}`;
      }).join("\n");
  }
}

export default function Lorem() {
  const [mode, setMode] = useState<Mode>("paragraphs");
  const [count, setCount] = useState(3);
  const [format, setFormat] = useState<Format>("plain");
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [seed, setSeed] = useState(0);

  const content = useMemo(() => generateContent(mode, count, format, startWithLorem), [mode, count, format, startWithLorem, seed]);

  const stats = useMemo(() => {
    const words = content.split(/\s+/).filter(Boolean).length;
    const chars = content.length;
    const lines = content.split("\n").length;
    return { words, chars, lines };
  }, [content]);

  const maxCount = mode === "words" ? 500 : mode === "paragraphs" ? 20 : mode === "sentences" ? 50 : 30;

  const ModeBtn = ({ m, label }: { m: Mode; label: string }) => (
    <button onClick={() => setMode(m)} className={`border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="lorem">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setSeed(s => s + 1)}><Shuffle className="w-3 h-3 mr-1" /> REGENERATE</Button>
              <Button variant="outline" size="sm" onClick={() => { setMode("paragraphs"); setCount(3); setFormat("plain"); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>TYPE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                <ModeBtn m="paragraphs" label="PARAGRAPHS" />
                <ModeBtn m="sentences" label="SENTENCES" />
                <ModeBtn m="words" label="WORDS" />
                <ModeBtn m="lists" label="LISTS" />
                <ModeBtn m="names" label="NAMES" />
                <ModeBtn m="emails" label="EMAILS" />
              </div>
            </div>

            <div>
              <Label>COUNT — {count}</Label>
              <input type="range" min="1" max={maxCount} value={count} onChange={e => setCount(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            {(mode === "paragraphs" || mode === "sentences" || mode === "words") && (
              <div>
                <Label>FORMAT</Label>
                <div className="flex gap-1 mt-1">
                  {(["plain", "html", "markdown"] as Format[]).map(f => (
                    <button key={f} onClick={() => setFormat(f)} className={`border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors flex-1 ${format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                  ))}
                </div>
              </div>
            )}

            {(mode === "paragraphs" || mode === "sentences" || mode === "words") && (
              <button onClick={() => setStartWithLorem(!startWithLorem)} className={`w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${startWithLorem ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>START WITH "LOREM IPSUM"</button>
            )}

            <div className="border-2 border-border p-3 grid grid-cols-3 gap-2 text-center">
              <div><div className="text-lg font-bold font-mono text-accent">{stats.words}</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">WORDS</div></div>
              <div><div className="text-lg font-bold font-mono text-accent">{stats.chars}</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">CHARS</div></div>
              <div><div className="text-lg font-bold font-mono text-accent">{stats.lines}</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">LINES</div></div>
            </div>

            <Button className="w-full" onClick={() => { copyToClipboard(content); toast.success("Content copied"); }}>
              <Copy className="w-3 h-3 mr-2" /> COPY ALL
            </Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{mode.toUpperCase()} OUTPUT</span>
              <span className="text-xs font-mono text-muted-foreground">{format.toUpperCase()}</span>
            </div>
            <div className="flex-1 p-6 overflow-auto">
              <div className="prose prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground/90">{content}</pre>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

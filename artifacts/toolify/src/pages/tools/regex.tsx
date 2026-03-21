import { useState, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw } from "lucide-react";

interface RegexState {
  pattern: string;
  flags: string;
  testString: string;
  replaceWith: string;
}

const DEFAULT: RegexState = {
  pattern: "\\b[A-Z][a-z]+\\b",
  flags: "g",
  testString: "Hello World, this is a Test string for Regex. Contact john@example.com or visit https://toolify.dev for more Info.",
  replaceWith: "[$&]",
};

const FLAG_OPTIONS = [
  { flag: "g", label: "GLOBAL", desc: "Find all matches" },
  { flag: "i", label: "CASE", desc: "Case-insensitive" },
  { flag: "m", label: "MULTI", desc: "Multiline mode" },
  { flag: "s", label: "DOTALL", desc: ". matches newlines" },
];

const PRESETS: { name: string; pattern: string; flags: string; testString: string }[] = [
  { name: "EMAIL", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", flags: "gi", testString: "Contact us at hello@example.com or support@toolify.dev" },
  { name: "URL", pattern: "https?:\\/\\/[\\w\\-._~:/?#[\\]@!$&'()*+,;=%]+", flags: "gi", testString: "Visit https://toolify.dev or http://example.com/path?q=1" },
  { name: "PHONE", pattern: "\\+?\\d{1,3}[-.\\s]?\\(?\\d{1,4}\\)?[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,9}", flags: "g", testString: "Call +1 (555) 123-4567 or +44-20-7946-0958" },
  { name: "HEX COLOR", pattern: "#([0-9a-fA-F]{3}){1,2}\\b", flags: "g", testString: "Colors: #DFE104 #fff #09090B #FF6B6B" },
  { name: "IP ADDRESS", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", flags: "g", testString: "Server at 192.168.1.1 and 10.0.0.255" },
  { name: "HTML TAG", pattern: "<\\/?[a-z][a-z0-9]*[^>]*>", flags: "gi", testString: '<div class="test"><p>Hello</p></div>' },
];

export default function Regex() {
  const [state, setState] = useState<RegexState>(DEFAULT);

  const update = useCallback((patch: Partial<RegexState>) => {
    setState(s => ({ ...s, ...patch }));
  }, []);

  const toggleFlag = (flag: string) => {
    const flags = state.flags.includes(flag) ? state.flags.replace(flag, "") : state.flags + flag;
    update({ flags });
  };

  const reset = () => setState(DEFAULT);
  const randomize = () => {
    const p = PRESETS[Math.floor(Math.random() * PRESETS.length)];
    setState({ pattern: p.pattern, flags: p.flags, testString: p.testString, replaceWith: state.replaceWith });
  };

  const { regex, error, matches, highlightedHtml, replaceResult, groupInfo } = useMemo(() => {
    let regex: RegExp | null = null;
    let error = "";
    let matches: RegExpMatchArray[] = [];
    let highlightedHtml = state.testString;
    let replaceResult = "";
    let groupInfo: { index: number; match: string; groups: string[] }[] = [];

    try {
      regex = new RegExp(state.pattern, state.flags);

      const allMatches: RegExpMatchArray[] = [];
      if (state.flags.includes("g")) {
        let m;
        const r = new RegExp(state.pattern, state.flags);
        while ((m = r.exec(state.testString)) !== null) {
          allMatches.push(m);
          if (!state.flags.includes("g")) break;
        }
      } else {
        const m = regex.exec(state.testString);
        if (m) allMatches.push(m);
      }
      matches = allMatches;

      groupInfo = allMatches.map((m, i) => ({
        index: m.index || 0,
        match: m[0],
        groups: m.slice(1),
      }));

      let offset = 0;
      let html = "";
      let last = 0;
      for (const m of allMatches) {
        const start = m.index!;
        const end = start + m[0].length;
        html += escapeHtml(state.testString.slice(last, start));
        html += `<mark class="bg-accent text-accent-foreground px-0.5">${escapeHtml(m[0])}</mark>`;
        last = end;
      }
      html += escapeHtml(state.testString.slice(last));
      highlightedHtml = html;

      try {
        replaceResult = state.testString.replace(regex, state.replaceWith);
      } catch { replaceResult = ""; }
    } catch (e: any) {
      error = e.message || "Invalid regex";
    }

    return { regex, error, matches, highlightedHtml, replaceResult, groupInfo };
  }, [state]);

  const jsSnippet = `const regex = /${state.pattern}/${state.flags};\nconst matches = text.match(regex);`;

  return (
    <>
      <Navbar />
      <ToolLayout id="regex">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={randomize}><Shuffle className="w-3 h-3 mr-1" /> RANDOM</Button>
                <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div>
              <Label>PATTERN</Label>
              <Input value={state.pattern} onChange={e => update({ pattern: e.target.value })} className={`mt-1 font-mono ${error ? "border-red-500" : ""}`} spellCheck={false} />
              {error && <p className="text-xs text-red-400 mt-1 font-mono">{error}</p>}
            </div>

            <div>
              <Label>FLAGS</Label>
              <div className="flex gap-1 mt-1">
                {FLAG_OPTIONS.map(f => (
                  <button key={f.flag} onClick={() => toggleFlag(f.flag)} className={`border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors ${state.flags.includes(f.flag) ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} title={f.desc}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>REPLACE WITH</Label>
              <Input value={state.replaceWith} onChange={e => update({ replaceWith: e.target.value })} className="mt-1 font-mono" spellCheck={false} />
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setState({ ...state, pattern: p.pattern, flags: p.flags, testString: p.testString })} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="border-2 border-border p-4">
              <Label className="mb-2 block">MATCH STATS</Label>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div><span className="text-muted-foreground">MATCHES:</span> <span className="text-accent">{matches.length}</span></div>
                <div><span className="text-muted-foreground">GROUPS:</span> <span className="text-accent">{groupInfo.length > 0 ? groupInfo[0].groups.length : 0}</span></div>
              </div>
            </div>

            <div className="relative">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto max-h-32">{jsSnippet}</pre>
              <Button variant="ghost" size="icon" aria-label="Copy JS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(jsSnippet); toast.success("JS snippet copied"); }}><Copy className="w-3 h-3" /></Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="flex-1 flex flex-col">
              <div className="border-b-2 border-border p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">TEST STRING</span>
                <span className="text-xs font-bold uppercase tracking-widest text-accent">{matches.length} MATCH{matches.length !== 1 ? "ES" : ""}</span>
              </div>
              <textarea
                value={state.testString}
                onChange={e => update({ testString: e.target.value })}
                className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none min-h-[120px] text-foreground"
                spellCheck={false}
              />
            </div>

            <div className="border-t-2 border-border flex-1 flex flex-col">
              <div className="border-b-2 border-border p-4">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">HIGHLIGHTED MATCHES</span>
              </div>
              <div className="p-4 font-mono text-sm leading-relaxed min-h-[120px] whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
            </div>

            {state.replaceWith && (
              <div className="border-t-2 border-border flex flex-col">
                <div className="border-b-2 border-border p-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">REPLACE RESULT</span>
                  <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(replaceResult); toast.success("Result copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                </div>
                <div className="p-4 font-mono text-sm min-h-[80px] text-foreground/80 whitespace-pre-wrap">{replaceResult}</div>
              </div>
            )}

            {groupInfo.length > 0 && groupInfo[0].groups.length > 0 && (
              <div className="border-t-2 border-border flex flex-col">
                <div className="border-b-2 border-border p-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">CAPTURE GROUPS</span>
                </div>
                <div className="p-4 space-y-2">
                  {groupInfo.slice(0, 10).map((g, i) => (
                    <div key={i} className="text-xs font-mono">
                      <span className="text-accent mr-2">Match {i + 1}:</span>
                      <span className="text-foreground">{g.match}</span>
                      {g.groups.map((gr, j) => (
                        <span key={j} className="ml-4 text-muted-foreground">Group {j + 1}: <span className="text-foreground">{gr}</span></span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

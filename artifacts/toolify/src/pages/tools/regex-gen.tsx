import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

interface PatternBlock {
  id: string;
  type: string;
  quantifier: string;
  custom: string;
}

let _pid = 0;
function nextId(): string { return `rb-${++_pid}`; }

const BLOCK_TYPES: { value: string; label: string; pattern: string }[] = [
  { value: "any-char", label: "Any Character", pattern: "." },
  { value: "digit", label: "Digit [0-9]", pattern: "\\d" },
  { value: "non-digit", label: "Non-Digit", pattern: "\\D" },
  { value: "word", label: "Word Char [a-zA-Z0-9_]", pattern: "\\w" },
  { value: "non-word", label: "Non-Word", pattern: "\\W" },
  { value: "whitespace", label: "Whitespace", pattern: "\\s" },
  { value: "letter", label: "Letter [a-zA-Z]", pattern: "[a-zA-Z]" },
  { value: "lowercase", label: "Lowercase [a-z]", pattern: "[a-z]" },
  { value: "uppercase", label: "Uppercase [A-Z]", pattern: "[A-Z]" },
  { value: "hex", label: "Hex Char [0-9a-fA-F]", pattern: "[0-9a-fA-F]" },
  { value: "literal", label: "Literal Text", pattern: "" },
  { value: "group", label: "Capture Group", pattern: "" },
  { value: "custom", label: "Custom Pattern", pattern: "" },
];

const QUANTIFIERS = [
  { value: "", label: "EXACTLY 1" },
  { value: "+", label: "1 OR MORE" },
  { value: "*", label: "0 OR MORE" },
  { value: "?", label: "OPTIONAL" },
  { value: "{n}", label: "{N}" },
  { value: "{n,m}", label: "{N,M}" },
];

const DEFAULT_BLOCKS: PatternBlock[] = [
  { id: nextId(), type: "literal", quantifier: "", custom: "^" },
  { id: nextId(), type: "letter", quantifier: "+", custom: "" },
  { id: nextId(), type: "literal", quantifier: "", custom: "@" },
  { id: nextId(), type: "letter", quantifier: "+", custom: "" },
  { id: nextId(), type: "literal", quantifier: "", custom: "\\." },
  { id: nextId(), type: "letter", quantifier: "{2,}", custom: "" },
  { id: nextId(), type: "literal", quantifier: "", custom: "$" },
];

const PRESET_PATTERNS = [
  { name: "EMAIL", blocks: DEFAULT_BLOCKS, flags: "i" },
  { name: "URL", blocks: [{ type: "literal", quantifier: "", custom: "https?:\\/\\/" }, { type: "word", quantifier: "+", custom: "" }, { type: "literal", quantifier: "", custom: "\\." }, { type: "word", quantifier: "+", custom: "" }], flags: "" },
  { name: "PHONE", blocks: [{ type: "literal", quantifier: "", custom: "\\+?" }, { type: "digit", quantifier: "{1,3}", custom: "" }, { type: "literal", quantifier: "", custom: "[\\s-]?" }, { type: "digit", quantifier: "{3,4}", custom: "" }, { type: "literal", quantifier: "", custom: "[\\s-]?" }, { type: "digit", quantifier: "{3,4}", custom: "" }], flags: "" },
  { name: "HEX COLOR", blocks: [{ type: "literal", quantifier: "", custom: "^#" }, { type: "hex", quantifier: "{3,8}", custom: "" }, { type: "literal", quantifier: "", custom: "$" }], flags: "i" },
  { name: "IP ADDRESS", blocks: [{ type: "digit", quantifier: "{1,3}", custom: "" }, { type: "literal", quantifier: "", custom: "\\." }, { type: "digit", quantifier: "{1,3}", custom: "" }, { type: "literal", quantifier: "", custom: "\\." }, { type: "digit", quantifier: "{1,3}", custom: "" }, { type: "literal", quantifier: "", custom: "\\." }, { type: "digit", quantifier: "{1,3}", custom: "" }], flags: "" },
  { name: "DATE", blocks: [{ type: "digit", quantifier: "{4}", custom: "" }, { type: "literal", quantifier: "", custom: "[-/]" }, { type: "digit", quantifier: "{1,2}", custom: "" }, { type: "literal", quantifier: "", custom: "[-/]" }, { type: "digit", quantifier: "{1,2}", custom: "" }], flags: "" },
];

export default function RegexGen() {
  const [blocks, setBlocks] = useState<PatternBlock[]>(DEFAULT_BLOCKS);
  const [flags, setFlags] = useState("gi");
  const [testStr, setTestStr] = useState("user@example.com\nadmin@test.org\nnot-an-email");

  const addBlock = (type: string) => {
    setBlocks(bs => [...bs, { id: nextId(), type, quantifier: "", custom: "" }]);
  };

  const updateBlock = (id: string, patch: Partial<PatternBlock>) => {
    setBlocks(bs => bs.map(b => b.id === id ? { ...b, ...patch } : b));
  };

  const removeBlock = (id: string) => {
    setBlocks(bs => bs.filter(b => b.id !== id));
  };

  const pattern = useMemo(() => {
    return blocks.map(b => {
      const def = BLOCK_TYPES.find(bt => bt.value === b.type);
      let p = "";
      if (b.type === "literal" || b.type === "custom") p = b.custom;
      else if (b.type === "group") p = `(${b.custom || "..."})`;
      else p = def?.pattern || "";
      return p + (b.quantifier === "{n}" ? `{${b.custom || "1"}}` : b.quantifier === "{n,m}" ? `{${b.custom || "1,3"}}` : b.quantifier);
    }).join("");
  }, [blocks]);

  const matches = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      const results: { text: string; index: number }[] = [];
      let m;
      if (flags.includes("g")) {
        while ((m = re.exec(testStr)) !== null) {
          results.push({ text: m[0], index: m.index });
          if (!m[0]) break;
        }
      } else {
        m = re.exec(testStr);
        if (m) results.push({ text: m[0], index: m.index });
      }
      return results;
    } catch {
      return [];
    }
  }, [pattern, flags, testStr]);

  const isValid = useMemo(() => {
    try { new RegExp(pattern, flags); return true; } catch { return false; }
  }, [pattern, flags]);

  const toggleFlag = (f: string) => {
    setFlags(flags.includes(f) ? flags.replace(f, "") : flags + f);
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="regex-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Pattern Builder</span>
              <Button variant="outline" size="sm" onClick={() => setBlocks(DEFAULT_BLOCKS)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="space-y-2">
              {blocks.map((b, i) => (
                <div key={b.id} className="border-2 border-border p-2">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-mono text-muted-foreground">#{i + 1}</span>
                      <select value={b.type} onChange={e => updateBlock(b.id, { type: e.target.value })} className="bg-muted border border-border px-1 py-0.5 text-[9px] font-bold uppercase tracking-widest focus:outline-none focus:border-accent text-foreground">
                        {BLOCK_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                    <button onClick={() => removeBlock(b.id)} aria-label={`Remove block ${i + 1}`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <div className="flex gap-1 items-center">
                    <select value={b.quantifier} onChange={e => updateBlock(b.id, { quantifier: e.target.value })} className="bg-muted border border-border px-1 py-0.5 text-[8px] font-mono focus:outline-none focus:border-accent text-foreground">
                      {QUANTIFIERS.map(q => <option key={q.value} value={q.value}>{q.label}</option>)}
                    </select>
                    {(b.type === "literal" || b.type === "custom" || b.type === "group" || b.quantifier === "{n}" || b.quantifier === "{n,m}") && (
                      <input value={b.custom} onChange={e => updateBlock(b.id, { custom: e.target.value })} className="flex-1 bg-transparent border-b border-border px-1 py-0.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder={b.quantifier.includes("{") ? "count" : "value"} spellCheck={false} />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Label>ADD BLOCK</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {BLOCK_TYPES.slice(0, 8).map(t => (
                  <button key={t.value} onClick={() => addBlock(t.value)} className="border-2 border-border px-2 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{t.label.split(" ")[0]}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>FLAGS</Label>
              <div className="flex gap-1 mt-1">
                {[{ f: "g", label: "GLOBAL" }, { f: "i", label: "CASE INS." }, { f: "m", label: "MULTILINE" }, { f: "s", label: "DOTALL" }].map(({ f, label }) => (
                  <button key={f} onClick={() => toggleFlag(f)} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${flags.includes(f) ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESET_PATTERNS.map(p => (
                  <button key={p.name} onClick={() => { setBlocks(p.blocks.map(b => ({ ...b, id: nextId() }))); setFlags(p.flags); }} className="border-2 border-border px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(`/${pattern}/${flags}`); toast.success("Regex copied"); }}><Copy className="w-3 h-3 mr-1" /> REGEX</Button>
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(`new RegExp("${pattern.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}", "${flags}")`); toast.success("JS copied"); }}><Copy className="w-3 h-3 mr-1" /> JS</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 ${isValid ? "bg-green-400" : "bg-red-400"}`} />
                <span className="text-xs font-bold uppercase tracking-widest text-accent">PATTERN</span>
              </div>
              <span className="text-xs font-mono text-muted-foreground">{matches.length} matches</span>
            </div>
            <div className="border-b-2 border-border p-4">
              <pre className="bg-accent/10 border-2 border-accent/30 p-3 text-lg font-mono break-all text-accent">/{pattern}/{flags}</pre>
            </div>
            <div className="border-b-2 border-border p-4">
              <Label>TEST STRING</Label>
              <textarea value={testStr} onChange={e => setTestStr(e.target.value)} className="w-full bg-muted border-2 border-border p-3 text-sm font-mono resize-none min-h-[100px] mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
            </div>
            <div className="flex-1 p-4 overflow-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">MATCHES — {matches.length}</span>
              {matches.length > 0 ? (
                <div className="space-y-1">
                  {matches.map((m, i) => (
                    <div key={`${m.index}-${m.text.slice(0, 20)}-${i}`} className="flex items-center gap-2 border-2 border-border p-2 hover:bg-accent/10 transition-colors">
                      <span className="text-[9px] font-mono text-muted-foreground w-8 shrink-0">#{i + 1}</span>
                      <span className="text-sm font-mono text-accent flex-1 break-all">{m.text}</span>
                      <span className="text-[9px] font-mono text-muted-foreground">@{m.index}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">{isValid ? "No matches found" : "Invalid pattern"}</p>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

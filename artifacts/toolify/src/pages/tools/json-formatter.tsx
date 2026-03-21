import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  Copy, FileJson, CheckCircle2, AlertCircle, FileCode,
  Search, ChevronRight, ChevronDown, Braces, FileType, Download,
  GitCompareArrows
} from "lucide-react";

function syntaxHighlight(json: string) {
  if (!json) return "";
  json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
    let cls = 'json-number';
    if (/^"/.test(match)) {
      if (/:$/.test(match)) cls = 'json-key';
      else cls = 'json-string';
    } else if (/true|false/.test(match)) cls = 'json-boolean';
    else if (/null/.test(match)) cls = 'json-null';
    return '<span class="' + cls + '">' + match + '</span>';
  });
}

function jsonToTS(obj: any, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (obj === null) return 'null';
  if (Array.isArray(obj)) {
    if (obj.length === 0) return 'any[]';
    const itemType = jsonToTS(obj[0], indent);
    return `${itemType}[]`;
  }
  if (typeof obj === 'object') {
    const lines = Object.entries(obj).map(([key, val]) => {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`;
      return `${pad}  ${safeKey}: ${jsonToTS(val, indent + 1)};`;
    });
    return `{\n${lines.join('\n')}\n${pad}}`;
  }
  return typeof obj;
}

function jsonToZod(obj: any, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (obj === null) return 'z.null()';
  if (Array.isArray(obj)) {
    if (obj.length === 0) return 'z.array(z.any())';
    return `z.array(${jsonToZod(obj[0], indent)})`;
  }
  if (typeof obj === 'object') {
    const lines = Object.entries(obj).map(([key, val]) => {
      return `${pad}  ${key}: ${jsonToZod(val, indent + 1)},`;
    });
    return `z.object({\n${lines.join('\n')}\n${pad}})`;
  }
  if (typeof obj === 'string') return 'z.string()';
  if (typeof obj === 'number') return Number.isInteger(obj) ? 'z.number().int()' : 'z.number()';
  if (typeof obj === 'boolean') return 'z.boolean()';
  return 'z.any()';
}

interface TreeNodeProps {
  keyName: string;
  value: any;
  path: string;
  depth: number;
  searchTerm: string;
}

function TreeNode({ keyName, value, path, depth, searchTerm }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(depth < 2);
  const { toast } = useToast();

  const isObject = value !== null && typeof value === 'object';
  const isArray = Array.isArray(value);
  const childEntries = isObject ? Object.entries(value) : [];

  const matchesSearch = searchTerm && (
    keyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (!isObject && String(value).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleCopyPath = () => {
    copyToClipboard(path);
    toast({ description: `Copied path: ${path}` });
  };

  return (
    <div className={cn("font-mono text-sm", matchesSearch && "bg-amber-500/10 rounded")}>
      <div
        className={cn("flex items-center gap-1 py-0.5 px-1 rounded hover:bg-white/5 group cursor-pointer")}
        style={{ paddingLeft: `${depth * 16 + 4}px` }}
        onClick={() => isObject && setExpanded(!expanded)}
      >
        {isObject ? (
          expanded ? <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground" /> : <ChevronRight className="w-3 h-3 shrink-0 text-muted-foreground" />
        ) : <span className="w-3 shrink-0" />}

        {keyName && <span className="json-key">"{keyName}"</span>}
        {keyName && <span className="text-muted-foreground">: </span>}

        {isObject ? (
          <span className="text-muted-foreground">
            {isArray ? `[${childEntries.length}]` : `{${childEntries.length}}`}
          </span>
        ) : (
          <span className={cn(
            typeof value === 'string' && 'json-string',
            typeof value === 'number' && 'json-number',
            typeof value === 'boolean' && 'json-boolean',
            value === null && 'json-null',
          )}>
            {typeof value === 'string' ? `"${value}"` : String(value)}
          </span>
        )}

        <button onClick={(e) => { e.stopPropagation(); handleCopyPath(); }}
          className="ml-auto opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-opacity px-1">
          <Copy className="w-3 h-3" />
        </button>
      </div>

      {isObject && expanded && childEntries.map(([k, v]) => (
        <TreeNode key={k} keyName={isArray ? '' : k} value={v} path={isArray ? `${path}[${k}]` : `${path}.${k}`} depth={depth + 1} searchTerm={searchTerm} />
      ))}
    </div>
  );
}

type ViewMode = 'formatted' | 'tree' | 'typescript' | 'zod' | 'diff';

export default function JsonFormatter() {
  const [input, setInput] = useState('{\n  "name": "Toolify",\n  "version": "2.0.0",\n  "features": ["blob", "gradient", "palette", "shadow", "json"],\n  "premium": true,\n  "stats": {\n    "tools": 5,\n    "users": null\n  }\n}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('formatted');
  const [searchTerm, setSearchTerm] = useState("");
  const [diffInput, setDiffInput] = useState("");
  const [indentSize, setIndentSize] = useState(2);
  const { toast } = useToast();

  const handleFormat = useCallback((minify = false) => {
    if (!input.trim()) { setOutput(""); setError(null); return; }
    try {
      const parsed = JSON.parse(input);
      const formatted = minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indentSize);
      setOutput(formatted);
      setError(null);
      if (!minify) setInput(formatted);
    } catch (e: any) {
      setError(e.message);
    }
  }, [input, indentSize]);

  useEffect(() => { handleFormat(); }, []);

  const parsedJson = useMemo(() => {
    try { return JSON.parse(input); }
    catch { return null; }
  }, [input]);

  const tsTypes = useMemo(() => {
    if (!parsedJson) return '';
    return `interface Root ${jsonToTS(parsedJson)}`;
  }, [parsedJson]);

  const zodSchema = useMemo(() => {
    if (!parsedJson) return '';
    return `import { z } from "zod";\n\nconst schema = ${jsonToZod(parsedJson)};`;
  }, [parsedJson]);

  const diffResult = useMemo(() => {
    if (!diffInput.trim() || !output.trim()) return null;
    try {
      const a = JSON.parse(output);
      const b = JSON.parse(diffInput);
      const aStr = JSON.stringify(a, null, 2).split('\n');
      const bStr = JSON.stringify(b, null, 2).split('\n');
      const maxLen = Math.max(aStr.length, bStr.length);
      const lines: { left: string; right: string; type: 'same' | 'diff' | 'add' | 'remove' }[] = [];
      for (let i = 0; i < maxLen; i++) {
        const l = aStr[i] || '';
        const r = bStr[i] || '';
        if (l === r) lines.push({ left: l, right: r, type: 'same' });
        else if (!l) lines.push({ left: '', right: r, type: 'add' });
        else if (!r) lines.push({ left: l, right: '', type: 'remove' });
        else lines.push({ left: l, right: r, type: 'diff' });
      }
      return lines;
    } catch { return null; }
  }, [output, diffInput]);

  const handleCopy = async () => {
    let text = output;
    if (viewMode === 'typescript') text = tsTypes;
    else if (viewMode === 'zod') text = zodSchema;
    if (!text) return;
    await copyToClipboard(text);
    toast({ title: "Copied!", description: "Copied to clipboard." });
  };

  const handleDownload = () => {
    let content = output, ext = 'json';
    if (viewMode === 'typescript') { content = tsTypes; ext = 'ts'; }
    else if (viewMode === 'zod') { content = zodSchema; ext = 'ts'; }
    downloadFile(content, `output.${ext}`, 'text/plain');
    toast({ description: `Downloaded as .${ext}` });
  };

  const viewModes: { value: ViewMode; label: string; icon: any }[] = [
    { value: 'formatted', label: 'Formatted', icon: Braces },
    { value: 'tree', label: 'Tree', icon: ChevronRight },
    { value: 'typescript', label: 'TypeScript', icon: FileType },
    { value: 'zod', label: 'Zod', icon: FileCode },
    { value: 'diff', label: 'Diff', icon: GitCompareArrows },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <ToolLayout id="json">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 min-h-[600px]">
          <div className="flex flex-col bg-card border border-border/50 rounded-2xl overflow-hidden shadow-lg shadow-black/20">
            <div className="bg-background border-b border-border/50 px-4 py-2.5 flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileCode className="w-4 h-4" /> Input JSON
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setInput("")}>Clear</Button>
                <Button size="sm" variant="outline" className="h-7 text-xs bg-background" onClick={() => handleFormat(true)}>Minify</Button>
                <Button size="sm" className="h-7 text-xs" onClick={() => handleFormat(false)}>Format</Button>
              </div>
            </div>
            <Textarea
              value={input}
              onChange={(e) => { setInput(e.target.value); setError(null); }}
              placeholder="Paste raw JSON here..."
              className="flex-1 resize-none border-0 rounded-none bg-transparent font-mono text-sm p-4 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground/90 min-h-[400px]"
              spellCheck="false"
            />
            <div className="bg-background border-t border-border/50 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Label className="text-xs text-muted-foreground">Indent:</Label>
                <div className="flex gap-1">
                  {[2, 4].map(n => (
                    <button key={n} onClick={() => setIndentSize(n)}
                      className={cn("px-2 py-0.5 rounded text-xs font-medium border transition-all",
                        indentSize === n ? "bg-primary/10 border-primary text-primary" : "bg-background border-border/50 text-muted-foreground"
                      )}>{n}</button>
                  ))}
                </div>
              </div>
              <span className="text-xs text-muted-foreground font-mono">{input.length} chars</span>
            </div>
          </div>

          <div className="flex flex-col bg-card border border-border/50 rounded-2xl overflow-hidden shadow-lg shadow-black/20 relative">
            <div className="bg-background border-b border-border/50 px-4 py-2.5 flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm font-medium">
                {error ? (
                  <span className="text-destructive flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" /> Invalid JSON
                  </span>
                ) : output ? (
                  <span className="text-green-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Valid JSON
                  </span>
                ) : (
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <FileJson className="w-4 h-4" /> Output
                  </span>
                )}
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={handleDownload} disabled={!output && !tsTypes}>
                  <Download className="w-3.5 h-3.5 mr-1" /> File
                </Button>
                <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={handleCopy} disabled={!output && !tsTypes}>
                  <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                </Button>
              </div>
            </div>

            <div className="flex bg-background/50 border-b border-border/50 overflow-x-auto">
              {viewModes.map(vm => (
                <button key={vm.value} onClick={() => setViewMode(vm.value)}
                  className={cn("px-3 py-2 text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1 border-b-2 -mb-px",
                    viewMode === vm.value ? "text-primary border-primary" : "text-muted-foreground border-transparent hover:text-foreground"
                  )}>
                  <vm.icon className="w-3 h-3" /> {vm.label}
                </button>
              ))}
            </div>

            {viewMode === 'tree' && (
              <div className="px-4 py-2 border-b border-border/50 bg-background/30">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search keys or values..."
                    className="h-8 text-xs pl-7 bg-background" />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-auto bg-[#0d1117] p-4 text-sm font-mono leading-relaxed relative min-h-[350px]">
              {error ? (
                <div className="text-destructive whitespace-pre-wrap font-sans bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
                  <div className="font-medium mb-2">Parse Error</div>
                  {error}
                  <div className="mt-3 text-xs text-destructive/70">
                    Common fixes: check for trailing commas, missing quotes, or unescaped characters.
                  </div>
                </div>
              ) : viewMode === 'formatted' ? (
                <pre className="m-0" dangerouslySetInnerHTML={{ __html: syntaxHighlight(output) }} />
              ) : viewMode === 'tree' && parsedJson ? (
                <div className="space-y-0">
                  {typeof parsedJson === 'object' && parsedJson !== null ? (
                    Object.entries(parsedJson).map(([k, v]) => (
                      <TreeNode key={k} keyName={Array.isArray(parsedJson) ? '' : k} value={v} path={Array.isArray(parsedJson) ? `[${k}]` : k} depth={0} searchTerm={searchTerm} />
                    ))
                  ) : (
                    <span className="json-string">"{String(parsedJson)}"</span>
                  )}
                </div>
              ) : viewMode === 'typescript' ? (
                <pre className="m-0 text-cyan-300">{tsTypes}</pre>
              ) : viewMode === 'zod' ? (
                <pre className="m-0 text-green-300">{zodSchema}</pre>
              ) : viewMode === 'diff' ? (
                <div className="space-y-3">
                  <Textarea
                    value={diffInput}
                    onChange={(e) => setDiffInput(e.target.value)}
                    placeholder="Paste second JSON to compare..."
                    className="resize-none border border-border/50 rounded-lg bg-background/30 font-mono text-xs p-3 focus-visible:ring-0 h-32"
                    spellCheck="false"
                  />
                  {diffResult && (
                    <div className="space-y-0 text-xs border border-border/50 rounded-lg overflow-hidden">
                      {diffResult.map((line, i) => (
                        <div key={i} className={cn("flex",
                          line.type === 'same' && 'bg-transparent',
                          line.type === 'diff' && 'bg-amber-500/10',
                          line.type === 'add' && 'bg-green-500/10',
                          line.type === 'remove' && 'bg-red-500/10',
                        )}>
                          <div className="flex-1 px-2 py-0.5 border-r border-border/30">{line.left}</div>
                          <div className="flex-1 px-2 py-0.5">{line.right}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-muted-foreground">Enter valid JSON in the input panel</span>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </div>
  );
}

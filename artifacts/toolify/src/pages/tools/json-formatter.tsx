import { useState, useRef, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard } from "@/lib/utils";
import { Copy, FileJson, CheckCircle2, AlertCircle, FileCode } from "lucide-react";

function syntaxHighlight(json: string) {
  if (!json) return "";
  json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
    let cls = 'json-number';
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        cls = 'json-key';
      } else {
        cls = 'json-string';
      }
    } else if (/true|false/.test(match)) {
      cls = 'json-boolean';
    } else if (/null/.test(match)) {
      cls = 'json-null';
    }
    return '<span class="' + cls + '">' + match + '</span>';
  });
}

export default function JsonFormatter() {
  const [input, setInput] = useState(`{"example": "Paste your JSON here", "active": true, "count": 42}`);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFormat = (minify = false) => {
    if (!input.trim()) {
      setOutput("");
      setError(null);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      const formatted = minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
      setOutput(formatted);
      setError(null);
      if(!minify) setInput(formatted); // auto update input if formatting
    } catch (e: any) {
      setError(e.message);
    }
  };

  // Format on mount
  useEffect(() => { handleFormat(); }, []);

  const handleCopy = async () => {
    if (!output) return;
    await copyToClipboard(output);
    toast({ title: "Copied!", description: "JSON copied to clipboard." });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <ToolLayout id="json">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-300px)] min-h-[600px]">
          
          {/* Editor Side */}
          <div className="flex flex-col bg-card border border-border/50 rounded-2xl overflow-hidden shadow-lg shadow-black/20">
            <div className="bg-background border-b border-border/50 px-4 py-3 flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileCode className="w-4 h-4" /> Input JSON
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="h-8" onClick={() => setInput("")}>Clear</Button>
                <Button size="sm" variant="outline" className="h-8 bg-background" onClick={() => handleFormat(true)}>Minify</Button>
                <Button size="sm" className="h-8" onClick={() => handleFormat(false)}>Format</Button>
              </div>
            </div>
            <Textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste raw JSON here..."
              className="flex-1 resize-none border-0 rounded-none bg-transparent font-mono text-sm p-4 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground/90"
              spellCheck="false"
            />
          </div>

          {/* Viewer Side */}
          <div className="flex flex-col bg-card border border-border/50 rounded-2xl overflow-hidden shadow-lg shadow-black/20 relative">
            <div className="bg-background border-b border-border/50 px-4 py-3 flex justify-between items-center z-10">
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
              <Button size="sm" variant="secondary" className="h-8" onClick={handleCopy} disabled={!output || !!error}>
                <Copy className="w-4 h-4 mr-2" /> Copy Output
              </Button>
            </div>
            
            <div className="flex-1 overflow-auto bg-[#0d1117] p-4 text-sm font-mono leading-relaxed relative">
              {error ? (
                <div className="text-destructive whitespace-pre-wrap font-sans bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
                  {error}
                </div>
              ) : (
                <pre 
                  className="m-0"
                  dangerouslySetInnerHTML={{ __html: syntaxHighlight(output) }}
                />
              )}
            </div>
          </div>

        </div>
      </ToolLayout>
    </div>
  );
}

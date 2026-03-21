import { useState, useCallback, useRef } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Upload, Download, ArrowLeftRight, X } from "lucide-react";

type Mode = "encode" | "decode";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function detectEncoding(text: string): string | null {
  if (/^[A-Za-z0-9+/]+=*$/.test(text.trim()) && text.length % 4 === 0 && text.length > 3) return "base64";
  if (/%[0-9A-Fa-f]{2}/.test(text)) return "url";
  return null;
}

export default function Base64File() {
  const [mode, setMode] = useState<Mode>("encode");
  const [textInput, setTextInput] = useState("");
  const [output, setOutput] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [fileType, setFileType] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setFileName(file.name);
    setFileSize(file.size);
    setFileType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setOutput(result);
      setTextInput("");
      if (file.type.startsWith("image/")) {
        setPreview(result);
      } else {
        setPreview(null);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleTextEncode = useCallback(() => {
    if (!textInput.trim()) return;
    try {
      const encoded = btoa(unescape(encodeURIComponent(textInput)));
      setOutput(encoded);
      setFileName("");
      setPreview(null);
    } catch {
      toast.error("Failed to encode text");
    }
  }, [textInput]);

  const handleTextDecode = useCallback(() => {
    if (!textInput.trim()) return;
    try {
      let input = textInput.trim();
      if (input.includes(",")) input = input.split(",")[1];
      const decoded = decodeURIComponent(escape(atob(input)));
      setOutput(decoded);
      setPreview(null);
    } catch {
      toast.error("Invalid Base64 input");
    }
  }, [textInput]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const clear = () => {
    setTextInput("");
    setOutput("");
    setFileName("");
    setFileSize(0);
    setFileType("");
    setPreview(null);
  };

  const swap = () => {
    setTextInput(output);
    setOutput("");
    setMode(mode === "encode" ? "decode" : "encode");
  };

  const detectedType = textInput ? detectEncoding(textInput) : null;

  return (
    <>
      <Navbar />
      <ToolLayout id="base64-file">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div>
              <Label>MODE</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {(["encode", "decode"] as Mode[]).map(m => (
                  <button key={m} onClick={() => setMode(m)} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            {mode === "encode" && (
              <div
                className={`border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${isDragging ? "border-accent bg-accent/10" : "border-border hover:border-accent"}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Drop file or click to browse</p>
                <input ref={fileRef} type="file" className="hidden" onChange={handleFileInput} />
              </div>
            )}

            {fileName && (
              <div className="border-2 border-border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent">FILE INFO</span>
                  <button onClick={clear} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
                </div>
                <div className="text-xs font-mono space-y-1">
                  <div><span className="text-muted-foreground">NAME:</span> <span className="text-foreground">{fileName}</span></div>
                  <div><span className="text-muted-foreground">SIZE:</span> <span className="text-foreground">{formatBytes(fileSize)}</span></div>
                  <div><span className="text-muted-foreground">TYPE:</span> <span className="text-foreground">{fileType || "unknown"}</span></div>
                  {output && <div><span className="text-muted-foreground">BASE64:</span> <span className="text-foreground">{formatBytes(output.length)}</span></div>}
                </div>
              </div>
            )}

            {detectedType && (
              <div className="border-2 border-accent/30 p-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-accent">DETECTED: {detectedType.toUpperCase()} ENCODING</span>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={swap}><ArrowLeftRight className="w-3 h-3 mr-1" /> SWAP</Button>
              <Button variant="outline" size="sm" onClick={clear}><X className="w-3 h-3 mr-1" /> CLEAR</Button>
            </div>

            {output && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { downloadFile(output, `${fileName || "output"}.txt`, "text/plain"); toast.success("Downloaded"); }}><Download className="w-3 h-3 mr-1" /> DOWNLOAD</Button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="flex-1 flex flex-col">
              <div className="border-b-2 border-border p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{mode === "encode" ? "TEXT INPUT" : "BASE64 INPUT"}</span>
                <Button variant="ghost" size="sm" onClick={mode === "encode" ? handleTextEncode : handleTextDecode}>
                  {mode === "encode" ? "ENCODE TEXT" : "DECODE"}
                </Button>
              </div>
              <textarea
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none min-h-[200px] text-foreground break-all"
                placeholder={mode === "encode" ? "Enter text to encode, or drop a file above..." : "Paste Base64 string to decode..."}
                spellCheck={false}
              />
            </div>

            <div className="flex-1 flex flex-col border-t-2 border-border">
              <div className="border-b-2 border-border p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">OUTPUT</span>
                {output && <span className="text-[10px] font-mono text-muted-foreground">{formatBytes(output.length)}</span>}
              </div>
              {preview ? (
                <div className="flex-1 p-4 flex items-center justify-center">
                  <img src={preview} alt="Preview" className="max-w-full max-h-64 border-2 border-border" />
                </div>
              ) : (
                <div className="flex-1 p-4 font-mono text-sm overflow-auto min-h-[200px] break-all text-foreground/80 select-all">
                  {output || <span className="text-muted-foreground">Output will appear here...</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

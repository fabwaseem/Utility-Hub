import { useState } from "react";
import { Button } from "@/components/ui/button";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Copy, Download, Check, Share2, Code, Braces, FileCode, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

type ExportFormat = {
  label: string;
  value: string;
  language?: string;
};

interface ExportPanelProps {
  formats: ExportFormat[];
  svgContent?: string;
  onShare?: () => void;
  filename?: string;
  className?: string;
}

export function ExportPanel({ formats, svgContent, onShare, filename = "export", className }: ExportPanelProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    const format = formats[activeTab];
    await copyToClipboard(format.value);
    setCopied(true);
    toast({ title: "Copied!", description: `${format.label} copied to clipboard.` });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const format = formats[activeTab];
    const ext = format.label.toLowerCase().includes('json') ? 'json' :
      format.label.toLowerCase().includes('scss') ? 'scss' :
      format.label.toLowerCase().includes('react') ? 'tsx' :
      format.label.toLowerCase().includes('tailwind') ? 'txt' : 'css';
    downloadFile(format.value, `${filename}.${ext}`, 'text/plain');
  };

  const handleDownloadSVG = () => {
    if (svgContent) downloadFile(svgContent, `${filename}.svg`, 'image/svg+xml');
  };

  const tabIcons: Record<string, any> = {
    'CSS': Palette,
    'Tailwind': Code,
    'React': Braces,
    'SCSS': FileCode,
    'JSON': Braces,
    'Inline': Code,
  };

  return (
    <div className={cn("bg-card border border-border/50 rounded-2xl overflow-hidden", className)}>
      <div className="flex items-center border-b border-border/50 overflow-x-auto scrollbar-hide">
        {formats.map((format, i) => {
          const Icon = tabIcons[format.label] || Code;
          return (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={cn(
                "px-4 py-3 text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border-b-2 -mb-px",
                activeTab === i
                  ? "text-primary border-primary bg-primary/5"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:bg-white/5"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {format.label}
            </button>
          );
        })}
      </div>

      <div className="p-4">
        <div className="bg-background/80 rounded-xl p-4 font-mono text-sm border border-border/50 overflow-x-auto max-h-[200px] overflow-y-auto whitespace-pre leading-relaxed text-foreground/80">
          {formats[activeTab]?.value}
        </div>

        <div className="flex items-center justify-between mt-4 gap-3">
          <div className="flex gap-2">
            {onShare && (
              <Button variant="outline" size="sm" onClick={onShare} className="gap-1.5">
                <Share2 className="w-3.5 h-3.5" /> Share
              </Button>
            )}
            {svgContent && (
              <Button variant="outline" size="sm" onClick={handleDownloadSVG} className="gap-1.5">
                <Download className="w-3.5 h-3.5" /> SVG
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
              <Download className="w-3.5 h-3.5" /> File
            </Button>
          </div>
          <Button size="sm" onClick={handleCopy} className="gap-1.5 min-w-[120px]">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied!" : `Copy ${formats[activeTab]?.label}`}
          </Button>
        </div>
      </div>
    </div>
  );
}

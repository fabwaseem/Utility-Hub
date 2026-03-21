import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Star, Trash2, Save, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Preset } from "@/hooks/use-presets";

interface PresetPanelProps<T> {
  presets: Preset<T>[];
  onSave: (name: string) => void;
  onLoad: (data: T) => void;
  onRemove: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  className?: string;
}

export function PresetPanel<T>({ presets, onSave, onLoad, onRemove, onToggleFavorite, className }: PresetPanelProps<T>) {
  const [name, setName] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim());
    setName("");
  };

  const sorted = [...presets].sort((a, b) => {
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
    return b.createdAt - a.createdAt;
  });

  return (
    <div className={cn("space-y-3", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors w-full"
      >
        <FolderOpen className="w-4 h-4" />
        Presets ({presets.length})
      </button>

      {isOpen && (
        <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
          <div className="flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="PRESET NAME..."
              className="h-9 text-xs font-bold uppercase tracking-widest"
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <Button size="sm" variant="outline" onClick={handleSave} disabled={!name.trim()} className="shrink-0 h-9">
              <Save className="w-3.5 h-3.5" />
            </Button>
          </div>

          {sorted.length > 0 && (
            <div className="space-y-0 max-h-[200px] overflow-y-auto border-2 border-border">
              {sorted.map(preset => (
                <div
                  key={preset.id}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-muted group cursor-pointer transition-colors border-b border-border last:border-b-0"
                  onClick={() => onLoad(preset.data)}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(preset.id); }}
                    className="shrink-0"
                  >
                    <Star className={cn("w-3.5 h-3.5", preset.isFavorite ? "fill-accent text-accent" : "text-muted-foreground/50")} />
                  </button>
                  <span className="text-xs font-bold uppercase tracking-wider flex-1 truncate">{preset.name}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemove(preset.id); }}
                    className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

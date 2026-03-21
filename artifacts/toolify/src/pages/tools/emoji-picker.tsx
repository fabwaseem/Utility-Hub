import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Search } from "lucide-react";

interface EmojiEntry {
  emoji: string;
  name: string;
  category: string;
  keywords: string[];
}

const EMOJIS: EmojiEntry[] = [
  { emoji: "😀", name: "Grinning Face", category: "Smileys", keywords: ["happy", "smile"] },
  { emoji: "😂", name: "Face with Tears of Joy", category: "Smileys", keywords: ["laugh", "cry", "funny"] },
  { emoji: "🥲", name: "Smiling Face with Tear", category: "Smileys", keywords: ["happy", "sad"] },
  { emoji: "😍", name: "Heart Eyes", category: "Smileys", keywords: ["love", "heart"] },
  { emoji: "🤔", name: "Thinking Face", category: "Smileys", keywords: ["think", "hmm"] },
  { emoji: "😎", name: "Sunglasses Face", category: "Smileys", keywords: ["cool", "sunglasses"] },
  { emoji: "🥳", name: "Partying Face", category: "Smileys", keywords: ["party", "celebrate"] },
  { emoji: "😤", name: "Face with Steam", category: "Smileys", keywords: ["angry", "frustrated"] },
  { emoji: "🤯", name: "Exploding Head", category: "Smileys", keywords: ["mind", "blown", "shock"] },
  { emoji: "🥺", name: "Pleading Face", category: "Smileys", keywords: ["please", "cute"] },
  { emoji: "😴", name: "Sleeping Face", category: "Smileys", keywords: ["sleep", "zzz"] },
  { emoji: "🤮", name: "Face Vomiting", category: "Smileys", keywords: ["sick", "gross"] },
  { emoji: "👍", name: "Thumbs Up", category: "People", keywords: ["ok", "yes", "approve"] },
  { emoji: "👎", name: "Thumbs Down", category: "People", keywords: ["no", "bad", "dislike"] },
  { emoji: "👋", name: "Waving Hand", category: "People", keywords: ["hello", "bye", "wave"] },
  { emoji: "🤝", name: "Handshake", category: "People", keywords: ["deal", "agree", "shake"] },
  { emoji: "👏", name: "Clapping Hands", category: "People", keywords: ["clap", "bravo"] },
  { emoji: "🙌", name: "Raising Hands", category: "People", keywords: ["celebrate", "hooray"] },
  { emoji: "💪", name: "Flexed Bicep", category: "People", keywords: ["strong", "muscle"] },
  { emoji: "🖤", name: "Black Heart", category: "People", keywords: ["heart", "dark", "love"] },
  { emoji: "🔥", name: "Fire", category: "Nature", keywords: ["hot", "flame", "lit"] },
  { emoji: "⭐", name: "Star", category: "Nature", keywords: ["star", "favorite"] },
  { emoji: "🌈", name: "Rainbow", category: "Nature", keywords: ["rainbow", "colorful"] },
  { emoji: "☀️", name: "Sun", category: "Nature", keywords: ["sun", "sunny", "bright"] },
  { emoji: "🌙", name: "Crescent Moon", category: "Nature", keywords: ["moon", "night"] },
  { emoji: "⚡", name: "Lightning", category: "Nature", keywords: ["zap", "electric", "fast"] },
  { emoji: "💧", name: "Droplet", category: "Nature", keywords: ["water", "rain", "tear"] },
  { emoji: "🌊", name: "Wave", category: "Nature", keywords: ["ocean", "sea", "water"] },
  { emoji: "🍕", name: "Pizza", category: "Food", keywords: ["pizza", "food"] },
  { emoji: "🍔", name: "Hamburger", category: "Food", keywords: ["burger", "food"] },
  { emoji: "☕", name: "Coffee", category: "Food", keywords: ["coffee", "tea", "drink"] },
  { emoji: "🍺", name: "Beer", category: "Food", keywords: ["beer", "drink", "cheers"] },
  { emoji: "🎂", name: "Birthday Cake", category: "Food", keywords: ["cake", "birthday"] },
  { emoji: "🍩", name: "Doughnut", category: "Food", keywords: ["donut", "sweet"] },
  { emoji: "🚀", name: "Rocket", category: "Travel", keywords: ["rocket", "launch", "space"] },
  { emoji: "✈️", name: "Airplane", category: "Travel", keywords: ["plane", "fly", "travel"] },
  { emoji: "🏠", name: "House", category: "Travel", keywords: ["home", "building"] },
  { emoji: "🏔️", name: "Mountain", category: "Travel", keywords: ["mountain", "nature"] },
  { emoji: "🌍", name: "Earth Globe", category: "Travel", keywords: ["world", "earth", "globe"] },
  { emoji: "🗺️", name: "World Map", category: "Travel", keywords: ["map", "world"] },
  { emoji: "⚽", name: "Soccer Ball", category: "Activities", keywords: ["soccer", "football", "sport"] },
  { emoji: "🏀", name: "Basketball", category: "Activities", keywords: ["basketball", "sport"] },
  { emoji: "🎮", name: "Video Game", category: "Activities", keywords: ["game", "gaming", "controller"] },
  { emoji: "🎵", name: "Musical Note", category: "Activities", keywords: ["music", "note", "song"] },
  { emoji: "🎬", name: "Clapper Board", category: "Activities", keywords: ["movie", "film"] },
  { emoji: "🎨", name: "Artist Palette", category: "Activities", keywords: ["art", "paint", "design"] },
  { emoji: "💻", name: "Laptop", category: "Objects", keywords: ["computer", "code", "dev"] },
  { emoji: "📱", name: "Mobile Phone", category: "Objects", keywords: ["phone", "mobile"] },
  { emoji: "⌨️", name: "Keyboard", category: "Objects", keywords: ["keyboard", "type"] },
  { emoji: "🖥️", name: "Desktop", category: "Objects", keywords: ["computer", "monitor", "desktop"] },
  { emoji: "📧", name: "Email", category: "Objects", keywords: ["email", "mail", "letter"] },
  { emoji: "🔑", name: "Key", category: "Objects", keywords: ["key", "lock", "password"] },
  { emoji: "🔒", name: "Lock", category: "Objects", keywords: ["lock", "secure", "private"] },
  { emoji: "📦", name: "Package", category: "Objects", keywords: ["box", "package", "shipping"] },
  { emoji: "⚙️", name: "Gear", category: "Objects", keywords: ["settings", "config", "gear"] },
  { emoji: "🔧", name: "Wrench", category: "Objects", keywords: ["tool", "fix", "wrench"] },
  { emoji: "💡", name: "Light Bulb", category: "Objects", keywords: ["idea", "light", "bulb"] },
  { emoji: "📎", name: "Paperclip", category: "Objects", keywords: ["attach", "clip"] },
  { emoji: "✅", name: "Check Mark", category: "Symbols", keywords: ["check", "done", "yes"] },
  { emoji: "❌", name: "Cross Mark", category: "Symbols", keywords: ["no", "wrong", "error"] },
  { emoji: "⚠️", name: "Warning", category: "Symbols", keywords: ["warning", "caution", "alert"] },
  { emoji: "❤️", name: "Red Heart", category: "Symbols", keywords: ["love", "heart", "red"] },
  { emoji: "💯", name: "100", category: "Symbols", keywords: ["hundred", "perfect", "score"] },
  { emoji: "♻️", name: "Recycle", category: "Symbols", keywords: ["recycle", "green", "eco"] },
  { emoji: "🔄", name: "Counterclockwise", category: "Symbols", keywords: ["refresh", "reload"] },
  { emoji: "➡️", name: "Right Arrow", category: "Symbols", keywords: ["arrow", "right", "next"] },
  { emoji: "⬆️", name: "Up Arrow", category: "Symbols", keywords: ["arrow", "up"] },
  { emoji: "🏁", name: "Checkered Flag", category: "Symbols", keywords: ["finish", "race", "flag"] },
];

const CATEGORIES = ["All", ...Array.from(new Set(EMOJIS.map((e) => e.category)))];

type OutputFormat = "unicode" | "html-entity" | "html-dec" | "shortcode" | "css" | "js-escape";
const OUTPUT_FORMATS: OutputFormat[] = ["unicode", "html-entity", "html-dec", "shortcode", "css", "js-escape"];

function formatEmoji(emoji: string, format: OutputFormat): string {
  const cp = emoji.codePointAt(0);
  if (!cp) return emoji;
  switch (format) {
    case "unicode": return emoji;
    case "html-entity": return `&#x${cp.toString(16).toUpperCase()};`;
    case "html-dec": return `&#${cp};`;
    case "shortcode": return `:${emoji}:`;
    case "css": return `\\${cp.toString(16).toUpperCase()}`;
    case "js-escape": return `\\u{${cp.toString(16)}}`;
    default: return emoji;
  }
}

export default function EmojiPicker() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [format, setFormat] = useState<OutputFormat>("unicode");
  const [selected, setSelected] = useState<EmojiEntry | null>(null);
  const [recent, setRecent] = useState<EmojiEntry[]>([]);
  const [collected, setCollected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return EMOJIS.filter((e) => {
      if (category !== "All" && e.category !== category) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return e.name.toLowerCase().includes(q) || e.keywords.some((k) => k.includes(q)) || e.emoji === q;
    });
  }, [search, category]);

  const pickEmoji = useCallback((entry: EmojiEntry) => {
    setSelected(entry);
    const formatted = formatEmoji(entry.emoji, format);
    copyToClipboard(formatted);
    toast.success(`Copied ${formatted}`);
    setRecent((prev) => [entry, ...prev.filter((e) => e.emoji !== entry.emoji)].slice(0, 12));
    setCollected((prev) => [...prev, entry.emoji]);
  }, [format]);

  return (
    <>
      <Navbar />
      <ToolLayout id="emoji-picker">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>SEARCH</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-muted border-2 border-border pl-7 pr-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder="Search emoji or keyword..." />
              </div>
            </div>

            <div>
              <Label>CATEGORY</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {CATEGORIES.map((c) => (
                  <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${category === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>COPY FORMAT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {OUTPUT_FORMATS.map((f) => (
                  <button key={f} onClick={() => setFormat(f)} aria-pressed={format === f} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f.replace("-", " ")}</button>
                ))}
              </div>
            </div>

            {selected && (
              <div>
                <Label>SELECTED</Label>
                <div className="border-2 border-accent p-3 mt-1">
                  <div className="text-4xl text-center mb-2">{selected.emoji}</div>
                  <p className="text-center text-[10px] font-bold uppercase tracking-widest text-foreground">{selected.name}</p>
                  <p className="text-center text-[8px] text-muted-foreground mt-1">{selected.category} • {selected.keywords.join(", ")}</p>
                  <div className="mt-2 space-y-1">
                    {OUTPUT_FORMATS.map((f) => (
                      <div key={f} className="flex items-center justify-between text-[9px] font-mono">
                        <span className="text-muted-foreground uppercase">{f}</span>
                        <button onClick={() => { copyToClipboard(formatEmoji(selected.emoji, f)); toast.success("Copied"); }} className="text-foreground hover:text-accent transition-colors">{formatEmoji(selected.emoji, f)}</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {recent.length > 0 && (
              <div>
                <Label>RECENTLY USED</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {recent.map((e) => (
                    <button key={e.emoji} onClick={() => pickEmoji(e)} className="border-2 border-border w-8 h-8 flex items-center justify-center text-lg hover:border-accent transition-colors" title={e.name}>{e.emoji}</button>
                  ))}
                </div>
              </div>
            )}

            {collected.length > 0 && (
              <div>
                <Label>COLLECTED — {collected.length}</Label>
                <div className="flex items-center gap-1 mt-1">
                  <div className="flex-1 bg-muted border-2 border-border px-2 py-1.5 text-sm truncate">{collected.join("")}</div>
                  <Button variant="outline" size="sm" onClick={() => { copyToClipboard(collected.join("")); toast.success("Collection copied"); }}><Copy className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => setCollected([])}><RotateCcw className="w-3 h-3" /></Button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>EMOJIS — {filtered.length} RESULTS</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{EMOJIS.length} TOTAL</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto p-2">
              <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 gap-1">
                {filtered.map((e) => (
                  <button key={e.emoji} onClick={() => pickEmoji(e)} className="border-2 border-border aspect-square flex items-center justify-center text-xl hover:border-accent hover:bg-accent/10 transition-colors" title={`${e.name}\n${e.keywords.join(", ")}`}>
                    {e.emoji}
                  </button>
                ))}
              </div>
              {filtered.length === 0 && (
                <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-12">NO EMOJIS FOUND</p>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

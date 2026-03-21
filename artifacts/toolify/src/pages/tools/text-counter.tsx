import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const AVG_WPM_READ = 238;
const AVG_WPM_SPEAK = 150;

function fleschKincaid(text: string): { readingEase: number; gradeLevel: number } {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0 || sentences.length === 0) return { readingEase: 0, gradeLevel: 0 };

  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const avgSentLen = words.length / sentences.length;
  const avgSyllPerWord = syllables / words.length;

  const readingEase = Math.max(0, Math.min(100, 206.835 - 1.015 * avgSentLen - 84.6 * avgSyllPerWord));
  const gradeLevel = Math.max(0, 0.39 * avgSentLen + 11.8 * avgSyllPerWord - 15.59);

  return { readingEase: Math.round(readingEase * 10) / 10, gradeLevel: Math.round(gradeLevel * 10) / 10 };
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  let count = 0;
  const vowels = "aeiouy";
  let prevVowel = false;
  for (const c of w) {
    const isVowel = vowels.includes(c);
    if (isVowel && !prevVowel) count++;
    prevVowel = isVowel;
  }
  if (w.endsWith("e") && count > 1) count--;
  return Math.max(1, count);
}

function readabilityLabel(score: number): string {
  if (score >= 90) return "Very Easy";
  if (score >= 80) return "Easy";
  if (score >= 70) return "Fairly Easy";
  if (score >= 60) return "Standard";
  if (score >= 50) return "Fairly Difficult";
  if (score >= 30) return "Difficult";
  return "Very Difficult";
}

function readabilityColor(score: number): string {
  if (score >= 70) return "text-green-400";
  if (score >= 50) return "text-amber-400";
  return "text-red-400";
}

const PRESETS = [
  { name: "SHORT", text: "Hello world. This is a test." },
  { name: "LOREM", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur." },
  { name: "TECH BLOG", text: "React 19 introduces a new compiler that automatically optimizes re-renders. The compiler analyzes component dependencies and memoizes values without requiring useMemo or useCallback hooks. This significantly reduces boilerplate code while improving performance. Server components enable streaming HTML from the server, reducing time to first contentful paint. The new use() hook simplifies data fetching patterns." },
  { name: "LEGAL", text: "Notwithstanding the foregoing provisions herein, the party of the first part shall indemnify and hold harmless the party of the second part from any and all claims, damages, losses, costs, and expenses, including but not limited to reasonable attorneys' fees, arising out of or in connection with any breach of this agreement or any negligent or wrongful act or omission of the indemnifying party." },
  { name: "ACADEMIC", text: "The methodology employed in this study utilizes a mixed-methods approach, incorporating both quantitative and qualitative data collection instruments. Statistical analysis was performed using multivariate regression models to examine the relationship between independent and dependent variables. The findings suggest a statistically significant correlation between socioeconomic factors and educational outcomes." },
  { name: "MARKETING", text: "Supercharge your workflow with our all-in-one platform! Join 10,000+ developers who save 5 hours every week. No credit card required. Start your free trial today and see the difference. Loved by teams at top companies worldwide." },
  { name: "CODE DOCS", text: "The useState hook returns a stateful value and a function to update it. During the initial render, the returned state matches the value passed as the first argument. The setState function is used to update the state. It accepts a new state value and enqueues a re-render of the component." },
  { name: "SPEECH", text: "Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure." },
];

export default function TextCounter() {
  const [text, setText] = useState(PRESETS[1].text);

  const stats = useMemo(() => {
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, "").length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
    const lines = text.split("\n").length;
    const bytes = new Blob([text]).size;
    const readTime = Math.max(1, Math.ceil(words / AVG_WPM_READ));
    const speakTime = Math.max(1, Math.ceil(words / AVG_WPM_SPEAK));
    const avgWordLen = words > 0 ? (charsNoSpace / words).toFixed(1) : "0";
    const avgSentLen = sentences > 0 ? (words / sentences).toFixed(1) : "0";
    const { readingEase, gradeLevel } = fleschKincaid(text);
    const syllables = text.trim().split(/\s+/).filter(Boolean).reduce((s, w) => s + countSyllables(w), 0);

    return { chars, charsNoSpace, words, sentences, paragraphs, lines, bytes, readTime, speakTime, avgWordLen, avgSentLen, readingEase, gradeLevel, syllables };
  }, [text]);

  const topKeywords = useMemo(() => {
    const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 3);
    const freq: Record<string, number> = {};
    for (const w of words) freq[w] = (freq[w] || 0) + 1;
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([word, count]) => ({ word, count, density: ((count / Math.max(1, words.length)) * 100).toFixed(1) }));
  }, [text]);

  const StatCard = ({ label, value, sub }: { label: string; value: string | number; sub?: string }) => (
    <div className="border-2 border-border p-2 text-center">
      <div className="text-lg font-bold text-accent font-mono">{value}</div>
      <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">{label}</div>
      {sub && <div className="text-[7px] text-muted-foreground/70">{sub}</div>}
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="text-counter">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>TEXT INPUT</Label>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setText(p.text)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { const report = `Characters: ${stats.chars}\nWords: ${stats.words}\nSentences: ${stats.sentences}\nReading Time: ${stats.readTime} min\nReadability: ${stats.readingEase} (${readabilityLabel(stats.readingEase)})\nGrade Level: ${stats.gradeLevel}`; copyToClipboard(report); toast.success("Report copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY REPORT</Button>
              <Button variant="outline" onClick={() => setText("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col overflow-y-auto">
            <Label className="mb-2">TEXT ANALYTICS</Label>

            <div className="grid grid-cols-4 gap-1 mb-4">
              <StatCard label="CHARACTERS" value={stats.chars} />
              <StatCard label="NO SPACES" value={stats.charsNoSpace} />
              <StatCard label="WORDS" value={stats.words} />
              <StatCard label="SENTENCES" value={stats.sentences} />
              <StatCard label="PARAGRAPHS" value={stats.paragraphs} />
              <StatCard label="LINES" value={stats.lines} />
              <StatCard label="SYLLABLES" value={stats.syllables} />
              <StatCard label="BYTES" value={stats.bytes} />
            </div>

            <div className="grid grid-cols-2 gap-1 mb-4">
              <StatCard label="READING TIME" value={`${stats.readTime} min`} sub={`@ ${AVG_WPM_READ} WPM`} />
              <StatCard label="SPEAKING TIME" value={`${stats.speakTime} min`} sub={`@ ${AVG_WPM_SPEAK} WPM`} />
              <StatCard label="AVG WORD LENGTH" value={stats.avgWordLen} sub="CHARACTERS" />
              <StatCard label="AVG SENTENCE" value={stats.avgSentLen} sub="WORDS" />
            </div>

            <div className="border-2 border-border p-3 mb-4">
              <div className="flex items-center justify-between mb-2">
                <Label>READABILITY</Label>
                <span className={`text-sm font-bold font-mono ${readabilityColor(stats.readingEase)}`}>{stats.readingEase}</span>
              </div>
              <div className="bg-muted h-4 border-2 border-border overflow-hidden mb-1">
                <div className={`h-full transition-all ${stats.readingEase >= 70 ? "bg-green-500" : stats.readingEase >= 50 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${stats.readingEase}%` }} />
              </div>
              <div className="flex justify-between text-[8px] font-mono text-muted-foreground">
                <span>{readabilityLabel(stats.readingEase)}</span>
                <span>GRADE LEVEL: {stats.gradeLevel}</span>
              </div>
            </div>

            <Label className="mb-1">KEYWORD DENSITY — TOP {topKeywords.length}</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              {topKeywords.length === 0 ? (
                <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-8">ENTER MORE TEXT</p>
              ) : (
                <div className="divide-y divide-border">
                  {topKeywords.map((k, i) => (
                    <div key={k.word} className="flex items-center px-3 py-1.5">
                      <span className="text-[9px] font-mono text-accent w-6">{i + 1}.</span>
                      <span className="text-xs font-mono text-foreground flex-1">{k.word}</span>
                      <span className="text-[9px] font-mono text-muted-foreground mr-3">×{k.count}</span>
                      <div className="w-20 bg-muted h-2 border border-border overflow-hidden">
                        <div className="h-full bg-accent" style={{ width: `${Math.min(100, parseFloat(k.density) * 10)}%` }} />
                      </div>
                      <span className="text-[8px] font-mono text-muted-foreground ml-1 w-10 text-right">{k.density}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

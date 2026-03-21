import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type CommitType = "feat" | "fix" | "docs" | "style" | "refactor" | "perf" | "test" | "build" | "ci" | "chore" | "revert";

const COMMIT_TYPES: { type: CommitType; emoji: string; description: string }[] = [
  { type: "feat", emoji: "✨", description: "A new feature" },
  { type: "fix", emoji: "🐛", description: "A bug fix" },
  { type: "docs", emoji: "📝", description: "Documentation only" },
  { type: "style", emoji: "💄", description: "Code style (formatting)" },
  { type: "refactor", emoji: "♻️", description: "Code refactoring" },
  { type: "perf", emoji: "⚡", description: "Performance improvement" },
  { type: "test", emoji: "✅", description: "Adding/fixing tests" },
  { type: "build", emoji: "📦", description: "Build system changes" },
  { type: "ci", emoji: "👷", description: "CI configuration" },
  { type: "chore", emoji: "🔧", description: "Other changes" },
  { type: "revert", emoji: "⏪", description: "Revert a commit" },
];

const SCOPES = ["auth", "api", "ui", "db", "config", "deps", "core", "utils", "tests", "docs", "ci", "build"];

const PRESETS = [
  { name: "NEW FEATURE", type: "feat" as CommitType, scope: "ui", description: "add user profile settings page", body: "Implements the user profile settings page with avatar upload,\nbio editing, and notification preferences.", footer: "", breaking: false, useEmoji: false },
  { name: "BUG FIX", type: "fix" as CommitType, scope: "auth", description: "resolve token refresh race condition", body: "Fixed a race condition where concurrent API calls could\ntrigger multiple token refresh requests.", footer: "Closes #142", breaking: false, useEmoji: false },
  { name: "BREAKING", type: "feat" as CommitType, scope: "api", description: "change authentication to JWT", body: "Migrated from session-based auth to JWT tokens.\nAll API endpoints now require Bearer token.", footer: "Closes #89", breaking: true, useEmoji: false },
  { name: "DOCS UPDATE", type: "docs" as CommitType, scope: "api", description: "update API endpoint documentation", body: "Added examples for all REST endpoints.\nIncluded error response schemas.", footer: "", breaking: false, useEmoji: false },
  { name: "PERFORMANCE", type: "perf" as CommitType, scope: "db", description: "add database query caching", body: "Implemented Redis caching for frequently accessed queries.\nReduces average response time by 60%.", footer: "", breaking: false, useEmoji: false },
  { name: "REFACTOR", type: "refactor" as CommitType, scope: "core", description: "extract validation into shared module", body: "Moved input validation logic from controllers into\na shared validation module for better reusability.", footer: "", breaking: false, useEmoji: false },
  { name: "DEPS UPDATE", type: "build" as CommitType, scope: "deps", description: "upgrade React to v19", body: "Upgraded React from v18 to v19.\nUpdated all affected components.", footer: "", breaking: false, useEmoji: false },
  { name: "TEST", type: "test" as CommitType, scope: "auth", description: "add unit tests for login flow", body: "Added comprehensive unit tests covering login,\nlogout, and token refresh scenarios.", footer: "", breaking: false, useEmoji: false },
  { name: "CI", type: "ci" as CommitType, scope: "ci", description: "add GitHub Actions workflow", body: "Added CI pipeline with lint, test, and build steps.", footer: "", breaking: false, useEmoji: false },
  { name: "CHORE", type: "chore" as CommitType, scope: "config", description: "update ESLint configuration", body: "", footer: "", breaking: false, useEmoji: false },
  { name: "HOTFIX", type: "fix" as CommitType, scope: "api", description: "patch critical XSS vulnerability", body: "Sanitized all user input in API responses.\nAdded Content-Security-Policy headers.", footer: "Fixes CVE-2024-1234", breaking: false, useEmoji: false },
  { name: "REVERT", type: "revert" as CommitType, scope: "", description: "revert: add user profile settings page", body: 'This reverts commit abc123def456.', footer: "", breaking: false, useEmoji: false },
];

export default function CommitMessage() {
  const [type, setType] = useState<CommitType>("feat");
  const [scope, setScope] = useState("");
  const [customScope, setCustomScope] = useState("");
  const [description, setDescription] = useState("add dark mode support");
  const [body, setBody] = useState("");
  const [footer, setFooter] = useState("");
  const [breaking, setBreaking] = useState(false);
  const [breakingDesc, setBreakingDesc] = useState("");
  const [useEmoji, setUseEmoji] = useState(false);
  const [issueRef, setIssueRef] = useState("");

  const activeScope = customScope || scope;
  const typeInfo = COMMIT_TYPES.find((t) => t.type === type);

  const message = useMemo(() => {
    const emoji = useEmoji && typeInfo ? typeInfo.emoji + " " : "";
    const scopePart = activeScope ? `(${activeScope})` : "";
    const breakingMark = breaking ? "!" : "";
    const header = `${emoji}${type}${scopePart}${breakingMark}: ${description}`;

    const parts: string[] = [header];
    if (body) parts.push("", body);
    if (breaking && breakingDesc) parts.push("", `BREAKING CHANGE: ${breakingDesc}`);
    if (issueRef) parts.push("", issueRef);
    if (footer && footer !== issueRef) parts.push("", footer);

    return parts.join("\n");
  }, [type, activeScope, description, body, footer, breaking, breakingDesc, useEmoji, typeInfo, issueRef]);

  const stats = useMemo(() => ({
    headerLen: message.split("\n")[0].length,
    lines: message.split("\n").length,
    bytes: new Blob([message]).size,
    isValid: description.length > 0 && message.split("\n")[0].length <= 100,
  }), [message, description]);

  const applyPreset = (p: typeof PRESETS[0]) => {
    setType(p.type);
    setScope(p.scope);
    setCustomScope("");
    setDescription(p.description);
    setBody(p.body);
    setFooter(p.footer);
    setBreaking(p.breaking);
    setUseEmoji(p.useEmoji);
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="commit-message">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>TYPE</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {COMMIT_TYPES.map((t) => (
                  <button key={t.type} onClick={() => setType(t.type)} aria-pressed={type === t.type} className={`border-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${type === t.type ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t.type}</button>
                ))}
              </div>
              {typeInfo && <p className="text-[9px] text-muted-foreground mt-1">{typeInfo.description}</p>}
            </div>

            <div>
              <Label>SCOPE</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                <button onClick={() => { setScope(""); setCustomScope(""); }} aria-pressed={!activeScope} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${!activeScope ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>NONE</button>
                {SCOPES.map((s) => (
                  <button key={s} onClick={() => { setScope(s); setCustomScope(""); }} aria-pressed={scope === s && !customScope} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${scope === s && !customScope ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
              <input value={customScope} onChange={(e) => setCustomScope(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="Custom scope..." />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>DESCRIPTION</Label>
                <span className={`text-[8px] font-mono ${stats.headerLen > 100 ? "text-red-400" : stats.headerLen > 72 ? "text-amber-400" : "text-muted-foreground"}`}>{stats.headerLen}/100</span>
              </div>
              <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="short imperative description" spellCheck={false} />
            </div>

            <div>
              <Label>BODY (OPTIONAL)</Label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" placeholder="Detailed explanation of the change..." spellCheck={false} />
            </div>

            <div>
              <Label>OPTIONS</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setBreaking(!breaking)} aria-pressed={breaking} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${breaking ? "bg-red-500 text-white border-red-500" : "border-border text-muted-foreground hover:border-accent"}`}>BREAKING CHANGE</button>
                <button onClick={() => setUseEmoji(!useEmoji)} aria-pressed={useEmoji} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${useEmoji ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>EMOJI PREFIX</button>
              </div>
              {breaking && (
                <input value={breakingDesc} onChange={(e) => setBreakingDesc(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="Breaking change description..." />
              )}
            </div>

            <div>
              <Label>ISSUE REFERENCE</Label>
              <input value={issueRef} onChange={(e) => setIssueRef(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="Closes #123, Fixes #456" />
            </div>

            <div>
              <Label>FOOTER (OPTIONAL)</Label>
              <input value={footer} onChange={(e) => setFooter(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="Co-authored-by: Name <email>" />
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(message); toast.success("Commit message copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY MESSAGE</Button>
              <Button variant="outline" onClick={() => { setDescription(""); setBody(""); setFooter(""); setBreaking(false); setIssueRef(""); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>COMMIT MESSAGE</Label>
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-bold ${stats.isValid ? "text-green-400" : "text-red-400"}`}>{stats.isValid ? "VALID" : "INVALID"}</span>
                <span className="text-[9px] font-mono text-muted-foreground">{stats.lines} LINES • {stats.bytes} B</span>
              </div>
            </div>
            <div className="border-2 border-border p-4 mb-4">
              <pre className="text-sm font-mono text-foreground whitespace-pre-wrap leading-relaxed">{message}</pre>
            </div>

            <Label className="mb-1">GIT COMMAND</Label>
            <button onClick={() => { copyToClipboard(`git commit -m "${message.replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`); toast.success("Command copied"); }} className="border-2 border-border p-3 hover:border-accent transition-colors text-left mb-4">
              <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">git commit -m &quot;{message.split("\n")[0]}&quot;{message.split("\n").length > 1 ? " ..." : ""}</pre>
            </button>

            <Label className="mb-1">CONVENTIONAL COMMIT FORMAT</Label>
            <div className="border-2 border-border p-3">
              <pre className="text-[9px] font-mono text-muted-foreground leading-relaxed">{`<type>[optional scope]: <description>

[optional body]

[optional footer(s)]`}</pre>
            </div>

            <div className="grid grid-cols-4 gap-1 mt-4">
              <div className="border-2 border-border p-2 text-center">
                <div className={`text-sm font-bold font-mono ${stats.headerLen > 100 ? "text-red-400" : stats.headerLen > 72 ? "text-amber-400" : "text-green-400"}`}>{stats.headerLen}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">HEADER LEN</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{stats.lines}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">LINES</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-sm font-bold text-accent font-mono">{type.toUpperCase()}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">TYPE</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className={`text-sm font-bold font-mono ${breaking ? "text-red-400" : "text-green-400"}`}>{breaking ? "YES" : "NO"}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">BREAKING</div>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}

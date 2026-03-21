import { useState, useEffect } from 'react';

export interface ToolMeta {
  id: string;
  name: string;
  path: string;
  icon: string;
  category: 'Design' | 'Dev' | 'AI';
  description: string;
}

const STORAGE_KEY = 'toolify-recent';

export function useRecentTools() {
  const [recent, setRecent] = useState<ToolMeta[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecent(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load recent tools", e);
    }
  }, []);

  const addRecentTool = (tool: ToolMeta) => {
    setRecent(prev => {
      const filtered = prev.filter(t => t.id !== tool.id);
      const newRecent = [tool, ...filtered].slice(0, 5);
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecent));
      } catch (e) {
        console.error("Failed to save recent tools", e);
      }
      
      return newRecent;
    });
  };

  return { recent, addRecentTool };
}

export const TOOLS_CATALOG: ToolMeta[] = [
  { id: 'blob', name: 'Blob Generator', path: '/tools/blob-generator', icon: 'Wand2', category: 'Design', description: 'Generate organic SVG blob shapes' },
  { id: 'gradient', name: 'Gradient Generator', path: '/tools/gradient-generator', icon: 'Palette', category: 'Design', description: 'Create beautiful CSS gradients' },
  { id: 'palette', name: 'Color Palette', path: '/tools/color-palette', icon: 'Layers', category: 'Design', description: 'Generate harmonious color palettes' },
  { id: 'shadow', name: 'Box Shadow', path: '/tools/box-shadow', icon: 'Box', category: 'Design', description: 'Craft perfect CSS box shadows' },
  { id: 'json', name: 'JSON Formatter', path: '/tools/json-formatter', icon: 'Code', category: 'Dev', description: 'Format and validate JSON instantly' },
  { id: 'text-effect', name: 'Text Effects', path: '/tools/text-effects', icon: 'Type', category: 'Design', description: 'Stroke, gradient & animated text effects' },
  { id: 'glassmorphism', name: 'Glassmorphism', path: '/tools/glassmorphism', icon: 'Glasses', category: 'Design', description: 'Generate glass-style UI effects' },
  { id: 'spacing', name: 'Spacing & Layout', path: '/tools/spacing', icon: 'LayoutGrid', category: 'Dev', description: 'Visualize padding, margin & flex layouts' },
  { id: 'svg-shapes', name: 'SVG Shapes', path: '/tools/svg-shapes', icon: 'Pentagon', category: 'Design', description: 'Generate waves, curves & dividers' },
  { id: 'hash-encode', name: 'Hash & Encode', path: '/tools/hash-encode', icon: 'Lock', category: 'Dev', description: 'Base64, URL, HTML encoding & SHA hashing' },
  { id: 'clip-path', name: 'Clip-Path Editor', path: '/tools/clip-path', icon: 'Scissors', category: 'Design', description: 'Visual CSS clip-path polygon editor' },
  { id: 'flexbox', name: 'Flexbox Playground', path: '/tools/flexbox', icon: 'Columns', category: 'Dev', description: 'Interactive flexbox layout builder' },
  { id: 'border-radius', name: 'Border Radius', path: '/tools/border-radius', icon: 'Square', category: 'Design', description: 'Advanced border-radius & organic shapes' },
  { id: 'regex', name: 'Regex Tester', path: '/tools/regex', icon: 'Search', category: 'Dev', description: 'Live regex testing with match highlights' },
  { id: 'jwt', name: 'JWT Decoder', path: '/tools/jwt', icon: 'Key', category: 'Dev', description: 'Decode & inspect JWT tokens instantly' },
  { id: 'css-filters', name: 'CSS Filters', path: '/tools/css-filters', icon: 'SlidersHorizontal', category: 'Design', description: 'Visual CSS filter effects generator' },
  { id: 'unit-converter', name: 'Unit Converter', path: '/tools/unit-converter', icon: 'ArrowLeftRight', category: 'Dev', description: 'Smart px/rem/em & unit conversions' },
  { id: 'markdown', name: 'Markdown Preview', path: '/tools/markdown', icon: 'FileText', category: 'Dev', description: 'Live markdown editor with preview' },
  { id: 'uuid', name: 'UUID Generator', path: '/tools/uuid', icon: 'Fingerprint', category: 'Dev', description: 'Generate UUID v4, Nano ID & custom IDs' },
  { id: 'base64-file', name: 'Base64 File', path: '/tools/base64-file', icon: 'FileUp', category: 'Dev', description: 'File to Base64 with drag & drop' },
];

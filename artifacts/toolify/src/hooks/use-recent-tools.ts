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
];

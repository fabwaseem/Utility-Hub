import { useState, useEffect, useCallback } from 'react';

export interface Preset<T> {
  id: string;
  name: string;
  data: T;
  createdAt: number;
  isFavorite: boolean;
}

export function usePresets<T>(toolId: string) {
  const storageKey = `toolify-presets-${toolId}`;
  const [presets, setPresets] = useState<Preset<T>[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) setPresets(JSON.parse(stored));
    } catch {}
  }, [storageKey]);

  const save = (presetList: Preset<T>[]) => {
    setPresets(presetList);
    try { localStorage.setItem(storageKey, JSON.stringify(presetList)); } catch {}
  };

  const addPreset = useCallback((name: string, data: T) => {
    const preset: Preset<T> = {
      id: Date.now().toString(36),
      name,
      data,
      createdAt: Date.now(),
      isFavorite: false,
    };
    save([preset, ...presets]);
    return preset;
  }, [presets, storageKey]);

  const removePreset = useCallback((id: string) => {
    save(presets.filter(p => p.id !== id));
  }, [presets, storageKey]);

  const toggleFavorite = useCallback((id: string) => {
    save(presets.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
  }, [presets, storageKey]);

  return { presets, addPreset, removePreset, toggleFavorite };
}

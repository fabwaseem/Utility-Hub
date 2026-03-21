import { useEffect, useCallback } from 'react';
import { encodeState, decodeState } from '@/lib/utils';

export function useUrlState<T>(state: T, setState: (s: T) => void) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('s');
    if (encoded) {
      const decoded = decodeState(encoded);
      if (decoded) setState(decoded as T);
    }
  }, []);

  const updateUrl = useCallback((newState: T) => {
    const encoded = encodeState(newState as Record<string, any>);
    const url = new URL(window.location.href);
    url.searchParams.set('s', encoded);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const getShareUrl = useCallback(() => {
    const encoded = encodeState(state as Record<string, any>);
    const url = new URL(window.location.href);
    url.searchParams.set('s', encoded);
    return url.toString();
  }, [state]);

  return { updateUrl, getShareUrl };
}

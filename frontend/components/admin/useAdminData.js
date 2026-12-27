'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';

/** Loads admin API data and exposes loading / error / reload for explicit UI states. */
export function useAdminData(path, query) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const key = JSON.stringify([path, query]);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      setState({ data: await adminFetch(path, { query }), error: null, loading: false });
    } catch (error) {
      setState({ data: null, error, loading: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => { load(); }, [load]);

  return { ...state, reload: load };
}

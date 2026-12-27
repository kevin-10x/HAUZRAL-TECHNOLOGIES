import { useCallback, useEffect, useState } from "react";

let memoryCache = null;

export function useGitHubRepos() {
  const [data, setData] = useState(memoryCache);
  const [loading, setLoading] = useState(!memoryCache);
  const [error, setError] = useState("");

  const load = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError("");
    try {
      const url = forceRefresh ? "/api/github/repos?refresh=1" : "/api/github/repos";
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Sync unavailable (${response.status})`);
      }
      const payload = await response.json();
      memoryCache = payload;
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sync GitHub metrics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!memoryCache) {
      load(false);
    }
  }, [load]);

  return {
    data,
    repos: data?.repos || [],
    loading,
    error,
    refresh: () => load(true),
  };
}

import { useState, useCallback } from "react";

export function useCollections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetch_ = useCallback(async (chain = "all", limit = 20) => {
    setLoading(true);
    setError("");
    setCollections([]);
    try {
      const res = await fetch(`/api/collections?chain=${chain}&limit=${limit}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      setCollections(data.collections || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { collections, loading, error, fetch: fetch_ };
}

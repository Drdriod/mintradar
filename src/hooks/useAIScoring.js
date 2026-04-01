import { useState, useCallback } from "react";

export function useAIScoring() {
  const [scores, setScores] = useState({});
  const [scoring, setScoring] = useState(false);

  const score = useCallback(async (collections) => {
    if (!collections.length) return;
    setScoring(true);
    try {
      const summary = collections.map(c => ({
        slug: c.collection,
        name: c.name,
        chain: c.contracts?.[0]?.chain || "unknown",
        supply: c.total_supply,
        floor: c.stats?.floor_price ?? null,
        description: (c.description || "").slice(0, 100),
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are an NFT alpha analyst. Score each collection for free mint likelihood and hype.
Return ONLY a raw JSON array, zero extra text, no markdown fences.
Each item: { slug, freeMintScore (0-100), hypeScore (0-100), signal ("🟢 Free"|"🟡 Low Cost"|"🔴 Paid"|"⚪ Unknown"), tip (max 10 words) }`,
          messages: [{ role: "user", content: JSON.stringify(summary) }],
        }),
      });

      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "[]";
      const list = JSON.parse(text.replace(/```json|```/g, "").trim());
      const map = {};
      list.forEach(s => { if (s.slug) map[s.slug] = s; });
      setScores(map);
    } catch (e) {
      console.error("AI scoring failed:", e);
    } finally {
      setScoring(false);
    }
  }, []);

  return { scores, scoring, score };
}

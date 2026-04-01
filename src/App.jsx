import React, { useState, useEffect, useCallback } from "react";
import "./index.css";
import { useCollections } from "./hooks/useCollections";
import { useAIScoring } from "./hooks/useAIScoring";
import CollectionCard from "./components/CollectionCard";
import AIChat from "./components/AIChat";
import Toast from "./components/Toast";

const CHAINS = [
  { id: "all", label: "ALL" },
  { id: "base", label: "BASE" },
  { id: "ethereum", label: "ETH" },
  { id: "solana", label: "SOL" },
  { id: "matic", label: "MATIC" },
  { id: "arbitrum", label: "ARB" },
];

export default function App() {
  const [chain, setChain] = useState("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [watchlist, setWatchlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mintradar_watch") || "[]"); } catch { return []; }
  });
  const [showAI, setShowAI] = useState(false);
  const [toast, setToast] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const { collections, loading, error, fetch: loadCollections } = useCollections();
  const { scores, scoring, score } = useAIScoring();

  const refresh = useCallback(() => {
    loadCollections(chain, 20);
  }, [chain, loadCollections]);

  // Load on chain change
  useEffect(() => { refresh(); }, [chain]);

  // Score after collections load
  useEffect(() => {
    if (collections.length > 0) score(collections);
  }, [collections]);

  // Auto-refresh every 5 min if enabled
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(refresh, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [autoRefresh, refresh]);

  const handleWatch = useCallback((col) => {
    setWatchlist(prev => {
      const exists = prev.find(w => w.collection === col.collection);
      const next = exists ? prev.filter(w => w.collection !== col.collection) : [...prev, col];
      try { localStorage.setItem("mintradar_watch", JSON.stringify(next)); } catch {}
      setToast(exists ? `Removed ${col.name}` : `🔔 Watching ${col.name}`);
      return next;
    });
  }, []);

  const filtered = collections.filter(c => {
    if (!freeOnly) return true;
    const s = scores[c.collection];
    return s && s.freeMintScore >= 65;
  });

  const freeCount = Object.values(scores).filter(s => s.freeMintScore >= 65).length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", maxWidth: 500, margin: "0 auto" }}>

      {/* ── HEADER ── */}
      <header style={{
        padding: "18px 18px 10px",
        background: "linear-gradient(180deg, var(--surface) 0%, transparent 100%)",
        position: "sticky", top: 0, zIndex: 50,
        backdropFilter: "blur(24px)", borderBottom: "1px solid var(--border)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 22, lineHeight: 1 }}>
              MINT<span style={{ color: "var(--green)" }}>RADAR</span>
            </h1>
            <p style={{ fontSize: 9, color: "var(--dim)", marginTop: 3 }}>
              {loading ? "⟳ Fetching OpenSea..." : scoring ? "🧠 AI scoring..." : `${filtered.length} collections · ${freeCount} free likely`}
            </p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={refresh} title="Refresh" style={{
              background: "var(--border)", border: "1px solid var(--border2)",
              color: "var(--muted)", padding: "7px 10px", borderRadius: 10, fontSize: 13, cursor: "pointer"
            }}>↺</button>
            <button onClick={() => { setAutoRefresh(a => !a); setToast(autoRefresh ? "Auto-refresh OFF" : "Auto-refresh ON (5 min)"); }} style={{
              background: autoRefresh ? "#00c89620" : "var(--border)",
              border: `1px solid ${autoRefresh ? "#00c89650" : "var(--border2)"}`,
              color: autoRefresh ? "var(--green)" : "var(--muted)",
              padding: "7px 10px", borderRadius: 10, fontSize: 10, cursor: "pointer", fontFamily: "'DM Mono'"
            }}>AUTO</button>
            <button onClick={() => setShowAI(true)} style={{
              background: "linear-gradient(135deg, var(--green), #0099ff)",
              border: "none", color: "#000", padding: "7px 14px",
              borderRadius: 10, fontSize: 10, fontWeight: 700, cursor: "pointer",
              fontFamily: "'Syne', sans-serif"
            }}>AI ALPHA</button>
          </div>
        </div>

        {/* Chain tabs */}
        <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 2 }}>
          {CHAINS.map(c => (
            <button key={c.id} onClick={() => setChain(c.id)} style={{
              whiteSpace: "nowrap", padding: "5px 12px", borderRadius: 20, fontSize: 9,
              cursor: "pointer", fontFamily: "'DM Mono', monospace", fontWeight: 700,
              background: chain === c.id ? "var(--green)" : "var(--border)",
              color: chain === c.id ? "#000" : "var(--muted)",
              border: chain === c.id ? "none" : "1px solid var(--border2)",
              transition: "all 0.15s"
            }}>{c.label}</button>
          ))}
        </div>

        {/* Free toggle */}
        <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
          <button onClick={() => setFreeOnly(f => !f)} style={{
            padding: "4px 14px", borderRadius: 20, fontSize: 9, cursor: "pointer",
            fontFamily: "'DM Mono', monospace", fontWeight: 700,
            background: freeOnly ? "var(--green)" : "var(--border)",
            color: freeOnly ? "#000" : "var(--muted)",
            border: freeOnly ? "none" : "1px solid var(--border2)",
          }}>🟢 FREE MINTS ONLY</button>
          {scoring && (
            <span style={{ fontSize: 9, color: "var(--green)", display: "inline-flex", gap: 4, alignItems: "center" }}>
              <span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>⟳</span> scoring
            </span>
          )}
        </div>
      </header>

      {/* ── WATCHLIST BAR ── */}
      {watchlist.length > 0 && (
        <div style={{ margin: "10px 16px 0", padding: "10px 14px", background: "#00c89610", border: "1px solid #00c89625", borderRadius: 12 }}>
          <div style={{ fontSize: 9, color: "var(--green)", fontWeight: 700, marginBottom: 6 }}>
            🔔 WATCHLIST ({watchlist.length})
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {watchlist.map(w => (
              <a key={w.collection} href={`https://opensea.io/collection/${w.collection}`}
                target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 9, background: "#00c89618", color: "var(--green)", padding: "2px 9px", borderRadius: 20 }}>
                {w.name || w.collection}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ── ERROR ── */}
      {error && (
        <div style={{ margin: "12px 16px 0", padding: "12px 14px", background: "#ff3c3c10", border: "1px solid #ff3c3c30", borderRadius: 12, fontSize: 11, color: "#ff7070", lineHeight: 1.6 }}>
          ⚠ {error}
          {(error.includes("401") || error.includes("403")) && (
            <div style={{ marginTop: 6, fontSize: 10, color: "#ff3c3c88" }}>
              Check your OPENSEA_API_KEY in Vercel → Settings → Environment Variables
            </div>
          )}
        </div>
      )}

      {/* ── SKELETON LOADER ── */}
      {loading && (
        <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{
              height: 140, borderRadius: 16,
              background: "linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%)",
              backgroundSize: "200% 100%", animation: "shimmer 1.6s infinite"
            }} />
          ))}
        </div>
      )}

      {/* ── CARDS ── */}
      {!loading && (
        <main style={{ padding: "12px 16px 110px", display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.length === 0 && !error && (
            <div style={{ textAlign: "center", color: "var(--dim)", padding: "60px 0", fontSize: 12 }}>
              {freeOnly ? "No free mints detected yet.\nTry refreshing or switch chain." : "No collections found."}
            </div>
          )}
          {filtered.map(col => (
            <CollectionCard
              key={col.collection}
              col={col}
              score={scores[col.collection]}
              onWatch={handleWatch}
              watched={!!watchlist.find(w => w.collection === col.collection)}
            />
          ))}
        </main>
      )}

      {/* ── BOTTOM NAV ── */}
      <nav style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 500,
        background: "rgba(7,7,15,0.92)", backdropFilter: "blur(24px)",
        borderTop: "1px solid var(--border)", padding: "10px 0 14px",
        display: "flex", justifyContent: "space-around"
      }}>
        {[
          { icon: "⚡", label: "LIVE", fn: refresh },
          { icon: "🟢", label: "FREE", fn: () => setFreeOnly(f => !f) },
          { icon: "🧠", label: "AI", fn: () => setShowAI(true) },
          { icon: `🔔`, label: `WATCH ${watchlist.length > 0 ? `(${watchlist.length})` : ""}`, fn: () => {} },
          { icon: autoRefresh ? "🔵" : "⚪", label: "AUTO", fn: () => setAutoRefresh(a => !a) },
        ].map(item => (
          <button key={item.label} onClick={item.fn} style={{
            background: "none", border: "none", color: "var(--muted)", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
            fontFamily: "'DM Mono', monospace"
          }}>
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            <span style={{ fontSize: 7, letterSpacing: 0.5 }}>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* ── MODALS ── */}
      {showAI && <AIChat onClose={() => setShowAI(false)} />}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

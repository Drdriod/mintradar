import React from "react";

const CHAIN_LABELS = { ethereum: "ETH", base: "Base", matic: "MATIC", solana: "SOL", arbitrum: "ARB" };
const CHAIN_COLORS = { ethereum: "#627eea", base: "#0052ff", matic: "#8247e5", solana: "#9945ff", arbitrum: "#28a0f0" };

function ScoreBar({ value, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 3, background: "#1a1a2e", borderRadius: 4, overflow: "hidden" }}>
        <div style={{
          width: `${value}%`, height: "100%", background: color,
          borderRadius: 4, transition: "width 1s ease"
        }} />
      </div>
      <span style={{ fontSize: 10, color, fontWeight: 700, minWidth: 24 }}>{value}</span>
    </div>
  );
}

export default function CollectionCard({ col, score, onWatch, watched }) {
  const chain = col.contracts?.[0]?.chain || "unknown";
  const chainColor = CHAIN_COLORS[chain] || "#666";
  const chainLabel = CHAIN_LABELS[chain] || chain;
  const isFreeLikely = score?.freeMintScore >= 70;
  const isEnding = score?.freeMintScore >= 90;
  const url = `https://opensea.io/collection/${col.collection}`;

  return (
    <div style={{
      background: "linear-gradient(135deg, var(--surface) 0%, var(--surface2) 100%)",
      border: `1px solid ${isFreeLikely ? "#00c89630" : "var(--border)"}`,
      borderRadius: 16,
      padding: "16px 18px",
      position: "relative",
      overflow: "hidden",
      animation: "fadeIn 0.4s ease",
    }}>
      {/* Free badge */}
      {isFreeLikely && (
        <div style={{
          position: "absolute", top: 0, right: 0,
          background: isEnding ? "var(--green)" : "#00c89688",
          color: "#000", fontSize: 8, fontWeight: 900,
          padding: "4px 10px", borderRadius: "0 16px 0 10px", letterSpacing: 1
        }}>
          {isEnding ? "🔥 HOT FREE" : "FREE LIKELY"}
        </div>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        {/* Image */}
        <div style={{
          width: 52, height: 52, borderRadius: 10, overflow: "hidden",
          background: "#1a1a2e", flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24
        }}>
          {col.image_url
            ? <img src={col.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={e => { e.target.style.display = "none"; e.target.parentNode.innerText = "🖼"; }} />
            : "🖼"}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Name + chain */}
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 4 }}>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 14, color: "#fff" }}>
              {col.name || col.collection}
            </span>
            <span style={{
              fontSize: 9, padding: "2px 7px", borderRadius: 20, fontWeight: 700,
              background: chainColor + "22", color: chainColor, border: `1px solid ${chainColor}44`
            }}>{chainLabel}</span>
          </div>

          {/* Description */}
          {col.description && (
            <p style={{ fontSize: 10, color: "var(--dim)", marginBottom: 8, lineHeight: 1.5 }}>
              {col.description.slice(0, 80)}{col.description.length > 80 ? "…" : ""}
            </p>
          )}

          {/* AI Scores */}
          {score ? (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 9, color: "var(--dim)" }}>FREE MINT SCORE</span>
                <span style={{ fontSize: 9 }}>{score.signal}</span>
              </div>
              <ScoreBar value={score.freeMintScore} color="var(--green)" />
              <div style={{ marginTop: 5 }}>
                <span style={{ fontSize: 9, color: "var(--dim)" }}>HYPE SCORE</span>
                <ScoreBar value={score.hypeScore} color="var(--orange)" />
              </div>
              {score.tip && (
                <p style={{ fontSize: 10, color: "#00c89699", marginTop: 6, fontStyle: "italic" }}>
                  "{score.tip}"
                </p>
              )}
            </div>
          ) : (
            <div style={{ marginBottom: 10, height: 36, display: "flex", alignItems: "center" }}>
              <span style={{ fontSize: 10, color: "var(--dim)" }}>AI scoring...</span>
            </div>
          )}

          {/* Stats row */}
          <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
            {col.total_supply && (
              <span style={{ fontSize: 9, color: "var(--dim)" }}>
                Supply: <span style={{ color: "var(--muted)" }}>{Number(col.total_supply).toLocaleString()}</span>
              </span>
            )}
            {col.stats?.floor_price > 0 && (
              <span style={{ fontSize: 9, color: "var(--dim)" }}>
                Floor: <span style={{ color: "var(--orange)" }}>{col.stats.floor_price} ETH</span>
              </span>
            )}
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 8 }}>
            <a href={url} target="_blank" rel="noopener noreferrer" style={{
              flex: 1, textAlign: "center", padding: "8px",
              background: isFreeLikely ? "var(--green)" : "var(--border2)",
              color: isFreeLikely ? "#000" : "var(--muted)",
              borderRadius: 8, fontSize: 10, fontWeight: 700,
              fontFamily: "'DM Mono', monospace"
            }}>
              {isFreeLikely ? "MINT NOW →" : "VIEW DROP →"}
            </a>
            <button onClick={() => onWatch(col)} style={{
              padding: "8px 14px",
              background: watched ? "#00c89620" : "var(--border)",
              border: `1px solid ${watched ? "#00c89650" : "var(--border2)"}`,
              color: watched ? "var(--green)" : "var(--muted)",
              borderRadius: 8, fontSize: 12, cursor: "pointer"
            }}>{watched ? "✓" : "🔔"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

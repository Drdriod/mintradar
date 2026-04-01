import React, { useState, useRef, useEffect, useCallback } from "react";

export default function AIChat({ onClose }) {
  const [messages, setMessages] = useState([{
    role: "assistant",
    text: "Yo. I'm your free mint alpha brain. Ask me anything — rugs, chains, timing, flipping, how to read a collection. What's good?"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = useCallback(async () => {
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput("");
    const updated = [...messages, { role: "user", text: userText }];
    setMessages(updated);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "You are a sharp, no-fluff NFT free mint alpha expert. Expert in OpenSea, Magic Eden, Base, Solana, Ethereum. You know how to spot rugs, flip free mints, read collection data, and navigate Web3. Under 160 words unless a list is needed. Street-smart, direct.",
          messages: updated.map(m => ({ role: m.role, content: m.text })),
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Error.";
      setMessages(prev => [...prev, { role: "assistant", text }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "Connection error. Try again." }]);
    }
    setLoading(false);
  }, [input, loading, messages]);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000000cc", zIndex: 100,
      display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 16
    }}>
      <div style={{
        width: "100%", maxWidth: 500, background: "var(--surface)",
        border: "1px solid #00c89640", borderRadius: 20,
        display: "flex", flexDirection: "column", maxHeight: "78vh", overflow: "hidden",
        animation: "slideDown 0.25s ease"
      }}>
        {/* Header */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, color: "var(--green)", fontSize: 15 }}>🧠 ALPHA AI</div>
            <div style={{ fontSize: 9, color: "var(--dim)" }}>Free mint intelligence · Powered by Claude</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth: "85%", padding: "10px 14px", lineHeight: 1.55, fontSize: 13,
                borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                background: m.role === "user" ? "var(--green)" : "var(--surface2)",
                color: m.role === "user" ? "#000" : "#ccc",
              }}>{m.text}</div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex" }}>
              <div style={{ background: "var(--surface2)", padding: "10px 16px", borderRadius: "16px 16px 16px 4px", color: "var(--green)", fontSize: 13 }}>
                thinking<span style={{ animation: "blink 1s infinite" }}>...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", gap: 8 }}>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            placeholder="Ask anything about free mints..."
            style={{
              flex: 1, background: "var(--surface2)", border: "1px solid var(--border2)",
              borderRadius: 10, color: "#fff", padding: "11px 14px", fontSize: 13, outline: "none",
              fontFamily: "'DM Mono', monospace"
            }}
          />
          <button onClick={send} disabled={loading} style={{
            padding: "11px 18px", background: "var(--green)", border: "none",
            borderRadius: 10, color: "#000", fontWeight: 700, fontSize: 14, cursor: "pointer"
          }}>→</button>
        </div>
      </div>
    </div>
  );
}

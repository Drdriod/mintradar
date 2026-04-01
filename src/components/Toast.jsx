import React, { useEffect } from "react";

export default function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [message, onDone]);

  return (
    <div style={{
      position: "fixed", top: 24, left: "50%", transform: "translateX(-50%)",
      background: "var(--green)", color: "#000", padding: "10px 20px",
      borderRadius: 30, fontSize: 12, fontWeight: 700, zIndex: 200,
      animation: "slideDown 0.3s ease", whiteSpace: "nowrap",
      fontFamily: "'DM Mono', monospace", boxShadow: "0 8px 30px #00c89640"
    }}>{message}</div>
  );
}

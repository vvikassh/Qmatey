import React, { useState } from "react";

const SOURCE_COLORS = {
  pdf: { bg: "rgba(59, 130, 246, 0.1)", border: "#3B82F6", label: "📄 PDF" },
  faq: { bg: "rgba(16, 185, 129, 0.1)", border: "#10B981", label: "✅ FAQ" },
  resolved_chat: { bg: "rgba(139, 92, 246, 0.1)", border: "#8B5CF6", label: "💬 Resolved Chat" },
};

const BADGE_COLORS = {
  ai: { bg: "rgba(59, 130, 246, 0.15)", color: "#60A5FA", label: "🤖 AI" },
  not_found: { bg: "rgba(239, 68, 68, 0.15)", color: "#F87171", label: "❓ Not Found" },
  human: { bg: "rgba(16, 185, 129, 0.15)", color: "#34D399", label: "👤 Human" },
  error: { bg: "rgba(239, 68, 68, 0.15)", color: "#F87171", label: "⚠️ Error" },
};

export default function MessageBubble({ message }) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === "user";
  const badge = BADGE_COLORS[message.querySource];
  const hasSources = message.sources && message.sources.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start", marginBottom: '8px' }}>
      <div 
        className={isUser ? "glass-card" : "glass-panel"}
        style={{
          maxWidth: "75%", 
          padding: "16px 20px",
          border: isUser ? 'none' : '1px solid var(--border-glass)',
          background: isUser ? "linear-gradient(135deg, var(--primary), var(--accent-purple))" : "var(--bg-card)",
          color: isUser ? "#fff" : "var(--text-main)",
          borderBottomRightRadius: isUser ? "4px" : "16px",
          borderBottomLeftRadius: isUser ? "16px" : "4px"
        }}
      >
        <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: "14.5px", lineHeight: "1.6" }}>{message.content}</div>

        {!isUser && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "12px", flexWrap: "wrap", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "10px" }}>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
            {badge && (
              <span className="badge" style={{ background: badge.bg, color: badge.color, display: "flex", alignItems: "center", padding: "2px 8px" }}>
                {badge.label}
              </span>
            )}
            {message.confidence !== undefined && message.confidence > 0 && (
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                {Math.round(message.confidence * 100)}% Match
              </span>
            )}
            {hasSources && (
              <button 
                onClick={() => setShowSources(!showSources)}
                style={{ background: "transparent", border: "1px solid var(--border-glass)", color: "var(--text-muted)", fontSize: "11px", padding: "4px 10px", borderRadius: "12px", cursor: "pointer", transition: "all 0.2s" }}
                onMouseOver={(e) => { e.currentTarget.style.color = "var(--text-main)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                onMouseOut={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "transparent"; }}
              >
                {showSources ? "Hide" : "View"} Sources ({message.sources.length})
              </button>
            )}
          </div>
        )}

        {isUser && (
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "6px" }}>
            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)" }}>
              {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )}
      </div>

      {showSources && hasSources && (
        <div className="animate-slide-up" style={{ maxWidth: "70%", marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px", paddingLeft: "16px", borderLeft: "2px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "500", textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sources Used</div>
          {message.sources.map((src, i) => {
            const color = SOURCE_COLORS[src.doc_type] || SOURCE_COLORS.faq;
            return (
              <div key={i} className="glass-card" style={{ background: color.bg, borderColor: color.border, padding: "12px 16px", borderLeftWidth: "3px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", alignItems: 'center' }}>
                  <span style={{ color: color.border, fontSize: '12px', fontWeight: 'bold' }}>{color.label}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{Math.round(src.relevance_score * 100)}% Relevant</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px', fontStyle: 'italic' }}>{src.source}</div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.6' }}>{src.content.slice(0, 220)}...</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

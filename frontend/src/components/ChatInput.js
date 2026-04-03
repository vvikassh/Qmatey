import React, { useState } from "react";

export default function ChatInput({ onSend, disabled, customPlaceholder }) {
  const [value, setValue] = useState("");

  const submit = () => {
    if (!value.trim() || disabled) return;
    onSend(value);
    setValue("");
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "12px", alignItems: "flex-end" }}>
        <textarea
          className="input-base"
          style={{
            flex: 1, 
            borderRadius: "16px", 
            padding: "16px 20px", 
            fontSize: "15px", 
            resize: "none",
            minHeight: "54px", 
            maxHeight: "140px",
            lineHeight: "1.6",
            background: "rgba(11, 15, 25, 0.6)",
            border: "1px solid rgba(255, 255, 255, 0.1)"
          }}
          placeholder={customPlaceholder || (disabled ? "Chat ended — start a new chat to continue" : "Ask me anything about your studies, deadlines, fees, or campus services…")}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          disabled={disabled}
          rows={1}
        />
        <button
          className="btn-primary"
          style={{
            width: "54px", height: "54px", 
            borderRadius: "16px", 
            fontSize: "20px",
            opacity: (!value.trim() || disabled) ? 0.5 : 1,
            pointerEvents: (!value.trim() || disabled) ? "none" : "auto",
            padding: 0
          }}
          onClick={submit}
          disabled={!value.trim() || disabled}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "10px", textAlign: 'center' }}>
        Press <strong>Enter</strong> to send &bull; <strong>Shift+Enter</strong> for new line
      </div>
    </div>
  );
}

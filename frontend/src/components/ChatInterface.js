import React, { useRef, useEffect, useState } from "react";
import { useChat } from "../hooks/useChat";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import EscalationBanner from "./EscalationBanner";
import KnowledgePanel from "./KnowledgePanel";

export default function ChatInterface() {
  const { messages, isLoading, department, setDepartment, departments, canEscalate, escalate, isEscalated, isAgentJoined, send, clearChat } = useChat();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showKnowledge, setShowKnowledge] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="chat-wrapper" style={{ background: 'var(--bg-base)' }}>
      {/* Sidebar Overlay/Panel */}
      <aside className="glass-panel" style={{ width: '280px', margin: '20px', display: 'flex', flexDirection: 'column', padding: '24px 20px', borderRight: 'none', background: 'rgba(11, 15, 25, 0.65)' }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "40px" }}>
          <div style={{ fontSize: "36px", filter: "drop-shadow(0 0 8px rgba(99, 102, 241, 0.4))", animation: "bounce 2s infinite" }}>🎓</div>
          <div>
            <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: "18px", color: "var(--text-main)", background: "linear-gradient(to right, #4F46E5, #8B5CF6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Qmate Support</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>AI Assistant</div>
          </div>
        </div>

        <div style={{ marginBottom: "32px", padding: '16px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--secondary)", boxShadow: '0 0 12px var(--secondary)' }} />
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--secondary)", letterSpacing: '0.5px', textTransform: 'uppercase' }}>System Active</span>
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.6 }}>
            Knowledge synced with<br/>official institute records.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {user?.role === 'admin' && (
            <button className="btn-secondary" style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setShowKnowledge(!showKnowledge)}>
              📚 {showKnowledge ? "Return to Chat" : "Knowledge Base"}
            </button>
          )}
          <button className="btn-secondary" style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={clearChat}>
            🗑️ Clear History
          </button>
          <button className="btn-danger" style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent' }} onClick={() => { logout(); navigate('/'); }}>
            🚪 Logout
          </button>
        </div>

        <div style={{ marginTop: "auto", padding: "16px", background: "rgba(0,0,0,0.3)", borderRadius: "10px", border: "1px solid var(--border-glass)" }}>
          <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", marginBottom: "6px" }}>🕐 Live Agents</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.7 }}>Available: Mon–Fri<br />9:00 AM – 5:00 PM</div>
        </div>
      </aside>

      {/* Main Area */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, padding: '20px 20px 20px 0' }}>
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
          
          {showKnowledge ? (
            <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
              <KnowledgePanel onClose={() => setShowKnowledge(false)} />
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div style={{ padding: "20px 32px", borderBottom: "1px solid var(--border-glass)", background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: "20px" }}>Student Support Chat</div>
                  <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>AI-powered with live human backup</div>
                </div>
                {isEscalated && !isAgentJoined && (
                  <div className="badge badge-blue">Waiting for Agent</div>
                )}
                {isAgentJoined && (
                   <div className="badge badge-green">Human Agent Connected</div>
                )}
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
                {messages.length === 0 && !isLoading && (
                  <div className="animate-slide-up" style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)', maxWidth: '400px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>👋</div>
                    <h3 style={{ marginBottom: '8px', color: 'var(--text-main)' }}>How can I help you today?</h3>
                    <p style={{ fontSize: '14px', lineHeight: 1.6 }}>Ask me anything about the institute. If I don't know the answer, I can connect you with a live support agent.</p>
                  </div>
                )}

                {messages.map((msg) => (
                  <div key={msg.id} className="animate-slide-up">
                    <MessageBubble message={msg} />
                  </div>
                ))}

                {isLoading && (
                  <div style={{ display: "flex", padding: '8px 0' }}>
                    <div className="glass-card" style={{ padding: "16px 20px", display: "flex", gap: "6px", alignItems: "center" }}>
                      <span className="dot" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--primary)", animation: "bounce 1s infinite alternate" }} />
                      <span className="dot" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--primary)", animation: "bounce 1s infinite alternate 0.2s" }} />
                      <span className="dot" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--primary)", animation: "bounce 1s infinite alternate 0.4s" }} />
                    </div>
                  </div>
                )}

                {canEscalate && !isEscalated && !isAgentJoined && (
                  <div className="animate-slide-up">
                    <EscalationBanner
                      departments={departments}
                      onEscalate={escalate}
                    />
                  </div>
                )}

                {isEscalated && !isAgentJoined && (
                  <div className="glass-card animate-slide-up" style={{ border: "1px solid rgba(59, 130, 246, 0.4)", background: "rgba(59, 130, 246, 0.05)", padding: "16px 24px", color: "#93C5FD" }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>⏳</span>
                      <div>
                        <strong>Your request is in the {department} queue.</strong>
                        <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.8 }}>Please hold while we connect you to an agent...</div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>

              {/* Input Area */}
              <div style={{ padding: "24px 32px", borderTop: "1px solid var(--border-glass)", background: "rgba(0,0,0,0.3)" }}>
                <ChatInput 
                  onSend={send} 
                  disabled={isLoading || (isEscalated && !isAgentJoined)}
                  customPlaceholder={(isEscalated && !isAgentJoined) ? "Please hold, waiting for a live agent..." : "Type your message..."}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

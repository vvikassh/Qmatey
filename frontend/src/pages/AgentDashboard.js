import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getPendingQueue, acceptChat, resolveChat } from '../api/client';
import MessageBubble from '../components/MessageBubble';
import ChatInput from '../components/ChatInput';

export default function AgentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const ws = useRef(null);
  const messagesEndRef = useRef(null);

  const fetchQueue = async () => {
    try {
      const data = await getPendingQueue();
      setQueue(data);
    } catch (err) {
      console.error('Failed to fetch queue', err);
    }
  };

  useEffect(() => { fetchQueue(); }, []);

  useEffect(() => {
    if (user?.id) {
      ws.current = new WebSocket(`ws://localhost:8000/api/ws/agent/${user.id}`);
      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "QUEUE_UPDATE") {
          fetchQueue();
        } else if (data.type === "NEW_MESSAGE") {
           setMessages(prev => [...prev, {
             id: Date.now().toString(),
             role: data.sender === "agent" ? "assistant" : "user",
             content: data.content,
           }]);
        }
      };
      return () => ws.current?.close();
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAccept = async (sessionId) => {
    try {
      await acceptChat({ session_id: sessionId });
      setActiveSessionId(sessionId);
      setMessages([{
        id: 'sys',
        role: 'assistant',
        content: 'You have joined the chat. The student has been notified.'
      }]);
      fetchQueue();
    } catch (err) {
      alert("Could not accept ticket. Ensure no one else took it.");
    }
  };

  const handleResolve = async () => {
    if (!activeSessionId) return;
    try {
      await resolveChat({ session_id: activeSessionId });
      setActiveSessionId(null);
      setMessages([]);
    } catch (err) {
      alert("Failed to resolve chat.");
    }
  };

  const handleSendMessage = (text) => {
    if (!text.trim() || !activeSessionId || !ws.current) return;
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: text
    }]);
    ws.current.send(JSON.stringify({
      session_id: activeSessionId,
      content: text
    }));
  };

  return (
    <div className="dashboard-layout animate-fade-in">
      <div className="dashboard-header">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          👨‍💼 <span style={{ background: 'linear-gradient(to right, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Agent Workspace</span>
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#10b981', marginRight: 6 }}></span>
            Logged in as <strong>{user?.email}</strong>
          </span>
          <button onClick={handleLogout} className="btn-danger">Logout</button>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Left Side: The Queue View */}
        <div className="glass-panel" style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Support Queue</h3>
            <span className="badge badge-blue">{queue.length} Pending</span>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px' }}>
            {queue.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <span style={{ fontSize: '32px', display: 'block', marginBottom: '16px' }}>☕</span>
                <p>No pending support tickets.</p>
                <p style={{ fontSize: '13px' }}>Sit back and relax!</p>
              </div>
            ) : (
              <ul style={{ listStyle: 'none' }}>
                {queue.map(ticket => (
                  <li key={ticket.session_id} className="glass-card animate-slide-up" style={{ padding: '16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--primary)' }}>
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>{ticket.department} Issue</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>ID: {ticket.session_id.substring(0, 8)}...</div>
                    </div>
                    <button className="btn-primary" onClick={() => handleAccept(ticket.session_id)}>
                      Accept Ticket
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Side: The Chat View */}
        <div className="glass-panel" style={{ flex: 2, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeSessionId ? (
            <>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', animation: 'pulseGlow 2s infinite' }}></span>
                    Active Chat Session
                  </h3>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Student ID: {activeSessionId.substring(0,8)}...</div>
                </div>
                <button onClick={handleResolve} className="btn-success">
                  ✅ Mark Resolved
                </button>
              </div>
              
              <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
                {messages.map((m, i) => (
                   <MessageBubble key={i} message={m} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.2)' }}>
                <ChatInput onSend={handleSendMessage} disabled={false} />
              </div>
            </>
          ) : (
             <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
               <span style={{ fontSize: '48px', marginBottom: '20px', opacity: 0.5 }}>💬</span>
               <h3 style={{ fontWeight: '500' }}>No Active Chat</h3>
               <p style={{ fontSize: '14px', marginTop: '8px' }}>Select a ticket from the queue to start chatting.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

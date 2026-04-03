import React, { useState, useEffect } from 'react';
import { getResolvedChats, getChatDetails, deleteChatSession } from '../api/client';

export default function AdminChatReviewPanel() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => { fetchChats(); }, []);

  const fetchChats = async () => {
    try {
      setLoading(true); setError('');
      setChats(await getResolvedChats());
    } catch (err) {
      setError('Failed to fetch chat sessions. Ensure you have admin privileges.');
    } finally { setLoading(false); }
  };

  const handleOpenChat = async (sessionId) => {
    setSelectedChatId(sessionId); setDetailLoading(true);
    try { setMessages(await getChatDetails(sessionId)); } 
    catch (err) { alert("Failed to load chat transcript"); setSelectedChatId(null); } 
    finally { setDetailLoading(false); }
  };

  const handleDeleteChat = async (sessionId) => {
    if (!window.confirm("Are you sure you want to permanently delete this conversation?")) return;
    try {
      await deleteChatSession(sessionId);
      if (selectedChatId === sessionId) setSelectedChatId(null);
      fetchChats();
    } catch (err) { alert('Failed to delete chat.'); }
  };

  if (selectedChatId) {
    const chatInfo = chats.find(c => c.session_id === selectedChatId);
    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>📄 Conversation Transcript</h3>
          <button className="btn-secondary" onClick={() => setSelectedChatId(null)}>← Back to List</button>
        </div>
        
        <div className="glass-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', gap: '40px' }}>
          <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Session ID</div><strong>{selectedChatId}</strong></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Student</div><strong>{chatInfo?.student_name}</strong></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Agent</div><strong>{chatInfo?.agent_name}</strong></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Resolved At</div><strong>{new Date(chatInfo?.resolved_at).toLocaleString()}</strong></div>
        </div>

        <div className="glass-panel" style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {detailLoading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading transcript...</p>
          ) : messages.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No messages found.</p>
          ) : (
            messages.map((msg) => {
              const isUser = msg.sender === 'student';
              const isSystem = msg.sender === 'system';
              return (
                <div key={msg.id} style={{
                  maxWidth: '75%',
                  alignSelf: isSystem ? 'center' : (isUser ? 'flex-end' : 'flex-start'),
                  padding: '16px',
                  borderRadius: isUser ? '16px 16px 4px 16px' : (isSystem ? '8px' : '16px 16px 16px 4px'),
                  background: isSystem ? 'rgba(255,255,255,0.05)' : (isUser ? 'var(--primary)' : 'rgba(0,0,0,0.3)'),
                  border: isSystem ? '1px dashed var(--border-glass)' : '1px solid var(--border-glass)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '8px', fontSize: '11px', opacity: 0.8 }}>
                    <strong>{msg.sender.toUpperCase()}</strong>
                    <span>{new Date(msg.timestamp).toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: 1.6 }}>{msg.content}</div>
                </div>
              );
            })
          )}
        </div>

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
          <button className="btn-secondary" onClick={() => setSelectedChatId(null)}>Close Transcript</button>
          <button className="btn-danger" onClick={() => handleDeleteChat(selectedChatId)}>Delete Permanently</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3>✅ Resolved Human Chats</h3>
        <button className="btn-secondary" onClick={fetchChats}>🔄 Refresh</button>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {error && <div className="badge badge-red" style={{ marginBottom: '16px', padding: '12px' }}>{error}</div>}
        
        <div className="glass-panel" style={{ flex: 1, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Date Resolved</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Student</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Agent</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Preview</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {chats.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No resolved chats found.</td></tr>
              ) : (
                 chats.map(c => (
                  <tr key={c.session_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '16px', color: 'var(--text-main)' }}>{new Date(c.resolved_at).toLocaleString()}</td>
                    <td style={{ padding: '16px' }}><div className="badge badge-blue">{c.student_name}</div></td>
                    <td style={{ padding: '16px' }}><div className="badge badge-green">{c.agent_name}</div></td>
                    <td style={{ padding: '16px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontStyle: 'italic', color: 'var(--text-muted)' }}>{c.preview}</td>
                    <td style={{ padding: '16px', display: 'flex', gap: '8px' }}>
                      <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleOpenChat(c.session_id)}>Read</button>
                      <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px', background: 'transparent' }} onClick={() => handleDeleteChat(c.session_id)}>🗑️</button>
                    </td>
                  </tr>
                 ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

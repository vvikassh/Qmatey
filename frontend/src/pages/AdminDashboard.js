import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import KnowledgePanel from '../components/KnowledgePanel';
import UserManagementPanel from '../components/UserManagementPanel';
import AdminChatReviewPanel from '../components/AdminChatReviewPanel';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-layout animate-fade-in">
      <div className="dashboard-header">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          🛡️ <span style={{ background: 'linear-gradient(to right, #10b981, #3b82f6)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Admin Overseer</span>
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Logged in as <strong>{user?.email}</strong>
          </span>
          <button onClick={handleLogout} className="btn-danger">Logout</button>
        </div>
      </div>
      
      {/* Tabs Navigation */}
      <div style={{ background: 'rgba(11, 15, 25, 0.8)', padding: '0 40px', borderBottom: '1px solid var(--border-glass)' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`} 
            onClick={() => setActiveTab('users')}
          >
            User Management
          </button>
          <button 
            className={`tab-btn ${activeTab === 'knowledge' ? 'active' : ''}`} 
            onClick={() => setActiveTab('knowledge')}
          >
            Knowledge Base
          </button>
          <button 
            className={`tab-btn ${activeTab === 'chats' ? 'active' : ''}`} 
            onClick={() => setActiveTab('chats')}
          >
            Human Chat Review
          </button>
        </div>
      </div>

      <div className="dashboard-content" style={{ overflowY: 'auto' }}>
        <div className="glass-panel" style={{ flex: 1, padding: activeTab === 'users' ? '32px' : '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {activeTab === 'users' && <UserManagementPanel />}
          
          {activeTab === 'knowledge' && (
            <>
              <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border-glass)' }}>
                <h3>Vector Knowledge Base Index</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Upload and manage PDFs and FAQs available to the AI Assistant.</p>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
                <KnowledgePanel onClose={() => alert('Only closes in chat overlay')} />
              </div>
            </>
          )}

          {activeTab === 'chats' && (
             <AdminChatReviewPanel />
          )}
        </div>
      </div>
    </div>
  );
}

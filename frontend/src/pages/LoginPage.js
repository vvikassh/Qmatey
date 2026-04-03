import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await loginUser(identifier, password);
      login(data.access_token);

      // Parse role to redirect
      const tokenPayload = JSON.parse(atob(data.access_token.split('.')[1]));

      if (tokenPayload.role === 'admin') navigate('/admin/dashboard');
      else if (tokenPayload.role === 'agent') navigate('/agent/dashboard');
      else navigate('/chat');

    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid login credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="glass-panel login-card animate-slide-up">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'bounce 2s infinite' }}>🎓</div>
          <h2>Welcome to Qmate</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '8px' }}>
            Sign in to access the Student Support System
          </p>
        </div>
        
        {error && (
          <div className="animate-fade-in" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Email or User ID</label>
            <input
              type="text"
              placeholder="e.g. STU001 or admin@college.edu"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              className="input-base"
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="input-base"
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '10px', padding: '14px' }}>
            {loading ? (
              <><span className="dot" style={{ background: 'white' }}></span> Processing...</>
            ) : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '32px', borderTop: '1px solid var(--border-glass)', paddingTop: '20px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', lineHeight: '1.8' }}>
          <strong>Demo Seed Accounts</strong><br />
          Admin: <span style={{ color: 'var(--text-main)' }}>admin@college.edu</span> | Agent: <span style={{ color: 'var(--text-main)' }}>AGENT001</span><br />
          Student: <span style={{ color: 'var(--text-main)' }}>STU001</span> | Password: <span style={{ color: 'var(--text-main)' }}>*123</span>
        </div>
      </div>
    </div>
  );
}

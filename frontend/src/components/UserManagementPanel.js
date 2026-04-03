import React, { useState, useEffect } from 'react';
import { getUsers, createUser, deleteUser } from '../api/client';

export default function UserManagementPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [universityId, setUniversityId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('student');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true); setError('');
      setUsers(await getUsers());
    } catch (err) {
      setError('Failed to fetch users. Ensure you have admin privileges.');
    } finally { setLoading(false); }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormLoading(true); setFormError(''); setFormSuccess('');
    try {
      await createUser({ university_id: universityId, email, password, full_name: fullName || undefined, role });
      setFormSuccess(`User ${email} created successfully.`);
      setUniversityId(''); setEmail(''); setPassword(''); setFullName(''); setRole('student');
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to create user.');
    } finally { setFormLoading(false); }
  };

  const handleDeleteUser = async (userId, userEmail) => {
    if (!window.confirm(`Are you sure you want to delete user ${userEmail}?`)) return;
    try { await deleteUser(userId); fetchUsers(); } 
    catch (err) { alert('Failed to delete user.'); }
  };

  const getRoleBadge = (r) => {
    if (r === 'admin') return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#FCA5A5' }}>Admin</span>;
    if (r === 'agent') return <span className="badge badge-blue">Agent</span>;
    return <span className="badge badge-green">Student</span>;
  };

  return (
    <div style={{ display: 'flex', gap: '24px', height: '100%' }}>
      {/* Users List */}
      <div style={{ flex: 2, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Directory</h3>
          <button className="btn-secondary" onClick={fetchUsers}>🔄 Refresh</button>
        </div>
        
        {error && <div style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>{error}</div>}
        
        <div className="glass-panel" style={{ flex: 1, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>UID</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Name</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Email</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Role</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No users found.</td></tr>
              ) : (
                users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '16px', fontFamily: 'Outfit', fontWeight: 600 }}>{u.university_id}</td>
                    <td style={{ padding: '16px', color: 'var(--text-main)' }}>{u.full_name || '-'}</td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '16px' }}>{getRoleBadge(u.role)}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: u.is_active ? '#10B981' : '#64748B' }}></span>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px', background: 'transparent' }} onClick={() => handleDeleteUser(u.id, u.email)}>🗑️ Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Form */}
      <div className="glass-card" style={{ flex: 1, padding: '32px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '24px' }}>Add New User</h3>
        
        {formError && <div style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{formError}</div>}
        {formSuccess && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{formSuccess}</div>}

        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>University ID / Employee ID</label>
            <input type="text" className="input-base" value={universityId} onChange={e => setUniversityId(e.target.value)} required placeholder="e.g. 10012345" />
          </div>

          <div>
            <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Email</label>
            <input type="email" className="input-base" value={email} onChange={e => setEmail(e.target.value)} required placeholder="user@example.com" />
          </div>
          
          <div>
            <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Password</label>
            <input type="password" className="input-base" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Create a strong password" />
          </div>

          <div>
            <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Full Name (Optional)</label>
            <input type="text" className="input-base" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="John Doe" />
          </div>

          <div>
            <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Role</label>
            <select className="input-base" value={role} onChange={e => setRole(e.target.value)}>
              <option value="student">Student</option>
              <option value="agent">Support Agent</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <button type="submit" disabled={formLoading || !email || !password || !universityId} className="btn-primary" style={{ marginTop: '16px' }}>
            {formLoading ? 'Creating User...' : 'Add User'}
          </button>
        </form>
      </div>
    </div>
  );
}

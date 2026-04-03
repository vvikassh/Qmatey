import React, { useState, useEffect } from "react";
import { uploadPDF, addFAQ, getKnowledgeStats, addResolvedChat, getKnowledgeSources, deleteKnowledgeSource } from "../api/client";

const TABS = ["📄 Upload PDF", "✅ Add FAQ", "💬 Add Resolved Chat", "📊 Stats", "🗑️ Manage Content"];
const DEPARTMENTS = ["General", "Admissions", "Finance", "Academics", "IT Support", "Library"];

export default function KnowledgePanel({ onClose }) {
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try { setStats(await getKnowledgeStats()); } catch {}
  };

  const showStatus = (type, msg) => {
    setStatus({ type, msg });
    setTimeout(() => setStatus(null), 5000);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      
      {/* Tabs */}
      <div className="tabs-container" style={{ padding: 0, marginBottom: '24px' }}>
        {TABS.map((t, i) => (
          <button key={i} className={`tab-btn ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* Status */}
      {status && (
        <div className="animate-fade-in" style={{ marginBottom: "20px", padding: "12px 16px", borderRadius: "10px", border: "1px solid", fontSize: "14px", background: status.type === "success" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)", borderColor: status.type === "success" ? "var(--secondary)" : "var(--danger)", color: status.type === "success" ? "var(--secondary)" : "var(--danger)" }}>
          {status.type === "success" ? "✅" : "❌"} {status.msg}
        </div>
      )}

      <div style={{ flex: 1, overflowY: "auto", paddingRight: "10px" }}>
        {tab === 0 && <PDFUploadTab loading={loading} setLoading={setLoading} showStatus={showStatus} onSuccess={fetchStats} />}
        {tab === 1 && <FAQTab loading={loading} setLoading={setLoading} showStatus={showStatus} onSuccess={fetchStats} />}
        {tab === 2 && <ResolvedChatTab loading={loading} setLoading={setLoading} showStatus={showStatus} onSuccess={fetchStats} />}
        {tab === 3 && <StatsTab stats={stats} onRefresh={fetchStats} />}
        {tab === 4 && <ManageContentTab showStatus={showStatus} onSuccess={fetchStats} />}
      </div>
    </div>
  );
}

function PDFUploadTab({ loading, setLoading, showStatus, onSuccess }) {
  const [file, setFile] = useState(null);
  const [dept, setDept] = useState("General");

  const submit = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const result = await uploadPDF(file, dept);
      showStatus("success", result.message);
      setFile(null);
      onSuccess();
    } catch (e) {
      showStatus("error", e?.response?.data?.detail || "Upload failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="glass-card animate-slide-up" style={{ padding: "32px", maxWidth: "600px", display: "flex", flexDirection: "column", gap: "16px" }}>
      <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.7 }}>Upload academic PDFs. Text will be extracted and chunked into the knowledge base immediately.</p>
      
      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Department</label>
        <select className="input-base" value={dept} onChange={e => setDept(e.target.value)}>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>PDF File</label>
        <div style={{ border: "2px dashed var(--border-glass)", padding: "20px", borderRadius: "8px", textAlign: "center", cursor: "pointer" }} onClick={() => document.getElementById('pdfUpload').click()}>
          <input id="pdfUpload" type="file" accept=".pdf" onChange={e => setFile(e.target.files[0])} style={{ display: 'none' }} />
          {file ? (
            <div style={{ color: "var(--primary)" }}>📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)</div>
          ) : (
            <div style={{ color: "var(--text-muted)" }}>Click to browse or drag and drop a PDF file here.</div>
          )}
        </div>
      </div>

      <button className="btn-primary" style={{ marginTop: "10px", opacity: (!file || loading) ? 0.5 : 1 }} disabled={!file || loading} onClick={submit}>
        {loading ? "Processing..." : "Upload PDF to Knowledge Base"}
      </button>
    </div>
  );
}

function FAQTab({ loading, setLoading, showStatus, onSuccess }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [dept, setDept] = useState("General");

  const submit = async () => {
    if (!q.trim() || !a.trim()) return;
    setLoading(true);
    try {
      const result = await addFAQ({ question: q, answer: a, department: dept });
      showStatus("success", result.message);
      setQ(""); setA("");
      onSuccess();
    } catch (e) {
      showStatus("error", e?.response?.data?.detail || "Failed to add FAQ.");
    } finally { setLoading(false); }
  };

  return (
    <div className="glass-card animate-slide-up" style={{ padding: "32px", maxWidth: "600px", display: "flex", flexDirection: "column", gap: "16px" }}>
      <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.7 }}>Add a verified Q&A pair. The AI will use this info immediately.</p>
      
      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Department</label>
        <select className="input-base" value={dept} onChange={e => setDept(e.target.value)}>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Question</label>
        <input className="input-base" value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. What is the deadline for fee payment?" />
      </div>

      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Answer</label>
        <textarea className="input-base" style={{ minHeight: "100px", resize: "vertical" }} value={a} onChange={e => setA(e.target.value)} placeholder="Provide a clear, accurate answer..." />
      </div>

      <button className="btn-primary" style={{ marginTop: "10px", opacity: (!q.trim() || !a.trim() || loading) ? 0.5 : 1 }} disabled={!q.trim() || !a.trim() || loading} onClick={submit}>
        {loading ? "Adding..." : "Add FAQ"}
      </button>
    </div>
  );
}

function ResolvedChatTab({ loading, setLoading, showStatus, onSuccess }) {
  const [query, setQuery] = useState("");
  const [resolution, setResolution] = useState("");
  const [dept, setDept] = useState("General");

  const submit = async () => {
    if (!query.trim() || !resolution.trim()) return;
    setLoading(true);
    try {
      const result = await addResolvedChat({ student_query: query, agent_resolution: resolution, department: dept });
      showStatus("success", result.message);
      setQuery(""); setResolution("");
      onSuccess();
    } catch (e) {
      showStatus("error", e?.response?.data?.detail || "Failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="glass-card animate-slide-up" style={{ padding: "32px", maxWidth: "600px", display: "flex", flexDirection: "column", gap: "16px" }}>
      <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.7 }}>Convert a resolved human chat into AI knowledge.</p>
      
      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Department</label>
        <select className="input-base" value={dept} onChange={e => setDept(e.target.value)}>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Student Query</label>
        <textarea className="input-base" style={{ minHeight: "80px", resize: "vertical" }} value={query} onChange={e => setQuery(e.target.value)} placeholder="What did the student ask?" />
      </div>

      <div>
        <label style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px", display: "block" }}>Resolution</label>
        <textarea className="input-base" style={{ minHeight: "120px", resize: "vertical" }} value={resolution} onChange={e => setResolution(e.target.value)} placeholder="How was it resolved?" />
      </div>

      <button className="btn-primary" style={{ marginTop: "10px", opacity: (!query.trim() || !resolution.trim() || loading) ? 0.5 : 1 }} disabled={!query.trim() || !resolution.trim() || loading} onClick={submit}>
        {loading ? "Adding..." : "Add to Knowledge Base"}
      </button>
    </div>
  );
}

function StatsTab({ stats, onRefresh }) {
  if (!stats) return <div style={{ color: "var(--text-muted)" }}>Loading stats...</div>;
  
  const items = [
    { label: "Total Knowledge Chunks", value: stats.total_chunks, color: "#3B82F6", icon: "🧠" },
    { label: "PDF Chunks", value: stats.pdf_chunks, color: "#EF4444", icon: "📄" },
    { label: "FAQ Chunks", value: stats.faq_chunks, color: "#10B981", icon: "✅" },
    { label: "Resolved Chat Chunks", value: stats.resolved_chat_chunks, color: "#8B5CF6", icon: "💬" },
  ];

  return (
    <div className="animate-slide-up">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "32px" }}>
        {items.map(item => (
          <div key={item.label} className="glass-card" style={{ padding: "24px" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>{item.icon}</div>
            <div style={{ fontSize: "36px", fontWeight: 700, color: item.color, fontFamily: 'Outfit' }}>{item.value}</div>
            <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "8px", fontWeight: 500 }}>{item.label}</div>
          </div>
        ))}
      </div>
      <button className="btn-secondary" onClick={onRefresh}>🔄 Refresh Data</button>
    </div>
  );
}

function ManageContentTab({ showStatus, onSuccess }) {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchSources(); }, []);

  const fetchSources = async () => {
    setLoading(true);
    try {
      setSources(await getKnowledgeSources());
    } catch (e) {
      showStatus("error", "Failed to load sources.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (sourceUrl) => {
    if (!window.confirm(`Permanently delete knowledge derived from:\n${sourceUrl}?`)) return;
    try {
      const res = await deleteKnowledgeSource(sourceUrl);
      showStatus("success", res.message);
      fetchSources();
      onSuccess(); 
    } catch (e) {
      showStatus("error", e?.response?.data?.detail || "Deletion failed.");
    }
  };

  if (loading) return <div style={{ color: "var(--text-muted)" }}>Loading content list...</div>;

  return (
    <div className="animate-slide-up">
      <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "20px" }}>Deleting a source removes all of its chunks from the AI's searchable context.</p>
      
      <div className="glass-panel" style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-glass)", background: "rgba(0,0,0,0.2)" }}>
              <th style={{ padding: "16px", color: "var(--text-muted)", fontSize: "12px", textTransform: "uppercase" }}>Source / Title</th>
              <th style={{ padding: "16px", color: "var(--text-muted)", fontSize: "12px", textTransform: "uppercase" }}>Type</th>
              <th style={{ padding: "16px", color: "var(--text-muted)", fontSize: "12px", textTransform: "uppercase" }}>Dept.</th>
              <th style={{ padding: "16px", color: "var(--text-muted)", fontSize: "12px", textTransform: "uppercase" }}>Chunks</th>
              <th style={{ padding: "16px", color: "var(--text-muted)", fontSize: "12px", textTransform: "uppercase" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sources.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: "24px", textAlign: "center", color: "var(--text-muted)" }}>No sources found.</td></tr>
            ) : (
              sources.map((s, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "16px", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <strong style={{ color: "var(--text-main)" }}>{s.source}</strong><br/>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{new Date(s.added_at).toLocaleDateString()}</span>
                  </td>
                  <td style={{ padding: "16px", fontSize: "14px" }}>
                    {s.doc_type === 'pdf' ? '📄 PDF' : s.doc_type === 'faq' ? '✅ FAQ' : '💬 Chat'}
                  </td>
                  <td style={{ padding: "16px", color: "var(--text-main)" }}>{s.department}</td>
                  <td style={{ padding: "16px", fontFamily: "Outfit", fontWeight: 600 }}>{s.chunk_count}</td>
                  <td style={{ padding: "16px" }}>
                    <button className="btn-danger" style={{ padding: "6px 12px", fontSize: "12px" }} onClick={() => handleDelete(s.source)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useState } from "react";

export default function EscalationBanner({ departments, onEscalate }) {
  const [selectedDept, setSelectedDept] = useState("");

  return (
    <div className="glass-card" style={{ background: "linear-gradient(145deg, rgba(234, 179, 8, 0.1), rgba(217, 119, 6, 0.05))", border: "1px solid rgba(245, 158, 11, 0.3)", padding: "20px", display: "flex", gap: "16px", alignItems: "flex-start", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: "-20px", top: "-20px", fontSize: "120px", opacity: 0.05 }}>🧑‍💼</div>
      
      <div style={{ fontSize: "28px", filter: "drop-shadow(0 0 10px rgba(245, 158, 11, 0.4))", animation: "bounce 3s infinite" }}>🧑‍💼</div>
      <div style={{ flex: 1, zIndex: 1 }}>
        <h3 style={{ fontSize: "16px", color: "#FBBF24", marginBottom: "8px" }}>Would you like to speak with a human agent?</h3>
        <p style={{ fontSize: "14px", color: "rgba(253, 230, 138, 0.9)", lineHeight: "1.6", marginBottom: "16px" }}>
          I couldn't find a confident answer for your question. A support agent can help you directly. Please select the relevant department before connecting. 
        </p>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <select 
            className="input-base"
            style={{ 
               maxWidth: "250px", 
               background: "rgba(0, 0, 0, 0.3)", 
               border: "1px solid rgba(245, 158, 11, 0.4)",
               color: "#FEF3C7"
            }} 
            value={selectedDept} 
            onChange={e => setSelectedDept(e.target.value)}
          >
            <option value="" disabled>Select Department</option>
            {departments && departments.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          
          <button 
            className="btn-primary"
            style={{ 
               background: "linear-gradient(135deg, #D97706, #B45309)", 
               opacity: selectedDept ? 1 : 0.5, 
               boxShadow: selectedDept ? "0 4px 14px rgba(217, 119, 6, 0.4)" : "none",
               pointerEvents: selectedDept ? "auto" : "none"
            }} 
            disabled={!selectedDept}
            onClick={() => onEscalate(selectedDept)}
          >
            Connect me with an Agent &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

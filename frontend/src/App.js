import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./App.css";

// ── Pre-defined student behaviour profiles ────────────────────────────────────
const PROFILES = [
  {
    label: "At-Risk Dropout",
    icon: "⚠️",
    data: {
      message: "I don't understand anything anymore. Nothing makes sense and I've stopped attending sessions.",
      submission_count: 20,
      avg_score: 38,
      total_clicks: 150,
    },
  },
  {
    label: "Struggling but Present",
    icon: "😟",
    data: {
      message: "I'm trying but the material is really confusing. I need more help understanding the concepts.",
      submission_count: 80,
      avg_score: 52,
      total_clicks: 400,
    },
  },
  {
    label: "Average Student",
    icon: "📚",
    data: {
      message: "Things are okay. I attend most lectures and submit assignments on time.",
      submission_count: 130,
      avg_score: 65,
      total_clicks: 750,
    },
  },
  {
    label: "High Performer",
    icon: "🚀",
    data: {
      message: "I love this course! Actively participating in discussions and exploring extra resources.",
      submission_count: 190,
      avg_score: 88,
      total_clicks: 1400,
    },
  },
  {
    label: "Burnt Out High Achiever",
    icon: "🔥",
    data: {
      message: "I've been working so hard but I'm exhausted. I feel overwhelmed with the deadlines piling up.",
      submission_count: 175,
      avg_score: 79,
      total_clicks: 1200,
    },
  },
];

const ENGAGEMENT_CONFIG = {
  Engaged:    { color: "#22c55e", bg: "rgba(34,197,94,0.12)",  icon: "✦" },
  Confused:   { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: "?" },
  Disengaged: { color: "#ef4444", bg: "rgba(239,68,68,0.12)",  icon: "✕" },
};

function useDarkMode() {
  const [dark, setDark] = useState(() => localStorage.getItem("edurisk-theme") === "dark");
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("edurisk-theme", dark ? "dark" : "light");
  }, [dark]);
  return [dark, setDark];
}

function ProbabilityBar({ value, animated }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (animated) {
      const t = setTimeout(() => setWidth(value * 100), 80);
      return () => clearTimeout(t);
    }
    setWidth(value * 100);
  }, [value, animated]);

  let color = "#22c55e"; // LOW (green)
  if (value >= 0.6) color = "#ef4444"; // HIGH (red)
  else if (value >= 0.35) color = "#f59e0b"; // MEDIUM (orange)

  return (
    <div className="prob-bar-wrap">
      <div className="prob-bar-track">
        <div
          className="prob-bar-fill"
          style={{ width: `${width}%`, background: color }}
        />
        <div className="prob-bar-marker" style={{ left: `${width}%` }} />
      </div>
      <div className="prob-labels">
        <span>0%</span>
        <span style={{ color, fontWeight: 700 }}>{(value * 100).toFixed(1)}%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

function ResultPanel({ result, animate }) {
  if (!result) return null;
  
  let riskBadgeClass = "risk-low";
  let riskIcon = "⬇";
  if (result.dropout_risk === "HIGH") {
    riskBadgeClass = "risk-high";
    riskIcon = "⬆";
  } else if (result.dropout_risk === "MEDIUM") {
    riskBadgeClass = "risk-medium";
    riskIcon = "→";
  }
  
  const eng = ENGAGEMENT_CONFIG[result.engagement] || ENGAGEMENT_CONFIG.Confused;

  return (
    <div className={`result-panel ${animate ? "result-enter" : ""}`}>
      <div className="result-section">
        <span className="result-label">Dropout Risk</span>
        <span className={`risk-badge ${riskBadgeClass}`}>
          {riskIcon} {result.dropout_risk}
        </span>
      </div>

      <div className="result-section">
        <span className="result-label">Dropout Probability</span>
        <ProbabilityBar value={result.dropout_probability} animated={animate} />
      </div>

      <div className="result-section">
        <span className="result-label">Engagement Level</span>
        <span
          className="engagement-chip"
          style={{ color: eng.color, background: eng.bg, border: `1px solid ${eng.color}` }}
        >
          <span className="chip-icon">{eng.icon}</span>
          {result.engagement}
        </span>
      </div>

      <div className="result-section">
        <span className="result-label">Recommended Action</span>
        <div className="feedback-card">
          <span className="feedback-icon">{result.dropout_risk === "HIGH" ? "🚨" : result.dropout_risk === "MEDIUM" ? "⚠️" : "💡"}</span>
          <p>{result.feedback}</p>
        </div>
      </div>
    </div>
  );
}

function HistoryPanel({ history, onSelect, onExport, dark }) {
  if (history.length === 0) return null;
  return (
    <div className="history-panel">
      <div className="history-header">
        <span className="section-title">Prediction History</span>
        <button className="export-btn" onClick={onExport}>↓ Export CSV</button>
      </div>
      <div className="history-list">
        {history.map((h, i) => (
          <div key={i} className="history-item" onClick={() => onSelect(h)}>
            <div className="history-meta">
              <span className="history-index">#{history.length - i}</span>
              <span className={`mini-badge ${h.result.dropout_risk === "HIGH" ? "risk-high" : h.result.dropout_risk === "MEDIUM" ? "risk-medium" : "risk-low"}`}>
                {h.result.dropout_risk}
              </span>
              <span className="history-eng" style={{ color: ENGAGEMENT_CONFIG[h.result.engagement]?.color }}>
                {h.result.engagement}
              </span>
            </div>
            <div className="history-msg">{h.input.message.slice(0, 60)}…</div>
            <div className="history-time">{h.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useDarkMode();
  const [form, setForm] = useState({
    message: "",
    submission_count: "",
    avg_score: "",
    total_clicks: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [animate, setAnimate] = useState(false);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("edurisk-history") || "[]"); }
    catch { return []; }
  });
  const formRef = useRef();

  useEffect(() => {
    localStorage.setItem("edurisk-history", JSON.stringify(history));
  }, [history]);

  const setProfile = (profile) => {
    setForm({ ...profile.data });
    setResult(null);
    setError(null);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setAnimate(false);

    const payload = {
      message: form.message,
      submission_count: parseFloat(form.submission_count),
      avg_score: parseFloat(form.avg_score),
      total_clicks: parseFloat(form.total_clicks),
    };

    try {
      const { data } = await axios.post("http://localhost:8000/predict", payload);
      setResult(data);
      setAnimate(true);
      const now = new Date();
      const entry = {
        input: payload,
        result: data,
        time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to reach the prediction server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const rows = [
      ["#", "Time", "Message", "Submissions", "Avg Score", "Total Clicks", "Risk", "Probability", "Engagement", "Feedback"],
      ...history.map((h, i) => [
        history.length - i,
        h.time,
        `"${h.input.message.replace(/"/g, '""')}"`,
        h.input.submission_count,
        h.input.avg_score,
        h.input.total_clicks,
        h.result.dropout_risk,
        (h.result.dropout_probability * 100).toFixed(1) + "%",
        h.result.engagement,
        `"${h.result.feedback}"`,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `edurisk-predictions-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadHistoryEntry = (entry) => {
    setForm({
      message: entry.input.message,
      submission_count: entry.input.submission_count,
      avg_score: entry.input.avg_score,
      total_clicks: entry.input.total_clicks,
    });
    setResult(entry.result);
    setAnimate(true);
  };

  return (
    <div className="app-root">
      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">◈</span>
          <div>
            <span className="brand-title">EduRisk</span>
            <span className="brand-sub">Student Dropout Predictor</span>
          </div>
        </div>
        <button className="theme-toggle" onClick={() => setDark(!dark)} title="Toggle theme">
          {dark ? "☀" : "◑"}
        </button>
      </header>

      <main className="app-body">
        {/* Profiles bar */}
        <div className="profiles-bar">
          <span className="profiles-label">Quick Profiles:</span>
          {PROFILES.map((p) => (
            <button key={p.label} className="profile-btn" onClick={() => setProfile(p)}>
              {p.icon} {p.label}
            </button>
          ))}
        </div>

        <div className="workspace">
          {/* LEFT: Form */}
          <div className="form-col">
            <form className="predict-form" onSubmit={handleSubmit} ref={formRef}>
              <div className="form-section-title">Student Message</div>
              <textarea
                name="message"
                className="input-textarea"
                placeholder="Paste or type the student's forum message here…"
                value={form.message}
                onChange={handleChange}
                required
                rows={5}
              />

              <div className="form-section-title" style={{ marginTop: 20 }}>Academic Metrics</div>
              <div className="metrics-grid">
                {[
                  { name: "submission_count", label: "Submission Count", placeholder: "e.g. 150" },
                  { name: "avg_score", label: "Average Score", placeholder: "e.g. 65.0" },
                  { name: "total_clicks", label: "Total Clicks", placeholder: "e.g. 800" },
                ].map((f) => (
                  <div key={f.name} className="metric-field">
                    <label className="field-label">{f.label}</label>
                    <input
                      type="number"
                      name={f.name}
                      className="input-number"
                      placeholder={f.placeholder}
                      value={form[f.name]}
                      onChange={handleChange}
                      required
                      step="any"
                      min="0"
                    />
                  </div>
                ))}
              </div>

              <button className="submit-btn" type="submit" disabled={loading}>
                {loading ? (
                  <span className="spinner-row"><span className="spinner" /> Analysing…</span>
                ) : (
                  "▶ Predict Dropout Risk"
                )}
              </button>
            </form>

            {error && (
              <div className="error-box">
                <span className="error-icon">!</span>
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* RIGHT: Result */}
          <div className="result-col">
            {!result && !loading && (
              <div className="result-empty">
                <div className="empty-icon">◈</div>
                <p>Run a prediction to see results here.</p>
              </div>
            )}
            {loading && (
              <div className="result-empty">
                <div className="loading-dots">
                  <span /><span /><span />
                </div>
                <p>Running inference…</p>
              </div>
            )}
            <ResultPanel result={result} animate={animate} />
          </div>
        </div>

        {/* History */}
        <HistoryPanel
          history={history}
          onSelect={loadHistoryEntry}
          onExport={exportCSV}
          dark={dark}
        />
      </main>
    </div>
  );
}

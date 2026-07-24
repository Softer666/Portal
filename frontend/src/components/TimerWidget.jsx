import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

function formatElapsed(startedAt) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000));
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function TimerWidget({ onIssueClick }) {
  const { token } = useAuth();
  const [active, setActive] = useState(null);
  const [elapsed, setElapsed] = useState('00:00:00');

  async function refresh() {
    try {
      const data = await api.activeTimer(token);
      setActive(data);
    } catch { /* ignoruj bledy odswiezania w tle */ }
  }

  useEffect(() => { refresh(); }, [token]);

  useEffect(() => {
    if (!active) return;
    setElapsed(formatElapsed(active.started_at));
    const id = setInterval(() => setElapsed(formatElapsed(active.started_at)), 1000);
    return () => clearInterval(id);
  }, [active]);

  async function handleStop() {
    if (!active) return;
    await api.stopTimer(token, active.id);
    setActive(null);
  }

  if (!active) {
    return <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Brak aktywnego timera</span>;
  }

  return (
    <div className="timer-pill" onClick={() => onIssueClick?.(active.issue_id ?? active.project_id)}>
      <span>{elapsed}</span>
      <span style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {active.issue_title}
      </span>
      <button onClick={(e) => { e.stopPropagation(); handleStop(); }} aria-label="Zatrzymaj timer">stop</button>
    </div>
  );
}

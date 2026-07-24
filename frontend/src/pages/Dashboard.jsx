import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import TimerWidget from '../components/TimerWidget';
import KanbanBoard from '../components/KanbanBoard';

export default function Dashboard() {
  const { token, user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [activeMode, setActiveMode] = useState('web');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [issues, setIssues] = useState([]);
  const [timerKey, setTimerKey] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    api.projects(token).then((data) => {
      setProjects(data);
      const first = data.find((p) => p.type === activeMode);
      if (first) setActiveProjectId(first.id);
    });
  }, [token]);

  const loadIssues = useCallback(() => {
    if (!activeProjectId) return;
    api.issues(token, activeProjectId).then(setIssues).catch((e) => setError(e.message));
  }, [token, activeProjectId]);

  useEffect(() => { loadIssues(); }, [loadIssues]);

  function handleModeChange(mode) {
    setActiveMode(mode);
    const first = projects.find((p) => p.type === mode);
    setActiveProjectId(first ? first.id : null);
    setIssues([]);
  }

  async function handleStartTimer(issue) {
    setError('');
    try {
      await api.startTimer(token, issue.id);
      setTimerKey((k) => k + 1); // wymusza odswiezenie widgetu timera
    } catch (err) {
      if (err.status === 409) {
        setError(`Masz juz aktywny timer na: "${err.payload.active_worklog.issue_title}". Zatrzymaj go najpierw.`);
      } else {
        setError(err.message);
      }
    }
  }

  const activeProject = projects.find((p) => p.id === activeProjectId);

  return (
    <div className="app-shell">
      <Sidebar
        projects={projects}
        activeMode={activeMode}
        onModeChange={handleModeChange}
        activeProjectId={activeProjectId}
        onProjectChange={setActiveProjectId}
      />

      <div>
        <div className="topbar">
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {user?.name} · <span onClick={logout} style={{ cursor: 'pointer' }}>wyloguj</span>
          </div>
          <TimerWidget key={timerKey} />
        </div>

        {error && <p className="error-text" style={{ padding: '0 20px' }}>{error}</p>}

        {activeProject ? (
          <KanbanBoard project={activeProject} issues={issues} onStartTimer={handleStartTimer} />
        ) : (
          <p style={{ padding: 20, color: 'var(--text-muted)' }}>Wybierz projekt z panelu bocznego.</p>
        )}
      </div>
    </div>
  );
}

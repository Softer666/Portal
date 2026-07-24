const MODES = [
  { key: 'web', label: 'Web' },
  { key: 'it_support', label: 'IT support' },
  { key: 'cctv', label: 'CCTV' },
];

export default function Sidebar({ projects, activeMode, onModeChange, activeProjectId, onProjectChange }) {
  const projectsInMode = projects.filter((p) => p.type === activeMode);

  return (
    <div className="sidebar">
      <div className="sidebar-brand">SofterStudio</div>

      {MODES.map((mode) => (
        <div
          key={mode.key}
          className={`mode-item${activeMode === mode.key ? ' active' : ''}`}
          onClick={() => onModeChange(mode.key)}
        >
          {mode.label}
        </div>
      ))}

      <div className="project-list">
        <p className="label">Projekty</p>
        {projectsInMode.length === 0 && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '0 8px' }}>Brak projektow</p>
        )}
        {projectsInMode.map((p) => (
          <div
            key={p.id}
            className={`project-item${activeProjectId === p.id ? ' active' : ''}`}
            onClick={() => onProjectChange(p.id)}
          >
            {p.name}
          </div>
        ))}
      </div>
    </div>
  );
}

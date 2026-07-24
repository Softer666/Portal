export default function IssueCard({ issue, onStartTimer, onOpen }) {
  const initials = (issue.assignee_name || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="issue-card" onClick={() => onOpen?.(issue)}>
      <p className="issue-card-title">{issue.title}</p>
      <div className="issue-card-footer">
        <span className={`badge badge-${issue.type}`}>{issue.type}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={(e) => { e.stopPropagation(); onStartTimer?.(issue); }}
            style={{ padding: '2px 8px', fontSize: 11 }}
            aria-label="Uruchom timer"
          >
            start
          </button>
          <div className="avatar" title={issue.assignee_name || 'Nieprzypisane'}>{initials}</div>
        </div>
      </div>
    </div>
  );
}

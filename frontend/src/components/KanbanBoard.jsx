import { STATUS_FLOW, STATUS_LABELS } from '../statusFlow';
import IssueCard from './IssueCard';

export default function KanbanBoard({ project, issues, onStartTimer, onOpenIssue }) {
  const statuses = STATUS_FLOW[project.type] || STATUS_FLOW.other;

  return (
    <div className="board">
      {statuses.map((status) => {
        const columnIssues = issues.filter((i) => i.status === status);
        return (
          <div key={status}>
            <p className="board-column-title">{STATUS_LABELS[status] || status} · {columnIssues.length}</p>
            {columnIssues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} onStartTimer={onStartTimer} onOpen={onOpenIssue} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

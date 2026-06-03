'use client';
import { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
  onEdit: () => void;
  onDelete: (id: string) => void;
  onToggleStatus: (task: Task) => void;
  onUpdateStatus: (id: string, status: Task['status']) => void;
}

function formatDate(date: string | null) {
  if (!date) return null;
  const d = new Date(date);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.ceil(diff / 86400000);
  if (days < -1) return { text: `${Math.abs(days)}d overdue`, overdue: true };
  if (days === -1) return { text: 'Yesterday', overdue: true };
  if (days === 0) return { text: 'Today', overdue: false };
  if (days === 1) return { text: 'Tomorrow', overdue: false };
  if (days < 7) return { text: `${days}d left`, overdue: false };
  return { text: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), overdue: false };
}

const priorityDot: Record<string, string> = {
  high: 'var(--danger)',
  medium: 'var(--warn)',
  low: 'var(--accent3)',
};

const statusLabel: Record<string, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

const statusClass: Record<string, string> = {
  'todo': 'badge-todo',
  'in-progress': 'badge-inprogress',
  'done': 'badge-done',
};

export default function TaskCard({ task, compact, onEdit, onDelete, onToggleStatus, onUpdateStatus }: TaskCardProps) {
  const due = formatDate(task.dueDate);
  const isDone = task.status === 'done';

  if (compact) {
    return (
      <div className={`task-card priority-${task.priority}`} onClick={onEdit}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <button
            className={`check-btn ${isDone ? 'checked' : ''}`}
            onClick={e => { e.stopPropagation(); onToggleStatus(task); }}
            style={{ marginTop: '1px' }}
          >
            {isDone && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontSize: '13px', fontWeight: 500, color: isDone ? 'var(--text3)' : 'var(--text)',
              textDecoration: isDone ? 'line-through' : 'none',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{task.title}</p>
            {due && <span style={{ fontSize: '11px', color: due.overdue ? 'var(--danger)' : 'var(--text3)' }}>{due.text}</span>}
          </div>
        </div>
      </div>
    );
  }

  const nextStatuses: Task['status'][] = task.status === 'todo' ? ['in-progress', 'done'] : task.status === 'in-progress' ? ['todo', 'done'] : ['todo', 'in-progress'];

  return (
    <div className={`task-card priority-${task.priority}`}>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        {/* Check */}
        <button
          className={`check-btn ${isDone ? 'checked' : ''}`}
          onClick={() => onToggleStatus(task)}
          style={{ marginTop: '2px' }}
        >
          {isDone && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '6px' }}>
            <h3 style={{
              fontSize: '15px', fontWeight: 600, color: isDone ? 'var(--text3)' : 'var(--text)',
              textDecoration: isDone ? 'line-through' : 'none',
              lineHeight: 1.3, flex: 1,
            }}>
              {task.title}
            </h3>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              <button className="btn btn-icon" onClick={onEdit} title="Edit">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button className="btn btn-icon" onClick={() => onDelete(task.id)} title="Delete"
                style={{ color: 'var(--danger)', borderColor: 'rgba(244,63,94,0.2)', background: 'rgba(244,63,94,0.05)' }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              </button>
            </div>
          </div>

          {task.description && (
            <p style={{ fontSize: '13px', color: 'var(--text2)', lineHeight: 1.5, marginBottom: '10px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {task.description}
            </p>
          )}

          {/* Meta row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            {/* Status select */}
            <select
              className="badge"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, padding: '3px 10px', appearance: 'none' }}
              value={task.status}
              onChange={e => onUpdateStatus(task.id, e.target.value as Task['status'])}
              onClick={e => e.stopPropagation()}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            {/* Priority */}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text2)' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: priorityDot[task.priority], display: 'inline-block' }} />
              {task.priority}
            </span>

            {/* Tags */}
            {task.tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}

            {/* Due date */}
            {due && (
              <span style={{
                marginLeft: 'auto', fontSize: '11px', fontWeight: 500,
                color: due.overdue ? 'var(--danger)' : 'var(--text3)',
                display: 'flex', alignItems: 'center', gap: '4px',
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {due.text}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

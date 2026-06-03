'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Task } from '@/types';
import TaskModal from '@/components/TaskModal';
import TaskCard from '@/components/TaskCard';
import Sidebar from '@/components/Sidebar';
import StatsBar from '@/components/StatsBar';

export type FilterStatus = 'all' | 'todo' | 'in-progress' | 'done';
export type SortBy = 'created' | 'dueDate' | 'priority';
export type ViewMode = 'list' | 'board';

export interface User { id: string; email: string; name: string; }

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sort, setSort] = useState<SortBy>('created');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [modal, setModal] = useState<{ open: boolean; task?: Task }>({ open: false });
  const [activeView, setActiveView] = useState('dashboard');
  const router = useRouter();

  const fetchUser = useCallback(async () => {
    const res = await fetch('/api/auth/me');
    if (!res.ok) { router.push('/auth'); return; }
    const data = await res.json();
    setUser(data.user);
  }, [router]);

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    if (!res.ok) return;
    const data = await res.json();
    setTasks(data.tasks);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchUser();
    fetchTasks();
    // Poll for real-time updates every 5s
    const interval = setInterval(fetchTasks, 5000);
    return () => clearInterval(interval);
  }, [fetchUser, fetchTasks]);

  const handleCreateTask = async (taskData: Partial<Task>) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData),
    });
    if (res.ok) { await fetchTasks(); setModal({ open: false }); }
    return res;
  };

  const handleUpdateTask = async (id: string, data: Partial<Task>) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) await fetchTasks();
    return res;
  };

  const handleDeleteTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    setTasks(t => t.filter(task => task.id !== id));
  };

  const handleToggleStatus = async (task: Task) => {
    const next = task.status === 'done' ? 'todo' : task.status === 'todo' ? 'in-progress' : 'done';
    await handleUpdateTask(task.id, { status: next });
  };

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'DELETE' });
    router.push('/auth');
  };

  // Filter + Sort + Search
  const filtered = tasks
    .filter(t => filter === 'all' || t.status === filter)
    .filter(t => {
      if (!search) return true;
      const q = search.toLowerCase();
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.tags.some(tag => tag.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (sort === 'priority') {
        const p = { high: 0, medium: 1, low: 2 };
        return p[a.priority] - p[b.priority];
      }
      if (sort === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length,
    overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
  };

  const boardColumns: { key: Task['status']; label: string; color: string }[] = [
    { key: 'todo', label: 'To Do', color: 'var(--text3)' },
    { key: 'in-progress', label: 'In Progress', color: 'var(--accent)' },
    { key: 'done', label: 'Done', color: 'var(--accent3)' },
  ];

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
      <div className="spinner" style={{ width: '32px', height: '32px' }} />
      <p style={{ color: 'var(--text2)', fontSize: '14px' }}>Loading your workspace…</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar user={user} activeView={activeView} onViewChange={setActiveView} onLogout={handleLogout} stats={stats} />

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <header style={{
          padding: '20px 28px', borderBottom: '1px solid var(--border)',
          background: 'rgba(8,11,20,0.6)', backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: '16px', flexWrap: 'wrap',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: 'var(--text)' }}>
              {activeView === 'dashboard' ? 'Dashboard' : activeView === 'tasks' ? 'All Tasks' : activeView === 'analytics' ? 'Analytics' : 'Settings'}
            </h2>
            <p style={{ color: 'var(--text2)', fontSize: '13px', marginTop: '2px' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="notif-dot" />
            <button
              className="btn btn-primary"
              onClick={() => setModal({ open: true })}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
              New Task
            </button>
          </div>
        </header>

        <main style={{ flex: 1, overflowY: 'auto', padding: '24px 28px 100px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Stats */}
          <StatsBar stats={stats} />

          {/* Controls */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-wrap" style={{ flex: 1, minWidth: '200px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                className="input"
                placeholder="Search tasks, tags…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="tab-bar" style={{ flexShrink: 0 }}>
              {(['all', 'todo', 'in-progress', 'done'] as FilterStatus[]).map(f => (
                <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : f === 'todo' ? 'Todo' : f === 'in-progress' ? 'Active' : 'Done'}
                </button>
              ))}
            </div>

            <select className="input" value={sort} onChange={e => setSort(e.target.value as SortBy)} style={{ width: 'auto' }}>
              <option value="created">Newest</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
            </select>

            <div className="tab-bar" style={{ flexShrink: 0 }}>
              <button className={`tab ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              </button>
              <button className={`tab ${viewMode === 'board' ? 'active' : ''}`} onClick={() => setViewMode('board')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="10" rx="1"/><rect x="14" y="17" width="7" height="4" rx="1"/></svg>
              </button>
            </div>
          </div>

          {/* Task Views */}
          {viewMode === 'list' ? (
            filtered.length === 0 ? (
              <div className="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 12h6M9 8h6M9 16h4"/></svg>
                <p style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text2)' }}>
                  {search ? 'No tasks match your search' : 'No tasks yet'}
                </p>
                <p style={{ fontSize: '13px' }}>
                  {!search && 'Click "New Task" to get started'}
                </p>
              </div>
            ) : (
              <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filtered.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={() => setModal({ open: true, task })}
                    onDelete={handleDeleteTask}
                    onToggleStatus={handleToggleStatus}
                    onUpdateStatus={(id, status) => handleUpdateTask(id, { status })}
                  />
                ))}
              </div>
            )
          ) : (
            // Board view
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', alignItems: 'start' }}>
              {boardColumns.map(col => {
                const colTasks = filtered.filter(t => t.status === col.key);
                return (
                  <div key={col.key} style={{ background: 'rgba(17,24,39,0.5)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: col.color }} />
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '13px', color: 'var(--text)' }}>{col.label}</span>
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--text3)', background: 'var(--surface)', padding: '2px 8px', borderRadius: '20px', border: '1px solid var(--border)' }}>
                        {colTasks.length}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {colTasks.length === 0 ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text3)', fontSize: '13px' }}>Empty</div>
                      ) : colTasks.map(task => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          compact
                          onEdit={() => setModal({ open: true, task })}
                          onDelete={handleDeleteTask}
                          onToggleStatus={handleToggleStatus}
                          onUpdateStatus={(id, status) => handleUpdateTask(id, { status })}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Mobile nav */}
      <nav className="mobile-nav">
        {[
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, label: 'Dashboard', id: 'dashboard' },
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>, label: 'Tasks', id: 'tasks' },
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>, label: 'New', id: 'new', action: () => setModal({ open: true }) },
        ].map(item => (
          <button
            key={item.id}
            onClick={item.action || (() => setActiveView(item.id))}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
              background: 'none', border: 'none', cursor: 'pointer',
              color: item.id === 'new' ? 'var(--accent)' : activeView === item.id ? 'var(--text)' : 'var(--text2)',
              fontSize: '10px', fontFamily: 'var(--font-body)',
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Task Modal */}
      {modal.open && (
        <TaskModal
          task={modal.task}
          onClose={() => setModal({ open: false })}
          onCreate={handleCreateTask}
          onUpdate={handleUpdateTask}
        />
      )}
    </div>
  );
}

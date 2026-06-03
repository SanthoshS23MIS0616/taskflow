'use client';

interface StatsBarProps {
  stats: { total: number; todo: number; inProgress: number; done: number; overdue: number };
}

export default function StatsBar({ stats }: StatsBarProps) {
  const items = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 12h6M9 8h6M9 16h4"/></svg>,
      color: 'var(--accent)',
      gradient: 'linear-gradient(135deg, rgba(79,142,247,0.15), rgba(79,142,247,0.03))',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
      color: '#fb923c',
      gradient: 'linear-gradient(135deg, rgba(251,146,60,0.12), rgba(251,146,60,0.02))',
    },
    {
      label: 'Completed',
      value: stats.done,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
      color: 'var(--accent3)',
      gradient: 'linear-gradient(135deg, rgba(6,214,160,0.12), rgba(6,214,160,0.02))',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
      color: 'var(--danger)',
      gradient: 'linear-gradient(135deg, rgba(244,63,94,0.12), rgba(244,63,94,0.02))',
    },
  ];

  return (
    <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
      {items.map(item => (
        <div key={item.label} className="stat-card" style={{ background: item.gradient }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div style={{ color: item.color, opacity: 0.8 }}>{item.icon}</div>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: item.color, lineHeight: 1 }}>
            {item.value}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text2)', marginTop: '4px', fontWeight: 500 }}>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}

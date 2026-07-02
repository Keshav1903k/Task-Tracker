import React from 'react';
import { useTasks } from '../context/TaskContext';

export const Sidebar = ({ selectedCategory, setSelectedCategory }) => {
  const { tasks } = useTasks();

  const categories = [
    { id: 'all', label: 'All Tasks', class: '' },
    { id: 'work', label: 'Work', class: 'work' },
    { id: 'personal', label: 'Personal', class: 'personal' },
    { id: 'shopping', label: 'Shopping', class: 'shopping' },
    { id: 'ideas', label: 'Ideas', class: 'ideas' },
    { id: 'urgent', label: 'Urgent', class: 'urgent' }
  ];

  // Helper to count tasks in category
  const getCategoryCount = (catId) => {
    if (catId === 'all') return tasks.length;
    return tasks.filter(t => t.category === catId).length;
  };

  return (
    <aside className="sidebar" id="sidebar-navigation">
      {/* Brand Title */}
      <div className="brand">
        <div className="brand-logo">V</div>
        <span className="brand-name">VeloTask</span>
      </div>

      {/* Nav Section */}
      <div className="sidebar-nav">
        <span className="nav-header">Workspaces</span>
        {categories.map(cat => {
          const count = getCategoryCount(cat.id);
          const isActive = selectedCategory === cat.id;

          return (
            <div
              key={cat.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
              id={`nav-cat-${cat.id}`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setSelectedCategory(cat.id);
                }
              }}
            >
              <div className="nav-item-content">
                {cat.id !== 'all' && (
                  <span className={`category-dot ${cat.class}`}></span>
                )}
                <span>{cat.label}</span>
              </div>
              <span className="badge">{count}</span>
            </div>
          );
        })}
      </div>

      {/* Sidebar Footer Info */}
      <div style={{ marginTop: 'auto', padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <p>© 2026 VeloTask</p>
        <p style={{ marginTop: '0.2rem' }}>Status: Production Ready</p>
      </div>
    </aside>
  );
};

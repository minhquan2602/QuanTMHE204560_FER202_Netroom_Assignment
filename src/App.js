import React, { useState, useEffect, useCallback } from 'react';

// ─── Mock data ─────────────────────────────────────────────────────────────
const INITIAL_COMPUTERS = [
  { id: 1, name: 'PC-LAB-01', ip: '192.168.1.101', user: 'student01', status: 'online',  room: 'Room A' },
  { id: 2, name: 'PC-LAB-02', ip: '192.168.1.102', user: 'student02', status: 'online',  room: 'Room A' },
  { id: 3, name: 'PC-LAB-03', ip: '192.168.1.103', user: 'student03', status: 'locked',  room: 'Room A' },
  { id: 4, name: 'PC-LAB-04', ip: '192.168.1.104', user: '',          status: 'offline', room: 'Room A' },
  { id: 5, name: 'PC-LAB-05', ip: '192.168.1.105', user: 'student05', status: 'online',  room: 'Room A' },
  { id: 6, name: 'PC-LAB-06', ip: '192.168.1.106', user: 'student06', status: 'online',  room: 'Room A' },
  { id: 7, name: 'PC-LAB-07', ip: '192.168.1.107', user: '',          status: 'offline', room: 'Room B' },
  { id: 8, name: 'PC-LAB-08', ip: '192.168.1.108', user: 'student08', status: 'online',  room: 'Room B' },
  { id: 9, name: 'PC-LAB-09', ip: '192.168.1.109', user: 'student09', status: 'locked',  room: 'Room B' },
  { id:10, name: 'PC-LAB-10', ip: '192.168.1.110', user: 'student10', status: 'online',  room: 'Room B' },
  { id:11, name: 'PC-LAB-11', ip: '192.168.1.111', user: '',          status: 'offline', room: 'Room B' },
  { id:12, name: 'PC-LAB-12', ip: '192.168.1.112', user: 'student12', status: 'online',  room: 'Room B' },
];

// ─── Toast ─────────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);
  return { toasts, addToast };
}

function ToastContainer({ toasts }) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span className="toast-icon">{icons[t.type]}</span>
          <span className="toast-msg">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Modal ─────────────────────────────────────────────────────────────────
function Modal({ title, icon, onClose, children, footer }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">
            <span className="modal-icon">{icon}</span>
            {title}
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// ─── PC Card ───────────────────────────────────────────────────────────────
function PCCard({ pc, selected, onSelect, onAction }) {
  return (
    <div
      className={`pc-card status-${pc.status} ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(pc.id)}
    >
      <div
        className={`pc-select-check ${selected ? 'checked' : ''}`}
        onClick={e => { e.stopPropagation(); onSelect(pc.id); }}
      >
        {selected && '✓'}
      </div>

      <div className="pc-card-header">
        <div className="pc-icon">🖥️</div>
        <span className={`pc-status-badge ${pc.status}`}>
          <span className="status-pulse" />
          {pc.status === 'online' ? 'Online' : pc.status === 'offline' ? 'Offline' : 'Locked'}
        </span>
      </div>

      <div className="pc-name">{pc.name}</div>
      <div className="pc-ip">{pc.ip}</div>
      <div className="pc-user">{pc.user ? `👤 ${pc.user}` : '— No user logged in —'}</div>

      <div className="pc-actions" onClick={e => e.stopPropagation()}>
        {pc.status === 'offline' ? (
          <button className="action-btn poweron" title="Power On" onClick={() => onAction('poweron', pc)}>
            <span className="action-icon">⚡</span>Wake
          </button>
        ) : (
          <button className="action-btn shutdown" title="Shutdown" onClick={() => onAction('shutdown', pc)}>
            <span className="action-icon">⏻</span>Off
          </button>
        )}
        <button className="action-btn lock" title="Lock Screen" disabled={pc.status === 'offline'}
          onClick={() => onAction('lock', pc)}>
          <span className="action-icon">{pc.status === 'locked' ? '🔓' : '🔒'}</span>
          {pc.status === 'locked' ? 'Unlock' : 'Lock'}
        </button>
        <button className="action-btn message" title="Send Message" disabled={pc.status === 'offline'}
          onClick={() => onAction('message', pc)}>
          <span className="action-icon">💬</span>Msg
        </button>
        <button className="action-btn rename" title="Edit Info" onClick={() => onAction('edit', pc)}>
          <span className="action-icon">📋</span>Info
        </button>
      </div>
    </div>
  );
}

// ─── Sidebar ───────────────────────────────────────────────────────────────
function Sidebar({ view, setView, computers }) {
  const online  = computers.filter(c => c.status === 'online').length;
  const offline = computers.filter(c => c.status === 'offline').length;
  const locked  = computers.filter(c => c.status === 'locked').length;

  const navItems = [
    { id: 'dashboard', icon: '🗂️', label: 'Dashboard' },
    { id: 'computers', icon: '🖥️', label: 'Computers', badge: computers.length },
    { id: 'activity',  icon: '📋', label: 'Activity Log' },
    { id: 'settings',  icon: '⚙️', label: 'Settings' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">🌐</div>
        <h1>NetRoom Controller</h1>
        <p>Lab Management System</p>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${view === item.id ? 'active' : ''}`}
            onClick={() => setView(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
            {item.badge != null && <span className="nav-badge">{item.badge}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-stats">
        <h4>Live Status</h4>
        <div className="stat-row">
          <span className="stat-label"><span className="stat-dot online" />Online</span>
          <span className="stat-value">{online}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label"><span className="stat-dot offline" />Offline</span>
          <span className="stat-value">{offline}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label"><span className="stat-dot locked" />Locked</span>
          <span className="stat-value">{locked}</span>
        </div>
      </div>
    </aside>
  );
}

// ─── Broadcast Bar ─────────────────────────────────────────────────────────
function BroadcastBar({ selected, computers, onBroadcast, onClear }) {
  if (selected.length === 0) return null;
  const names = selected.length === 1
    ? computers.find(c => c.id === selected[0])?.name
    : `${selected.length} computers`;

  return (
    <div className="broadcast-bar">
      <span className="broadcast-info">
        Selected: <strong>{names}</strong>
      </span>
      <div className="broadcast-actions">
        <button className="btn btn-danger btn-sm" onClick={() => onBroadcast('shutdown')}>⏻ Shutdown All</button>
        <button className="btn btn-warning btn-sm" onClick={() => onBroadcast('lock')}>🔒 Lock All</button>
        <button className="btn btn-primary btn-sm" onClick={() => onBroadcast('message')}>💬 Message All</button>
        <button className="btn btn-ghost btn-sm" onClick={onClear}>✕ Clear</button>
      </div>
    </div>
  );
}

// ─── Activity Log ──────────────────────────────────────────────────────────
function ActivityLog({ logs }) {
  const typeIcon = { shutdown: '⏻', lock: '🔒', unlock: '🔓', message: '💬', rename: '✏️', poweron: '⚡', add: '➕', remove: '🗑️' };
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Activity Log</div>
          <div className="page-subtitle">Recent admin actions across all computers</div>
        </div>
      </div>
      {logs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No activity recorded yet</p>
        </div>
      ) : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>Target</th>
                <th>Detail</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {[...logs].reverse().map(log => (
                <tr key={log.id}>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{log.time}</td>
                  <td>{typeIcon[log.type] || '•'} {log.type}</td>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{log.target}</td>
                  <td>{log.detail || '—'}</td>
                  <td>
                    <span style={{
                      color: log.result === 'success' ? 'var(--accent-green)' : 'var(--accent-red)',
                      fontWeight: 600, fontSize: 11
                    }}>
                      {log.result === 'success' ? '✅ OK' : '❌ Failed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Settings view ─────────────────────────────────────────────────────────
function Settings({ subnet, setSubnet }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Settings</div>
          <div className="page-subtitle">Configure network and application preferences</div>
        </div>
      </div>
      <div style={{ maxWidth: 520, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 24 }}>
        <div style={{ marginBottom: 20 }}>
          <div className="form-label" style={{ marginBottom: 8 }}>Subnet / Network Range</div>
          <input className="form-input" value={subnet} onChange={e => setSubnet(e.target.value)}
            placeholder="e.g. 192.168.1" style={{ width: '100%' }} />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
            Used for IP auto-generation when adding new computers
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <div className="form-label" style={{ marginBottom: 8 }}>Refresh Interval</div>
          <select className="filter-select" style={{ width: '100%' }}>
            <option>10 seconds</option>
            <option>30 seconds</option>
            <option>60 seconds</option>
          </select>
        </div>
        <div style={{ padding: '12px 14px', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          ℹ️ <strong>Note:</strong> In a production environment, connect this dashboard to an Express backend running
          PowerShell commands (<code style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>shutdown /m \\HOST</code>,&nbsp;
          <code style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>msg * /server:HOST</code>, etc.)
          on the administrator machine.
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard overview ────────────────────────────────────────────────────
function Dashboard({ computers, onNavigate }) {
  const online  = computers.filter(c => c.status === 'online').length;
  const offline = computers.filter(c => c.status === 'offline').length;
  const locked  = computers.filter(c => c.status === 'locked').length;
  const rooms   = [...new Set(computers.map(c => c.room))];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Overview of all lab computers</div>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('computers')}>
            🖥️ Manage Computers
          </button>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-card-label">Total PCs</span>
          <span className="stat-card-value blue">{computers.length}</span>
          <span className="stat-card-sub">across {rooms.length} rooms</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Online</span>
          <span className="stat-card-value green">{online}</span>
          <span className="stat-card-sub">{Math.round(online/computers.length*100)}% of fleet</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Offline</span>
          <span className="stat-card-value red">{offline}</span>
          <span className="stat-card-sub">Need attention</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Locked</span>
          <span className="stat-card-value orange">{locked}</span>
          <span className="stat-card-sub">Screen locked</span>
        </div>
      </div>

      <div style={{ marginBottom: 16, fontWeight: 700, fontSize: 14, color: 'var(--text-secondary)' }}>
        By Room
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {rooms.map(room => {
          const pcs = computers.filter(c => c.room === room);
          const on  = pcs.filter(c => c.status === 'online').length;
          return (
            <div key={room} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
                <span>🏢 {room}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{pcs.length} PCs</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {pcs.map(pc => (
                  <div key={pc.id} title={`${pc.name} (${pc.status})`}
                    style={{
                      width: 20, height: 20, borderRadius: 4,
                      background: pc.status === 'online' ? 'var(--accent-green)'
                        : pc.status === 'locked' ? 'var(--accent-orange)' : 'var(--accent-red)',
                      opacity: 0.8, cursor: 'pointer',
                    }}
                    onClick={() => onNavigate('computers')}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                <span style={{ color: 'var(--accent-green)' }}>● {on} online</span>
                <span style={{ color: 'var(--accent-red)' }}>● {pcs.filter(c=>c.status==='offline').length} offline</span>
                <span style={{ color: 'var(--accent-orange)' }}>● {pcs.filter(c=>c.status==='locked').length} locked</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Computers View ────────────────────────────────────────────────────────
function ComputersView({ computers, setComputers, selected, setSelected, onAction, addLog }) {
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState('all');
  const [room, setRoom]       = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newPc, setNewPc]     = useState({ name: '', ip: '', user: '', room: 'Room A' });

  const rooms = [...new Set(computers.map(c => c.room))];

  const filtered = computers.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = c.name.toLowerCase().includes(q) || c.ip.includes(q) || c.user.toLowerCase().includes(q);
    const matchStatus = filter === 'all' || c.status === filter;
    const matchRoom   = room === 'all' || c.room === room;
    return matchSearch && matchStatus && matchRoom;
  });

  const toggleSelect = id => setSelected(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const toggleAll = () => {
    const filteredIds = filtered.map(c => c.id);
    const allSelected = filteredIds.every(id => selected.includes(id));
    setSelected(allSelected ? selected.filter(id => !filteredIds.includes(id)) : [...new Set([...selected, ...filteredIds])]);
  };

  const handleAdd = () => {
    if (!newPc.name || !newPc.ip) return;
    const pc = { ...newPc, id: Date.now(), status: 'offline' };
    setComputers(prev => [...prev, pc]);
    addLog({ type: 'add', target: pc.name, detail: pc.ip, result: 'success' });
    setNewPc({ name: '', ip: '', user: '', mac: '', room: 'Room A' });
    setShowAdd(false);
  };

  const handleRemove = (pc) => {
    setComputers(prev => prev.filter(c => c.id !== pc.id));
    setSelected(prev => prev.filter(id => id !== pc.id));
    addLog({ type: 'remove', target: pc.name, detail: '', result: 'success' });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Computers</div>
          <div className="page-subtitle">{filtered.length} of {computers.length} computers shown</div>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost btn-sm" onClick={toggleAll}>
            {filtered.every(c => selected.includes(c.id)) ? '☐ Deselect All' : '☑ Select All'}
          </button>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            ＋ Add Computer
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input placeholder="Search by name, IP or user…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="locked">Locked</option>
        </select>
        <select className="filter-select" value={room} onChange={e => setRoom(e.target.value)}>
          <option value="all">All Rooms</option>
          {rooms.map(r => <option key={r}>{r}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🖥️</div>
          <p>No computers match your filters</p>
        </div>
      ) : (
        <div className="pc-grid" style={{ paddingBottom: selected.length ? 80 : 0 }}>
          {filtered.map(pc => (
            <div key={pc.id} style={{ position: 'relative' }}>
              <PCCard
                pc={pc}
                selected={selected.includes(pc.id)}
                onSelect={toggleSelect}
                onAction={onAction}
              />
            </div>
          ))}
        </div>
      )}

      {/* Add Computer Modal */}
      {showAdd && (
        <Modal title="Add Computer" icon="🖥️" onClose={() => setShowAdd(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd}>Add Computer</button>
            </>
          }
        >
          <div className="add-pc-form">
            <div className="form-group">
              <label className="form-label">Computer Name *</label>
              <input className="form-input" placeholder="PC-LAB-13"
                value={newPc.name} onChange={e => setNewPc(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">IP Address *</label>
              <input className="form-input" placeholder="192.168.1.113"
                value={newPc.ip} onChange={e => setNewPc(p => ({ ...p, ip: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Current User</label>
              <input className="form-input" placeholder="student13"
                value={newPc.user} onChange={e => setNewPc(p => ({ ...p, user: e.target.value }))} />
            </div>
            <div className="form-group full">
              <label className="form-label">Room</label>
              <input className="form-input" placeholder="Room A"
                value={newPc.room} onChange={e => setNewPc(p => ({ ...p, room: e.target.value }))} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── App Root ──────────────────────────────────────────────────────────────
export default function App() {
  const [computers, setComputers] = useState(INITIAL_COMPUTERS);
  const [view, setView]           = useState('dashboard');
  const [selected, setSelected]   = useState([]);
  const [modal, setModal]         = useState(null);
  const [logs, setLogs]           = useState([]);
  const [subnet, setSubnet]       = useState('192.168.1');

  const { toasts, addToast } = useToast();

  const addLog = useCallback(({ type, target, detail, result }) => {
    setLogs(prev => [...prev, {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      type, target, detail, result
    }]);
  }, []);

  // ── Core action executor ────────────────────────────────────────────────
  const executeAction = useCallback((type, pc, extra = {}) => {
    setComputers(prev => prev.map(c => {
      if (c.id !== pc.id) return c;
      switch (type) {
        case 'shutdown': return { ...c, status: 'offline', user: '' };
        case 'poweron':  return { ...c, status: 'online' };
        case 'lock':     return { ...c, status: c.status === 'locked' ? 'online' : 'locked' };
        case 'edit':     return { ...c, ...extra.info };
        default:         return c;
      }
    }));

    const messages = {
      shutdown: `🔴 ${pc.name} is shutting down`,
      poweron:  `🟢 ${pc.name} powered on (WOL sent)`,
      lock:     pc.status === 'locked' ? `🔓 ${pc.name} unlocked` : `🔒 ${pc.name} screen locked`,
      message:  `💬 Message sent to ${pc.name}`,
      edit:     `📋 ${extra.info?.name || pc.name} info updated`,
    };

    addToast(messages[type] || `Action on ${pc.name}`, type === 'shutdown' ? 'error' : type === 'poweron' || type === 'edit' ? 'success' : 'info');
    addLog({ type, target: pc.name, detail: extra.msg || (extra.info ? extra.info.name : '') || '', result: 'success' });
  }, [addToast, addLog]);

  // ── Open modal ───────────────────────────────────────────────────────────
  const openAction = useCallback((type, pc, isBroadcast = false) => {
    if (type === 'shutdown' || type === 'poweron' || type === 'lock') {
      if (!isBroadcast) {
        executeAction(type, pc);
      } else {
        setModal({ type, pc, isBroadcast });
      }
    } else if (type === 'edit') {
      setModal({ type, pc });
    } else {
      setModal({ type, pc, isBroadcast });
    }
  }, [executeAction]);

  // ── Handle broadcast ─────────────────────────────────────────────────────
  const handleBroadcast = useCallback((type) => {
    const targets = computers.filter(c => selected.includes(c.id));
    if (type === 'message') {
      setModal({ type, pc: targets[0], isBroadcast: true, targets });
    } else {
      targets.forEach(pc => {
        if (type === 'shutdown' && pc.status !== 'offline') executeAction('shutdown', pc);
        if (type === 'lock'     && pc.status !== 'offline') executeAction('lock', pc);
      });
      addToast(`${type === 'shutdown' ? '⏻ Shutdown' : '🔒 Lock'} sent to ${targets.length} PCs`, 'info');
      setSelected([]);
    }
  }, [computers, selected, executeAction, addToast]);

  // ── Modal confirm ─────────────────────────────────────────────────────────
  const [inputVal, setInputVal]   = useState('');
  const [editForm, setEditForm]   = useState({});
  useEffect(() => {
    if (!modal) return;
    setInputVal('');
    if (modal.type === 'edit' && modal.pc) {
      setEditForm({ name: modal.pc.name, ip: modal.pc.ip, user: modal.pc.user, room: modal.pc.room, status: modal.pc.status });
    }
  }, [modal]);

  const confirmModal = () => {
    if (!modal) return;
    const { type, pc, isBroadcast, targets } = modal;
    const allTargets = isBroadcast && targets ? targets : [pc];

    if (type === 'edit') {
      executeAction('edit', pc, { info: editForm });
    } else {
      allTargets.forEach(target => executeAction(type, target, { msg: inputVal }));
    }
    setModal(null);
    if (isBroadcast) setSelected([]);
  };

  // ── Render modal content ──────────────────────────────────────────────────
  const renderModal = () => {
    if (!modal) return null;
    const { type, pc, isBroadcast, targets } = modal;
    const targetLabel = isBroadcast && targets ? `${targets.length} computers` : pc?.name;

    if (type === 'edit') return (
      <Modal title="Edit Computer Info" icon="📋" onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmModal} disabled={!editForm.name?.trim() || !editForm.ip?.trim()}>Save Changes</button>
          </>
        }
      >
        <div className="add-pc-form">
          <div className="form-group">
            <label className="form-label">Computer Name</label>
            <input className="form-input" placeholder="PC-LAB-01"
              value={editForm.name || ''} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">IP Address</label>
            <input className="form-input" placeholder="192.168.1.101"
              value={editForm.ip || ''} onChange={e => setEditForm(f => ({ ...f, ip: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Current User</label>
            <input className="form-input" placeholder="student01"
              value={editForm.user || ''} onChange={e => setEditForm(f => ({ ...f, user: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Room</label>
            <input className="form-input" placeholder="Room A"
              value={editForm.room || ''} onChange={e => setEditForm(f => ({ ...f, room: e.target.value }))} />
          </div>
          <div className="form-group full">
            <label className="form-label">Status</label>
            <select className="filter-select" style={{ width: '100%' }}
              value={editForm.status || 'offline'} onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))}>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="locked">Locked</option>
            </select>
          </div>
        </div>
      </Modal>
    );

    if (type === 'message') return (
      <Modal title="Send Message" icon="💬" onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmModal} disabled={!inputVal.trim()}>Send Message</button>
          </>
        }
      >
        <div className="modal-target">
          🖥️ Target: <strong>{targetLabel}</strong>
        </div>
        <div className="modal-label" style={{ marginBottom: 8 }}>Message</div>
        <textarea className="modal-textarea"
          placeholder="Type your message to the user…"
          value={inputVal} onChange={e => setInputVal(e.target.value)}
          autoFocus />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
          In production: runs <code style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>msg * /server:{pc?.ip} "message"</code>
        </div>
      </Modal>
    );

    if (type === 'shutdown' && isBroadcast) return (
      <Modal title="Shutdown Computers" icon="⏻" onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={confirmModal}>Confirm Shutdown</button>
          </>
        }
      >
        <div className="confirm-warning">
          <span className="warn-icon">⚠️</span>
          This will immediately shut down <strong>{targetLabel}</strong>. Any unsaved work will be lost!
        </div>
      </Modal>
    );

    return null;
  };

  return (
    <div className="app-shell">
      <Sidebar view={view} setView={setView} computers={computers} />

      <main className="main-content">
        {view === 'dashboard' && (
          <Dashboard computers={computers} onNavigate={setView} />
        )}
        {view === 'computers' && (
          <ComputersView
            computers={computers}
            setComputers={setComputers}
            selected={selected}
            setSelected={setSelected}
            onAction={openAction}
            addLog={addLog}
          />
        )}
        {view === 'activity' && <ActivityLog logs={logs} />}
        {view === 'settings' && <Settings subnet={subnet} setSubnet={setSubnet} />}
      </main>

      <BroadcastBar
        selected={selected}
        computers={computers}
        onBroadcast={handleBroadcast}
        onClear={() => setSelected([])}
      />

      {renderModal()}
      <ToastContainer toasts={toasts} />
    </div>
  );
}

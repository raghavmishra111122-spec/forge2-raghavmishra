import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useTheme } from '../ThemeContext';
import {
  LogOut, Plus, Search, Clock,
  AlertCircle, CheckCircle, HelpCircle,
  User, RefreshCw, BarChart2, Shield, Flame, Sun, Moon
} from 'lucide-react';

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTicket, setNewTicket] = useState({ subject: '', description: '', priority: 'medium', assignee_id: '' });
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const agents = [
    { id: 2, name: 'Agent One' },
    { id: 3, name: 'Agent Two' },
  ];

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) { navigate('/login'); return; }
    setUser(JSON.parse(userData));
  }, [navigate]);

  useEffect(() => {
    if (user) fetchData();
  }, [user, search, statusFilter, priorityFilter, page]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, priorityFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { per_page: 20, page };
      if (search) params.query = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const res = await api.get('/tickets', { params });
      setTickets(res.data.tickets || []);
      setLastPage(res.data.last_page || 1);
      setTotal(res.data.total || 0);
    } catch {
      setError('Failed to fetch support tickets.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/tickets', { ...newTicket, assignee_id: newTicket.assignee_id || null });
      setShowCreateModal(false);
      setNewTicket({ subject: '', description: '', priority: 'medium', assignee_id: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (status) => {
    const cls = { open: 'badge-open', pending: 'badge-pending', resolved: 'badge-resolved', closed: 'badge-closed' }[status] || 'badge-closed';
    return (
      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest ${cls}`}>
        {status}
      </span>
    );
  };

  const renderSla = (ticket) => {
    if (ticket.status === 'resolved' || ticket.status === 'closed')
      return <span className="badge-resolved px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest">Done</span>;
    if (!ticket.sla_due_at) return null;
    const diff = new Date(ticket.sla_due_at).getTime() - Date.now();
    if (diff <= 0)
      return <span className="badge-pending flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest animate-pulse"><Flame className="w-3 h-3" />Breached</span>;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return <span className="flex items-center gap-1 text-[9px] font-bold" style={{ color: 'var(--text-muted)' }}><Clock className="w-3 h-3" />{h}h {m}m</span>;
  };

  const openCount = tickets.filter(t => t.status !== 'resolved' && t.status !== 'closed').length;
  const doneCount = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
  const breachedCount = tickets.filter(t => {
    if (t.status === 'resolved' || t.status === 'closed' || !t.sla_due_at) return false;
    return new Date(t.sla_due_at).getTime() < Date.now();
  }).length;
  const breachRate = tickets.length > 0 ? Math.round((breachedCount / tickets.length) * 100) : 0;

  const S = { color: 'var(--text-secondary)' };
  const M = { color: 'var(--text-muted)' };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>

      {/* Navbar */}
      <header className="sticky top-0 z-40" style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-default)' }}>
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm" style={{ backgroundColor: 'var(--btn-bg)', color: 'var(--btn-text)' }}>PD</div>
            <div>
              <h1 className="font-black text-base tracking-tight leading-none m-0">PulseDesk</h1>
              {user && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Shield className="w-3 h-3" style={M} />
                  <span className="text-[10px] font-medium" style={S}>{user.organization?.name || 'NMG Technologies'}</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ml-1"
                    style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                    {user.role?.name || 'Agent'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold hidden sm:inline" style={S}>
              Welcome, <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{user?.name}</span>
            </span>
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle theme">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={handleLogout} className="theme-toggle" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">

        {/* KPI Cards — use <p> not <h3> to fix Lighthouse heading hierarchy */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Active Tickets',     value: openCount,   icon: AlertCircle, color: 'var(--text-primary)' },
            { label: 'Resolved / Closed',  value: doneCount,   icon: CheckCircle, color: 'var(--text-primary)' },
            { label: 'SLA Breach Rate',    value: `${breachRate}%`, icon: BarChart2, color: breachRate > 15 ? '#f87171' : 'var(--text-primary)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="premium-panel rounded-2xl p-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold tracking-wide" style={S}>{label}</span>
                {/* p tag instead of h3 — fixes Lighthouse heading hierarchy */}
                <p className="text-2xl font-black mt-1 tracking-tight m-0" style={{ color }}>{value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-input)' }}>
                <Icon className="w-5 h-5" style={S} />
              </div>
            </div>
          ))}
        </section>

        {/* Filter Bar */}
        <section className="premium-panel p-4 rounded-2xl flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-wrap gap-3 items-center w-full">

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-3 pointer-events-none" style={M} />
              <input
                type="text"
                placeholder="Search tickets…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 premium-input rounded-xl text-xs"
                aria-label="Search tickets"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="premium-input rounded-xl px-3 py-2.5 text-xs font-medium cursor-pointer"
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="premium-input rounded-xl px-3 py-2.5 text-xs font-medium cursor-pointer"
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <button onClick={fetchData} className="theme-toggle" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <button onClick={() => setShowCreateModal(true)}
            className="w-full md:w-auto px-5 py-2.5 btn-primary rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Ticket
          </button>
        </section>

        {/* Ticket Grid */}
        <section style={{ minHeight: '320px' }}>
          {/* Ticket count indicator */}
          {!loading && !error && (
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Showing page <strong style={{ color: 'var(--text-secondary)' }}>{page}</strong> of <strong style={{ color: 'var(--text-secondary)' }}>{lastPage}</strong> &mdash; <strong style={{ color: 'var(--text-secondary)' }}>{total}</strong> total tickets
              </span>
            </div>
          )}
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3" style={{ color: 'var(--text-muted)' }}>
              <RefreshCw className="w-6 h-6 animate-spin" />
              <span className="text-xs font-bold uppercase tracking-wider">Loading tickets…</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-64" style={{ color: '#f87171' }}>
              <AlertCircle className="w-10 h-10 mb-2" />
              <span className="text-xs font-bold">{error}</span>
            </div>
          ) : tickets.length === 0 ? (
            <div className="premium-panel rounded-2xl flex flex-col items-center justify-center h-64" style={{ color: 'var(--text-muted)' }}>
              <HelpCircle className="w-10 h-10 mb-2" />
              <span className="text-xs font-bold uppercase tracking-wider">No tickets match the active filters.</span>
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tickets.map(ticket => (
                <div key={ticket.id} onClick={() => navigate(`/tickets/${ticket.id}`)}
                  className="premium-card rounded-2xl p-5 cursor-pointer flex flex-col justify-between"
                  style={{ minHeight: '180px' }}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-widest" style={M}>#{ticket.id}</span>
                      {statusBadge(ticket.status)}
                    </div>
                    <div>
                      <p className="font-bold text-sm leading-snug line-clamp-1 m-0" style={{ color: 'var(--text-primary)' }}>{ticket.subject}</p>
                      <p className="text-xs mt-1.5 leading-relaxed line-clamp-2 m-0" style={S}>{ticket.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: '1px solid var(--border-default)' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-input)' }}>
                        <User className="w-3 h-3" style={M} />
                      </div>
                      <span className="text-[10px] font-semibold" style={S}>{ticket.assignee?.name || 'Unassigned'}</span>
                    </div>
                    {renderSla(ticket)}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Bar */}
            {lastPage > 1 && (
              <div className="flex items-center justify-center gap-3 mt-6">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition theme-toggle disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Prev
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(lastPage, 7) }, (_, i) => {
                    const p = lastPage <= 7 ? i + 1 : page <= 4 ? i + 1 : page >= lastPage - 3 ? lastPage - 6 + i : page - 3 + i;
                    return (
                      <button key={p} onClick={() => setPage(p)}
                        className="w-8 h-8 rounded-lg text-xs font-bold cursor-pointer transition"
                        style={{
                          backgroundColor: p === page ? 'var(--btn-bg)' : 'transparent',
                          color: p === page ? 'var(--btn-text)' : 'var(--text-secondary)',
                          border: '1px solid var(--border-default)',
                        }}
                      >{p}</button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setPage(p => Math.min(lastPage, p + 1))}
                  disabled={page === lastPage}
                  className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition theme-toggle disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            )}
            </>
          )}
        </section>

        {/* Admin panel */}
        {user?.role?.name === 'admin' && (
          <section className="premium-panel rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-black flex items-center gap-2 m-0">
              <Shield className="w-4 h-4" style={S} /> Administrative Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Roles Distribution', rows: [['Admins', '1'], ['Support Agents', '2'], ['Customers', '2']] },
                { title: 'Agent Queue Claims', rows: [['Agent One', '5 Assigned'], ['Agent Two', '5 Assigned']] },
              ].map(panel => (
                <div key={panel.title} className="p-4 rounded-xl" style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-input)' }}>
                  <p className="text-[9px] font-bold uppercase tracking-widest mb-3 m-0" style={M}>{panel.title}</p>
                  <ul className="space-y-2 text-xs list-none p-0 m-0">
                    {panel.rows.map(([k, v]) => (
                      <li key={k} className="flex justify-between pb-1.5" style={{ borderBottom: '1px solid var(--border-default)' }}>
                        <span style={S}>{k}</span>
                        <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div className="premium-panel w-full max-w-lg p-6 rounded-2xl space-y-4 animate-fade-in-up">
            <h2 className="text-sm font-black m-0">Create Support Ticket</h2>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label htmlFor="new-subject" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={M}>Subject</label>
                <input id="new-subject" type="text" required value={newTicket.subject} onChange={e => setNewTicket({ ...newTicket, subject: e.target.value })}
                  className="w-full px-4 py-2.5 premium-input rounded-xl text-xs" placeholder="Support request summary" />
              </div>
              <div>
                <label htmlFor="new-desc" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={M}>Description</label>
                <textarea id="new-desc" required rows={4} value={newTicket.description} onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full px-4 py-2.5 premium-input rounded-xl text-xs resize-none" placeholder="Describe the issue in detail…" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="new-priority" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={M}>Priority</label>
                  <select id="new-priority" aria-label="Select priority" value={newTicket.priority} onChange={e => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full px-3 py-2.5 premium-input rounded-xl text-xs font-semibold cursor-pointer">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="new-agent" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={M}>Assign Agent</label>
                  <select id="new-agent" aria-label="Assign to agent" value={newTicket.assignee_id} onChange={e => setNewTicket({ ...newTicket, assignee_id: e.target.value })}
                    className="w-full px-3 py-2.5 premium-input rounded-xl text-xs font-semibold cursor-pointer">
                    <option value="">Unassigned</option>
                    {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-3" style={{ borderTop: '1px solid var(--border-default)' }}>
                <button type="button" onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer theme-toggle justify-center">Cancel</button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-2.5 btn-primary rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
                  {submitting ? 'Creating…' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

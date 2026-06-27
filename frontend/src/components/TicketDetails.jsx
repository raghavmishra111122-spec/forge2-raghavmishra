import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useTheme } from '../ThemeContext';
import {
  ArrowLeft, Clock, User, Shield,
  Send, AlertCircle, RefreshCw, EyeOff, MessageSquare, Flame, Sun, Moon
} from 'lucide-react';

function TicketDetails() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [replyBody, setReplyBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [updatingTicket, setUpdatingTicket] = useState(false);

  const agents = [{ id: 2, name: 'Agent One' }, { id: 3, name: 'Agent Two' }];
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) { navigate('/login'); return; }
    setUser(JSON.parse(userData));
    fetchTicketData();
  }, [id, navigate]);

  const fetchTicketData = async () => {
    setLoading(true); setError('');
    try {
      const [tRes, rRes] = await Promise.all([api.get(`/tickets/${id}`), api.get(`/tickets/${id}/replies`)]);
      setTicket(tRes.data.ticket);
      setReplies(rRes.data.replies || []);
    } catch { setError('Failed to fetch ticket information.'); }
    finally { setLoading(false); }
  };

  const handlePostReply = async (e) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setSubmittingReply(true);
    try {
      await api.post(`/tickets/${id}/replies`, { body: replyBody, is_internal: isInternal });
      setReplyBody(''); setIsInternal(false);
      const rRes = await api.get(`/tickets/${id}/replies`);
      setReplies(rRes.data.replies || []);
    } catch (err) { alert(err.response?.data?.message || 'Failed to submit response'); }
    finally { setSubmittingReply(false); }
  };

  const update = async (payload) => {
    setUpdatingTicket(true);
    try { await api.put(`/tickets/${id}`, payload); fetchTicketData(); }
    catch { alert('Failed to update ticket'); }
    finally { setUpdatingTicket(false); }
  };

  const handleClaim = async () => {
    setUpdatingTicket(true);
    try { await api.post(`/tickets/${id}/claim`); fetchTicketData(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to claim ticket'); }
    finally { setUpdatingTicket(false); }
  };

  const handleAssign = async (e) => {
    if (!e.target.value) return;
    setUpdatingTicket(true);
    try { await api.post(`/tickets/${id}/assign`, { assignee_id: e.target.value }); fetchTicketData(); }
    catch { alert('Failed to assign ticket'); }
    finally { setUpdatingTicket(false); }
  };

  const renderSla = (t) => {
    if (t.status === 'resolved' || t.status === 'closed')
      return <span className="badge-resolved px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">Completed</span>;
    if (!t.sla_due_at) return null;
    const diff = new Date(t.sla_due_at).getTime() - Date.now();
    if (diff <= 0)
      return <span className="badge-pending flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider animate-pulse"><Flame className="w-3.5 h-3.5" />SLA Breached</span>;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}><Clock className="w-3.5 h-3.5" />{h}h {m}m remaining</span>;
  };

  const S  = { color: 'var(--text-secondary)' };
  const M  = { color: 'var(--text-muted)' };
  const BD = { border: '1px solid var(--border-default)' };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3" style={{ backgroundColor: 'var(--bg-base)' }}>
      <RefreshCw className="w-7 h-7 animate-spin" style={S} />
      <span className="text-xs font-bold uppercase tracking-wider" style={M}>Loading…</span>
    </div>
  );

  if (error || !ticket) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ backgroundColor: 'var(--bg-base)' }}>
      <AlertCircle className="w-12 h-12 mb-3" style={{ color: '#f87171' }} />
      <span className="text-sm font-semibold mb-4" style={{ color: '#f87171' }}>{error || 'Ticket not found'}</span>
      <Link to="/dashboard" className="px-5 py-2.5 rounded-xl text-xs font-bold btn-primary">Back to Dashboard</Link>
    </div>
  );

  const isAgentOrAdmin = user && (user.role?.name === 'agent' || user.role?.name === 'admin');

  return (
    <div className="min-h-screen p-4 md:p-6" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>

      {/* Theme toggle */}
      <button onClick={toggleTheme} className="theme-toggle fixed top-4 right-4 z-50">
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="max-w-4xl mx-auto space-y-5 animate-fade-in-up">

        {/* Back + SLA */}
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition" style={S}>
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          {renderSla(ticket)}
        </div>

        {/* Ticket core */}
        <section className="premium-panel rounded-2xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
            <div>
              <span className="text-[9px] font-bold uppercase tracking-widest" style={M}>Ticket #{ticket.id}</span>
              <h2 className="text-xl font-black mt-1 leading-snug tracking-tight m-0">{ticket.subject}</h2>
              <p className="text-xs mt-1.5 m-0" style={S}>
                Requested by <strong style={{ color: 'var(--text-primary)' }}>{ticket.requester?.name}</strong> · {new Date(ticket.created_at).toLocaleDateString()}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <div>
                <label htmlFor="td-status" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={M}>Status</label>
                <select id="td-status" aria-label="Change ticket status" value={ticket.status} onChange={e => update({ status: e.target.value })}
                  disabled={updatingTicket} className="premium-input rounded-xl px-3 py-2 text-xs font-bold cursor-pointer">
                  <option value="open">Open</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label htmlFor="td-priority" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={M}>Priority</label>
                <select id="td-priority" aria-label="Change ticket priority" value={ticket.priority} onChange={e => update({ priority: e.target.value })}
                  disabled={updatingTicket} className="premium-input rounded-xl px-3 py-2 text-xs font-bold cursor-pointer">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest mb-2 m-0" style={M}>Description</p>
            <p className="text-sm leading-relaxed whitespace-pre-wrap m-0" style={S}>{ticket.description}</p>
          </div>

          {isAgentOrAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl" style={{ ...BD, backgroundColor: 'var(--bg-input)' }}>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold" style={S}>Assigned Agent:</span>
                <select aria-label="Assign agent" value={ticket.assignee_id || ''} onChange={handleAssign} disabled={updatingTicket}
                  className="premium-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer">
                  <option value="">Unassigned</option>
                  {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              {ticket.assignee_id !== user?.id && (
                <button onClick={handleClaim} disabled={updatingTicket}
                  className="px-4 py-2 btn-primary rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
                  Claim Ticket
                </button>
              )}
            </div>
          )}
        </section>

        {/* Replies */}
        <section className="premium-panel rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-black flex items-center gap-2 pb-3 m-0" style={{ borderBottom: '1px solid var(--border-default)' }}>
            <MessageSquare className="w-4 h-4" style={S} /> Conversation Thread
          </h2>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {replies.length === 0 ? (
              <p className="text-xs text-center py-8 m-0" style={M}>No responses yet for this ticket.</p>
            ) : replies.map(reply => (
              <div key={reply.id} className="p-4 rounded-xl"
                style={{
                  border: `1px solid ${reply.is_internal ? 'rgba(245,158,11,0.2)' : 'var(--border-default)'}`,
                  backgroundColor: reply.is_internal ? 'rgba(245,158,11,0.04)' : 'var(--bg-input)',
                }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">{reply.user?.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider"
                      style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-surface)', ...S }}>
                      {reply.user?.role?.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {reply.is_internal && (
                      <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded"
                        style={{ color: '#fbbf24', backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                        <EyeOff className="w-3 h-3" /> Internal
                      </span>
                    )}
                    <span className="text-[10px]" style={M}>
                      {new Date(reply.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap leading-relaxed m-0" style={S}>{reply.body}</p>
              </div>
            ))}
          </div>

          {/* Reply form */}
          <form onSubmit={handlePostReply} className="space-y-3 pt-3" style={{ borderTop: '1px solid var(--border-default)' }}>
            <textarea required rows={3} value={replyBody} onChange={e => setReplyBody(e.target.value)}
              placeholder={isInternal ? 'Write an internal note (agents only)…' : 'Write a public response…'}
              className="w-full px-4 py-3 premium-input rounded-xl text-xs resize-none" />
            <div className="flex items-center justify-between flex-wrap gap-3">
              {isAgentOrAdmin ? (
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold"
                  style={{ color: isInternal ? '#fbbf24' : 'var(--text-secondary)' }}>
                  <input type="checkbox" checked={isInternal} onChange={e => setIsInternal(e.target.checked)}
                    className="w-4 h-4 rounded cursor-pointer" />
                  <EyeOff className="w-4 h-4" /> Internal Note
                </label>
              ) : <div />}
              <button type="submit" disabled={submittingReply}
                className="px-5 py-2.5 btn-primary rounded-xl text-xs font-bold flex items-center gap-2 uppercase tracking-wider cursor-pointer">
                <Send className="w-4 h-4" /> {submittingReply ? 'Sending…' : 'Send Response'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default TicketDetails;

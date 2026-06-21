import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AppLayout from '../components/AppLayout';
import { useToast } from '../context/ToastContext';
import { 
  Shield, CheckCircle, Clock, MessageSquare, ListFilter,
  AlertCircle, ChevronRight, RefreshCw, Send, EyeOff, User, Search, Image as ImageIcon
} from 'lucide-react';

const CATEGORY_OPTIONS = ['ALL', 'WATER', 'ELECTRICITY', 'INTERNET', 'SANITATION', 'HOSTEL', 'DEPARTMENT', 'CAMPUS', 'OTHER'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [status, setStatus] = useState('IN_PROGRESS');
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [scopeFilter, setScopeFilter] = useState('ALL');

  async function fetchAdminQueue() {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/api/tickets/dashboard');
      setTickets(response.data);
      if (!selectedTicket && response.data.length > 0) {
        setSelectedTicket(response.data[0]);
      }
      if (selectedTicket) {
        const refreshedSelection = response.data.find((ticket) => ticket.id === selectedTicket.id);
        setSelectedTicket(refreshedSelection || response.data[0] || null);
      }
    } catch {
      setError('Could not establish synchronization stream with admin grievance data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAdminQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Reduced polling frequency - WebSocket infrastructure is in place but not fully integrated
    const interval = setInterval(fetchAdminQueue, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTicket?.id]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    setError('');

    try {
      const response = await api.put(`/api/tickets/${selectedTicket.id}/status`, { status, message, imageUrl });
      const updatedTicket = response.data;
      setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
      setSelectedTicket(updatedTicket);
      setMessage('');
      setImageUrl('');
      pushToast({ type: 'success', title: 'Status updated', message: 'The ticket timeline was updated successfully.' });
    } catch (err) {
      setError(err.response?.data?.message || 'Authorization rejection during processing update.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealIdentity = async () => {
    const reason = prompt('State audit validation reason to reveal identity parameters:');
    if (!reason) return;

    try {
      const response = await api.post(`/api/dean/tickets/${selectedTicket.id}/reveal`, { reason });
      const revealed = response.data;
      setSelectedTicket((prev) => ({
        ...prev,
        createdBy: { id: revealed.id, name: revealed.name, email: revealed.email }
      }));
      pushToast({ type: 'success', title: 'Identity revealed', message: `Audit logged for ${revealed.email}.` });
    } catch (e) {
      pushToast({ type: 'error', title: 'Reveal failed', message: e.response?.data?.message || 'Could not reveal identity.' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'IN_PROGRESS': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'RESOLVED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const roles = useMemo(() => user?.roles || [], [user?.roles]);
  const roleSet = useMemo(() => new Set(roles), [roles]);
  const visibleScopes = useMemo(() => {
    if (roleSet.has('ROLE_DEAN_ADMIN')) {
      return ['HOSTEL', 'DEPARTMENT', 'CAMPUS'];
    }

    const scopes = [];
    if (roleSet.has('ROLE_HOSTEL_ADMIN')) {
      scopes.push('HOSTEL');
    }
    if (roleSet.has('ROLE_DEPARTMENT_ADMIN')) {
      scopes.push('DEPARTMENT');
    }
    return scopes;
  }, [roleSet]);

  const filteredTickets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchesQuery = !normalizedQuery || [
        ticket.title,
        ticket.description,
        ticket.category,
        ticket.scope,
        ticket.location,
        ticket.hostel?.hostelName,
        ticket.department?.departmentName,
      ].filter(Boolean).some((value) => value.toLowerCase().includes(normalizedQuery));

      const matchesCategory = categoryFilter === 'ALL' || ticket.category === categoryFilter;
      const matchesScope = scopeFilter === 'ALL' || ticket.scope === scopeFilter;
      return matchesQuery && matchesCategory && matchesScope;
    });
  }, [categoryFilter, query, scopeFilter, tickets]);

  const groupedTickets = useMemo(() => visibleScopes.map((scopeName) => ({
    scope: scopeName,
    items: filteredTickets.filter((ticket) => ticket.scope === scopeName),
  })), [filteredTickets, visibleScopes]);

  return (
    <AppLayout currentRole="ADMIN">
      <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
            <div className="flex items-center gap-2">
              <ListFilter className="h-4 w-4 text-indigo-400" />
              <h2 className="font-bold text-white">Your Jurisdiction Queue</h2>
            </div>
            <button onClick={fetchAdminQueue} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 transition">
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 border-b border-slate-800 bg-slate-900 space-y-3">
            <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-3">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tickets by title, category, location..."
                className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-slate-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option === 'ALL' ? 'All Categories' : option.replaceAll('_', ' ')}</option>
                ))}
              </select>
              <select
                value={scopeFilter}
                onChange={(e) => setScopeFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              >
                <option value="ALL">All Sections</option>
                {visibleScopes.map((scopeName) => (
                  <option key={scopeName} value={scopeName}>{scopeName.replaceAll('_', ' ')}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="m-4 bg-red-950/40 border border-red-500/30 text-red-400 p-3 rounded-xl flex items-center gap-2 text-xs">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
            {loading ? (
              <div className="text-center py-12 text-sm text-slate-500 font-medium">Syncing database registers...</div>
            ) : tickets.length === 0 ? (
              <div className="text-center py-16 text-slate-500 space-y-2">
                <CheckCircle className="h-8 w-8 mx-auto text-slate-600" />
                <p className="font-semibold text-slate-300">Clear Workspace Alert</p>
                <p className="text-xs max-w-xs mx-auto">No outstanding unresolved parameters match your authority profile logs.</p>
              </div>
            ) : (
              groupedTickets.map((group) => (
                <div key={group.scope}>
                  <div className="px-4 py-2 bg-slate-950/60 border-y border-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-400 sticky top-0">
                    {group.scope.replaceAll('_', ' ')} Section ({group.items.length})
                  </div>
                  {group.items.length === 0 ? (
                    <div className="px-4 py-4 text-xs text-slate-500">No tickets in this section for the current search.</div>
                  ) : (
                    group.items.map((ticket) => (
                      <div
                        key={ticket.id}
                        onClick={() => setSelectedTicket(ticket)}
                        className={`p-4 cursor-pointer text-left transition flex items-start justify-between gap-3 ${selectedTicket?.id === ticket.id ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : 'hover:bg-slate-800/40'}`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${getStatusColor(ticket.status)}`}>
                              {ticket.status}
                            </span>
                            {ticket.category && (
                              <span className="text-[10px] text-indigo-300 bg-indigo-950/40 border border-indigo-900/40 px-2 py-0.5 rounded-full">
                                {ticket.category.replaceAll('_', ' ')}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500 font-bold font-mono">Votes: {ticket.upvoteCount || 0}</span>
                          </div>
                          <h3 className="font-bold text-white text-sm truncate">{ticket.title}</h3>
                          <p className="text-xs text-slate-400 truncate">{ticket.description}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-600 self-center shrink-0" />
                      </div>
                    ))
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-7 space-y-6 flex flex-col justify-start">
          {selectedTicket ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="border-b border-slate-800 pb-4 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                    ID Reference: #{selectedTicket.id}
                  </span>
                  <span className="text-xs text-slate-500 font-medium flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5" /> {new Date(selectedTicket.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h1 className="text-xl font-extrabold text-white leading-snug">{selectedTicket.title}</h1>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Statement of Grievance</h4>
                <p className="text-slate-300 text-sm bg-slate-950 p-4 rounded-xl border border-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                  {selectedTicket.description}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300">
                  <span className="block text-slate-500 mb-1">Scope</span>
                  {selectedTicket.scope?.replaceAll('_', ' ')}
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300">
                  <span className="block text-slate-500 mb-1">Major Category</span>
                  {selectedTicket.category?.replaceAll('_', ' ')}
                </div>
              </div>

              {selectedTicket.location && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-300">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Campus Location</span>
                  {selectedTicket.location}
                </div>
              )}

              {(selectedTicket.imageUrl || selectedTicket.latestAdminImageUrl) && (
                <div className="flex flex-wrap gap-3">
                  {selectedTicket.imageUrl && (
                    <a
                      href={selectedTicket.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-slate-950 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-xl text-sm text-sky-400"
                    >
                      <ImageIcon className="h-4 w-4" /> Student Image
                    </a>
                  )}
                  {selectedTicket.latestAdminImageUrl && (
                    <a
                      href={selectedTicket.latestAdminImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-slate-950 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-xl text-sm text-emerald-400"
                    >
                      <ImageIcon className="h-4 w-4" /> Latest Admin Update Image
                    </a>
                  )}
                </div>
              )}

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2">
                  {selectedTicket.isAnonymous ? (
                    <>
                      <EyeOff className="h-4 w-4 text-amber-400" />
                      <span className="text-amber-400/90 font-semibold">
                        {selectedTicket.createdBy?.email ? `Revealed: ${selectedTicket.createdBy.email}` : 'Anonymized Protection Trigger Active'}
                      </span>
                    </>
                  ) : (
                    <>
                      <User className="h-4 w-4 text-slate-500" />
                      <span className="text-slate-400">Submitted openly by: <span className="text-slate-200">{selectedTicket.createdBy?.name || `User ID #${selectedTicket.createdBy?.id}`}</span></span>
                    </>
                  )}
                </div>
                {selectedTicket.isAnonymous && roleSet.has('ROLE_DEAN_ADMIN') && (
                  <button 
                    onClick={handleRevealIdentity}
                    className="bg-slate-900 border border-amber-900/60 hover:bg-amber-950/40 text-amber-400 font-bold px-2.5 py-1 rounded-md transition"
                  >
                    Override Mask
                  </button>
                )}
              </div>

              <div className="border-t border-slate-800/80 pt-4 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-indigo-400" /> Action Modification Control Panel
                </h4>

                <form onSubmit={handleUpdateStatus} className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {['ACTIVE', 'IN_PROGRESS', 'RESOLVED'].map((opt) => (
                      <button
                        key={opt} type="button" onClick={() => setStatus(opt)}
                        className={`py-2 text-xs font-bold border rounded-xl transition-all ${status === opt ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-900/40' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'}`}
                      >
                        {opt.replace('_', ' ')}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3} required value={message} onChange={(e) => setMessage(e.target.value)}
                    placeholder="Add progressive engineering commentary log details or resolutions..."
                    className="w-full text-sm bg-slate-950 border border-slate-800 p-3 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none"
                  />

                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Optional image link for this admin update"
                    className="w-full text-sm bg-slate-950 border border-slate-800 p-3 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />

                  <button
                    type="submit" disabled={submitting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 transform active:scale-[0.99]"
                  >
                    {submitting ? 'Writing Ledger Logs...' : (
                      <>Commit Updates <Send className="h-4 w-4" /></>
                    )}
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 font-medium flex-1 flex flex-col items-center justify-center">
              <Shield className="h-10 w-10 text-slate-700 mb-3" />
              <p className="text-slate-300 font-bold">No Ticket Selected</p>
              <p className="text-xs max-w-xs mt-1 mx-auto">Select an parameters mapping node from the left panel listing stream layout to view data logs.</p>
            </div>
          )}
        </section>

      </div>
    </AppLayout>
  );
}

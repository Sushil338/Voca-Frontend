import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import AppLayout from '../components/AppLayout';
import TicketCard from '../components/TicketCard';
import { Search, RefreshCw, AlertCircle } from 'lucide-react';

export default function StudentSubmissions() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [scopeFilter, setScopeFilter] = useState('ALL');

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/api/tickets/mine');
      setTickets(response.data);
    } catch {
      setError('Failed to load your submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTickets();
  }, []);

  useEffect(() => {
    const interval = setInterval(fetchTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchesQuery = !q || [
        ticket.title,
        ticket.description,
        ticket.category,
        ticket.scope,
        ticket.location,
      ].filter(Boolean).some((value) => value.toLowerCase().includes(q));

      const matchesCategory = categoryFilter === 'ALL' || ticket.category === categoryFilter;
      const matchesScope = scopeFilter === 'ALL' || ticket.scope === scopeFilter;
      return matchesQuery && matchesCategory && matchesScope;
    });
  }, [categoryFilter, query, scopeFilter, tickets]);

  return (
    <AppLayout currentRole="STUDENT">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">My Submissions</h1>
            <p className="text-sm text-slate-400">Track status changes and activity across your grievances.</p>
          </div>
          <button
            onClick={fetchTickets}
            className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-xl text-sm text-slate-300 transition"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid md:grid-cols-[1fr,180px,180px,auto] gap-3 items-center">
          <div className="flex items-center gap-3">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, description, category, or scope..."
              className="flex-1 bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-600"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Categories</option>
            <option value="WATER">Water</option>
            <option value="ELECTRICITY">Electricity</option>
            <option value="INTERNET">Internet</option>
            <option value="SANITATION">Sanitation</option>
            <option value="HOSTEL">Hostel</option>
            <option value="DEPARTMENT">Department</option>
            <option value="CAMPUS">Campus</option>
            <option value="OTHER">Other</option>
          </select>
          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Scopes</option>
            <option value="HOSTEL">Hostel</option>
            <option value="DEPARTMENT">Department</option>
            <option value="CAMPUS">Campus</option>
          </select>
          <span className="text-[11px] font-bold bg-slate-950 border border-slate-800 text-indigo-400 px-2.5 py-1 rounded-md font-mono text-center">
            {filtered.length}
          </span>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-500/30 text-red-400 p-3 rounded-xl flex items-center gap-2 text-sm">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-slate-500 font-medium">Loading your submissions...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 text-center py-16 rounded-2xl text-slate-500 space-y-2 shadow-xl">
            <p className="font-semibold text-slate-300">No tickets found</p>
            <p className="text-sm text-slate-500">Create one from the Central Board.</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} showDetails />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

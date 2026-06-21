import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import AppLayout from '../components/AppLayout';
import TicketCard from '../components/TicketCard';
import { useToast } from '../context/ToastContext';
import { PlusCircle, CheckCircle2, AlertCircle, Clock, Search } from 'lucide-react';

const CATEGORY_OPTIONS = [
  'WATER',
  'ELECTRICITY',
  'INTERNET',
  'SANITATION',
  'HOSTEL',
  'DEPARTMENT',
  'CAMPUS',
  'OTHER',
];

export default function StudentDashboard() {
  const { pushToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [scope, setScope] = useState('HOSTEL');
  const [category, setCategory] = useState('OTHER');
  const [hostelId, setHostelId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [scopeFilter, setScopeFilter] = useState('ALL');
  const [formSuccess, setFormSuccess] = useState(false);

  async function fetchTickets() {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/api/tickets/dashboard');
      setTickets(response.data);
    } catch {
      setError('Failed to fetch dashboard tickets feed.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchOptions() {
    try {
      setOptionsLoading(true);
      const [hostelResponse, departmentResponse] = await Promise.all([
        api.get('/api/lookups/hostels'),
        api.get('/api/lookups/departments'),
      ]);
      setHostels(hostelResponse.data);
      setDepartments(departmentResponse.data);

      if (hostelResponse.data.length > 0) {
        setHostelId(String(hostelResponse.data[0].id));
      }
      if (departmentResponse.data.length > 0) {
        setDepartmentId(String(departmentResponse.data[0].id));
      }
    } catch {
      setError('Failed to load hostel and department options.');
    } finally {
      setOptionsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOptions();
    fetchTickets();
  }, []);

  useEffect(() => {
    // Reduced polling frequency - WebSocket infrastructure is in place but not fully integrated
    const interval = setInterval(fetchTickets, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setError('');
    setFormSuccess(false);

    if (scope === 'CAMPUS' && !location.trim()) {
      setError('Campus area complaints require a manual location.');
      return;
    }

    const payload = {
      title,
      description,
      scope,
      category,
      location: scope === 'CAMPUS' ? location : null,
      imageUrl,
      isAnonymous,
      hostelId: scope === 'HOSTEL' ? Number(hostelId) : null,
      departmentId: scope === 'DEPARTMENT' ? Number(departmentId) : null,
    };

    try {
      await api.post('/api/tickets/create', payload);
      setFormSuccess(true);
      setTitle('');
      setDescription('');
      setIsAnonymous(false);
      setCategory('OTHER');
      setLocation('');
      setImageUrl('');
      fetchTickets();
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting grievance.');
    }
  };

  const handleUpvote = async (ticketId) => {
    try {
      await api.post(`/api/tickets/${ticketId}/upvote`);
      fetchTickets();
    } catch (err) {
      pushToast({ type: 'error', title: 'Upvote failed', message: err.response?.data?.message || 'Upvote criteria failure.' });
    }
  };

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

  const handleTicketUpdate = (updatedTicket) => {
    setTickets((prevTickets) =>
      prevTickets.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
    );
  };

  return (
    <AppLayout currentRole="STUDENT">
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <section className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl sticky top-24">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <PlusCircle className="text-indigo-400 h-5 w-5" /> Lodge a Grievance
          </h2>

          {formSuccess && (
            <div className="mb-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-400" />
              <span>Complaint logged and routed successfully!</span>
            </div>
          )}

          <form onSubmit={handleCreateTicket} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Grievance Target Scope
              </label>
              <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
                {['HOSTEL', 'DEPARTMENT', 'CAMPUS'].map((scopeOption) => (
                  <button
                    key={scopeOption}
                    type="button"
                    onClick={() => setScope(scopeOption)}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${scope === scopeOption ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {scopeOption === 'HOSTEL' ? 'Hostel' : scopeOption === 'DEPARTMENT' ? 'Department' : 'Campus Area'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Major Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>
                ))}
              </select>
            </div>

            {scope === 'HOSTEL' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Select Hostel</label>
                <select
                  value={hostelId}
                  onChange={(e) => setHostelId(e.target.value)}
                  disabled={optionsLoading}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition disabled:opacity-60"
                >
                  {hostels.map((hostel) => (
                    <option key={hostel.id} value={hostel.id}>{hostel.label}</option>
                  ))}
                </select>
              </div>
            )}

            {scope === 'DEPARTMENT' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Select Department</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  disabled={optionsLoading}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition disabled:opacity-60"
                >
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>{department.label}</option>
                  ))}
                </select>
              </div>
            )}

            {scope === 'CAMPUS' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Campus Location</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                  placeholder="e.g., Parking near main gate"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Brief Title Summary</label>
              <input
                type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                placeholder="e.g., Water leakage in Room 204"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Detailed Description</label>
              <textarea
                required rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition resize-none"
                placeholder="Provide absolute comprehensive context regarding this issue here..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Image Link</label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex flex-col pr-2">
                <span className="text-sm font-semibold text-slate-300">Hide My Identity</span>
                <span className="text-xs text-slate-500">Enable protective profiling shield</span>
              </div>
              <input
                type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 bg-slate-900 border-slate-800 rounded text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-950 cursor-pointer flex-shrink-0"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl shadow-lg transition text-sm transform active:scale-[0.98]"
            >
              Submit Complaint
            </button>
          </form>
        </section>

        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Central Board</h1>
            <span className="text-xs font-bold bg-slate-900 border border-slate-800 text-indigo-400 px-2.5 py-1 rounded-md font-mono">
              {filteredTickets.length} Tickets Found
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid md:grid-cols-[1fr,180px,180px] gap-3">
            <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-3">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tickets by title, category, scope, location..."
                className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-slate-600"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            >
              <option value="ALL">All Categories</option>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>
              ))}
            </select>
            <select
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            >
              <option value="ALL">All Scopes</option>
              <option value="HOSTEL">Hostel</option>
              <option value="DEPARTMENT">Department</option>
              <option value="CAMPUS">Campus Area</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-500/30 text-red-400 p-3 rounded-xl flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-slate-500 font-medium">Loading network stream feed...</div>
          ) : filteredTickets.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 text-center py-16 rounded-2xl text-slate-500 space-y-2 shadow-xl">
              <Clock className="h-8 w-8 mx-auto text-slate-600" />
              <p className="font-semibold text-slate-300">No active tickets registered in your scope stream.</p>
              <p className="text-sm text-slate-500">File your first structural complaint issue using the left form module.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} onUpvote={handleUpvote} showDetails={true} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}

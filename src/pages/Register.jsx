import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { UserPlus, User, ShieldAlert, CheckCircle, AlertCircle, Mail, Lock } from 'lucide-react';

export default function Register() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [hostelId, setHostelId] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  const [adminTypes, setAdminTypes] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedHostelIds, setSelectedHostelIds] = useState([]);
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoadingOptions(true);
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
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  const handleAdminTypeChange = (type) => {
    setAdminTypes((prev) => {
      const next = prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type];

      if (!next.includes('HOSTEL_ADMIN')) {
        setSelectedHostelIds([]);
      }
      if (!next.includes('DEPARTMENT_ADMIN')) {
        setSelectedDepartmentIds([]);
      }

      return next;
    });
  };

  const handleMultiSelect = (event, setter) => {
    const values = Array.from(event.target.selectedOptions, (option) => Number(option.value));
    setter(values);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      if (!isAdmin) {
        await api.post('/api/auth/register/student', {
          name, email, password,
          hostelId: Number(hostelId),
          departmentId: Number(departmentId)
        });
      } else {
        if (adminTypes.length === 0) {
          throw new Error('Please select at least one Administrative Role Assignment.');
        }

        if (adminTypes.includes('HOSTEL_ADMIN') && selectedHostelIds.length === 0) {
          throw new Error('Select at least one hostel for hostel admin access.');
        }

        if (adminTypes.includes('DEPARTMENT_ADMIN') && selectedDepartmentIds.length === 0) {
          throw new Error('Select at least one department for department admin access.');
        }

        await api.post('/api/auth/register/admin', {
          name, email, password,
          adminTypes,
          hostelIds: adminTypes.includes('HOSTEL_ADMIN') ? selectedHostelIds : [],
          departmentIds: adminTypes.includes('DEPARTMENT_ADMIN') ? selectedDepartmentIds : []
        });
      }
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failure. Validate details and retry.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Create your account</h2>
          <p className="mt-2 text-sm text-slate-400">
            Already have a profile?{' '}
            <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 transition">Log In</Link>
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => { setIsAdmin(false); setError(''); }}
            className={`w-1/2 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${!isAdmin ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <User className="h-4 w-4" /> Student
          </button>
          <button
            type="button"
            onClick={() => { setIsAdmin(true); setError(''); }}
            className={`w-1/2 py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${isAdmin ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <ShieldAlert className="h-4 w-4" /> Staff / Admin
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-5">
          {success ? (
            <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 p-6 rounded-xl text-center space-y-3">
              <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto animate-bounce" />
              <p className="font-bold text-lg">Account Created Successfully!</p>
              <p className="text-sm text-slate-400">Redirecting to security portal access layout...</p>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-950/40 border border-red-500/30 text-red-400 p-3 rounded-xl flex items-center gap-2 text-xs">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    type="text" required value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Official Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="name@university.edu"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Account Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {!isAdmin ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Hostel Allocation</label>
                    <select
                      disabled={loadingOptions}
                      value={hostelId} onChange={(e) => setHostelId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {hostels.map((hostel) => (
                        <option key={hostel.id} value={hostel.id}>{hostel.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Academic Major</label>
                    <select
                      disabled={loadingOptions}
                      value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {departments.map((department) => (
                        <option key={department.id} value={department.id}>{department.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-indigo-400">Assign Admin Jurisdiction Types</span>
                  <div className="space-y-2">
                    {['HOSTEL_ADMIN', 'DEPARTMENT_ADMIN', 'DEAN_ADMIN'].map((role) => (
                      <label key={role} className="flex items-center gap-3 text-sm font-medium text-slate-300 cursor-pointer group">
                        <input
                          type="checkbox" checked={adminTypes.includes(role)} onChange={() => handleAdminTypeChange(role)}
                          className="rounded bg-slate-900 border-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-950 h-4 w-4 transition"
                        />
                        <span className="group-hover:text-white transition">{role.replace('_', ' ')}</span>
                      </label>
                    ))}
                  </div>

                  {adminTypes.includes('HOSTEL_ADMIN') && (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Hostel Jurisdiction</label>
                      <select
                        multiple
                        disabled={loadingOptions}
                        value={selectedHostelIds.map(String)}
                        onChange={(event) => handleMultiSelect(event, setSelectedHostelIds)}
                        className="w-full min-h-28 bg-slate-900 border border-slate-800 rounded-xl p-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {hostels.map((hostel) => (
                          <option key={hostel.id} value={hostel.id}>{hostel.label}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {adminTypes.includes('DEPARTMENT_ADMIN') && (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Department Jurisdiction</label>
                      <select
                        multiple
                        disabled={loadingOptions}
                        value={selectedDepartmentIds.map(String)}
                        onChange={(event) => handleMultiSelect(event, setSelectedDepartmentIds)}
                        className="w-full min-h-28 bg-slate-900 border border-slate-800 rounded-xl p-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {departments.map((department) => (
                          <option key={department.id} value={department.id}>{department.label}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition transform active:scale-[0.98]"
              >
                Register Profile <UserPlus className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationSection from './NotificationSection';
import { LayoutDashboard, MessageSquarePlus, ShieldCheck, LogOut, Menu, X } from 'lucide-react';

export default function AppLayout({ children, currentRole }) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isSystemAdmin = currentRole === 'ADMIN';
  const centralBoardPath = isSystemAdmin ? '/admin-dashboard' : '/student-dashboard';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row font-sans text-slate-200">
      
      {/* Mobile Header (Hidden on Desktop) */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2 text-white">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-extrabold tracking-tight">Voca Node</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className="p-1.5 hover:bg-slate-800 text-slate-400 rounded-lg"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Structural Sidebar Panel */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 z-40 flex flex-col transform transition-transform duration-300 ease-in-out
        md:relative md:transform-none
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-5 border-b border-slate-800 hidden md:flex items-center gap-2.5 text-white">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight">Voca Node</span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 mt-16 md:mt-0">
          <NavLink
            to={centralBoardPath}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm transition ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`
            }
          >
            <LayoutDashboard className="h-4 w-4" /> Central Board
          </NavLink>
          {!isSystemAdmin && (
            <NavLink
              to="/my-submissions"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm transition ${isActive ? 'bg-slate-950 border border-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`
              }
            >
              <MessageSquarePlus className="h-4 w-4" /> My Submissions
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={logout} 
            className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:bg-red-950/40 hover:text-red-400 rounded-xl font-semibold text-sm transition border border-transparent hover:border-red-900/50"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Primary Context Window Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar Element */}
        <header className="h-16 bg-slate-900/40 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30 hidden md:flex">
          <h2 className="font-medium text-slate-400 text-sm">
            Welcome Back, <span className="text-white font-semibold">{user?.name || user?.email}</span>
          </h2>
          <div className="flex items-center gap-4 ml-auto">
            <NotificationSection />
            <div className="h-6 w-px bg-slate-800" />
            <span className="text-xs font-bold uppercase tracking-wider bg-slate-800 text-indigo-400 border border-slate-700 px-2.5 py-1 rounded-md">
              {isSystemAdmin ? 'Staff Account' : 'Student'}
            </span>
          </div>
        </header>

        {/* Dynamic content placeholder slot view */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Overlay backdrop when mobile drawer sidebar active */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)} 
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-xs"
        />
      )}

    </div>
  );
}

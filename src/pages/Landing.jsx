import { Link } from 'react-router-dom';
import { Shield, Users, Megaphone, CheckCircle2, ArrowRight, MessageSquare } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-300 antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Dynamic Background Blur Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] pointer-events-none overflow-hidden opacity-70">
        <div className="absolute -top-[200px] left-1/4 w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[120px]" />
        <div className="absolute -top-[180px] right-1/4 w-[350px] h-[350px] bg-cyan-500/15 rounded-full blur-[100px]" />
      </div>

      {/* Navigation Header */}
      <nav className="bg-[#0f172a]/70 backdrop-blur-md border-b border-slate-800/60 sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/30">
              <Megaphone className="h-5 w-5" />
            </div>
            <span className="text-xl font-black tracking-tight text-white uppercase font-sans">Voca</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors duration-200">
              Sign In
            </Link>
            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center relative z-10">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-4 py-1.5 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-8 shadow-inner">
          <Shield className="h-3.5 w-3.5" /> Campus Grievance Network
        </div>
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15] max-w-4xl mx-auto font-sans">
          Your Voice Matters. <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Give Shape to Campus Improvement.
          </span>
        </h1>
        
        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Voca bridges the gap between campus residents and administration. Submit grievances anonymously, upvote community concerns, and trace resolution updates in real-time.
        </p>
        
        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link to="/register" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold px-6 py-3.5 rounded-xl transition-all duration-200 shadow-xl shadow-indigo-600/20 group">
            File a Grievance 
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to="/login" className="w-full sm:w-auto flex items-center justify-center bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 font-bold px-6 py-3.5 rounded-xl transition-all duration-200">
            Admin Workspace
          </Link>
        </div>
      </header>

      {/* Grid Statistics Segment */}
      <section className="bg-[#0b111e] border-y border-slate-800/50 py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/40">
            <p className="text-3xl font-extrabold text-indigo-400 font-mono">100%</p>
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mt-1">Anonymity Safeguard</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/40">
            <p className="text-3xl font-extrabold text-white font-mono">Targeted</p>
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mt-1">Routing Structures</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/40">
            <p className="text-3xl font-extrabold text-white font-mono">Real-Time</p>
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mt-1">Progress History Logs</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/40">
            <p className="text-3xl font-extrabold text-cyan-400 font-mono">Audited</p>
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mt-1">Dean Integrity Oversight</p>
          </div>
        </div>
      </section>

      {/* Feature Pillar Segment */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl font-extrabold text-white tracking-tight font-sans">System Modules Built for Accountability</h2>
          <p className="text-slate-400 text-sm">A unified routing mesh infrastructure managing student housing, academic departments, and audit configurations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1 */}
          <div className="bg-[#0f172a]/60 backdrop-blur-xs border border-slate-800/80 p-8 rounded-2xl hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between group hover:-translate-y-1">
            <div>
              <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 p-3 rounded-xl inline-block mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white font-sans">For Students</h3>
              <p className="text-slate-400 mt-3 text-sm leading-relaxed">
                Log maintenance faults or academic concerns. Control your profile visibility dynamically with our cryptographically isolated identity-hiding toggle.
              </p>
            </div>
            <ul className="mt-8 space-y-3 text-xs font-semibold text-slate-400 border-t border-slate-800/60 pt-5">
              <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Optional Identity Masking</li>
              <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Upvote Peer Complain Items</li>
            </ul>
          </div>

          {/* Pillar 2 */}
          <div className="bg-[#0f172a]/60 backdrop-blur-xs border border-slate-800/80 p-8 rounded-2xl hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between group hover:-translate-y-1">
            <div>
              <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 p-3 rounded-xl inline-block mb-6 group-hover:bg-cyan-500 group-hover:text-white transition-all duration-300">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white font-sans">For Section Admins</h3>
              <p className="text-slate-400 mt-3 text-sm leading-relaxed">
                Hostel Wardens and Department Heads get custom tracking dashboards filtering down tickets purely to their allocated jurisdiction logs.
              </p>
            </div>
            <ul className="mt-8 space-y-3 text-xs font-semibold text-slate-400 border-t border-slate-800/60 pt-5">
              <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Isolated Domain Views</li>
              <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Action Commentary Streams</li>
            </ul>
          </div>

          {/* Pillar 3 */}
          <div className="bg-[#0f172a]/60 backdrop-blur-xs border border-slate-800/80 p-8 rounded-2xl hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between group hover:-translate-y-1">
            <div>
              <div className="bg-purple-500/10 border border-purple-500/20 text-purple-400 p-3 rounded-xl inline-block mb-6 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white font-sans">For Executive Deans</h3>
              <p className="text-slate-400 mt-3 text-sm leading-relaxed">
                Complete oversight across university functions. If critical safety metrics require tracking, our unalterable security ledger audits identity inspection triggers.
              </p>
            </div>
            <ul className="mt-8 space-y-3 text-xs font-semibold text-slate-400 border-t border-slate-800/60 pt-5">
              <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Institutional Analytics View</li>
              <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Reason-Logged Identity Reveal</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer Support Zone */}
      <footer className="bg-[#060910] border-t border-slate-900 py-10 relative z-10 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400 font-bold tracking-wider uppercase">
            <Megaphone className="h-4 w-4 text-indigo-500" /> Voca Network
          </div>
          <p>© {new Date().getFullYear()} University Grievance Node. All records micro-vetted.</p>
        </div>
      </footer>

    </div>
  );
}

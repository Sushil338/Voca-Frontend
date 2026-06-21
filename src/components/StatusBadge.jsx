import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function StatusBadge({ status }) {
  const styles = {
    ACTIVE: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    IN_PROGRESS: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    RESOLVED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
  };

  const icons = {
    ACTIVE: <AlertCircle className="h-3.5 w-3.5" />,
    IN_PROGRESS: <Clock className="h-3.5 w-3.5" />,
    RESOLVED: <CheckCircle2 className="h-3.5 w-3.5" />
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-800 text-slate-400 border-slate-700'}`}>
      {icons[status]}
      <span className="tracking-wide text-[11px]">{status ? status.replace('_', ' ') : 'UNKNOWN'}</span>
    </span>
  );
}

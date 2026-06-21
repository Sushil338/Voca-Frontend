import StatusBadge from './StatusBadge';
import { ArrowBigUp, EyeOff, User, MapPin, GraduationCap, Image as ImageIcon, Tag } from 'lucide-react';

export default function TicketCard({ ticket, onUpvote, showDetails = true }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start gap-4 hover:border-slate-700 hover:shadow-xl transition-all duration-200">
      <button 
        disabled={!onUpvote}
        onClick={() => onUpvote && onUpvote(ticket.id)}
        className={`flex flex-col items-center bg-slate-950 text-slate-400 border border-slate-800 p-2 rounded-xl transition min-w-[48px] group ${onUpvote ? 'hover:bg-indigo-950 hover:text-indigo-400 hover:border-indigo-900/50' : 'opacity-60 cursor-not-allowed'}`}
      >
        <ArrowBigUp className="h-5 w-5 transition-transform group-hover:-translate-y-0.5" />
        <span className="text-xs font-black mt-0.5">{ticket.upvoteCount || 0}</span>
      </button>

      <div className="flex-1 space-y-2.5 min-w-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <StatusBadge status={ticket.status} />
          <span className="text-[11px] text-slate-500 font-medium font-mono">
            {new Date(ticket.createdAt).toLocaleDateString()}
          </span>
        </div>

        <h3 className="text-base font-bold text-white leading-snug truncate">{ticket.title}</h3>
        <p className="text-sm text-slate-400 leading-relaxed line-clamp-2 break-words">{ticket.description}</p>

        {showDetails && (
          <div className="flex items-center gap-2.5 pt-2 text-[10px] font-bold text-slate-400 flex-wrap border-t border-slate-800/60 mt-2">
            {ticket.category && (
              <span className="flex items-center gap-1 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/40 text-indigo-300">
                <Tag className="h-3 w-3" /> {ticket.category.replaceAll('_', ' ')}
              </span>
            )}

            {ticket.scope && (
              <span className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                {ticket.scope === 'DEPARTMENT' ? <GraduationCap className="h-3 w-3 text-slate-500" /> : <MapPin className="h-3 w-3 text-slate-500" />}
                {ticket.scope.replaceAll('_', ' ')}
              </span>
            )}

            {ticket.isAnonymous ? (
              <span className="flex items-center gap-1 text-amber-400 bg-amber-950/30 px-2 py-0.5 rounded border border-amber-900/40">
                <EyeOff className="h-3 w-3" /> Anonymous
              </span>
            ) : (
              <span className="flex items-center gap-1 text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700/50">
                <User className="h-3 w-3 text-slate-500" /> {ticket.createdBy?.name || 'Open User'}
              </span>
            )}
            
            {ticket.hostel && (
              <span className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-400">
                <MapPin className="h-3 w-3 text-slate-500" /> {ticket.hostel.hostelName}
              </span>
            )}
            
            {ticket.department && (
              <span className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-400">
                <GraduationCap className="h-3 w-3 text-slate-500" /> {ticket.department.departmentName}
              </span>
            )}

            {ticket.location && (
              <span className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-400">
                <MapPin className="h-3 w-3 text-slate-500" /> {ticket.location}
              </span>
            )}

            {ticket.imageUrl && (
              <a
                href={ticket.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-sky-400 hover:text-sky-300"
              >
                <ImageIcon className="h-3 w-3" /> Student Image
              </a>
            )}

            {ticket.latestAdminImageUrl && (
              <a
                href={ticket.latestAdminImageUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-emerald-400 hover:text-emerald-300"
              >
                <ImageIcon className="h-3 w-3" /> Admin Update Image
              </a>
            )}
          </div>
        )}
      </div>

    </div>
  );
}

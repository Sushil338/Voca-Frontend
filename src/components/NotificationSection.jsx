import { useMemo, useState, useEffect } from 'react';
import api from '../services/api';
import { Bell, Check } from 'lucide-react';

export default function NotificationSection() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  async function fetchNotifications() {
    try {
      const response = await api.get('/api/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error('Failed to sync notification stream', err);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
    // Keep polling as fallback until WebSocket is fully implemented
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setNotifications((prev) => prev.map((notification) => (
        notification.id === id ? { ...notification, isRead: true } : notification
      )));
    } catch (err) {
      console.error('Failed to mutate notification flag', err);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications]
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !notification.isRead),
    [notifications]
  );

  const readNotifications = useMemo(
    () => notifications.filter((notification) => notification.isRead).slice(0, 10),
    [notifications]
  );

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative p-2 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl transition"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full ring-2 ring-slate-900 animate-pulse" />
        )}
      </button>

      {isOpen && (
        <>
          <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
              <span className="font-bold text-sm text-white">Alert Center</span>
              <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md font-semibold">
                {unreadCount} Unread
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">Your desk is entirely clear.</p>
              ) : (
                <div>
                  <div className="px-4 pt-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Unread
                  </div>
                  {unreadNotifications.length === 0 ? (
                    <p className="px-4 pb-3 text-xs text-slate-500">No unread notifications.</p>
                  ) : (
                    unreadNotifications.map((notif) => (
                      <div key={notif.id} className="p-3.5 hover:bg-slate-950 flex items-start gap-2 justify-between group border-t border-slate-800/60">
                        <div className="space-y-0.5">
                          <p className="text-xs text-slate-300 leading-normal">{notif.message}</p>
                          <span className="text-[10px] text-slate-500 block">
                            {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : ''}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleMarkAsRead(notif.id)}
                          className="p-1 text-slate-500 hover:text-emerald-400 rounded transition flex-shrink-0"
                          title="Mark as read"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}

                  <div className="px-4 pt-4 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-t border-slate-800/60">
                    Recent Read
                  </div>
                  {readNotifications.length === 0 ? (
                    <p className="px-4 pb-4 text-xs text-slate-500">Read history appears here, up to the latest 10 items.</p>
                  ) : (
                    readNotifications.map((notif) => (
                      <div key={notif.id} className="p-3.5 hover:bg-slate-950 border-t border-slate-800/60">
                        <div className="space-y-0.5">
                          <p className="text-xs text-slate-400 leading-normal">{notif.message}</p>
                          <span className="text-[10px] text-slate-600 block">
                            {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : ''}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
        </>
      )}
    </div>
  );
}

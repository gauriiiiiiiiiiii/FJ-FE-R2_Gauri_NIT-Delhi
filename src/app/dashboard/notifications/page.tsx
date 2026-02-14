'use client';

import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useNotificationStore } from '@/store/notificationStore';
import { formatDate } from '@/lib/utils';

const typeStyles = {
  success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  error: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
};

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, clearAll, unreadCount } = useNotificationStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
            <Bell className="w-6 h-6 text-olive-600" />
            Notifications
            {unreadCount > 0 && (
              <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-sm text-olive-500 mt-1">Stay updated with ride alerts and more</p>
        </div>
        <div className="flex gap-2">
          <button onClick={markAllAsRead} className="btn-secondary text-xs flex items-center gap-1">
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
          <button onClick={clearAll} className="text-xs px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center gap-1">
            <Trash2 className="w-3.5 h-3.5" /> Clear all
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="card shadow-soft p-12 text-center">
          <Bell className="w-12 h-12 text-olive-300 mx-auto mb-3" />
          <p className="text-olive-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markAsRead(notif.id)}
              className={`card shadow-soft p-4 cursor-pointer transition-all hover:shadow-soft-lg ${
                !notif.read ? 'border-l-4 border-l-olive-500' : 'opacity-70'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 ${typeStyles[notif.type]}`}>
                  {notif.type}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{notif.title}</p>
                  <p className="text-sm text-olive-500 mt-0.5">{notif.message}</p>
                  <p className="text-xs text-olive-400 mt-1">{formatDate(notif.timestamp)}</p>
                </div>
                {!notif.read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-olive-500 flex-shrink-0 mt-1" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

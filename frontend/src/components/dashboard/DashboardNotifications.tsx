import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { getMyNotificationsApi } from '../../services/notificationService';
import type { NotificationItem } from '../../types/notification';

interface DashboardNotificationsProps {
  viewAllPath: string;
}

export const DashboardNotifications: React.FC<DashboardNotificationsProps> = ({ viewAllPath }) => {
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyNotificationsApi({ page: 1, limit: 3 })
      .then((res) => setItems(res.data?.data?.recipients?.slice(0, 3) ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-neutral-900">Latest Notifications</h2>
            <p className="text-xs text-neutral-500">Recent announcements and system alerts</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(viewAllPath)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
        >
          View All <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-2.5 animate-pulse">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="h-12 rounded-xl bg-neutral-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-xs text-neutral-400">No recent notifications.</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((rec) => {
            const isOpen = openId === rec.id;
            const isUnread = rec.status !== 'READ';
            const title = rec.notificationTitle || 'Notification';
            const message = rec.notificationMessage || '';
            const createdAt = rec.notificationCreatedAt || rec.createdAt;
            return (
              <li key={rec.id} className="overflow-hidden rounded-xl border border-neutral-200/80">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : rec.id)}
                  className="flex w-full items-center justify-between bg-neutral-50/80 px-4 py-3 text-left hover:bg-neutral-100/80 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isUnread && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
                    <span className="truncate text-xs font-semibold text-neutral-800">{title}</span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-neutral-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-neutral-100 bg-white px-4 py-3 text-xs text-neutral-600">
                    <p className="leading-relaxed">{message}</p>
                    <p className="mt-2 text-[11px] text-neutral-400">
                      {createdAt ? new Date(createdAt).toLocaleString() : ''}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default DashboardNotifications;

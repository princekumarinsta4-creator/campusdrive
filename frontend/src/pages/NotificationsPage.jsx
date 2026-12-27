import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Pin,
  CheckCheck,
  Send,
  Loader2,
  Megaphone,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState, Spinner, formatDateTime } from '../components/UI';

export default function NotificationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    title: '',
    message: '',
    targetRole: 'all',
    isPinned: false,
  });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications');
      setItems(data.notifications || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      showToast('All notifications marked as read.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/admin/announcements', form);
      showToast(data.message || 'Announcement published!');
      setForm({ title: '', message: '', targetRole: 'all', isPinned: false });
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {user?.role === 'admin' ? 'Announcements & Notifications' : 'Notifications'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Stay updated on drive schedules, shortlists, interviews, and placement announcements.
          </p>
        </div>
        {items.some((i) => !i.isRead) && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 transition"
          >
            <CheckCheck className="h-4 w-4 text-teal-500" />
            Mark all as read
          </button>
        )}
      </div>

      {/* Admin Broadcast Composer */}
      {user?.role === 'admin' && (
        <form
          onSubmit={handleBroadcast}
          className="rounded-2xl border border-teal-500/25 bg-white p-5 shadow-sm space-y-4 dark:bg-[#111820]"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Megaphone className="h-4.5 w-4.5 text-teal-500" />
            Broadcast Campus Announcement
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Announcement title"
              className={`${inputClass} sm:col-span-2`}
            />
            <select
              value={form.targetRole}
              onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              className={inputClass}
            >
              <option value="all">All Users</option>
              <option value="student">Students Only</option>
              <option value="recruiter">Recruiters Only</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Write the message to notify students and/or recruiters..."
            className={inputClass}
          />
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPinned}
                onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              Pin to top
            </label>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Publish Announcement
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner label="Loading notifications..." />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="New placement alerts and announcements will show up here." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`rounded-2xl border p-4 transition cursor-pointer ${
                n.isRead
                  ? 'border-slate-200/70 bg-white dark:border-white/10 dark:bg-[#111820]'
                  : 'border-teal-500/35 bg-teal-500/[0.04] dark:bg-teal-500/[0.07]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      n.isPinned
                        ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
                    }`}
                  >
                    {n.isPinned ? <Pin className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</h3>
                      {!n.isRead && <span className="h-2 w-2 rounded-full bg-teal-500" />}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                      {formatDateTime(n.createdAt)} • Target: {n.targetRole}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Calendar,
  MapPin,
  Users,
  Briefcase,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  CompanyAvatar,
  StatusBadge,
  EmptyState,
  Spinner,
  formatCurrencyLpa,
  formatDate,
} from '../../components/UI';

export default function AdminDrives() {
  const { showToast } = useToast();
  const [drives, setDrives] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/drives', { params: { status: statusFilter } });
      setDrives(data.drives || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const moderate = async (id, status) => {
    const approvalNote =
      status === 'rejected' ? window.prompt('Optional note explaining rejection:') || '' : '';
    try {
      const { data } = await api.patch(`/admin/drives/${id}/status`, { status, approvalNote });
      showToast(data.message || `Drive ${status}.`);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Manage & Approve Drives
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review recruiter submissions before publishing them to eligible students.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#111820]">
          {['all', 'pending', 'approved', 'rejected', 'closed'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === s
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading drives..." />
      ) : drives.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No drives in this status"
          description="Switch status filters to review other recruitment drives."
        />
      ) : (
        <div className="space-y-4">
          {drives.map((d) => (
            <div
              key={d._id}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <CompanyAvatar name={d.company?.companyName} color={d.company?.brandColor} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{d.title}</h3>
                    <StatusBadge status={d.status} />
                    <StatusBadge status={d.jobType} />
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {d.company?.companyName} • {formatCurrencyLpa(d.packageLpa)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {d.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Drive: {formatDate(d.driveDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {d.applicantCount || 0} applicants
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
                {d.status !== 'approved' && (
                  <button
                    onClick={() => moderate(d._id, 'approved')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {d.status !== 'rejected' && (
                  <button
                    onClick={() => moderate(d._id, 'rejected')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-500/10 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

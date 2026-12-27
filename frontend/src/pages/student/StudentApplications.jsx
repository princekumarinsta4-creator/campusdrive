import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Calendar,
  ExternalLink,
  Award,
  Clock,
  RotateCcw,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  CompanyAvatar,
  StatusBadge,
  EmptyState,
  Spinner,
  formatCurrencyLpa,
  formatDateTime,
} from '../../components/UI';

export default function StudentApplications() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/student/applications');
      setApplications(data.applications || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleWithdraw = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await api.patch(`/student/applications/${id}/withdraw`);
      showToast('Application withdrawn.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Spinner label="Loading your applications..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          My Applications & Results
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track real-time hiring progress, interview links, and final placement offers.
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications yet"
          description="Explore open placement drives and submit your first application to track it here."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <CompanyAvatar name={app.drive?.company?.companyName} color={app.drive?.company?.brandColor} size="lg" />
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                      {app.drive?.title}
                    </h3>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {app.drive?.company?.companyName} • {formatCurrencyLpa(app.offerPackageLpa || app.drive?.packageLpa)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-center">
                  <StatusBadge status={app.status} />
                  {!['selected', 'withdrawn', 'rejected'].includes(app.status) && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-white/10 dark:text-slate-400 transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Withdraw
                    </button>
                  )}
                </div>
              </div>

              {/* Selected highlight */}
              {app.status === 'selected' && (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                  <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                    Offer Extended! Congratulations on being selected for {formatCurrencyLpa(app.offerPackageLpa || app.drive?.packageLpa)}.
                  </p>
                </div>
              )}

              {/* Interview details */}
              {app.status === 'interview' && (app.interviewDate || app.interviewLink) && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3.5">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="h-4.5 w-4.5 text-violet-600 dark:text-violet-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-violet-800 dark:text-violet-200">
                        Interview Scheduled • {app.currentRound}
                      </p>
                      <p className="text-xs text-violet-700/80 dark:text-violet-300/80">
                        {app.interviewDate ? formatDateTime(app.interviewDate) : 'Time TBD'}
                        {app.interviewNotes ? ` — ${app.interviewNotes}` : ''}
                      </p>
                    </div>
                  </div>
                  {app.interviewLink && (
                    <a
                      href={app.interviewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700 transition"
                    >
                      Join Meeting <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              {/* History Timeline */}
              {app.history?.length > 0 && (
                <div className="mt-4 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Clock className="h-3.5 w-3.5" /> Timeline
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {app.history.map((h, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 dark:bg-white/[0.04] dark:text-slate-300"
                      >
                        <span className="font-semibold capitalize">{h.status}</span>
                        {h.note ? ` · ${h.note}` : ''}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

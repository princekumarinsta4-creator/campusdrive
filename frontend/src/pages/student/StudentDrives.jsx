import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  Briefcase,
  Users,
  Send,
  Loader2,
  Building2,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  CompanyAvatar,
  StatusBadge,
  EmptyState,
  Modal,
  Spinner,
  DEPARTMENTS,
  formatCurrencyLpa,
  formatDate,
} from '../../components/UI';

export default function StudentDrives() {
  const { showToast } = useToast();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('all');
  const [workMode, setWorkMode] = useState('all');
  const [department, setDepartment] = useState('all');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const [selectedDrive, setSelectedDrive] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  const fetchDrives = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/drives', {
        params: { search, jobType, workMode, department, eligibleOnly },
      });
      setDrives(data.drives || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, jobType, workMode, department, eligibleOnly, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchDrives, 200);
    return () => clearTimeout(t);
  }, [fetchDrives]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedDrive) return;
    setApplying(true);
    try {
      const { data } = await api.post('/student/applications', {
        driveId: selectedDrive._id,
        coverNote,
      });
      showToast(data.message || 'Application submitted!');
      setSelectedDrive(null);
      setCoverNote('');
      fetchDrives();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Placement Drives
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Browse approved jobs & internships, check your eligibility criteria, and apply in one click.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#111820]">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, or location..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          >
            <option value="all">All Types</option>
            <option value="full_time">Full Time</option>
            <option value="internship">Internship</option>
          </select>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          >
            <option value="all">Any Mode</option>
            <option value="onsite">Onsite</option>
            <option value="hybrid">Hybrid</option>
            <option value="remote">Remote</option>
          </select>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          >
            <option value="all">All Branches</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(e) => setEligibleOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Show only drives I am eligible for
          </label>
          <span className="text-xs font-medium text-slate-500">{drives.length} drives found</span>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <Spinner label="Fetching placement drives..." />
      ) : drives.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching placement drives"
          description="Try clearing a filter or unchecking 'eligible only' to view all approved opportunities."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {drives.map((drive) => {
            const eligible = drive.eligibilityCheck?.eligible;
            const applied = drive.myApplicationStatus && drive.myApplicationStatus !== 'withdrawn';

            return (
              <div
                key={drive._id}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-teal-500/35 hover:shadow-md dark:border-white/10 dark:bg-[#111820]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CompanyAvatar name={drive.company?.companyName} color={drive.company?.brandColor} size="lg" />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">{drive.title}</h3>
                      <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                        {drive.company?.companyName} • {drive.company?.industry}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={drive.jobType} />
                </div>

                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                  {drive.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {drive.location} ({drive.workMode})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Drive: {formatDate(drive.driveDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {drive.applicantCount || 0} applied
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-300">
                    Min CGPA: {drive.eligibility?.minCgpa || 0}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-300">
                    Max Backlogs: {drive.eligibility?.maxBacklogs ?? 0}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-300">
                    {drive.eligibility?.allowedDepartments?.length
                      ? drive.eligibility.allowedDepartments.join(', ')
                      : 'All Branches'}
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-4 dark:border-white/10">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      {drive.jobType === 'internship' ? 'Stipend / PPO' : 'Package'}
                    </p>
                    <p className="text-sm font-bold text-teal-600 dark:text-teal-400">
                      {drive.jobType === 'internship' && drive.stipendMonthly
                        ? `₹${drive.stipendMonthly.toLocaleString()}/mo • ${formatCurrencyLpa(drive.packageLpa)} PPO`
                        : formatCurrencyLpa(drive.packageLpa)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {applied ? (
                      <StatusBadge status={drive.myApplicationStatus} />
                    ) : eligible ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" /> Eligible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500">
                        <XCircle className="h-4 w-4" /> Ineligible
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setSelectedDrive(drive);
                        setCoverNote('');
                      }}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 transition"
                    >
                      {applied ? 'View Details' : 'Inspect & Apply'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drive Detail & Apply Modal */}
      <Modal
        open={!!selectedDrive}
        onClose={() => setSelectedDrive(null)}
        title={selectedDrive?.title || ''}
        subtitle={selectedDrive?.company?.companyName}
      >
        {selectedDrive && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selectedDrive.jobType} />
              <span className="rounded-full bg-teal-500/10 px-3 py-0.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
                {formatCurrencyLpa(selectedDrive.packageLpa)}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                Deadline: {formatDate(selectedDrive.applicationDeadline)}
              </span>
            </div>

            <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedDrive.description}
            </div>

            {selectedDrive.requirements?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Requirements</h4>
                <ul className="space-y-1.5">
                  {selectedDrive.requirements.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedDrive.rounds?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Selection Rounds</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedDrive.rounds.map((r, i) => (
                    <span
                      key={i}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:text-slate-300"
                    >
                      {i + 1}. {r}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Eligibility Panel */}
            <div
              className={`rounded-xl border p-4 ${
                selectedDrive.eligibilityCheck?.eligible
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-rose-500/30 bg-rose-500/5'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {selectedDrive.eligibilityCheck?.eligible ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    <span className="text-emerald-700 dark:text-emerald-300">You meet all eligibility criteria!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4.5 w-4.5 text-rose-500" />
                    <span className="text-rose-700 dark:text-rose-300">Eligibility criteria not met</span>
                  </>
                )}
              </div>
              {selectedDrive.eligibilityCheck?.reasons?.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-rose-600 dark:text-rose-300">
                  {selectedDrive.eligibilityCheck.reasons.map((reason, idx) => (
                    <li key={idx}>• {reason}</li>
                  ))}
                </ul>
              )}
            </div>

            {selectedDrive.myApplicationStatus && selectedDrive.myApplicationStatus !== 'withdrawn' ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-white/10 dark:bg-white/5">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  You have already applied to this drive. Current status:{' '}
                  <StatusBadge status={selectedDrive.myApplicationStatus} />
                </p>
              </div>
            ) : selectedDrive.eligibilityCheck?.eligible ? (
              <form onSubmit={handleApply} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Short Note / Cover Message (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Highlight relevant projects, internships, or links..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedDrive(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={applying}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                  >
                    {applying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Submit Application
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-end gap-2 text-xs text-slate-500">
                <Building2 className="h-4 w-4" /> Update your academic profile if your CGPA has changed.
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

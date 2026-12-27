import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  Download,
  Calendar,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import api, { downloadFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  StatusBadge,
  EmptyState,
  Modal,
  Spinner,
} from '../../components/UI';

export default function RecruiterApplicants() {
  const { showToast } = useToast();
  const [applicants, setApplicants] = useState([]);
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [driveFilter, setDriveFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [activeApp, setActiveApp] = useState(null);
  const [saving, setSaving] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    status: 'shortlisted',
    currentRound: '',
    interviewDate: '',
    interviewLink: '',
    interviewNotes: '',
    offerPackageLpa: '',
    note: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [appsRes, drivesRes] = await Promise.all([
        api.get('/recruiter/applicants', {
          params: { driveId: driveFilter, status: statusFilter },
        }),
        api.get('/recruiter/drives'),
      ]);
      setApplicants(appsRes.data.applicants || []);
      setDrives(drivesRes.data.drives || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [driveFilter, statusFilter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openManage = (app) => {
    setActiveApp(app);
    setUpdateForm({
      status: app.status,
      currentRound: app.currentRound || '',
      interviewDate: app.interviewDate ? new Date(app.interviewDate).toISOString().slice(0, 16) : '',
      interviewLink: app.interviewLink || '',
      interviewNotes: app.interviewNotes || '',
      offerPackageLpa: app.offerPackageLpa || app.drive?.packageLpa || '',
      note: '',
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!activeApp) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/recruiter/applicants/${activeApp._id}/status`, updateForm);
      showToast(data.message || 'Candidate status updated!');
      setActiveApp(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Candidate Applicants
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Shortlist eligible candidates, download resumes securely, schedule interviews, and extend offers.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#111820]">
        <SlidersHorizontal className="h-4 w-4 text-slate-400" />
        <select
          value={driveFilter}
          onChange={(e) => setDriveFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
        >
          <option value="all">All Drives</option>
          {drives.map((d) => (
            <option key={d._id} value={d._id}>{d.title}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
        >
          <option value="all">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="interview">Interview</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
        </select>
        <span className="ml-auto text-xs font-medium text-slate-500">{applicants.length} candidates</span>
      </div>

      {loading ? (
        <Spinner label="Loading applicants..." />
      ) : applicants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants match this filter"
          description="Try switching drives or statuses to inspect more candidates."
        />
      ) : (
        <div className="space-y-3">
          {applicants.map((app) => (
            <div
              key={app._id}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: app.student?.avatarColor || '#0D9488' }}
                >
                  {app.student?.name?.[0]?.toUpperCase() || 'S'}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{app.student?.name}</h3>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {app.studentProfile?.rollNumber} • {app.studentProfile?.department} • CGPA{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{app.studentProfile?.cgpa}</span> • Backlogs: {app.studentProfile?.activeBacklogs || 0}
                  </p>
                  <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                    Applied for: {app.drive?.title}
                  </p>
                  {app.studentProfile?.skills?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {app.studentProfile.skills.slice(0, 6).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
                {app.studentProfile?.resume?.storedName && (
                  <button
                    onClick={() =>
                      downloadFile(
                        `/recruiter/applicants/${app._id}/resume`,
                        app.studentProfile.resume.originalName || 'resume.pdf'
                      ).catch((e) => showToast(e.message, 'error'))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5 transition"
                  >
                    <Download className="h-3.5 w-3.5" /> Resume
                  </button>
                )}
                <button
                  onClick={() => openManage(app)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 transition"
                >
                  <Calendar className="h-3.5 w-3.5" /> Update Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Update Candidate Modal */}
      <Modal
        open={!!activeApp}
        onClose={() => setActiveApp(null)}
        title={`Update Candidate: ${activeApp?.student?.name || ''}`}
        subtitle={activeApp?.drive?.title}
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Selection Status</label>
              <select
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                className={inputClass}
              >
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview Scheduled</option>
                <option value="selected">Selected (Offer)</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Current Round</label>
              <input
                type="text"
                value={updateForm.currentRound}
                onChange={(e) => setUpdateForm({ ...updateForm, currentRound: e.target.value })}
                placeholder="e.g., Technical Round 1"
                className={inputClass}
              />
            </div>
          </div>

          {updateForm.status === 'interview' && (
            <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Interview Date & Time</label>
                <input
                  type="datetime-local"
                  value={updateForm.interviewDate}
                  onChange={(e) => setUpdateForm({ ...updateForm, interviewDate: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Meeting Link</label>
                <input
                  type="url"
                  value={updateForm.interviewLink}
                  onChange={(e) => setUpdateForm({ ...updateForm, interviewLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Interview Instructions</label>
                <input
                  type="text"
                  value={updateForm.interviewNotes}
                  onChange={(e) => setUpdateForm({ ...updateForm, interviewNotes: e.target.value })}
                  placeholder="Keep your code editor ready..."
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {updateForm.status === 'selected' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Final Offer Package (LPA)
              </label>
              <input
                type="number"
                step="0.5"
                value={updateForm.offerPackageLpa}
                onChange={(e) => setUpdateForm({ ...updateForm, offerPackageLpa: e.target.value })}
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Timeline Note</label>
            <input
              type="text"
              value={updateForm.note}
              onChange={(e) => setUpdateForm({ ...updateForm, note: e.target.value })}
              placeholder="Optional feedback or update note"
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setActiveApp(null)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Briefcase,
  Calendar,
  MapPin,
  Users,
  Loader2,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  StatusBadge,
  EmptyState,
  Modal,
  Spinner,
  DEPARTMENTS,
  formatCurrencyLpa,
  formatDate,
} from '../../components/UI';

const initialForm = {
  title: '',
  jobType: 'full_time',
  packageLpa: '12',
  stipendMonthly: '0',
  location: 'Bengaluru',
  workMode: 'hybrid',
  description: '',
  requirements: '',
  minCgpa: '7.0',
  maxBacklogs: '0',
  allowedDepartments: [],
  graduationYear: '2026',
  driveDate: '',
  applicationDeadline: '',
  openPositions: '5',
  rounds: 'Online Assessment, Technical Interview, HR Round',
};

export default function RecruiterDrives() {
  const { showToast } = useToast();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/recruiter/drives');
      setDrives(data.drives || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleDept = (dept) => {
    setForm((prev) => {
      const exists = prev.allowedDepartments.includes(dept);
      return {
        ...prev,
        allowedDepartments: exists
          ? prev.allowedDepartments.filter((d) => d !== dept)
          : [...prev.allowedDepartments, dept],
      };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/recruiter/drives', {
        title: form.title,
        jobType: form.jobType,
        packageLpa: Number(form.packageLpa) || 0,
        stipendMonthly: Number(form.stipendMonthly) || 0,
        location: form.location,
        workMode: form.workMode,
        description: form.description,
        requirements: form.requirements,
        eligibility: {
          minCgpa: Number(form.minCgpa) || 0,
          maxBacklogs: Number(form.maxBacklogs) || 0,
          allowedDepartments: form.allowedDepartments,
          graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
        },
        driveDate: form.driveDate,
        applicationDeadline: form.applicationDeadline,
        openPositions: Number(form.openPositions) || 1,
        rounds: form.rounds,
      });
      showToast(data.message || 'Drive submitted for approval!');
      setModalOpen(false);
      setForm(initialForm);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDrive = async (id) => {
    if (!window.confirm('Close this drive to stop accepting new applications?')) return;
    try {
      await api.patch(`/recruiter/drives/${id}`, { status: 'closed' });
      showToast('Drive closed.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';

  if (loading) return <Spinner label="Loading your drives..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Recruitment Drives & Listings
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create job or internship drives and schedule campus hiring rounds.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
        >
          <Plus className="h-4 w-4" />
          Create Drive
        </button>
      </div>

      {drives.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No drives posted yet"
          description="Create your first job or internship listing to start receiving eligible campus applicants."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Post Drive
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {drives.map((d) => (
            <div
              key={d._id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{d.title}</h3>
                  <div className="mt-1 flex items-center gap-2">
                    <StatusBadge status={d.jobType} />
                    <StatusBadge status={d.status} />
                  </div>
                </div>
                <span className="text-sm font-bold text-teal-600 dark:text-teal-400">
                  {formatCurrencyLpa(d.packageLpa)}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{d.description}</p>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {d.location} ({d.workMode})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Drive: {formatDate(d.driveDate)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {d.applicantCount || 0} applicants • {d.selectedCount || 0} selected
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs dark:border-white/10">
                <span className="text-slate-500">
                  Min CGPA {d.eligibility?.minCgpa || 0} • Deadline: {formatDate(d.applicationDeadline)}
                </span>
                {d.status === 'approved' && (
                  <button
                    onClick={() => handleCloseDrive(d._id)}
                    className="inline-flex items-center gap-1 font-semibold text-rose-500 hover:underline"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Close
                  </button>
                )}
              </div>
              {d.approvalNote && (
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
                  Admin note: {d.approvalNote}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Drive Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule New Placement Drive"
        subtitle="New drives are reviewed by the placement cell before becoming visible to students."
        size="xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Role Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Software Engineer I"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                className={inputClass}
              >
                <option value="full_time">Full Time</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Package (LPA)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={form.packageLpa}
                onChange={(e) => setForm({ ...form, packageLpa: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Monthly Stipend (INR, if internship)
              </label>
              <input
                type="number"
                min="0"
                value={form.stipendMonthly}
                onChange={(e) => setForm({ ...form, stipendMonthly: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Location</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                className={inputClass}
              >
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Drive Date</label>
              <input
                type="date"
                required
                value={form.driveDate}
                onChange={(e) => setForm({ ...form, driveDate: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Application Deadline</label>
              <input
                type="date"
                required
                value={form.applicationDeadline}
                onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Role Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Outline key responsibilities and team mission..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Requirements (one per line)
            </label>
            <textarea
              rows={2}
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              placeholder="Strong DSA skills&#10;Experience with React or Node.js"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Min CGPA</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.minCgpa}
                onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Max Backlogs</label>
              <input
                type="number"
                min="0"
                value={form.maxBacklogs}
                onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Batch Year</label>
              <input
                type="number"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Openings</label>
              <input
                type="number"
                min="1"
                value={form.openPositions}
                onChange={(e) => setForm({ ...form, openPositions: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Eligible Branches (leave empty for all)
            </label>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENTS.map((dept) => {
                const active = form.allowedDepartments.includes(dept);
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => toggleDept(dept)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300'
                        : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-400'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Selection Rounds (comma-separated)
            </label>
            <input
              type="text"
              value={form.rounds}
              onChange={(e) => setForm({ ...form, rounds: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit for Approval
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

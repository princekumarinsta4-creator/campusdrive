import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Award,
  Plus,
  BadgeCheck,
  Clock,
} from 'lucide-react';
import api from '../../services/api';
import {
  StatCard,
  StatusBadge,
  CompanyAvatar,
  Spinner,
  formatDate,
} from '../../components/UI';

export default function RecruiterDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/recruiter/dashboard')
      .then((res) => setData(res.data.dashboard))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading recruiter dashboard..." />;

  const company = data?.company;
  const stats = data?.stats || {};
  const recentDrives = data?.recentDrives || [];
  const recentApplicants = data?.recentApplicants || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <CompanyAvatar name={company?.companyName} color={company?.brandColor} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {company?.companyName || 'Recruiter Portal'}
              </h1>
              {company?.isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <Clock className="h-3.5 w-3.5" /> Pending Verification
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {company?.industry} • {company?.location}
            </p>
          </div>
        </div>
        <Link
          to="/recruiter/drives"
          className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
        >
          <Plus className="h-4 w-4" />
          Post New Drive
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Drives" value={stats.totalDrives || 0} icon={Briefcase} accent="teal" hint={`${stats.approvedDrives || 0} approved`} />
        <StatCard label="Total Applicants" value={stats.totalApplicants || 0} icon={Users} accent="sky" hint="Across all roles" />
        <StatCard label="Shortlisted" value={stats.shortlisted || 0} icon={CheckCircle2} accent="violet" hint={`${stats.interviews || 0} in interviews`} />
        <StatCard label="Selected Offers" value={stats.selected || 0} icon={Award} accent="emerald" hint="Final hires" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Recruitment Drives</h2>
            <Link to="/recruiter/drives" className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400">
              Manage all
            </Link>
          </div>
          <div className="space-y-3">
            {recentDrives.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No drives posted yet.</p>
            ) : (
              recentDrives.map((d) => (
                <div
                  key={d._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3.5 dark:border-white/10"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{d.title}</p>
                    <p className="text-xs text-slate-500">
                      {d.location} • Drive: {formatDate(d.driveDate)}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Applicants</h2>
            <Link to="/recruiter/applicants" className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400">
              Review all
            </Link>
          </div>
          <div className="space-y-3">
            {recentApplicants.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No applicants yet.</p>
            ) : (
              recentApplicants.map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3.5 dark:border-white/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: a.student?.avatarColor || '#0D9488' }}
                    >
                      {a.student?.name?.[0]?.toUpperCase() || 'S'}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{a.student?.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {a.drive?.title} • {a.studentProfile?.department} • CGPA {a.studentProfile?.cgpa}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

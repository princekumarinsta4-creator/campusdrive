import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Calendar,
  Award,
  ArrowRight,
  Bell,
  FileUp,
  Pin,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  StatCard,
  StatusBadge,
  CompanyAvatar,
  Spinner,
  formatCurrencyLpa,
  formatDate,
} from '../../components/UI';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/dashboard')
      .then((res) => setData(res.data.dashboard))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading your placement dashboard..." />;

  const stats = data?.stats || {};
  const profile = data?.profile;
  const upcomingDrives = data?.upcomingDrives || [];
  const recentApps = data?.recentApplications || [];
  const notifications = data?.notifications || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {profile?.rollNumber} • {profile?.department} • CGPA {profile?.cgpa} • Backlogs: {profile?.activeBacklogs || 0}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {!profile?.resume?.storedName && (
            <Link
              to="/student/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300 transition"
            >
              <FileUp className="h-4 w-4" />
              Upload Resume
            </Link>
          )}
          <Link
            to="/student/drives"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
          >
            Browse Drives
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Placed Banner */}
      {profile?.isPlaced && (
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/25">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Congratulations! Placed
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {profile.placedRole} at {profile.placedCompany}
              </h2>
            </div>
          </div>
          <span className="inline-flex items-center self-start sm:self-center rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-bold text-white shadow-sm">
            {formatCurrencyLpa(profile.placedPackageLpa)}
          </span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Applied Drives" value={stats.totalApplied || 0} icon={Briefcase} accent="teal" hint="Active applications" />
        <StatCard label="Eligible Upcoming" value={stats.eligibleUpcoming || 0} icon={CheckCircle2} accent="sky" hint="Matches your CGPA" />
        <StatCard label="Interviews" value={stats.interviews || 0} icon={Calendar} accent="violet" hint="Scheduled rounds" />
        <StatCard label="Offers Selected" value={stats.selected || 0} icon={Award} accent="emerald" hint="Final selections" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming Drives */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Placement Drives</h2>
            <Link to="/student/drives" className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingDrives.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No upcoming drives at the moment.</p>
            ) : (
              upcomingDrives.slice(0, 5).map((d) => (
                <div
                  key={d._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3.5 hover:border-teal-500/30 transition dark:border-white/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CompanyAvatar name={d.company?.companyName} color={d.company?.brandColor} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{d.title}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {d.company?.companyName} • {d.location} • Drive: {formatDate(d.driveDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {d.jobType === 'internship' && d.stipendMonthly
                        ? `₹${(d.stipendMonthly / 1000).toFixed(0)}k/mo`
                        : formatCurrencyLpa(d.packageLpa)}
                    </span>
                    {d.hasApplied ? (
                      <StatusBadge status="applied" label="Applied" />
                    ) : d.eligibilityCheck?.eligible ? (
                      <StatusBadge status="approved" label="Eligible" />
                    ) : (
                      <StatusBadge status="rejected" label="Not Eligible" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notifications & Recent Apps */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="h-4 w-4 text-teal-500" />
                Announcements
              </h2>
              <Link to="/notifications" className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400">
                All
              </Link>
            </div>
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No notifications yet.</p>
              ) : (
                notifications.slice(0, 4).map((n) => (
                  <div key={n._id} className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.04]">
                    <div className="flex items-start gap-2">
                      {n.isPinned && <Pin className="h-3.5 w-3.5 text-teal-500 mt-0.5 shrink-0" />}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{n.message}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Applications</h2>
              <Link to="/student/applications" className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400">
                Track all
              </Link>
            </div>
            <div className="space-y-2.5">
              {recentApps.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">You haven't applied yet.</p>
              ) : (
                recentApps.slice(0, 4).map((a) => (
                  <div key={a._id} className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{a.drive?.title}</p>
                      <p className="truncate text-xs text-slate-500">{a.drive?.company?.companyName}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

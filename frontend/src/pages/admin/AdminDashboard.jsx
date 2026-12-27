import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Award,
  Building2,
  Briefcase,
  TrendingUp,
  CheckSquare,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../../services/api';
import { StatCard, CompanyAvatar, Spinner, formatCurrencyLpa } from '../../components/UI';

const PIE_COLORS = ['#0D9488', '#0284C7', '#7C3AED', '#10B981', '#F43F5E'];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then(({ data }) => setAnalytics(data.analytics))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading placement analytics..." />;

  const s = analytics?.summary || {};
  const deptStats = analytics?.departmentStats || [];
  const statusData = (analytics?.applicationStatusBreakdown || []).map((x) => ({
    name: x.status.charAt(0).toUpperCase() + x.status.slice(1),
    value: x.count,
  }));
  const topRecruiters = analytics?.topRecruiters || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Placement Cell Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time overview of campus hiring, department placement rates, and recruiter activity.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {s.pendingDrives > 0 && (
            <Link
              to="/admin/drives"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300 transition"
            >
              <CheckSquare className="h-4 w-4" />
              {s.pendingDrives} Pending Approval
            </Link>
          )}
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
          >
            <Download className="h-4 w-4" />
            Export Reports
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Placement Rate" value={`${s.placementRate || 0}%`} icon={TrendingUp} accent="teal" hint={`${s.placedStudents || 0} of ${s.totalStudents || 0} placed`} />
        <StatCard label="Highest Package" value={formatCurrencyLpa(s.highestPackageLpa)} icon={Award} accent="emerald" hint={`Avg: ${formatCurrencyLpa(s.averagePackageLpa)}`} />
        <StatCard label="Hiring Companies" value={s.totalCompanies || 0} icon={Building2} accent="sky" hint={`${s.verifiedCompanies || 0} verified`} />
        <StatCard label="Active Drives" value={s.approvedDrives || 0} icon={Briefcase} accent="violet" hint={`${s.totalApplications || 0} total applications`} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
            Department Placement Overview
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptStats} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="department" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.25)',
                    fontSize: 12,
                  }}
                />
                <Legend />
                <Bar dataKey="total" name="Total Students" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="placed" name="Placed" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
            Application Funnel
          </h2>
          {statusData.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">No applications yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {statusData.map((_, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top Recruiters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Users className="h-4.5 w-4.5 text-teal-500" />
          Top Recruiters by Selections
        </h2>
        {topRecruiters.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No final selections recorded yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topRecruiters.map((r) => (
              <div
                key={r.companyName}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-4 dark:border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CompanyAvatar name={r.companyName} color={r.brandColor} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{r.companyName}</p>
                    <p className="text-xs text-slate-500">Avg: {formatCurrencyLpa(r.avgOffer)}</p>
                  </div>
                </div>
                <span className="rounded-full bg-teal-500/12 px-3 py-1 text-xs font-bold text-teal-700 dark:text-teal-300">
                  {r.hires} hired
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

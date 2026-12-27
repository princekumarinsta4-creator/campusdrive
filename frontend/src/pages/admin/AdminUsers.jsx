import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  GraduationCap,
  Building2,
  BadgeCheck,
  ShieldAlert,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { CompanyAvatar, StatusBadge, Spinner, formatCurrencyLpa } from '../../components/UI';

export default function AdminUsers() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('students');
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/users');
      setStudents(data.students || []);
      setCompanies(data.companies || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleActive = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle-active`);
      showToast(data.message);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleVerify = async (companyId) => {
    try {
      const { data } = await api.patch(`/admin/companies/${companyId}/toggle-verify`);
      showToast(data.message);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filteredStudents = students.filter(
    (s) =>
      !q ||
      s.user?.name?.toLowerCase().includes(q) ||
      s.rollNumber?.toLowerCase().includes(q) ||
      s.department?.toLowerCase().includes(q)
  );
  const filteredCompanies = companies.filter(
    (c) =>
      !q ||
      c.companyName?.toLowerCase().includes(q) ||
      c.industry?.toLowerCase().includes(q)
  );

  if (loading) return <Spinner label="Loading directory..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Students & Companies Directory
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Verify recruiting companies and manage student or recruiter account access.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#111820]">
          <button
            onClick={() => setTab('students')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'students' ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <GraduationCap className="h-4 w-4" /> Students ({students.length})
          </button>
          <button
            onClick={() => setTab('companies')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'companies' ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Building2 className="h-4 w-4" /> Companies ({companies.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-500 dark:border-white/10 dark:bg-[#111820] dark:text-white"
          />
        </div>
      </div>

      {tab === 'students' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Placement</th>
                <th className="px-4 py-3 text-right">Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredStudents.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{s.user?.name}</p>
                    <p className="text-xs text-slate-500">{s.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-600 dark:text-slate-300">{s.rollNumber}</td>
                  <td className="px-4 py-3 font-medium">{s.department}</td>
                  <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-100">{s.cgpa}</td>
                  <td className="px-4 py-3">
                    {s.isPlaced ? (
                      <div>
                        <StatusBadge status="placed" label={`Placed • ${formatCurrencyLpa(s.placedPackageLpa)}`} />
                        <p className="mt-0.5 text-[11px] text-slate-500">{s.placedCompany}</p>
                      </div>
                    ) : (
                      <StatusBadge status="applied" label="Seeking" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleActive(s.user?._id)}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                        s.user?.isActive
                          ? 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-500/10'
                          : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-500/30'
                      }`}
                    >
                      {s.user?.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCompanies.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111820]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CompanyAvatar name={c.companyName} color={c.brandColor} size="lg" />
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">{c.companyName}</h3>
                    <p className="text-xs text-slate-500">{c.industry} • {c.location}</p>
                    <p className="mt-0.5 text-xs text-slate-400">HR: {c.user?.name} ({c.user?.email})</p>
                  </div>
                </div>
                {c.isVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <ShieldAlert className="h-3.5 w-3.5" /> Unverified
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                <button
                  onClick={() => toggleVerify(c._id)}
                  className="rounded-lg border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-500/20 dark:text-teal-300 transition"
                >
                  {c.isVerified ? 'Remove Verification' : 'Verify Company'}
                </button>
                <button
                  onClick={() => toggleActive(c.user?._id)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 transition"
                >
                  {c.user?.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

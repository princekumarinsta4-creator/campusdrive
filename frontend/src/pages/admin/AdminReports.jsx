import { useCallback, useEffect, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import api, { downloadFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, EmptyState, formatDate } from '../../components/UI';

const REPORT_TYPES = [
  { id: 'placements', label: 'Student Placements' },
  { id: 'departments', label: 'Department Summary' },
  { id: 'drives', label: 'Recruitment Drives' },
];

export default function AdminReports() {
  const { showToast } = useToast();
  const [type, setType] = useState('placements');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', { params: { type } });
      setRows(data.rows || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [type, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    try {
      await downloadFile(`/admin/reports/export?type=${type}`, `campusdrive-${type}-report.csv`);
      showToast(`Exported ${type} CSV report!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const columns = rows.length ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Placement Reports & Export
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Preview structured placement reports and export them cleanly as CSV spreadsheets.
          </p>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#111820]">
        {REPORT_TYPES.map((r) => (
          <button
            key={r.id}
            onClick={() => setType(r.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              type === r.id ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner label="Generating report preview..." />
      ) : rows.length === 0 ? (
        <EmptyState icon={FileSpreadsheet} title="No report records available" description="Data will appear once students and drives are registered." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-[#111820]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03]">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-4 py-3 whitespace-nowrap">
                    {col.replace(/([A-Z])/g, ' $1').trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  {columns.map((col) => {
                    const val = row[col];
                    const formatted = col.toLowerCase().includes('date') ? formatDate(val) : String(val ?? '—');
                    return (
                      <td key={col} className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                        {formatted}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

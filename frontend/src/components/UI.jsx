import { X, Loader2 } from 'lucide-react';

export function BrandLogo({ size = 'md', subtitle = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8 rounded-lg', icon: 'h-4.5 w-4.5', text: 'text-base' },
    md: { box: 'h-9 w-9 rounded-xl', icon: 'h-5 w-5', text: 'text-lg' },
    lg: { box: 'h-11 w-11 rounded-2xl', icon: 'h-6 w-6', text: 'text-xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} flex items-center justify-center bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-md shadow-teal-500/25`}
      >
        <svg viewBox="0 0 24 24" className={s.icon} fill="currentColor">
          <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm-7 9.18V16c0 2.76 3.13 5 7 5s7-2.24 7-5v-3.82l-7 3.82-7-3.82z" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`font-bold tracking-tight text-slate-900 dark:text-white ${s.text}`}>
          Campus<span className="text-teal-600 dark:text-teal-400">Drive</span>
        </span>
        {subtitle && (
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Placement Portal
          </p>
        )}
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500 dark:text-slate-400">
      <Loader2 className="h-7 w-7 animate-spin text-teal-600 dark:text-teal-400" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon, accent = 'teal' }) {
  const accents = {
    teal: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-teal-500/30 hover:shadow-md dark:border-white/10 dark:bg-[#111820]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${accents[accent] || accents.teal}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}

const STATUS_STYLES = {
  approved: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  selected: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  placed: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  shortlisted: 'bg-sky-500/12 text-sky-700 border-sky-500/20 dark:text-sky-300',
  interview: 'bg-violet-500/12 text-violet-700 border-violet-500/20 dark:text-violet-300',
  pending: 'bg-amber-500/12 text-amber-700 border-amber-500/20 dark:text-amber-300',
  applied: 'bg-slate-500/12 text-slate-700 border-slate-500/20 dark:text-slate-300',
  rejected: 'bg-rose-500/12 text-rose-700 border-rose-500/20 dark:text-rose-300',
  closed: 'bg-slate-500/12 text-slate-600 border-slate-500/20 dark:text-slate-400',
  withdrawn: 'bg-slate-500/12 text-slate-500 border-slate-500/20 dark:text-slate-400',
  full_time: 'bg-teal-500/12 text-teal-700 border-teal-500/20 dark:text-teal-300',
  internship: 'bg-sky-500/12 text-sky-700 border-sky-500/20 dark:text-sky-300',
};

export function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const display =
    label ||
    key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[key] || STATUS_STYLES.applied
      }`}
    >
      {display}
    </span>
  );
}

export function CompanyAvatar({ name = 'C', color = '#0D9488', size = 'md' }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  const sz = size === 'sm' ? 'h-8 w-8 text-xs rounded-lg' : size === 'lg' ? 'h-12 w-12 text-base rounded-2xl' : 'h-10 w-10 text-sm rounded-xl';
  return (
    <div
      className={`${sz} flex items-center justify-center font-bold text-white shrink-0 shadow-sm`}
      style={{ backgroundColor: color || '#0D9488' }}
    >
      {initials || 'C'}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center dark:border-white/15 dark:bg-white/[0.02]">
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-slate-500">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, size = 'lg' }) {
  if (!open) return null;
  const maxW = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size] || 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${maxW} max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up dark:border-white/10 dark:bg-[#111820]`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-6 py-4 backdrop-blur-sm dark:border-white/10 dark:bg-[#111820]/95">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function formatCurrencyLpa(lpa) {
  if (!lpa || Number(lpa) <= 0) return 'TBD';
  return `₹${Number(lpa).toFixed(lpa % 1 === 0 ? 0 : 1)} LPA`;
}

export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AI/DS'];

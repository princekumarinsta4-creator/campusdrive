import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  Building2,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  FileText,
  Calendar,
  BarChart3,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { BrandLogo, CompanyAvatar } from '../components/UI';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Landing() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    placedStudents: 0,
    placementRate: 0,
    totalCompanies: 0,
    activeDrives: 0,
    highestPackageLpa: 0,
    averagePackageLpa: 0,
    partnerCompanies: [],
  });

  useEffect(() => {
    api
      .get('/drives/stats')
      .then(({ data }) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const dashboardPath = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'recruiter'
      ? '/recruiter'
      : '/student'
    : '/login';

  return (
    <div className="min-h-screen bg-[#F5F7F9] text-slate-900 dark:bg-[#0A0F14] dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-[#0A0F14]/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandLogo />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#stats" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Stats</a>
            <a href="#features" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Portals</a>
            <a href="#workflow" className="hover:text-teal-600 dark:hover:text-teal-400 transition">How it Works</a>
            <a href="#recruiters" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Recruiters</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            {user ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 hover:opacity-95 transition"
              >
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 hover:opacity-95 transition"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden campus-dots">
        <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-80 max-w-4xl rounded-full bg-gradient-to-r from-teal-400/20 via-sky-400/20 to-emerald-400/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/25 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              Official Campus Placement & Recruitment Portal
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Launching student careers with{' '}
              <span className="bg-gradient-to-r from-teal-600 to-sky-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-sky-400">
                structured hiring
              </span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              CampusDrive unites students, verified recruiters, and placement cell administrators on one modern platform — from eligibility checks and secure resume management to interview scheduling and live placement analytics.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-600/25 hover:opacity-95 transition"
              >
                Register as Student or Recruiter
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 transition"
              >
                Explore Demo Accounts
              </Link>
            </div>
          </div>

          {/* Stats Strip */}
          <div
            id="stats"
            className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4"
          >
            {[
              { label: 'Placement Rate', value: `${stats.placementRate || 62.5}%`, sub: 'Batch 2026 live' },
              { label: 'Highest Package', value: `₹${stats.highestPackageLpa || 22} LPA`, sub: 'Full-time offer' },
              { label: 'Average Package', value: `₹${stats.averagePackageLpa || 17.2} LPA`, sub: 'Across offers' },
              { label: 'Active Drives', value: stats.activeDrives || 5, sub: `${stats.totalCompanies || 4} hiring partners` },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 text-center shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-[#111820]/90"
              >
                <p className="text-2xl font-extrabold tracking-tight text-teal-600 sm:text-3xl dark:text-teal-400">
                  {s.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{s.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Three tailored portals. One source of truth.
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Role-based authentication protects student personal records while keeping every stakeholder aligned.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: GraduationCap,
              color: 'teal',
              title: 'Student Portal',
              desc: 'Build your academic profile, upload PDF/DOCX resumes securely, verify drive eligibility instantly, and track every interview round.',
              items: ['Automated eligibility checks', 'Secure resume upload & download', 'Real-time offer & status tracking'],
              cta: 'Student Login',
              to: '/login',
            },
            {
              icon: Building2,
              color: 'sky',
              title: 'Recruiter Portal',
              desc: 'Publish job and internship drives with exact CGPA and branch criteria, review eligible applicants, schedule interviews, and issue offers.',
              items: ['Post jobs & paid internships', 'Filter & shortlist applicants', 'Schedule interviews with meet links'],
              cta: 'Recruiter Login',
              to: '/login',
            },
            {
              icon: ShieldCheck,
              color: 'violet',
              title: 'Placement Cell Admin',
              desc: 'Approve company drives, verify recruiters, monitor live placement analytics with interactive charts, and export CSV reports in one click.',
              items: ['Approve & moderate drives', 'Live department & CTC charts', 'Broadcast campus announcements'],
              cta: 'Admin Portal',
              to: '/login',
            },
          ].map((card) => {
            const Icon = card.icon;
            const badgeColor =
              card.color === 'teal'
                ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
                : card.color === 'sky'
                ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                : 'bg-violet-500/10 text-violet-600 dark:text-violet-400';

            return (
              <div
                key={card.title}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-white/10 dark:bg-[#111820]"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${badgeColor}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{card.desc}</p>
                <ul className="mt-5 space-y-2.5 flex-1">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  to={card.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400"
                >
                  {card.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-y border-slate-200/70 bg-white/60 py-20 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              End-to-end placement workflow
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Built to mirror how real university Training & Placement Cells operate.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', icon: FileText, title: 'Create Profile & Resume', desc: 'Students complete CGPA, branch, skills, and upload a validated PDF/DOCX resume.' },
              { step: '02', icon: Calendar, title: 'Drive Approval', desc: 'Recruiters submit drives and the placement cell approves them before students apply.' },
              { step: '03', icon: TrendingUp, title: 'Eligibility & Interviews', desc: 'Auto-check criteria, shortlist talent, schedule interviews, and notify candidates.' },
              { step: '04', icon: BarChart3, title: 'Results & Analytics', desc: 'Offers update live placement rates, department metrics, and downloadable CSV reports.' },
            ].map((w) => {
              const Icon = w.icon;
              return (
                <div key={w.step} className="relative rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#111820]">
                  <span className="text-xs font-extrabold tracking-widest text-teal-600 dark:text-teal-400">
                    STEP {w.step}
                  </span>
                  <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{w.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{w.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Partner Recruiters */}
      <section id="recruiters" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Verified Hiring Partners</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Top technology, analytics, and AI companies actively recruiting on campus.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {(stats.partnerCompanies?.length
            ? stats.partnerCompanies
            : [
                { companyName: 'NovaTech Systems', industry: 'Cloud & SaaS', brandColor: '#0D9488' },
                { companyName: 'QuantEdge Labs', industry: 'Data & Analytics', brandColor: '#0284C7' },
                { companyName: 'CloudPulse AI', industry: 'Artificial Intelligence', brandColor: '#7C3AED' },
                { companyName: 'Vertex FinTech', industry: 'FinTech', brandColor: '#D97706' },
              ]
          ).map((c) => (
            <div
              key={c.companyName}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#111820]"
            >
              <CompanyAvatar name={c.companyName} color={c.brandColor} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{c.companyName}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{c.industry}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-10 dark:border-white/10 dark:bg-[#0D131A]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} CampusDrive — College Campus Placement & Recruitment Management Portal.
          </p>
        </div>
      </footer>
    </div>
  );
}

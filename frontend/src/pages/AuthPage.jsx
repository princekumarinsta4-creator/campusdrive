import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  GraduationCap,
  Building2,
  ShieldCheck,
  Loader2,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo, DEPARTMENTS } from '../components/UI';

const DEMO_ACCOUNTS = [
  {
    role: 'Student',
    email: 'aarav.sharma@campusdrive.edu',
    password: 'Student@1234',
    icon: GraduationCap,
    color: 'hover:border-teal-500/50 hover:bg-teal-50/70 dark:hover:bg-teal-500/10',
  },
  {
    role: 'Recruiter',
    email: 'recruiter@novatech.com',
    password: 'Recruiter@1234',
    icon: Building2,
    color: 'hover:border-sky-500/50 hover:bg-sky-50/70 dark:hover:bg-sky-500/10',
  },
  {
    role: 'Admin',
    email: 'admin@campusdrive.edu',
    password: 'Admin@1234',
    icon: ShieldCheck,
    color: 'hover:border-violet-500/50 hover:bg-violet-50/70 dark:hover:bg-violet-500/10',
  },
];

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('student');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    rollNumber: '',
    department: 'CSE',
    graduationYear: '2026',
    cgpa: '8.0',
    companyName: '',
    industry: 'Software & Cloud',
    location: 'Bengaluru, India',
    website: '',
  });

  const { login, register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const redirectByRole = (userRole) => {
    if (userRole === 'admin') navigate('/admin');
    else if (userRole === 'recruiter') navigate('/recruiter');
    else navigate('/student');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        showToast(`Welcome back, ${user.name}!`);
        redirectByRole(user.role);
      } else {
        const payload =
          role === 'student'
            ? {
                role: 'student',
                name: form.name,
                email: form.email,
                password: form.password,
                rollNumber: form.rollNumber,
                department: form.department,
                graduationYear: Number(form.graduationYear),
                cgpa: Number(form.cgpa),
              }
            : {
                role: 'recruiter',
                name: form.name,
                email: form.email,
                password: form.password,
                companyName: form.companyName,
                industry: form.industry,
                location: form.location,
                website: form.website,
              };
        const user = await register(payload);
        showToast('Account created successfully!');
        redirectByRole(user.role);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email: acc.email, password: acc.password }));
    showToast(`Filled ${acc.role} demo credentials — click Sign In!`, 'info');
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder-slate-500';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F9] campus-dots dark:bg-[#0A0F14]">
      <div className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <button
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5" />}
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo size="lg" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              {mode === 'login' ? 'Sign in to your account' : 'Create your CampusDrive account'}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {mode === 'login'
                ? 'Access placement drives, applications, and dashboards.'
                : 'Join as a student or verified recruiter.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-[#111820]">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-5 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      I am registering as
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { id: 'student', label: 'Student', icon: GraduationCap },
                        { id: 'recruiter', label: 'Recruiter', icon: Building2 },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = role === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setRole(item.id)}
                            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                              active
                                ? 'border-teal-500 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => update('name', e.target.value)}
                      placeholder="Aarav Sharma"
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@campusdrive.edu"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder={mode === 'register' ? 'Min. 8 characters' : 'Enter your password'}
                  className={inputClass}
                />
              </div>

              {mode === 'register' && role === 'student' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Roll Number
                    </label>
                    <input
                      type="text"
                      required
                      value={form.rollNumber}
                      onChange={(e) => update('rollNumber', e.target.value)}
                      placeholder="CD2026CSE099"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Department
                    </label>
                    <select
                      value={form.department}
                      onChange={(e) => update('department', e.target.value)}
                      className={inputClass}
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      min="2024"
                      max="2032"
                      required
                      value={form.graduationYear}
                      onChange={(e) => update('graduationYear', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      CGPA (0–10)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      required
                      value={form.cgpa}
                      onChange={(e) => update('cgpa', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {mode === 'register' && role === 'recruiter' && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Company Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.companyName}
                      onChange={(e) => update('companyName', e.target.value)}
                      placeholder="Acme Technologies"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Industry
                      </label>
                      <input
                        type="text"
                        value={form.industry}
                        onChange={(e) => update('industry', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Location
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(e) => update('location', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 py-3 text-sm font-semibold text-white shadow-md shadow-teal-600/20 hover:opacity-95 disabled:opacity-60 transition"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/10">
              <p className="mb-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-teal-500" />
                Quick Demo Access (Click to fill)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => fillDemo(acc)}
                      className={`flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 transition dark:border-white/10 dark:text-slate-200 ${acc.color}`}
                    >
                      <Icon className="h-4 w-4" />
                      {acc.role}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Ticket, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { extractErrorMessage } from '../utils/formatters';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(form);
      navigate(user.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition className="min-h-[80vh] flex items-center justify-center py-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Art-directed Event Showcase */}
        <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between bg-slate-950 p-10 text-white">
          <img
            src="/images/auth-showcase.jpg"
            alt="Modern cultural concert hall at twilight"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-brand-950/75 to-slate-950/50" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-md">
              <Ticket className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold">
              Event<span className="text-brand-300">Pulse</span>
            </span>
          </div>

          <div className="relative z-10 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Curated Live Experiences
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight">
                Your front-row pass to conferences, concerts &amp; live arenas.
              </h2>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-5 text-sm text-indigo-100/90">
              <div className="flex items-center gap-2.5">
                <Zap className="h-4 w-4 text-amber-300 shrink-0" />
                <span>Atomic seat locking prevents double bookings</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>Server-verified pricing &amp; flexible pre-event cancellations</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Form Panel */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 lg:hidden mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Ticket className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold text-slate-900">EventPulse</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Sign in to discover upcoming events and manage your tickets.
          </p>

          <AlertBanner message={error} className="mt-6" />

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="ep-input pl-10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="ep-input pl-10 pr-10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide secret' : 'Reveal secret'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" loading={submitting} className="w-full mt-2">
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}

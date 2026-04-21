'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, CheckSquare, ChevronDown, ChevronUp } from 'lucide-react';

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) { setError('Supabase is not configured.'); return; }
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    if (mode === 'signup') {
      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (err) setError(err.message);
      else setSuccessMsg('Account created! Check your email to confirm your address, then log in.');
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError(err.message);
      else window.location.href = '/';
    }
    setLoading(false);
  }

  async function handleGoogleLogin() {
    if (!supabase) { setError('Supabase is not configured.'); return; }
    setGoogleLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (err) { setError(err.message); setGoogleLoading(false); }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 mb-4">
            <CheckSquare className="w-7 h-7 text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Todo App</h1>
          <p className="text-slate-400 text-sm mt-1">Stay organised. Get things done.</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm shadow-xl">
          {/* Mode toggle */}
          <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 mb-6">
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); setSuccessMsg(null); }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === m ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-rose-300 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-emerald-300 text-sm">
              {successMsg}
            </div>
          )}

          {/* Google button */}
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed text-gray-800 font-semibold py-2.5 rounded-xl transition-colors duration-200 mb-4 shadow"
          >
            {googleLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            {googleLoading ? 'Redirecting...' : 'Continue with Google'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-slate-500 text-xs">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Email form */}
          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors duration-200 text-sm flex items-center justify-center gap-2 mt-1"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading
                ? mode === 'login' ? 'Logging in...' : 'Creating account...'
                : mode === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </form>
        </div>

        {/* ── Google OAuth Setup Guide ── */}
        <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm">
          {/* Accordion header */}
          <button
            onClick={() => setGuideOpen((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-4 text-left"
          >
            <span className="flex items-center gap-2 text-white text-sm font-semibold">
              <GoogleIcon small />
              How to add Google Client ID &amp; Secret
            </span>
            {guideOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {guideOpen && (
            <div className="px-5 pb-5 border-t border-white/10">
              {/* Step 1 – Google Cloud */}
              <div className="mt-4 mb-4">
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Step 1 — Google Cloud Console</p>
                <ol className="space-y-2 text-xs text-slate-400 list-decimal list-inside">
                  <li>
                    Open{' '}
                    <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                      console.cloud.google.com
                    </a>
                    {' '}and select (or create) a project.
                  </li>
                  <li>
                    Go to <span className="text-slate-200">APIs &amp; Services → OAuth consent screen</span>. Set user type to <span className="text-slate-200">External</span> and fill in the required fields, then save.
                  </li>
                  <li>
                    Go to <span className="text-slate-200">APIs &amp; Services → Credentials</span> → click <span className="text-slate-200">+ Create Credentials → OAuth client ID</span>.
                  </li>
                  <li>
                    Choose <span className="text-slate-200">Web application</span> as the application type.
                  </li>
                  <li>
                    Under <span className="text-slate-200">Authorised redirect URIs</span> add:
                    <div className="mt-1.5 bg-black/30 border border-white/10 rounded-lg px-3 py-2 font-mono text-slate-300 break-all select-all">
                      https://&lt;your-project-ref&gt;.supabase.co/auth/v1/callback
                    </div>
                    <p className="mt-1 text-slate-500">
                      Replace <code className="text-slate-400">&lt;your-project-ref&gt;</code> with your Supabase project reference (found in <span className="text-slate-300">Project Settings → General</span>).
                    </p>
                  </li>
                  <li>Click <span className="text-slate-200">Create</span>. A dialog shows your <span className="text-slate-200">Client ID</span> and <span className="text-slate-200">Client Secret</span> — copy both.</li>
                </ol>
              </div>

              <div className="border-t border-white/10 my-4" />

              {/* Step 2 – Supabase */}
              <div>
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Step 2 — Supabase Dashboard</p>
                <ol className="space-y-2 text-xs text-slate-400 list-decimal list-inside">
                  <li>
                    Open your{' '}
                    <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                      Supabase Dashboard
                    </a>
                    {' '}and select your project.
                  </li>
                  <li>
                    Navigate to <span className="text-slate-200">Authentication → Providers</span>.
                  </li>
                  <li>
                    Find <span className="text-slate-200">Google</span> in the list and toggle it <span className="text-emerald-400">Enabled</span>.
                  </li>
                  <li>
                    Paste your <span className="text-slate-200">Client ID</span> and <span className="text-slate-200">Client Secret</span> into the respective fields.
                  </li>
                  <li>
                    Click <span className="text-slate-200">Save</span>.
                  </li>
                </ol>

                {/* Visual hint */}
                <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                  <p className="text-xs text-blue-300 font-medium mb-2">📍 Where exactly in Supabase:</p>
                  <div className="flex items-center gap-1.5 flex-wrap text-xs">
                    {['Supabase Dashboard', '→', 'Your Project', '→', 'Authentication', '→', 'Providers', '→', 'Google'].map((part, i) => (
                      part === '→' ? (
                        <span key={i} className="text-slate-500">{part}</span>
                      ) : (
                        <span key={i} className="bg-white/10 text-slate-200 px-2 py-0.5 rounded-md font-medium">{part}</span>
                      )
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 my-4" />

              {/* Step 3 – note about .env */}
              <div>
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">ℹ️ Important note</p>
                <p className="text-xs text-slate-400">
                  Your Google credentials are stored <span className="text-slate-200">only inside Supabase</span> — you do <span className="text-rose-400">not</span> add them to <code className="bg-white/10 px-1 rounded">.env.local</code> or anywhere in this codebase. Supabase handles the OAuth flow securely on its servers.
                </p>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-slate-600 text-xs mt-4">Secured by Supabase Auth</p>
      </div>
    </main>
  );
}

function GoogleIcon({ small }: { small?: boolean }) {
  const size = small ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <svg className={size} viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BookOpen, Lock, Mail, ArrowRight, ShieldCheck, UserCheck, Sparkles, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isSessionExpired = searchParams.get('session') === 'expired';
  const { login } = useAuth();
  const { showError, showSuccess } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      showError('Please enter both username and password');
      return;
    }

    setIsLoading(true);
    try {
      const data = await login({ username: username.trim(), password });
      showSuccess(`Welcome back, ${data.fullName}!`);

      if (data.roles?.includes('ROLE_ADMIN')) {
        navigate('/admin');
      } else if (data.roles?.includes('ROLE_LIBRARIAN')) {
        navigate('/librarian');
      } else {
        navigate('/member');
      }
    } catch (err: any) {
      showError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (u: string, p: string) => {
    handleQuickLogin(u, p);
  };

  const handleQuickLogin = async (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setIsLoading(true);
    try {
      const data = await login({ username: u, password: p });
      showSuccess(`Welcome back, ${data.fullName}!`);

      if (data.roles?.includes('ROLE_ADMIN')) {
        navigate('/admin');
      } else if (data.roles?.includes('ROLE_LIBRARIAN')) {
        navigate('/librarian');
      } else {
        navigate('/member');
      }
    } catch (err: any) {
      showError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/30 mb-4 shadow-lg shadow-teal-500/10 backdrop-blur-sm">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Digital Library &amp; Resource Management Portal
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-teal-300/80 font-medium">
          Modernized Enterprise Cloud Architecture • Spring Boot 3 + React 18 + JPA
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/95 backdrop-blur-md py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-white/20">
          {isSessionExpired && (
            <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Session Expired</span>
                Your previous login session timed out. Please sign in again or use a Quick Demo Account below.
              </div>
            </div>
          )}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Username or Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="admin or student1"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-teal-600 hover:text-teal-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition duration-150 disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign in to Account'}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Quick Demo Switcher */}
          <div className="mt-6 pt-5 border-t border-slate-200/80">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5 text-center flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Quick Demo Accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin', 'Admin@123')}
                className="p-2 text-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 transition group"
              >
                <span className="block text-[11px] font-bold text-slate-800 group-hover:text-teal-700">Admin</span>
                <span className="block text-[9px] text-slate-400">admin / 123</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('librarian', 'Librarian@123')}
                className="p-2 text-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 transition group"
              >
                <span className="block text-[11px] font-bold text-slate-800 group-hover:text-teal-700">Librarian</span>
                <span className="block text-[9px] text-slate-400">lib / 123</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('student1', 'Student@123')}
                className="p-2 text-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 transition group"
              >
                <span className="block text-[11px] font-bold text-slate-800 group-hover:text-teal-700">Student</span>
                <span className="block text-[9px] text-slate-400">student1</span>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have a library account yet?{' '}
            <Link to="/register" className="font-semibold text-teal-600 hover:text-teal-700 hover:underline">
              Register as Member
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

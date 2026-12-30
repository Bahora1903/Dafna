import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError(t('login_err_empty'));
      return;
    }
    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      showToast(t('login_welcome_toast', { name: loggedUser.name }), 'success');
      if (loggedUser.role === 'admin' && nextPath === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(nextPath, { replace: true });
      }
    } catch (err) {
      setError(err.message || t('login_err_invalid'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-20">
      <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-5 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">lock</span>
          </div>
          <h1 className="font-manrope font-extrabold text-2xl text-light-text-main dark:text-white">
            {t('login_title')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
            {t('login_sub')}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">
              {t('login_email_label')} *
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">
              {t('login_password_label')} *
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-400 text-white font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {submitting && (
              <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
            )}
            <span>{t('login_btn')}</span>
          </button>
        </form>

        <div className="bg-light-bg dark:bg-dark-bg rounded-xl p-3 text-[11px] text-light-text-secondary dark:text-dark-text-secondary space-y-1 border border-light-border/60 dark:border-dark-border/60 break-words">
          <div className="font-bold text-light-text-main dark:text-white">{t('login_demo_title')}</div>
          <div>
            {t('login_demo_client')}: <code className="font-mono break-all">madina.karimova@gmail.com</code> / <code className="font-mono">DafnaUser123!</code>
          </div>
          <div>
            {t('login_demo_admin')}: <code className="font-mono break-all">admin@dafna.uz</code> / <code className="font-mono">Admin123!</code>
          </div>
        </div>

        <p className="text-center text-xs text-light-text-secondary dark:text-dark-text-secondary">
          {t('login_no_account')}{' '}
          <Link to="/register" className="text-primary dark:text-dark-primary font-bold hover:underline">
            {t('login_register_link')}
          </Link>
        </p>
      </div>
    </div>
  );
}

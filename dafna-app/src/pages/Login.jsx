import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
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
      setError('Введите email и пароль.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      showToast(`Добро пожаловать, ${loggedUser.name}!`, 'success');
      if (loggedUser.role === 'admin' && nextPath === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(nextPath, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Неверный email или пароль.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-20">
      <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">lock</span>
          </div>
          <h1 className="font-manrope font-extrabold text-2xl text-light-text-main dark:text-white">
            Вход в аккаунт
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
            Войдите, чтобы оформлять заказы, сохранять избранное и управлять адресами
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
              Email *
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
              Пароль *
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
            <span>Войти</span>
          </button>
        </form>

        <div className="bg-light-bg dark:bg-dark-bg rounded-xl p-3 text-[11px] text-light-text-secondary dark:text-dark-text-secondary space-y-1 border border-light-border/60 dark:border-dark-border/60">
          <div className="font-bold text-light-text-main dark:text-white">Демо-аккаунты:</div>
          <div>
            Клиент: <code className="font-mono">madina.karimova@gmail.com</code> / <code className="font-mono">DafnaUser123!</code>
          </div>
          <div>
            Админ: <code className="font-mono">admin@dafna.uz</code> / <code className="font-mono">Admin123!</code>
          </div>
        </div>

        <p className="text-center text-xs text-light-text-secondary dark:text-dark-text-secondary">
          Нет аккаунта?{' '}
          <Link to="/register" className="text-primary dark:text-dark-primary font-bold hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </div>
  );
}

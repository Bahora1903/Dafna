import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirm: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError(t('register_err_name'));
      return;
    }
    if (form.password.length < 6) {
      setError(t('register_err_password_len'));
      return;
    }
    if (form.password !== form.password_confirm) {
      setError(t('register_err_password_match'));
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
        password_confirm: form.password_confirm,
      });
      showToast(t('register_success_toast', { name: user.name }), 'success');
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err.message || t('register_err_submit'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-16">
      <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-5 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">person_add</span>
          </div>
          <h1 className="font-manrope font-extrabold text-2xl text-light-text-main dark:text-white">
            {t('register_title')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
            {t('register_sub')}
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
              {t('register_name_label')} *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t('register_name_placeholder')}
              className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">
              {t('register_email_label')} *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
              className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">
              {t('register_phone_label')}
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 90 123-45-67"
              className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">
                {t('register_password_label')} *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={t('register_password_placeholder')}
                className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">
                {t('register_confirm_label')} *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password_confirm}
                onChange={(e) => setForm({ ...form, password_confirm: e.target.value })}
                placeholder={t('register_confirm_placeholder')}
                className="w-full p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-400 text-white font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {submitting && (
              <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
            )}
            <span>{t('register_btn')}</span>
          </button>
        </form>

        <p className="text-center text-xs text-light-text-secondary dark:text-dark-text-secondary">
          {t('register_have_account')}{' '}
          <Link to="/login" className="text-primary dark:text-dark-primary font-bold hover:underline">
            {t('register_login_link')}
          </Link>
        </p>
      </div>
    </div>
  );
}

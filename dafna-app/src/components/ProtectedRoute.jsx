import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { translateRole } from '../utils/i18nHelpers';

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, loading, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">
          <span className="material-symbols-outlined animate-spin text-primary text-2xl">
            progress_activity
          </span>
          <span>{t('loading')}</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-4xl">block</span>
        </div>
        <h1 className="font-manrope font-extrabold text-3xl text-light-text-main dark:text-white">
          {t('access_denied_title')}
        </h1>
        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
          {t('access_denied_desc', { role: translateRole(user.role, t) })}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/"
            className="bg-primary text-white px-6 py-2.5 rounded-lg font-bold text-xs shadow-md"
          >
            {t('go_home')}
          </Link>
          <Link
            to="/profile"
            className="border border-light-border dark:border-dark-border px-6 py-2.5 rounded-lg font-bold text-xs text-light-text-main dark:text-white"
          >
            {t('go_profile')}
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

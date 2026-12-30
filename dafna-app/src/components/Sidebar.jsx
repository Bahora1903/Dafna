import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Logo from './Logo';

export default function Sidebar({ isOpen, onClose }) {
  const { currentLang, selectLanguage, t } = useLanguage();
  const { isAuthenticated, isAdmin } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  const items = [
    { to: '/catalog', label: t('all_categories'), icon: 'grid_view' },
    { to: '/delivery', label: t('delivery_tab'), icon: 'local_shipping' },
    { to: '/b2b', label: t('nav_b2b_sidebar'), icon: 'business_center' },
    { to: '/about', label: t('blog_tab'), icon: 'menu_book' },
    { to: '/compare', label: t('compare_title'), icon: 'compare_arrows' },
    isAuthenticated
      ? { to: '/profile', label: t('personal_info'), icon: 'account_circle' }
      : { to: '/login', label: t('login'), icon: 'login' },
  ];
  if (isAdmin) {
    items.push({ to: '/admin', label: t('nav_admin_panel'), icon: 'admin_panel_settings' });
  }

  return (
    <div
      className={`fixed inset-0 z-[60] transition-all duration-300 ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/55 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        className={`relative w-[85vw] max-w-sm h-full bg-white dark:bg-dark-card shadow-2xl transition-transform duration-300 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-light-border dark:border-dark-border flex justify-between items-center bg-light-bg dark:bg-dark-bg">
          <Logo className="h-8 w-auto" />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-light-border/40 dark:hover:bg-dark-border/40 text-light-text-secondary dark:text-white"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-stack-md bg-white dark:bg-dark-card">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onClose}
                  className="flex items-center gap-4 px-margin-mobile py-4 hover:bg-light-bg dark:hover:bg-dark-bg text-light-text-main dark:text-dark-text-main font-bold text-xs uppercase tracking-wider border-l-4 border-transparent hover:border-primary transition-all"
                >
                  <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-margin-mobile border-t border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg">
          <div className="flex gap-2 mb-4">
            {['ru', 'uz', 'en'].map((lang) => (
              <button
                key={lang}
                onClick={() => selectLanguage(lang)}
                className={`flex-1 min-h-[40px] py-2 rounded-lg text-xs font-bold uppercase border transition-all ${
                  currentLang === lang
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white dark:bg-dark-card text-light-text-main dark:text-white border-light-border dark:border-dark-border'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary opacity-65">
            {t('sidebar_copyright')}
          </p>
        </div>
      </div>
    </div>
  );
}

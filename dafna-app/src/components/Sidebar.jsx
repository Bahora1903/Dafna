import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Logo from './Logo';

export default function Sidebar({ isOpen, onClose }) {
  const { currentLang, selectLanguage, t } = useLanguage();

  return (
    <div className={`fixed inset-0 z-[60] transition-all duration-300 ${
      isOpen ? 'pointer-events-auto' : 'pointer-events-none'
    }`}>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className={`absolute inset-0 bg-black/55 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Drawer Panel */}
      <div className={`relative w-4/5 max-w-sm h-full bg-white dark:bg-dark-card shadow-2xl transition-transform duration-300 flex flex-col ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Header */}
        <div className="p-margin-mobile border-b border-light-border dark:border-dark-border flex justify-between items-center bg-light-bg dark:bg-dark-bg">
          <Logo className="h-8 w-auto" />
          <button onClick={onClose} className="p-2 text-light-text-secondary dark:text-white">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto py-stack-md bg-white dark:bg-dark-card">
          <ul className="space-y-1">
            {[
              { to: '/catalog', label: t('all_categories'), icon: 'grid_view' },
              { to: '/delivery', label: t('delivery_tab'), icon: 'local_shipping' },
              { to: '/about', label: t('blog_tab'), icon: 'menu_book' },
              { to: '/compare', label: t('compare_title'), icon: 'compare_arrows' },
              { to: '/profile', label: t('login'), icon: 'account_circle' }
            ].map((item) => (
              <li key={item.to}>
                <Link 
                  to={item.to} 
                  onClick={onClose}
                  className="flex items-center gap-4 px-margin-mobile py-4 hover:bg-light-bg dark:hover:bg-dark-bg text-light-text-main dark:text-dark-text-main font-bold text-xs uppercase tracking-wider border-l-4 border-transparent hover:border-primary transition-all"
                >
                  <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer info & language toggle inside drawer */}
        <div className="p-margin-mobile border-t border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg">
          <div className="flex gap-2 mb-4">
            {['ru', 'uz', 'en'].map((lang) => (
              <button
                key={lang}
                onClick={() => selectLanguage(lang)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase border transition-all ${
                  currentLang === lang 
                    ? 'bg-primary text-white border-primary shadow-sm' 
                    : 'bg-white dark:bg-dark-card text-light-text-main dark:text-white border-light-border dark:border-dark-border'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-3 text-light-text-main dark:text-white">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary dark:text-dark-primary text-sm">call</span>
              <span className="font-extrabold text-xs">+998 78 555-33-55</span>
            </div>
          </div>

          {/* Social Badges */}
          <div className="flex gap-2 mb-3">
            <a 
              href="https://t.me/dafna_uz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0088cc]/10 text-[#0088cc] dark:text-[#38bdf8] font-bold text-xs"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.97 9.28c-.15.67-.54.83-1.1.52l-3.02-2.23-1.46 1.4c-.16.16-.3.3-.61.3l.22-3.08 5.61-5.07c.24-.22-.05-.34-.37-.13l-6.93 4.36-2.99-.93c-.65-.2-.66-.65.14-.96l11.7-4.51c.54-.2 1.01.13.84.85z"/>
              </svg>
              <span>Telegram</span>
            </a>
            <a 
              href="https://instagram.com/dafna.uz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400 font-bold text-xs"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              <span>Instagram</span>
            </a>
          </div>

          <p className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary opacity-65">
            © 2026 Dafna Furniture. Premium Experience.
          </p>
        </div>
      </div>
    </div>
  );
}

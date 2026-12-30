import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-16 md:py-24 flex flex-col items-center justify-center text-center space-y-8">
      
      {/* Visual Armchair animation placeholder */}
      <div className="relative w-48 h-48 md:w-60 md:h-60 mx-auto bg-white dark:bg-dark-card rounded-3xl flex items-center justify-center shadow-lg overflow-hidden border border-light-border dark:border-dark-border">
        {/* Floating Chair Visual Mock */}
        <span className="material-symbols-outlined text-[80px] md:text-[100px] text-primary dark:text-dark-primary animate-bounce">
          chair
        </span>
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
      </div>

      <div className="space-y-3 max-w-md">
        <h1 className="font-manrope font-extrabold text-4xl md:text-6xl text-primary dark:text-dark-primary">
          404
        </h1>
        <h2 className="font-manrope font-bold text-lg md:text-2xl text-light-text-main dark:text-white">
          {t('not_found_title')}
        </h2>
        <p className="text-xs md:text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
          {t('not_found_sub')}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 w-full sm:w-auto">
        <Link 
          to="/"
          className="bg-primary dark:bg-dark-primary text-white py-3 px-8 rounded-lg font-bold text-xs shadow-md hover:translate-y-[-1px] transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">home</span>
          {t('back_home')}
        </Link>
        <Link 
          to="/catalog"
          className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-light-text-main dark:text-white py-3 px-8 rounded-lg font-bold text-xs hover:bg-light-bg dark:hover:bg-dark-bg transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">grid_view</span>
          {t('all_categories')}
        </Link>
      </div>

    </div>
  );
}

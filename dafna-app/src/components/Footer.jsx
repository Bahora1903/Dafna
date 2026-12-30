import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Logo from './Logo';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#F1F1EF] dark:bg-dark-card text-light-text-secondary dark:text-dark-text-secondary py-12 md:py-16 px-4 lg:px-margin-desktop border-t border-light-border dark:border-dark-border mt-auto transition-colors duration-300">
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Logo & Call Center */}
        <div className="space-y-4">
          <Link to="/" className="block text-light-text-main dark:text-white mb-2">
            <Logo className="h-9 md:h-11 w-auto" />
          </Link>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
            {t('footer_desc')}
          </p>
          
          <div className="space-y-3 pt-1 text-xs">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary dark:text-dark-primary text-xl">call</span>
              <div>
                <span className="text-light-text-main dark:text-white font-bold block text-sm">+998 (78) 555-33-55</span>
                <span className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary opacity-75">{t('footer_short_number')}</span>
              </div>
            </div>

            <a 
              href="https://t.me/dafna_uz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 hover:text-primary dark:hover:text-dark-primary transition-colors text-light-text-main dark:text-white group"
            >
              <div className="w-5 h-5 flex items-center justify-center text-primary dark:text-dark-primary">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.97 9.28c-.15.67-.54.83-1.1.52l-3.02-2.23-1.46 1.4c-.16.16-.3.3-.61.3l.22-3.08 5.61-5.07c.24-.22-.05-.34-.37-.13l-6.93 4.36-2.99-.93c-.65-.2-.66-.65.14-.96l11.7-4.51c.54-.2 1.01.13.84.85z"/>
                </svg>
              </div>
              <div>
                <span className="font-bold block text-sm">@dafna_uz</span>
                <span className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary opacity-75">{t('footer_telegram_sub')}</span>
              </div>
            </a>

            <a 
              href="https://instagram.com/dafna.uz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 hover:text-primary dark:hover:text-dark-primary transition-colors text-light-text-main dark:text-white group"
            >
              <div className="w-5 h-5 flex items-center justify-center text-primary dark:text-dark-primary">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </div>
              <div>
                <span className="font-bold block text-sm">@dafna.uz</span>
                <span className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary opacity-75">{t('footer_instagram_sub')}</span>
              </div>
            </a>
          </div>
        </div>

        {/* Categories catalog links */}
        <div className="space-y-3">
          <h4 className="font-manrope font-bold text-xs uppercase text-light-text-main dark:text-white tracking-widest">{t('footer_categories')}</h4>
          <ul className="space-y-2 text-xs font-semibold">
            <li><Link to="/catalog" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_cat_living')}</Link></li>
            <li><Link to="/catalog" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_cat_bedroom')}</Link></li>
            <li><Link to="/catalog" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_cat_office')}</Link></li>
            <li><Link to="/catalog" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_cat_outdoor')}</Link></li>
          </ul>
        </div>

        {/* Company Links */}
        <div className="space-y-3">
          <h4 className="font-manrope font-bold text-xs uppercase text-light-text-main dark:text-white tracking-widest">{t('footer_showroom')}</h4>
          <ul className="space-y-2 text-xs font-semibold">
            <li><Link to="/about" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_link_about')}</Link></li>
            <li><Link to="/delivery" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_link_delivery')}</Link></li>
            <li><Link to="/compare" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_link_compare')}</Link></li>
            <li><Link to="/b2b" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('nav_b2b_footer')}</Link></li>
            <li><Link to="/profile" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('footer_link_vip')}</Link></li>
          </ul>
        </div>

        {/* Showroom Addresses */}
        <div className="space-y-3 text-xs leading-relaxed font-medium">
          <h4 className="font-manrope font-bold text-xs uppercase text-light-text-main dark:text-white tracking-widest">{t('footer_showrooms')}</h4>
          <p>
            <strong className="text-light-text-main dark:text-white block">{t('footer_tashkent_title')}</strong>
            {t('footer_tashkent_addr')}
          </p>
          <p>
            <strong className="text-light-text-main dark:text-white block">{t('footer_samarkand_title')}</strong>
            {t('footer_samarkand_addr')}
          </p>
        </div>

      </div>

      <div className="max-w-[1320px] mx-auto mt-10 md:mt-12 pt-6 md:pt-8 border-t border-light-border dark:border-dark-border/40 flex flex-col sm:flex-row justify-between items-center gap-3 text-[10px] font-semibold text-center sm:text-left">
        <p>{t('footer_copyright')}</p>
        <div className="flex flex-wrap justify-center sm:justify-end gap-3 sm:gap-6">
          <span className="opacity-80">{t('footer_designed')}</span>
          <span className="opacity-80">{t('footer_payments')}</span>
        </div>
      </div>
    </footer>
  );
}

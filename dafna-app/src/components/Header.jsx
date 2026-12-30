import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { catalogApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import Logo from './Logo';

export default function Header({ onOpenSidebar }) {
  const { currentLang, selectLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { cartCount } = useCart();
  const { favorites } = useFavorites();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [langDropdown, setLangDropdown] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangDropdown(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setLangDropdown(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await catalogApi.products({ search: q, limit: 6, lang: currentLang });
        setSuggestions(res.items || []);
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, currentLang]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-dark-bg/85 shadow-sm border-b border-light-border/40 dark:border-dark-border/40 backdrop-blur-md py-1'
          : 'bg-light-bg/95 dark:bg-dark-bg/95 border-b border-light-border dark:border-dark-border py-2'
      }`}
    >
      {/* Top Utility Row (Desktop Only) */}
      <div
        className={`hidden md:block border-b border-light-border/40 dark:border-dark-border/40 transition-all duration-300 pb-2 ${
          scrolled ? 'h-0 overflow-hidden opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 lg:px-margin-desktop flex justify-between items-center gap-4 text-xs text-light-text-secondary dark:text-dark-text-secondary font-medium">
          <div className="flex items-center gap-3 lg:gap-4 min-w-0">
            <a
              href="tel:1408"
              className="flex items-center gap-1.5 hover:text-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-sm">call</span>
              <span className="font-bold">1408</span>
            </a>
            <span className="opacity-30 hidden lg:inline">|</span>
            <span className="hidden lg:flex items-center gap-1.5 opacity-80 whitespace-nowrap">
              <span className="material-symbols-outlined text-sm">schedule</span>
              <span>{t('work_hours')}</span>
            </span>
            <span className="opacity-30">|</span>
            <a
              href="https://t.me/dafna_uz"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
              title="Telegram"
            >
              <span className="font-bold">@dafna_uz</span>
            </a>
          </div>
          <div className="flex items-center gap-4 lg:gap-6 shrink-0">
            {isAdmin && (
              <Link
                to="/admin"
                className="text-primary dark:text-dark-primary font-extrabold hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
                {t('nav_admin')}
              </Link>
            )}
            <Link to="/delivery" className="hover:text-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap">
              {t('delivery_service_title')}
            </Link>
            <Link to="/about" className="hover:text-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap">
              {t('blog_tab')}
            </Link>

            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangDropdown(!langDropdown)}
                className="flex items-center gap-0.5 hover:text-primary dark:hover:text-dark-primary font-bold uppercase transition-colors"
              >
                <span>{currentLang}</span>
                <span className="material-symbols-outlined text-xs">keyboard_arrow_down</span>
              </button>
              {langDropdown && (
                <div className="absolute right-0 mt-2 py-1 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-lg shadow-xl w-24 z-50">
                  {['ru', 'uz', 'en'].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        selectLanguage(lang);
                        setLangDropdown(false);
                      }}
                      className={`w-full px-4 py-2 text-left uppercase text-xs hover:bg-light-bg dark:hover:bg-dark-bg ${
                        currentLang === lang
                          ? 'text-primary dark:text-dark-primary font-bold'
                          : 'text-light-text-main dark:text-dark-text-main'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={toggleTheme}
              className="flex items-center justify-center hover:text-primary dark:hover:text-dark-primary transition-transform active:scale-90"
            >
              <span className="material-symbols-outlined text-lg">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Row */}
      <div className="h-14 sm:h-16 md:h-18 xl:h-20 max-w-[1320px] mx-auto px-3 sm:px-4 lg:px-margin-desktop flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label={t('all_categories')}
            className="xl:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg hover:bg-light-border/40 dark:hover:bg-dark-border/40 focus:outline-none shrink-0"
          >
            <span className="block w-5 h-0.5 bg-light-text-main dark:bg-dark-text-main rounded-full" />
            <span className="block w-5 h-0.5 bg-light-text-main dark:bg-dark-text-main rounded-full" />
            <span className="block w-5 h-0.5 bg-light-text-main dark:bg-dark-text-main rounded-full" />
          </button>
          <Link to="/" className="flex items-center hover:opacity-90 transition-opacity shrink-0">
            <Logo className="h-7 sm:h-9 xl:h-11 w-auto" />
          </Link>
        </div>

        <nav className="hidden xl:flex items-center gap-5 2xl:gap-7 min-w-0">
          {[
            { to: '/catalog', label: t('all_categories') },
            { to: '/delivery', label: t('delivery_tab') },
            { to: '/b2b', label: t('nav_b2b') },
            { to: '/about', label: t('blog_tab') },
            { to: '/compare', label: t('compare_title') },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-light-text-main dark:text-dark-text-main hover:text-primary dark:hover:text-dark-primary font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block relative flex-1 min-w-0 max-w-md xl:max-w-xs 2xl:max-w-sm">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-[#E5E7EB]/40 dark:bg-dark-card px-4 py-2.5 rounded-full border border-transparent focus-within:border-primary/40 dark:focus-within:border-dark-primary/40 transition-all duration-300"
          >
            <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-text-secondary text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder={t('search_placeholder')}
              className="bg-transparent border-none focus:ring-0 text-xs w-full text-light-text-main dark:text-dark-text-main placeholder-light-text-secondary dark:placeholder-dark-text-secondary pl-2 focus:outline-none py-0"
            />
          </form>

          {showSuggestions && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl shadow-2xl max-h-80 overflow-y-auto z-50">
              {suggestions.length > 0 ? (
                suggestions.map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-light-bg dark:hover:bg-dark-bg border-b border-light-border dark:border-dark-border last:border-0"
                  >
                    <img
                      src={resolveImageUrl(product.image)}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded-lg"
                    />
                    <div>
                      <h4 className="font-bold text-xs text-light-text-main dark:text-white">
                        {product.name}
                      </h4>
                      <span className="text-xs text-primary dark:text-dark-primary font-bold">
                        ${Number(product.price).toFixed(2)}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-light-text-secondary">{t('no_items_found')}</div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0 text-light-text-main dark:text-dark-text-main">
          <button
            onClick={toggleTheme}
            className="md:hidden w-9 h-9 flex items-center justify-center hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full transition-all"
          >
            <span className="material-symbols-outlined text-lg">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <Link
            to="/favorites"
            className="relative w-9 h-9 sm:w-10 sm:h-10 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full flex items-center justify-center transition-all"
            title={t('nav_wishlist')}
          >
            <span className="material-symbols-outlined text-xl">favorite</span>
            {favorites.length > 0 && (
              <span className="absolute top-1 right-1 bg-primary dark:bg-dark-primary text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link
            to="/checkout"
            className="relative w-9 h-9 sm:w-10 sm:h-10 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full flex items-center justify-center transition-all"
            title={t('nav_cart')}
          >
            <span className="material-symbols-outlined text-xl">shopping_cart</span>
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 bg-accent text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            className="flex items-center gap-1.5 min-w-[36px] h-9 sm:h-10 px-1.5 sm:px-2 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full transition-all justify-center"
            title={isAuthenticated ? user?.name : t('login')}
          >
            <span className="material-symbols-outlined text-xl">
              {isAuthenticated ? 'account_circle' : 'login'}
            </span>
            {!isAuthenticated && (
              <span className="hidden lg:inline text-xs font-bold whitespace-nowrap">{t('login')}</span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="md:hidden px-4 pb-3">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center bg-[#E5E7EB]/40 dark:bg-dark-card px-4 py-2 rounded-full border border-transparent focus-within:border-primary/30"
        >
          <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-text-secondary text-base">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search_placeholder')}
            className="bg-transparent border-none focus:ring-0 text-xs w-full pl-2 text-light-text-main dark:text-white focus:outline-none py-1"
          />
        </form>
      </div>
    </header>
  );
}

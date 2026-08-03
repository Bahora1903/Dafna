import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { mockProducts } from '../data/products';
import Logo from './Logo';

export default function Header({ onOpenSidebar }) {
  const { currentLang, selectLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { cartCount } = useCart();
  const { favorites } = useFavorites();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [langDropdown, setLangDropdown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowSuggestions(false);
    }
  };

  const filteredSuggestions = searchQuery.trim()
    ? mockProducts.filter(p => t(`${p.id}_name`).toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/80 dark:bg-dark-bg/85 shadow-sm border-b border-light-border/40 dark:border-dark-border/40 backdrop-blur-md py-1' 
        : 'bg-light-bg/95 dark:bg-dark-bg/95 border-b border-light-border dark:border-dark-border py-2'
    }`}>
      {/* Top Utility Row (Desktop Only) */}
      <div className={`hidden md:block border-b border-light-border/40 dark:border-dark-border/40 transition-all duration-300 pb-2 ${
        scrolled ? 'h-0 overflow-hidden opacity-0 pointer-events-none' : 'opacity-100'
      }`}>
        <div className="max-w-[1320px] mx-auto px-margin-desktop flex justify-between items-center text-xs text-light-text-secondary dark:text-dark-text-secondary font-medium">
          <div className="flex items-center gap-4">
            <a href="tel:1408" className="flex items-center gap-1.5 hover:text-primary dark:hover:text-dark-primary transition-colors">
              <span className="material-symbols-outlined text-sm">call</span>
              <span className="font-bold">1408</span>
            </a>
            <span className="opacity-30">|</span>
            <span className="flex items-center gap-1.5 opacity-80">
              <span className="material-symbols-outlined text-sm">schedule</span>
              <span>Mon - Sun: 09:00 - 20:00</span>
            </span>
            <span className="opacity-30">|</span>
            <a 
              href="https://t.me/dafna_uz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary dark:hover:text-dark-primary transition-colors"
              title="Telegram"
            >
              <svg className="w-3.5 h-3.5 fill-current opacity-80" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.97 9.28c-.15.67-.54.83-1.1.52l-3.02-2.23-1.46 1.4c-.16.16-.3.3-.61.3l.22-3.08 5.61-5.07c.24-.22-.05-.34-.37-.13l-6.93 4.36-2.99-.93c-.65-.2-.66-.65.14-.96l11.7-4.51c.54-.2 1.01.13.84.85z"/>
              </svg>
              <span className="font-bold">@dafna_uz</span>
            </a>
            <span className="opacity-30">|</span>
            <a 
              href="https://instagram.com/dafna.uz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary dark:hover:text-dark-primary transition-colors"
              title="Instagram"
            >
              <svg className="w-3.5 h-3.5 fill-current opacity-80" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              <span className="font-bold">@dafna.uz</span>
            </a>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/delivery" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('delivery_service_title')}</Link>
            <Link to="/about" className="hover:text-primary dark:hover:text-dark-primary transition-colors">{t('blog_tab')}</Link>
            
            {/* Lang switcher drop */}
            <div className="relative">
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
                        currentLang === lang ? 'text-primary dark:text-dark-primary font-bold' : 'text-light-text-main dark:text-dark-text-main'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Sun/Moon Toggle */}
            <button onClick={toggleTheme} className="flex items-center justify-center hover:text-primary dark:hover:text-dark-primary transition-transform active:scale-90">
              <span className="material-symbols-outlined text-lg">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Row */}
      <div className="h-16 md:h-20 max-w-[1320px] mx-auto px-4 md:px-margin-desktop flex items-center justify-between gap-4">
        {/* Burger (Mobile) & Logo */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onOpenSidebar}
            className="md:hidden flex flex-col gap-1.5 w-6 focus:outline-none"
          >
            <span className="block w-full h-0.5 bg-light-text-main dark:bg-dark-text-main"></span>
            <span className="block w-full h-0.5 bg-light-text-main dark:bg-dark-text-main"></span>
            <span className="block w-full h-0.5 bg-light-text-main dark:bg-dark-text-main"></span>
          </button>
          <Link to="/" className="flex items-center hover:opacity-90 transition-opacity">
            <Logo className="h-9 md:h-12 w-auto" />
          </Link>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {[
            { to: '/catalog', label: t('all_categories') },
            { to: '/delivery', label: t('delivery_tab') },
            { to: '/about', label: t('blog_tab') },
            { to: '/compare', label: t('compare_title') }
          ].map((link) => (
            <Link 
              key={link.to} 
              to={link.to} 
              className="text-light-text-main dark:text-dark-text-main hover:text-primary dark:hover:text-dark-primary font-bold text-xs uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Sleek Search Field (Desktop) */}
        <div className="hidden md:block relative flex-1 max-w-xs lg:max-w-sm">
          <form onSubmit={handleSearchSubmit} className="flex items-center bg-[#E5E7EB]/40 dark:bg-dark-card px-4 py-2.5 rounded-full border border-transparent focus-within:border-primary/40 dark:focus-within:border-dark-primary/40 transition-all duration-300">
            <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-text-secondary text-lg">search</span>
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
              className="bg-transparent border-none focus:ring-0 text-xs w-full text-light-text-main dark:text-dark-text-main placeholder-light-text-secondary dark:placeholder-dark-text-secondary pl-2 focus:outline-none border-0 py-0"
            />
          </form>

          {/* Suggestions Dropdown */}
          {showSuggestions && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl shadow-2xl max-h-80 overflow-y-auto z-50">
              {filteredSuggestions.length > 0 ? (
                filteredSuggestions.map(product => (
                  <Link 
                    key={product.id}
                    to={`/product/${product.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-light-bg dark:hover:bg-dark-bg border-b border-light-border dark:border-dark-border last:border-0"
                  >
                    <img src={product.image} alt={product.name} className="w-10 h-10 object-cover rounded-lg" />
                    <div>
                      <h4 className="font-bold text-xs text-light-text-main dark:text-white">{t(`${product.id}_name`)}</h4>
                      <span className="text-xs text-primary dark:text-dark-primary font-bold">${product.price.toFixed(2)}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-light-text-secondary">No items found</div>
              )}
            </div>
          )}
        </div>

        {/* Control Icon Buttons */}
        <div className="flex items-center gap-3 text-light-text-main dark:text-dark-text-main">
          {/* Mobile Theme Toggle */}
          <button 
            onClick={toggleTheme} 
            className="md:hidden flex items-center justify-center p-2.5 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full transition-all"
          >
            <span className="material-symbols-outlined text-lg">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          
          <Link 
            to="/favorites" 
            className="relative p-2.5 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            title="Wishlist"
          >
            <span className="material-symbols-outlined text-xl">favorite</span>
            {favorites.length > 0 && (
              <span className="absolute top-1 right-1 bg-primary dark:bg-dark-primary text-white text-[8px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-sm">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link 
            to="/checkout" 
            className="relative p-2.5 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            title="Cart"
          >
            <span className="material-symbols-outlined text-xl">shopping_cart</span>
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 bg-accent text-white text-[8px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          <Link 
            to="/profile" 
            className="p-2.5 hover:bg-light-border/40 dark:hover:bg-dark-border/40 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            title="Profile"
          >
            <span className="material-symbols-outlined text-xl">person</span>
          </Link>
        </div>
      </div>
      
      {/* Mobile Search input */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center bg-[#E5E7EB]/40 dark:bg-dark-card px-4 py-2 rounded-full border border-transparent focus-within:border-primary/30">
          <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-text-secondary text-base">search</span>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search_placeholder')}
            className="bg-transparent border-none focus:ring-0 text-xs w-full pl-2 text-light-text-main dark:text-white focus:outline-none border-0 py-1"
          />
        </form>
      </div>
    </header>
  );
}

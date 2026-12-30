import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useLanguage } from '../context/LanguageContext';

export default function MobileNavBar() {
  const { t } = useLanguage();
  const location = useLocation();
  const { cartCount } = useCart();
  const { favorites } = useFavorites();

  const tabs = [
    { to: '/', label: t('nav_home'), icon: 'home' },
    { to: '/catalog', label: t('nav_catalog'), icon: 'grid_view' },
    { to: '/favorites', label: t('nav_wishlist'), icon: 'favorite', badge: favorites.length },
    { to: '/checkout', label: t('nav_cart'), icon: 'shopping_cart', badge: cartCount },
    { to: '/profile', label: t('nav_profile'), icon: 'person' }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md border-t border-light-border dark:border-dark-border px-1.5 sm:px-6 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex justify-between items-center gap-1 shadow-lg">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.to;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`flex-1 min-w-0 px-0.5 py-0.5 flex flex-col items-center gap-0.5 relative transition-all ${
              isActive
                ? 'text-primary dark:text-dark-primary font-extrabold'
                : 'text-light-text-secondary dark:text-dark-text-secondary opacity-80'
            }`}
          >
            <span className="material-symbols-outlined text-[21px] relative leading-none">
              {tab.icon}
              {tab.badge > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-primary dark:bg-dark-primary text-white text-[8px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-sm">
                  {tab.badge}
                </span>
              )}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-tight truncate max-w-full text-center leading-tight">
              {tab.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

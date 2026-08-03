import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';

export default function MobileNavBar() {
  const { t } = useLanguage();
  const location = useLocation();
  const { cartCount } = useCart();
  const { favorites } = useFavorites();

  const tabs = [
    { to: '/', label: 'Home', icon: 'home' },
    { to: '/catalog', label: 'Catalog', icon: 'grid_view' },
    { to: '/favorites', label: 'Wishlist', icon: 'favorite', badge: favorites.length },
    { to: '/checkout', label: 'Cart', icon: 'shopping_cart', badge: cartCount },
    { to: '/profile', label: 'Profile', icon: 'person' }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-45 bg-white/90 dark:bg-dark-bg/90 backdrop-blur-md border-t border-light-border dark:border-dark-border py-2.5 px-6 flex justify-between items-center shadow-lg">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.to;
        return (
          <Link 
            key={tab.to} 
            to={tab.to}
            className={`flex flex-col items-center gap-0.5 relative transition-all ${
              isActive 
                ? 'text-primary dark:text-dark-primary scale-105 font-extrabold' 
                : 'text-light-text-secondary dark:text-dark-text-secondary opacity-75'
            }`}
          >
            <span className="material-symbols-outlined text-xl relative">
              {tab.icon}
              {tab.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary dark:bg-dark-primary text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {tab.badge}
                </span>
              )}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider">{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useFavorites } from '../context/FavoritesContext';
import ProductCard from '../components/ProductCard';

export default function Favorites() {
  const { t } = useLanguage();
  const { favorites } = useFavorites();

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex flex-wrap gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('favorites_link')}</span>
      </div>

      <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white mb-8">
        {t('favorites_link')} ({favorites.length})
      </h1>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {favorites.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
          <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary text-6xl">favorite</span>
          <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">{t('empty_wishlist')}</h3>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{t('empty_wishlist_sub')}</p>
          <Link 
            to="/catalog"
            className="inline-block bg-primary text-white py-3 px-8 rounded-lg font-bold text-sm shadow-md transition-all active:scale-95"
          >
            {t('continue_shopping')}
          </Link>
        </div>
      )}

    </div>
  );
}

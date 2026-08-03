import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { mockProducts } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function Search() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const filterResults = () => {
      const filtered = mockProducts.filter(product => {
        return (
          t(`${product.id}_name`).toLowerCase().includes(query.toLowerCase()) ||
          product.category.toLowerCase().includes(query.toLowerCase()) ||
          t(`${product.id}_desc`).toLowerCase().includes(query.toLowerCase())
        );
      });
      setResults(filtered);
      setLoading(false);
    };

    const timer = setTimeout(filterResults, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('search_link')}</span>
      </div>

      <div className="mb-8">
        <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white">
          {t('search_results_for')}: "{query}"
        </h1>
        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
          {t('found_items')}: {results.length}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl p-4 space-y-4 shadow-sm">
              <div className="aspect-square w-full shimmer-bg rounded-lg" />
              <div className="h-4 w-1/3 shimmer-bg rounded" />
              <div className="h-6 w-3/4 shimmer-bg rounded" />
              <div className="h-8 w-full shimmer-bg rounded" />
            </div>
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
          <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary text-6xl">search_off</span>
          <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">{t('no_matches')}</h3>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{t('no_matches_sub')}</p>
          <Link 
            to="/catalog"
            className="inline-block bg-primary text-white py-3 px-8 rounded-lg font-bold text-sm"
          >
            {t('all_categories')}
          </Link>
        </div>
      )}

    </div>
  );
}

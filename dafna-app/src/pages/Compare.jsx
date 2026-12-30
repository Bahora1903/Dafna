import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { catalogApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';

export default function Compare() {
  const { currentLang, t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState(['nordic-armchair', 'velvet-sofa']);
  const [comparedProducts, setComparedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [highlightDiff, setHighlightDiff] = useState(false);

  useEffect(() => {
    if (selectedIds.length === 0) {
      setComparedProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    catalogApi
      .compare(selectedIds, currentLang)
      .then((items) => setComparedProducts(Array.isArray(items) ? items : []))
      .catch(() => setComparedProducts([]))
      .finally(() => setLoading(false));
  }, [selectedIds, currentLang]);

  const handleRemove = (id) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const specsList = [
    { key: 'dimensions', label: t('dimensions') },
    { key: 'material', label: t('material') },
    { key: 'filling', label: t('filling') },
    { key: 'origin', label: t('origin') },
    { key: 'warranty', label: t('warranty') },
  ];

  const valuesDiffer = (key) => {
    if (comparedProducts.length <= 1) return false;
    const firstVal = comparedProducts[0].specs?.[key];
    return comparedProducts.some((p) => p.specs?.[key] !== firstVal);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      <div className="flex flex-wrap gap-2 text-xs text-light-text-secondary opacity-80 mb-6">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <span className="font-bold text-primary">{t('compare_title')}</span>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="font-manrope font-extrabold text-2xl md:text-4xl">{t('compare_title')}</h1>
          <p className="text-xs text-light-text-secondary mt-1">
            {t('comparing_count', { count: comparedProducts.length })}
          </p>
        </div>

        {comparedProducts.length > 1 && (
          <button
            onClick={() => setHighlightDiff(!highlightDiff)}
            className={`text-xs py-2.5 px-5 rounded-lg font-bold border ${
              highlightDiff
                ? 'bg-accent text-white border-accent shadow-md'
                : 'bg-white dark:bg-dark-card border-light-border dark:border-dark-border'
            }`}
          >
            {t('highlight_diff')}
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl shimmer-bg" />
      ) : comparedProducts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4">
          <span className="material-symbols-outlined text-6xl text-light-text-secondary">compare_arrows</span>
          <h3 className="font-manrope font-bold text-lg">{t('compare_empty')}</h3>
          <Link to="/catalog" className="inline-block bg-primary text-white py-3 px-8 rounded-lg font-bold text-sm">
            {t('all_categories')}
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border bg-light-bg/50 dark:bg-dark-bg/50">
                  <th className="p-3 sm:p-4 font-bold min-w-[120px] sm:w-48 sticky left-0 bg-light-bg dark:bg-dark-card z-10">{t('spec_checklist')}</th>
                  {comparedProducts.map((product) => (
                    <th key={product.id} className="p-3 sm:p-4 border-l border-light-border dark:border-dark-border min-w-[165px] sm:min-w-[200px] relative group">
                      <button
                        onClick={() => handleRemove(product.id)}
                        className="absolute top-2 right-2 text-red-500 p-1 rounded-full hover:bg-red-50"
                        title={t('remove_column')}
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                      <div className="space-y-2 text-center">
                        <img
                          src={resolveImageUrl(product.image)}
                          alt={product.name}
                          className="w-20 h-20 object-cover rounded-lg mx-auto"
                        />
                        <h4 className="font-bold line-clamp-1">{product.name}</h4>
                        <span className="font-bold block text-primary">${Number(product.price).toFixed(2)}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specsList.map((spec) => {
                  const differs = valuesDiffer(spec.key);
                  if (highlightDiff && !differs) return null;
                  return (
                    <tr
                      key={spec.key}
                      className={`border-b border-light-border dark:border-dark-border ${
                        highlightDiff && differs ? 'bg-orange-50/50 dark:bg-orange-950/20' : ''
                      }`}
                    >
                      <td className="p-3 sm:p-4 font-bold text-light-text-secondary sticky left-0 bg-white dark:bg-dark-card z-10">{spec.label}</td>
                      {comparedProducts.map((product) => (
                        <td key={product.id} className="p-3 sm:p-4 border-l border-light-border dark:border-dark-border">
                          {product.specs?.[spec.key] || '—'}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

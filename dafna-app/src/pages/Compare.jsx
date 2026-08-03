import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { mockProducts } from '../data/products';

export default function Compare() {
  const { t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState(['nordic-armchair', 'velvet-sofa']);
  const [highlightDiff, setHighlightDiff] = useState(false);

  const comparedProducts = mockProducts.filter(p => selectedIds.includes(p.id));

  const handleRemove = (id) => {
    setSelectedIds(prev => prev.filter(item => item !== id));
  };

  const specsList = [
    { key: 'dimensions', label: t('dimensions') },
    { key: 'material', label: t('material') },
    { key: 'filling', label: t('filling') },
    { key: 'origin', label: t('origin') },
    { key: 'warranty', label: t('warranty') }
  ];

  const valuesDiffer = (key) => {
    if (comparedProducts.length <= 1) return false;
    const firstVal = comparedProducts[0].specs[key];
    return comparedProducts.some(p => p.specs[key] !== firstVal);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('compare_title')}</span>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white">
            {t('compare_title')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
            Comparing {comparedProducts.length} masterpieces
          </p>
        </div>

        {comparedProducts.length > 1 && (
          <button
            onClick={() => setHighlightDiff(!highlightDiff)}
            className={`text-xs py-2.5 px-5 rounded-lg font-bold border transition-all ${
              highlightDiff 
                ? 'bg-accent text-white border-accent shadow-md' 
                : 'bg-white dark:bg-dark-card text-light-text-main dark:text-white border-light-border dark:border-dark-border hover:bg-light-bg'
            }`}
          >
            {t('highlight_diff')}
          </button>
        )}
      </div>

      {comparedProducts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
          <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary text-6xl">compare_arrows</span>
          <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">Comparison table is empty</h3>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">Add products from catalogs to compare technical specifics.</p>
          <Link 
            to="/catalog"
            className="inline-block bg-primary text-white py-3 px-8 rounded-lg font-bold text-sm"
          >
            {t('all_categories')}
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border bg-light-bg/50 dark:bg-dark-bg/50">
                  <th className="p-4 font-bold text-light-text-main dark:text-white w-48">Spec Checklist</th>
                  
                  {comparedProducts.map(product => (
                    <th key={product.id} className="p-4 border-l border-light-border dark:border-dark-border min-w-[200px] relative group">
                      <button 
                        onClick={() => handleRemove(product.id)}
                        className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-red-50"
                        title="Remove column"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                      
                      <div className="space-y-2 text-center">
                        <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-lg mx-auto" />
                        <h4 className="font-bold text-center text-light-text-main dark:text-white line-clamp-1">{t(`${product.id}_name`)}</h4>
                        <span className="font-bold text-center block text-primary dark:text-dark-primary">${product.price.toFixed(2)}</span>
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
                      className={`border-b border-light-border dark:border-dark-border hover:bg-light-bg/30 dark:hover:bg-dark-bg/30 ${
                        highlightDiff && differs ? 'bg-orange-50/50 dark:bg-orange-950/20' : ''
                      }`}
                    >
                      <td className="p-4 font-bold text-light-text-secondary dark:text-dark-text-secondary">
                        {spec.label}
                      </td>
                      
                      {comparedProducts.map(product => (
                        <td key={product.id} className="p-4 border-l border-light-border dark:border-dark-border text-light-text-main dark:text-white">
                          {product.specs[spec.key]}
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

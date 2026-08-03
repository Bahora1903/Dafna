import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { mockProducts } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function Catalog() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState('popular');
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const categories = ['All', 'Living Room', 'Bedroom', 'Office', 'Outdoor'];
  const brands = ['All', 'Nowy Styl', 'AIKO', 'Dafna Premium', 'Italy Design'];

  const getCategoryLabel = (cat) => {
    if (cat === 'All') return t('cat_all');
    if (cat === 'Living Room') return t('cat_living_room');
    if (cat === 'Bedroom') return t('cat_bedroom');
    if (cat === 'Office') return t('cat_office');
    if (cat === 'Outdoor') return t('cat_outdoor');
    return cat;
  };

  const getBrandLabel = (brand) => {
    if (brand === 'All') return t('all_brands');
    return brand;
  };

  const filteredProducts = mockProducts.filter(product => {
    const catMatch = selectedCategory === 'All' || product.category === selectedCategory || (selectedCategory === 'Living Room' && product.category.includes('Living'));
    const brandMatch = selectedBrand === 'All' || product.brand === selectedBrand || product.desc.includes(selectedBrand) || product.name.includes(selectedBrand) || (product.specs?.origin && product.specs.origin.includes(selectedBrand));
    const priceMatch = product.price <= maxPrice;
    return catMatch && brandMatch && priceMatch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'low_high') return a.price - b.price;
    if (sortBy === 'high_low') return b.price - a.price;
    return b.rating - a.rating;
  });

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6">
        <span>{t('home_link')}</span>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('all_categories')}</span>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white">
            {t('nav_deals')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1 font-medium">
            {t('found_items')}: {sortedProducts.length}
          </p>
        </div>

        {/* Toolbar Sort (Desktop) */}
        <div className="hidden md:flex items-center gap-3">
          <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary font-bold">{t('sort_by')}:</span>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs py-2 pl-4 pr-10 border border-light-border dark:border-dark-border bg-white dark:bg-dark-card rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
          >
            <option value="popular">{t('sort_popular')}</option>
            <option value="low_high">{t('sort_low_high')}</option>
            <option value="high_low">{t('sort_high_low')}</option>
          </select>
        </div>

        {/* Mobile Filter Action */}
        <button 
          onClick={() => setMobileFilters(true)}
          className="md:hidden flex items-center gap-2 bg-primary hover:bg-primary-hover text-white py-2.5 px-5 rounded-lg font-bold text-xs shadow-md active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-sm">filter_alt</span>
          {t('filter_title')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Left Filters Sidebar */}
        <div className="hidden md:block space-y-8 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border p-6 rounded-2xl h-fit shadow-sm">
          <div className="flex justify-between items-center pb-4 border-b border-light-border dark:border-dark-border">
            <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white">{t('filter_title')}</h3>
            <button 
              onClick={() => {
                setSelectedCategory('All');
                setSelectedBrand('All');
                setMaxPrice(3000);
              }}
              className="text-xs text-primary dark:text-dark-primary font-bold hover:underline"
            >
              {t('clear_all')}
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">{t('filter_category')}</h4>
            <div className="flex flex-col gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-left text-xs py-2 px-3 rounded-lg transition-all ${
                    selectedCategory === cat 
                      ? 'bg-primary/10 dark:bg-white/10 text-primary dark:text-dark-primary font-bold' 
                      : 'text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg'
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-3 pt-4 border-t border-light-border dark:border-dark-border">
            <div className="flex justify-between items-center text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">
              <span>{t('filter_price')}</span>
              <span className="text-primary dark:text-dark-primary font-extrabold">${maxPrice}</span>
            </div>
            <input 
              type="range" 
              min="100" 
              max="3000" 
              step="50"
              value={maxPrice} 
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-1 bg-light-border dark:bg-dark-border rounded-lg appearance-none cursor-pointer accent-primary dark:accent-dark-primary"
            />
          </div>

          {/* Brands */}
          <div className="space-y-3 pt-4 border-t border-light-border dark:border-dark-border">
            <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">{t('filter_brand')}</h4>
            <div className="flex flex-wrap gap-1.5">
              {brands.map(brand => (
                <button
                  key={brand}
                  onClick={() => setSelectedBrand(brand)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
                    selectedBrand === brand 
                      ? 'bg-primary dark:bg-dark-primary text-white border-primary dark:border-dark-primary' 
                      : 'bg-white dark:bg-dark-bg text-light-text-secondary dark:text-dark-text-secondary border-light-border dark:border-dark-border hover:bg-light-bg dark:hover:bg-dark-bg'
                  }`}
                >
                  {getBrandLabel(brand)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Product Grid Area */}
        <div className="md:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl p-4 space-y-4 shadow-sm">
                  <div className="aspect-square w-full shimmer-bg rounded-lg" />
                  <div className="h-3 w-1/3 shimmer-bg rounded" />
                  <div className="h-5 w-3/4 shimmer-bg rounded" />
                  <div className="h-3 w-1/2 shimmer-bg rounded" />
                  <div className="h-9 w-full shimmer-bg rounded" />
                </div>
              ))}
            </div>
          ) : sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
              <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary text-6xl">filter_alt_off</span>
              <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">{t('no_matches')}</h3>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{t('no_matches_sub')}</p>
            </div>
          )}
        </div>

      </div>

      {/* Mobile Filters Drawer Overlay */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden">
          <div 
            onClick={() => setMobileFilters(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative w-4/5 max-w-sm h-full bg-white dark:bg-dark-card p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-light-border dark:border-dark-border">
                <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white">{t('filter_title')}</h3>
                <button onClick={() => setMobileFilters(false)}>
                  <span className="material-symbols-outlined text-xl text-light-text-secondary dark:text-white">close</span>
                </button>
              </div>

              {/* Categories */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">{t('filter_category')}</h4>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-xs py-2 px-3 rounded-lg border font-bold transition-all ${
                        selectedCategory === cat 
                          ? 'bg-primary dark:bg-dark-primary text-white border-primary' 
                          : 'bg-white dark:bg-dark-bg text-light-text-secondary dark:text-dark-text-secondary border-light-border dark:border-dark-border'
                      }`}
                    >
                      {getCategoryLabel(cat)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">
                  <span>{t('filter_price')}</span>
                  <span className="text-primary dark:text-dark-primary font-extrabold">${maxPrice}</span>
                </div>
                <input 
                  type="range" 
                  min="100" 
                  max="3000" 
                  step="50"
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-1 bg-light-border dark:bg-dark-border rounded-lg appearance-none cursor-pointer accent-primary dark:accent-dark-primary"
                />
              </div>

              {/* Brands */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">{t('filter_brand')}</h4>
                <div className="flex flex-wrap gap-1.5">
                  {brands.map(brand => (
                    <button
                      key={brand}
                      onClick={() => setSelectedBrand(brand)}
                      className={`px-3 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
                        selectedBrand === brand 
                          ? 'bg-primary dark:bg-dark-primary text-white border-primary' 
                          : 'bg-white dark:bg-dark-bg text-light-text-secondary dark:text-dark-text-secondary border-light-border dark:border-dark-border'
                      }`}
                    >
                      {getBrandLabel(brand)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={() => setMobileFilters(false)}
              className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-lg font-bold text-sm shadow-md transition-all active:scale-95"
            >
              {t('apply')}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

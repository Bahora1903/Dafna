import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';

const PAGE_SIZE = 9;

export default function Catalog() {
  const { currentLang, t } = useLanguage();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState('popular');
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => {
    Promise.all([catalogApi.categories(), catalogApi.brands()])
      .then(([cats, brs]) => {
        setCategories(cats || []);
        setBrands(brs || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await catalogApi.products({
          search: searchTerm.trim() || undefined,
          category_id: selectedCategoryId || undefined,
          brand_id: selectedBrandId || undefined,
          max_price: maxPrice,
          sort_by: sortBy,
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
          lang: currentLang,
        });
        if (active) {
          setProducts(res.items || []);
          setTotal(res.total || 0);
        }
      } catch (err) {
        if (active) setError(err.message || 'Ошибка загрузки каталога');
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCategoryId, selectedBrandId, maxPrice, sortBy, page, currentLang]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const resetFilters = () => {
    setSelectedCategoryId('');
    setSelectedBrandId('');
    setSearchTerm('');
    setMaxPrice(3000);
    setSortBy('popular');
    setPage(0);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6">
        <span>{t('home_link')}</span>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('all_categories')}</span>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white">
            {t('all_categories')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1 font-medium">
            {t('found_items')}: {total}
          </p>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary font-bold">
            {t('sort_by')}:
          </span>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(0);
            }}
            className="text-xs py-2 pl-4 pr-10 border border-light-border dark:border-dark-border bg-white dark:bg-dark-card rounded-lg text-light-text-main dark:text-white focus:outline-none"
          >
            <option value="popular">{t('sort_popular')}</option>
            <option value="price_asc">{t('sort_low_high')}</option>
            <option value="price_desc">{t('sort_high_low')}</option>
            <option value="newest">Новые</option>
          </select>
        </div>

        <button
          onClick={() => setMobileFilters(true)}
          className="md:hidden flex items-center gap-2 bg-primary text-white py-2.5 px-5 rounded-lg font-bold text-xs shadow-md"
        >
          <span className="material-symbols-outlined text-sm">filter_alt</span>
          {t('filter_title')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="hidden md:block space-y-6 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border p-6 rounded-2xl h-fit shadow-sm">
          <div className="flex justify-between items-center pb-4 border-b border-light-border dark:border-dark-border">
            <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
              {t('filter_title')}
            </h3>
            <button onClick={resetFilters} className="text-xs text-primary dark:text-dark-primary font-bold hover:underline">
              {t('clear_all')}
            </button>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
              Поиск
            </h4>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
              placeholder={t('search_placeholder')}
              className="w-full text-xs p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
            />
          </div>

          <div className="space-y-2 pt-3 border-t border-light-border dark:border-dark-border">
            <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
              {t('filter_category')}
            </h4>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => {
                  setSelectedCategoryId('');
                  setPage(0);
                }}
                className={`text-left text-xs py-2 px-3 rounded-lg transition-all ${
                  selectedCategoryId === ''
                    ? 'bg-primary/10 text-primary dark:text-dark-primary font-bold'
                    : 'text-light-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg'
                }`}
              >
                {t('cat_all')}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategoryId(String(cat.id));
                    setPage(0);
                  }}
                  className={`text-left text-xs py-2 px-3 rounded-lg transition-all ${
                    selectedCategoryId === String(cat.id)
                      ? 'bg-primary/10 text-primary dark:text-dark-primary font-bold'
                      : 'text-light-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg'
                  }`}
                >
                  {t(`cat_${cat.key}`) !== `cat_${cat.key}` ? t(`cat_${cat.key}`) : cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-light-border dark:border-dark-border">
            <div className="flex justify-between items-center text-xs font-bold text-light-text-secondary">
              <span>{t('filter_price')}</span>
              <span className="text-primary dark:text-dark-primary font-extrabold">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="100"
              max="3000"
              step="50"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(0);
              }}
              className="w-full h-1 bg-light-border dark:bg-dark-border rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>

          <div className="space-y-3 pt-3 border-t border-light-border dark:border-dark-border">
            <h4 className="font-bold text-xs uppercase tracking-wider text-light-text-secondary">
              {t('filter_brand')}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => {
                  setSelectedBrandId('');
                  setPage(0);
                }}
                className={`px-3 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
                  selectedBrandId === ''
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white dark:bg-dark-bg text-light-text-secondary border-light-border dark:border-dark-border'
                }`}
              >
                {t('all_brands')}
              </button>
              {brands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => {
                    setSelectedBrandId(String(brand.id));
                    setPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
                    selectedBrandId === String(brand.id)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white dark:bg-dark-bg text-light-text-secondary border-light-border dark:border-dark-border'
                  }`}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="md:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl p-4 space-y-4 shadow-sm"
                  >
                    <div className="aspect-square w-full shimmer-bg rounded-lg" />
                    <div className="h-3 w-1/3 shimmer-bg rounded" />
                    <div className="h-5 w-3/4 shimmer-bg rounded" />
                    <div className="h-9 w-full shimmer-bg rounded" />
                  </div>
                ))}
            </div>
          ) : error ? (
            <div className="text-center py-16 bg-red-500/10 border border-red-500/30 rounded-2xl space-y-3">
              <p className="text-red-600 dark:text-red-400 text-xs font-bold">{error}</p>
              <button onClick={resetFilters} className="bg-primary text-white px-5 py-2 rounded-lg text-xs font-bold">
                Повторить
              </button>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 pt-4">
                  <button
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className="px-3.5 py-2 rounded-lg border border-light-border dark:border-dark-border text-xs font-bold disabled:opacity-40"
                  >
                    ←
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPage(idx)}
                      className={`w-9 h-9 rounded-lg text-xs font-bold border transition-all ${
                        page === idx
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white dark:bg-dark-card border-light-border dark:border-dark-border'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    className="px-3.5 py-2 rounded-lg border border-light-border dark:border-dark-border text-xs font-bold disabled:opacity-40"
                  >
                    →
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
              <span className="material-symbols-outlined text-light-text-secondary text-6xl">filter_alt_off</span>
              <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">
                {t('no_matches')}
              </h3>
              <p className="text-xs text-light-text-secondary">{t('no_matches_sub')}</p>
            </div>
          )}

          <div className="bg-white dark:bg-dark-card border border-[#C8A97E]/40 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
            <div>
              <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
                Нужна мебель на заказ или для офиса (B2B)?
              </h3>
              <p className="text-xs text-light-text-secondary mt-0.5">
                Разработаем 3D-проект, изготовим по вашим размерам и доставим под ключ.
              </p>
            </div>
            <Link
              to="/b2b"
              className="px-5 py-2.5 bg-primary text-white rounded-lg text-xs font-bold shadow-md shrink-0"
            >
              Оставить B2B-заявку
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden">
          <div onClick={() => setMobileFilters(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative w-4/5 max-w-sm h-full bg-white dark:bg-dark-card p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div className="space-y-5">
              <div className="flex justify-between items-center pb-3 border-b border-light-border dark:border-dark-border">
                <h3 className="font-manrope font-bold text-base">{t('filter_title')}</h3>
                <button onClick={() => setMobileFilters(false)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setSelectedCategoryId('');
                    setPage(0);
                  }}
                  className={`text-xs py-2 px-3 rounded-lg border font-bold ${
                    selectedCategoryId === '' ? 'bg-primary text-white border-primary' : 'border-light-border dark:border-dark-border'
                  }`}
                >
                  {t('cat_all')}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryId(String(cat.id));
                      setPage(0);
                    }}
                    className={`text-xs py-2 px-3 rounded-lg border font-bold ${
                      selectedCategoryId === String(cat.id)
                        ? 'bg-primary text-white border-primary'
                        : 'border-light-border dark:border-dark-border'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span>{t('filter_price')}</span>
                  <span className="text-primary">${maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="3000"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setPage(0);
                  }}
                  className="w-full accent-primary"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {brands.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelectedBrandId(selectedBrandId === String(b.id) ? '' : String(b.id));
                      setPage(0);
                    }}
                    className={`px-3 py-1.5 rounded-full border text-[11px] font-bold ${
                      selectedBrandId === String(b.id)
                        ? 'bg-primary text-white border-primary'
                        : 'border-light-border dark:border-dark-border'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => setMobileFilters(false)}
              className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm"
            >
              {t('apply')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

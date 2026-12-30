import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { catalogApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import ProductCard from '../components/ProductCard';
import QuickBuyModal from '../components/QuickBuyModal';
import { translateCategory } from '../utils/i18nHelpers';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentLang, t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('desc');
  const [added, setAdded] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    catalogApi
      .productById(id, currentLang)
      .then((prod) => {
        if (!active) return;
        setProduct(prod);
        setActiveImg(prod.image);
        setSelectedColor(prod.colors?.[0] || '');
        setQuantity(1);
        return catalogApi.products({ limit: 5, lang: currentLang });
      })
      .then((res) => {
        if (!active || !res) return;
        setRelated((res.items || []).filter((p) => p.id !== id).slice(0, 4));
      })
      .catch(() => {
        if (active) navigate('/404', { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, currentLang, navigate]);

  if (loading || !product) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-16 grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="aspect-square rounded-2xl shimmer-bg" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 shimmer-bg rounded" />
          <div className="h-6 w-1/3 shimmer-bg rounded" />
          <div className="h-24 w-full shimmer-bg rounded" />
        </div>
      </div>
    );
  }

  const handleAddCart = async () => {
    await addToCart(product, quantity, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const images = [product.image, product.image2].filter(Boolean);
  const colorHexList = product.color_hex || product.colorHex || [];
  const favorited = isFavorite(product.id);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      <div className="flex flex-wrap gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6 sm:mb-8">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-primary">{t('nav_catalog')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-2xl overflow-hidden bg-light-bg dark:bg-dark-card border border-light-border dark:border-dark-border relative group shadow-sm">
            <img
              src={resolveImageUrl(activeImg)}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {product.rating >= 4.9 && (
              <span className="absolute top-4 left-4 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {t('vip_selection')}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 bg-white dark:bg-dark-card transition-all ${
                    activeImg === img ? 'border-primary' : 'border-light-border dark:border-dark-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={resolveImageUrl(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 md:sticky md:top-36 xl:top-40 min-w-0">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-extrabold text-light-text-secondary dark:text-dark-accent tracking-widest">
              {translateCategory(product.category_key, product.category, t)} • {product.brand}
            </span>
            <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 text-xs mt-1">
              <div className="flex items-center gap-1 text-yellow-500">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  star
                </span>
                <span className="font-bold text-light-text-main dark:text-white">{product.rating}</span>
              </div>
              <span className="text-light-border dark:text-dark-border">|</span>
              <span className="text-light-text-secondary">{product.reviews_count ?? 0} {t('reviews_count_label')}</span>
              <span className="text-light-border dark:text-dark-border">|</span>
              <span className={product.in_stock ? 'text-green-500 font-bold' : 'text-red-500 font-bold'}>
                {product.in_stock ? t('in_stock') : t('out_of_stock')}
              </span>
            </div>
          </div>

          <div className="text-3xl font-manrope font-extrabold text-primary dark:text-dark-primary tracking-tight">
            ${Number(product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>

          <p className="text-xs md:text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            {product.desc}
          </p>

          {(product.colors || []).length > 0 && (
            <div className="space-y-3 pt-4 border-t border-light-border dark:border-dark-border">
              <h4 className="text-xs uppercase font-bold text-light-text-secondary tracking-wider">
                {t('select_variant')}:{' '}
                <span className="text-light-text-main dark:text-white font-extrabold ml-1">{selectedColor}</span>
              </h4>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color, idx) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      selectedColor === color
                        ? 'border-primary ring-2 ring-primary/20 scale-105'
                        : 'border-light-border dark:border-dark-border hover:scale-105'
                    }`}
                    style={{ backgroundColor: colorHexList[idx] || '#cccccc' }}
                    title={color}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4 pt-4 border-t border-light-border dark:border-dark-border">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-light-border dark:border-dark-border rounded-lg bg-white dark:bg-dark-card">
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="px-4 py-2.5 font-bold"
                >
                  -
                </button>
                <span className="px-4 py-2.5 font-bold text-sm w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity((prev) => prev + 1)}
                  className="px-4 py-2.5 font-bold"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => toggleFavorite(product)}
                className="w-12 h-12 border border-light-border dark:border-dark-border rounded-lg flex items-center justify-center hover:bg-light-bg dark:hover:bg-dark-card transition-colors"
              >
                <span
                  className={`material-symbols-outlined ${favorited ? 'text-red-500' : 'text-light-text-secondary'}`}
                  style={{ fontVariationSettings: favorited ? "'FILL' 1" : '' }}
                >
                  favorite
                </span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddCart}
                disabled={!product.in_stock}
                className={`flex-1 py-4 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all text-white disabled:bg-slate-400 ${
                  added ? 'bg-green-600' : 'bg-primary hover:bg-primary-hover'
                }`}
              >
                <span className="material-symbols-outlined text-sm">{added ? 'check' : 'shopping_cart'}</span>
                {added ? t('added_to_cart') : t('add_to_cart')}
              </button>
              <button
                disabled={!product.in_stock}
                onClick={async () => {
                  await addToCart(product, quantity, selectedColor);
                  navigate('/checkout');
                }}
                className="flex-1 py-4 border-2 border-primary text-primary dark:text-dark-primary rounded-lg font-bold text-sm hover:bg-primary/5 transition-all disabled:opacity-40"
              >
                {t('buy_now')}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="w-full py-3 rounded-lg bg-[#C8A97E]/15 hover:bg-[#C8A97E]/25 text-light-text-main dark:text-white border border-[#C8A97E]/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-base text-[#C8A97E]">bolt</span>
              <span>{t('buy_one_click_no_reg', { label: t('buy_one_click') })}</span>
            </button>
          </div>

          <QuickBuyModal
            isOpen={quickOpen}
            onClose={() => setQuickOpen(false)}
            product={product}
            selectedColor={selectedColor}
          />

          <div className="space-y-4 pt-6 border-t border-light-border dark:border-dark-border">
            <div className="flex border-b border-light-border dark:border-dark-border overflow-x-auto custom-scroll-hide gap-5">
              {['desc', 'specs', 'delivery'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2 whitespace-nowrap text-xs font-bold uppercase transition-all border-b-2 shrink-0 ${
                    activeTab === tab
                      ? 'border-primary text-primary dark:text-dark-primary'
                      : 'border-transparent text-light-text-secondary opacity-70'
                  }`}
                >
                  {t(`${tab}_tab`)}
                </button>
              ))}
            </div>

            <div className="text-xs leading-relaxed text-light-text-secondary dark:text-dark-text-secondary space-y-2">
              {activeTab === 'desc' && <p>{product.desc}</p>}
              {activeTab === 'specs' && product.specs && (
                <table className="w-full text-left border-collapse text-xs">
                  <tbody>
                    {[
                      ['dimensions', product.specs.dimensions],
                      ['material', product.specs.material],
                      ['filling', product.specs.filling],
                      ['origin', product.specs.origin],
                      ['warranty', product.specs.warranty],
                    ].map(([k, val]) => (
                      <tr key={k} className="border-b border-light-border dark:border-dark-border last:border-0">
                        <td className="py-2.5 pr-3 font-bold w-2/5 sm:w-1/3 text-light-text-main dark:text-white break-words">{t(k)}</td>
                        <td className="py-2.5 break-words">{val || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {activeTab === 'delivery' && (
                <p>{t('product_delivery_info')}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 pt-10 border-t border-light-border dark:border-dark-border">
          <h3 className="font-manrope font-extrabold text-xl md:text-2xl text-light-text-main dark:text-white mb-8">
            {t('complete_the_look')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

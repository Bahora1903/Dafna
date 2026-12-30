import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useLanguage } from '../context/LanguageContext';
import QuickBuyModal from './QuickBuyModal';

export default function ProductCard({ product }) {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [added, setAdded] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const favorited = isFavorite(product.id);
  const categoryKey = product.category_key || product.categoryKey;
  const discountPercent =
    typeof product.discount_percent === 'number'
      ? product.discount_percent
      : product.id !== 'outdoor-set'
      ? 20
      : 0;
  const hasDiscount = discountPercent > 0;
  const oldPrice = hasDiscount ? product.price / (1 - discountPercent / 100) : product.price;

  const displayName = product.name || t(`${product.id}_name`);
  const displayDesc = product.desc || t(`${product.id}_desc`);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFavorite(product);
  };

  return (
    <div className="bg-white dark:bg-dark-card rounded-xl overflow-hidden product-card group shadow-sm hover:shadow-xl hover:-translate-y-1 border border-light-border/60 dark:border-dark-border/40 transition-all duration-300 flex flex-col h-full">
      <Link
        to={`/product/${product.id}`}
        className="block relative aspect-square overflow-hidden bg-[#E5E7EB]/30 dark:bg-dark-bg"
      >
        <img
          src={resolveImageUrl(product.image)}
          alt={displayName}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {hasDiscount && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex flex-col gap-1.5">
            <span className="bg-red-500 text-white text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              {t('discount_off', { percent: discountPercent })}
            </span>
          </div>
        )}

        <button
          onClick={handleFav}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-9 h-9 rounded-full bg-white/85 dark:bg-dark-surface/85 backdrop-blur-md flex items-center justify-center shadow-md active:scale-90 transition-all hover:bg-white dark:hover:bg-dark-surface text-light-text-main dark:text-white"
        >
          <span
            className={`material-symbols-outlined text-lg ${
              favorited ? 'text-red-500' : 'text-light-text-secondary dark:text-dark-text-secondary'
            }`}
            style={{ fontVariationSettings: favorited ? "'FILL' 1" : '' }}
          >
            favorite
          </span>
        </button>

        <div className="absolute bottom-4 left-4 right-4 flex gap-2 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10 hidden md:flex">
          <button
            onClick={handleAdd}
            className={`flex-1 ${
              added ? 'bg-green-600' : 'bg-primary hover:bg-primary-hover dark:bg-dark-primary'
            } text-white py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-md`}
          >
            <span className="material-symbols-outlined text-sm">
              {added ? 'check' : 'shopping_cart'}
            </span>
            {added ? t('added_to_cart') : t('add_to_cart')}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickOpen(true);
            }}
            className="px-3 bg-white/95 dark:bg-dark-surface/95 text-primary dark:text-dark-primary py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1 shadow-md hover:bg-white transition-all active:scale-95"
            title={t('buy_one_click')}
          >
            <span className="material-symbols-outlined text-sm">bolt</span>
            <span>{t('one_click_short')}</span>
          </button>
        </div>
      </Link>

      <div className="p-3.5 sm:p-4 md:p-5 flex flex-col flex-grow justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[9px] uppercase font-extrabold text-light-text-secondary dark:text-dark-accent tracking-widest">
            {categoryKey ? t(`cat_${categoryKey}`) : product.category}
          </span>
          <Link
            to={`/product/${product.id}`}
            className="hover:text-primary dark:hover:text-dark-primary transition-colors block"
          >
            <h4 className="font-manrope font-bold text-sm md:text-base text-light-text-main dark:text-white line-clamp-1 leading-snug">
              {displayName}
            </h4>
          </Link>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-95 line-clamp-2 leading-relaxed">
            {displayDesc}
          </p>
        </div>

        <div className="pt-3 border-t border-light-border/60 dark:border-dark-border/40 flex justify-between items-center gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-manrope font-extrabold text-sm sm:text-base md:text-lg text-primary dark:text-dark-primary tracking-tight">
              ${Number(product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            {hasDiscount && (
              <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary line-through opacity-60">
                ${oldPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-yellow-500 shrink-0">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
              star
            </span>
            <span className="text-xs font-bold text-light-text-main dark:text-white">{product.rating}</span>
          </div>
        </div>

        <div className="md:hidden flex gap-2">
          <button
            onClick={handleAdd}
            className={`flex-1 min-h-[40px] py-2.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95 transition-all ${
              added
                ? 'bg-green-600 text-white animate-pulse'
                : 'bg-light-bg dark:bg-dark-bg text-primary dark:text-dark-primary border border-light-border dark:border-dark-border'
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              {added ? 'check' : 'shopping_cart'}
            </span>
            {added ? t('added_to_cart') : t('add_to_cart')}
          </button>
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="min-h-[40px] px-3 py-2.5 rounded-lg text-xs font-bold border border-primary/40 text-primary dark:text-dark-primary flex items-center justify-center shrink-0"
            title={t('buy_one_click')}
          >
            <span className="material-symbols-outlined text-sm">bolt</span>
          </button>
        </div>
      </div>

      <QuickBuyModal
        isOpen={quickOpen}
        onClose={() => setQuickOpen(false)}
        product={{ ...product, name: displayName }}
      />
    </div>
  );
}

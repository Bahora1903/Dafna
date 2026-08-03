import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useLanguage } from '../context/LanguageContext';

export default function ProductCard({ product }) {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);

  const favorited = isFavorite(product.id);

  // Mock old pricing calculations for aesthetic compliance
  const hasDiscount = product.id !== 'outdoor-set'; // Show discount on selected models
  const discountPercent = 20;
  const oldPrice = product.price * 1.25;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  return (
    <div 
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="bg-white dark:bg-dark-card rounded-xl overflow-hidden product-card group shadow-sm hover:shadow-xl hover:-translate-y-1 border border-light-border/60 dark:border-dark-border/40 transition-all duration-300 flex flex-col h-full"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-[#E5E7EB]/30 dark:bg-dark-bg">
        {/* Clean product image with hover zoom transition */}
        <img 
          src={product.image} 
          alt={product.name} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Promotion tag */}
        {hasDiscount && (
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
            <span className="bg-red-500 text-white text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              -{discountPercent}% OFF
            </span>
          </div>
        )}

        {/* Wishlist Button (floating) */}
        <button 
          onClick={handleFav}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/80 dark:bg-dark-surface/85 backdrop-blur-md flex items-center justify-center shadow-md active:scale-90 transition-all hover:bg-white dark:hover:bg-dark-surface text-light-text-main dark:text-white"
        >
          <span className={`material-symbols-outlined text-lg ${
            favorited ? 'text-red-500' : 'text-light-text-secondary dark:text-dark-text-secondary'
          }`} style={{ fontVariationSettings: favorited ? "'FILL' 1" : "" }}>
            favorite
          </span>
        </button>

        {/* Hover slide action buttons */}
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
        </div>
      </Link>

      {/* Product Information */}
      <div className="p-4 md:p-5 flex flex-col flex-grow justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[9px] uppercase font-extrabold text-light-text-secondary dark:text-dark-accent tracking-widest">
            {t(`cat_${product.categoryKey}`)}
          </span>
          <Link to={`/product/${product.id}`} className="hover:text-primary dark:hover:text-dark-primary transition-colors block">
            <h4 className="font-manrope font-bold text-sm md:text-base text-light-text-main dark:text-white line-clamp-1 leading-snug">
              {t(`${product.id}_name`)}
            </h4>
          </Link>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-95 line-clamp-2 leading-relaxed">
            {t(`${product.id}_desc`)}
          </p>
        </div>
        
        <div className="pt-3 border-t border-light-border/60 dark:border-dark-border/40 flex justify-between items-center gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-manrope font-extrabold text-base md:text-lg text-primary dark:text-dark-primary tracking-tight">
              ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            {hasDiscount && (
              <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary line-through opacity-60">
                ${oldPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1 text-yellow-500 shrink-0">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            <span className="text-xs font-bold text-light-text-main dark:text-white">{product.rating}</span>
          </div>
        </div>

        {/* Mobile quick buy button */}
        <button 
          onClick={handleAdd}
          className={`md:hidden w-full py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all ${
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
      </div>
    </div>
  );
}

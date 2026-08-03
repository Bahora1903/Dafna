import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { mockProducts } from '../data/products';

export default function OrderConfirmed() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || 'AZ-90412';
  const customerName = searchParams.get('name') || 'Customer';
  const rawAddress = searchParams.get('address');
  const rawShipping = searchParams.get('shipping');

  const shippingAddress = rawAddress ? decodeURIComponent(rawAddress) : 'Tashkent City, Chilonzor';
  const estimatedShipping = rawShipping ? decodeURIComponent(rawShipping) : 'Within 3 Days';

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-12 md:py-20 flex flex-col items-center">
      
      {/* Central Success Container */}
      <div className="max-w-xl w-full bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border p-8 md:p-12 rounded-3xl text-center space-y-6 shadow-md">
        
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-full bg-green-50 dark:bg-green-950/20 text-green-500 flex items-center justify-center mx-auto shadow-sm">
          <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-primary dark:text-dark-primary">{t('order_success')}</span>
          <h1 className="font-manrope font-extrabold text-2xl md:text-3xl text-slate-900 dark:text-white leading-tight">
            {t('thank_you')}, {customerName}!
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t('receipt_info')}: <span className="font-extrabold text-slate-900 dark:text-white">#{orderId}</span>.
          </p>
        </div>

        {/* Info Grid summary */}
        <div className="bg-slate-50 dark:bg-dark-bg p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-dark-border text-xs text-left grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-inner">
          <div className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider block">{t('estimated_delivery')}</span>
            <p className="font-extrabold text-slate-900 dark:text-white text-sm">{estimatedShipping}</p>
          </div>
          <div className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider block">{t('shipping_address')}</span>
            <p className="font-extrabold text-slate-900 dark:text-white text-xs leading-relaxed">{shippingAddress}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link 
            to="/profile"
            className="flex-1 bg-primary text-white py-3.5 rounded-lg font-bold text-xs shadow-md hover:translate-y-[-1px] transition-all active:scale-95 text-center flex items-center justify-center"
          >
            {t('track_order')}
          </Link>
          <Link 
            to="/catalog"
            className="flex-1 border border-light-border dark:border-dark-border text-on-surface dark:text-white py-3.5 rounded-lg font-bold text-xs hover:bg-light-secondary-bg dark:hover:bg-dark-secondary-bg transition-all text-center flex items-center justify-center"
          >
            {t('continue_shopping')}
          </Link>
        </div>

      </div>

      {/* Suggested Products list */}
      <section className="w-full mt-16 pt-10 border-t border-light-border dark:border-dark-border">
        <h3 className="font-manrope font-extrabold text-xl text-center text-on-surface dark:text-white mb-8">
          {t('you_might_like')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {mockProducts.slice(1, 5).map(prod => (
            <div key={prod.id} className="bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-3 flex flex-col justify-between">
              <img src={prod.image} alt="" className="aspect-square object-cover rounded-lg w-full mb-3" />
              <div className="space-y-1 text-xs">
                <Link to={`/product/${prod.id}`} className="font-bold text-on-surface dark:text-white hover:text-primary block line-clamp-1">{t(`${prod.id}_name`)}</Link>
                <span className="font-bold text-primary dark:text-dark-primary">${prod.price.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

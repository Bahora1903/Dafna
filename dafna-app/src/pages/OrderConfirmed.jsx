import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { catalogApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import { translateCity, translateEta } from '../utils/i18nHelpers';

export default function OrderConfirmed() {
  const { currentLang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || 'AZ-90412';
  const customerName = searchParams.get('name') || t('default_customer_name');
  const rawAddress = searchParams.get('address');
  const rawShipping = searchParams.get('shipping');
  const rawMethod = searchParams.get('method');

  const shippingAddress = rawAddress ? translateCity(rawAddress, t) : t('default_shipping_city');
  const estimatedShipping = translateEta(rawShipping, rawMethod, t) || t('eta_3_days');

  const [suggested, setSuggested] = useState([]);

  useEffect(() => {
    catalogApi
      .products({ limit: 4, lang: currentLang })
      .then((res) => setSuggested(res.items || []))
      .catch(() => {});
  }, [currentLang]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-12 md:py-20 flex flex-col items-center">
      <div className="max-w-xl w-full bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border p-5 sm:p-8 md:p-12 rounded-3xl text-center space-y-6 shadow-md">
        <div className="w-16 h-16 rounded-full bg-green-50 dark:bg-green-950/20 text-green-500 flex items-center justify-center mx-auto shadow-sm">
          <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-primary dark:text-dark-primary">
            {t('order_success')}
          </span>
          <h1 className="font-manrope font-extrabold text-2xl md:text-3xl text-slate-900 dark:text-white leading-tight">
            {t('thank_you')}, {customerName}!
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t('receipt_info')}: <span className="font-extrabold text-slate-900 dark:text-white">#{orderId}</span>.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-dark-bg p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-dark-border text-xs text-left grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-inner">
          <div>
            <span className="text-slate-500 font-bold text-[11px] uppercase block">{t('estimated_delivery')}</span>
            <p className="font-extrabold text-slate-900 dark:text-white text-sm break-words">{estimatedShipping}</p>
          </div>
          <div>
            <span className="text-slate-500 font-bold text-[11px] uppercase block">{t('shipping_address')}</span>
            <p className="font-extrabold text-slate-900 dark:text-white text-xs break-words">{shippingAddress}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link to="/profile" className="flex-1 bg-primary text-white py-3.5 rounded-lg font-bold text-xs shadow-md text-center">
            {t('track_order')}
          </Link>
          <Link to="/catalog" className="flex-1 border border-light-border dark:border-dark-border py-3.5 rounded-lg font-bold text-xs text-center">
            {t('continue_shopping')}
          </Link>
        </div>
      </div>

      {suggested.length > 0 && (
        <section className="w-full mt-16 pt-10 border-t border-light-border dark:border-dark-border">
          <h3 className="font-manrope font-extrabold text-xl text-center mb-8">{t('you_might_like')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {suggested.map((prod) => (
              <div key={prod.id} className="bg-white dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-3 flex flex-col justify-between">
                <img src={resolveImageUrl(prod.image)} alt={prod.name} className="aspect-square object-cover rounded-lg w-full mb-3" />
                <div className="space-y-1 text-xs">
                  <Link to={`/product/${prod.id}`} className="font-bold hover:text-primary block line-clamp-1">
                    {prod.name}
                  </Link>
                  <span className="font-bold text-primary">${Number(prod.price).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

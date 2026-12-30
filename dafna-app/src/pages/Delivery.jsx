import React, { useEffect, useState } from 'react';
import { ordersApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import { useWebSocket } from '../context/WebSocketContext';
import { translateEta, translateOrderStatus } from '../utils/i18nHelpers';

export default function Delivery() {
  const { t } = useLanguage();
  const { subscribe } = useWebSocket();
  const [openFaq, setOpenFaq] = useState(null);

  const [trackInput, setTrackInput] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');

  const handleTrack = async (orderNumOverride) => {
    const query = (orderNumOverride ?? trackInput).trim();
    if (!query) return;
    setTracking(true);
    setTrackError('');
    try {
      const data = await ordersApi.track(query);
      setTrackResult(data);
    } catch (err) {
      setTrackResult(null);
      setTrackError(err.message || t('err_order_not_found'));
    } finally {
      setTracking(false);
    }
  };

  // Auto-update tracked order status via WebSocket without F5
  useEffect(() => {
    return subscribe((evt) => {
      if (
        evt.event === 'order_status_updated' &&
        trackResult &&
        evt.order_num === trackResult.order_num
      ) {
        setTrackResult((prev) => (prev ? { ...prev, status: evt.status } : prev));
      }
    });
  }, [subscribe, trackResult]);

  const methods = [
    { title: t('express_delivery'), desc: t('delivery_express_desc'), price: t('delivery_express_price'), icon: 'rocket_launch' },
    { title: t('regional_reach'), desc: t('delivery_regional_desc'), price: t('delivery_regional_price'), icon: 'local_shipping' },
    { title: t('pickup_zones'), desc: t('delivery_pickup_desc'), price: t('delivery_pickup_price'), icon: 'store' },
  ];

  const faqs = [
    { q: t('delivery_faq_q1'), a: t('delivery_faq_a1') },
    { q: t('delivery_faq_q2'), a: t('delivery_faq_a2') },
    { q: t('delivery_faq_q3'), a: t('delivery_faq_a3') },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-12">
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase font-extrabold text-primary dark:text-dark-primary tracking-widest">
          {t('delivery_logistics_badge')}
        </span>
        <h1 className="font-manrope font-extrabold text-2xl md:text-5xl text-light-text-main dark:text-white leading-tight">
          {t('delivery_hero_title')}
        </h1>
        <p className="text-xs md:text-sm text-light-text-secondary font-medium">{t('delivery_hero_sub')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {methods.map((m, i) => (
          <div key={i} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border p-6 rounded-2xl space-y-4 shadow-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-2xl">{m.icon}</span>
            </div>
            <div className="space-y-1 text-xs">
              <h3 className="font-manrope font-bold text-base">{m.title}</h3>
              <p className="text-light-text-secondary leading-relaxed">{m.desc}</p>
            </div>
            <div className="text-xs font-bold text-primary pt-2">{m.price}</div>
          </div>
        ))}
      </div>

      {/* Live Order Tracker */}
      <div className="bg-white dark:bg-dark-card p-5 sm:p-8 rounded-3xl max-w-xl mx-auto space-y-4 border border-light-border dark:border-dark-border shadow-sm">
        <h3 className="font-manrope font-bold text-lg text-center">{t('tracking_card')}</h3>
        <p className="text-xs text-light-text-secondary text-center">{t('delivery_tracker_sub')}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
          className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto"
        >
          <input
            type="text"
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value)}
            placeholder={t('delivery_tracker_placeholder')}
            className="flex-1 min-w-0 px-4 py-2.5 rounded-lg text-xs bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border"
          />
          <button
            type="submit"
            disabled={tracking}
            className="bg-primary text-white px-5 py-2.5 min-h-[42px] rounded-lg font-bold text-xs shadow-md disabled:bg-slate-400 whitespace-nowrap"
          >
            {tracking ? '...' : t('delivery_track_btn')}
          </button>
        </form>

        {trackError && (
          <div className="text-center text-xs text-red-500 font-bold">{trackError}</div>
        )}

        {trackResult && (
          <div className="p-4 rounded-2xl bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-xs grid grid-cols-2 gap-3">
            <div>
              <span className="text-light-text-secondary block">{t('track_order_label')}</span>
              <span className="font-bold">#{trackResult.order_num}</span>
            </div>
            <div>
              <span className="text-light-text-secondary block">{t('track_status_label')}</span>
              <span className="font-bold uppercase text-primary">{translateOrderStatus(trackResult.status, t)}</span>
            </div>
            <div>
              <span className="text-light-text-secondary block">{t('track_delivery_label')}</span>
              <span className="font-bold">{translateEta(trackResult.estimated_delivery, trackResult.shipping_method, t)}</span>
            </div>
            <div>
              <span className="text-light-text-secondary block">{t('track_total_label')}</span>
              <span className="font-bold">${Number(trackResult.total_amount).toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-2xl mx-auto space-y-3">
        <h3 className="font-manrope font-bold text-xl text-center mb-6">{t('delivery_faq_title')}</h3>
        {faqs.map((faq, idx) => (
          <div key={idx} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
            <button
              onClick={() => setOpenFaq((prev) => (prev === idx ? null : idx))}
              className="w-full p-4 text-left font-bold text-xs md:text-sm flex justify-between items-center gap-3 bg-light-bg dark:bg-dark-card"
            >
              <span>{faq.q}</span>
              <span className={`material-symbols-outlined transition-transform text-sm ${openFaq === idx ? 'rotate-180' : ''}`}>
                keyboard_arrow_down
              </span>
            </button>
            <div className={`transition-all ${openFaq === idx ? 'p-4 border-t border-light-border dark:border-dark-border' : 'max-h-0 overflow-hidden'}`}>
              <p className="text-xs text-light-text-secondary leading-relaxed">{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

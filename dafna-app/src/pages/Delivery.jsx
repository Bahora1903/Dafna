import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Delivery() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq(prev => (prev === idx ? null : idx));
  };

  const methods = [
    { title: t('express_delivery'), desc: t('delivery_express_desc'), price: t('delivery_express_price'), icon: "rocket_launch" },
    { title: t('regional_reach'), desc: t('delivery_regional_desc'), price: t('delivery_regional_price'), icon: "local_shipping" },
    { title: t('pickup_zones'), desc: t('delivery_pickup_desc'), price: t('delivery_pickup_price'), icon: "store" }
  ];

  const faqs = [
    { q: t('delivery_faq_q1'), a: t('delivery_faq_a1') },
    { q: t('delivery_faq_q2'), a: t('delivery_faq_a2') },
    { q: t('delivery_faq_q3'), a: t('delivery_faq_a3') }
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-12">
      
      {/* Page Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase font-extrabold text-primary dark:text-dark-primary tracking-widest">{t('delivery_logistics_badge')}</span>
        <h1 className="font-manrope font-extrabold text-2xl md:text-5xl text-light-text-main dark:text-white leading-tight">
          {t('delivery_hero_title')}
        </h1>
        <p className="text-xs md:text-sm text-light-text-secondary dark:text-dark-text-secondary font-medium">
          {t('delivery_hero_sub')}
        </p>
      </div>

      {/* Methods Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {methods.map((m, i) => (
          <div key={i} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border p-6 rounded-2xl space-y-4 shadow-sm hover:shadow-lg transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary dark:text-dark-primary">
              <span className="material-symbols-outlined text-2xl">{m.icon}</span>
            </div>
            <div className="space-y-1 text-xs">
              <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white">{m.title}</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary opacity-95 leading-relaxed">{m.desc}</p>
            </div>
            <div className="text-xs font-bold text-primary dark:text-dark-primary pt-2">
              {m.price}
            </div>
          </div>
        ))}
      </div>

      {/* Order Tracker Simulation */}
      <div className="bg-white dark:bg-dark-card p-8 rounded-3xl max-w-xl mx-auto space-y-4 border border-light-border dark:border-dark-border shadow-sm">
        <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white text-center">
          {t('tracking_card')}
        </h3>
        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary text-center opacity-85">
          {t('delivery_tracker_sub')}
        </p>
        <div className="flex gap-2 max-w-sm mx-auto">
          <input 
            type="text" 
            placeholder={t('delivery_tracker_placeholder')}
            className="flex-1 px-4 py-2.5 rounded-lg text-xs bg-light-bg text-light-text-main focus:ring-1 focus:ring-primary border border-light-border dark:border-dark-border dark:bg-dark-bg dark:text-white focus:outline-none"
          />
          <button 
            onClick={() => alert("Tracking simulation: Order in preparation at the central warehouse.")}
            className="bg-primary dark:bg-dark-primary text-white px-5 rounded-lg font-bold text-xs active:scale-95 transition-all shadow-md"
          >
            {t('delivery_track_btn')}
          </button>
        </div>
      </div>

      {/* FAQ Accordions */}
      <div className="max-w-2xl mx-auto space-y-3">
        <h3 className="font-manrope font-bold text-xl text-light-text-main dark:text-white text-center mb-6">{t('delivery_faq_title')}</h3>
        {faqs.map((faq, idx) => (
          <div key={idx} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
            <button 
              onClick={() => toggleFaq(idx)}
              className="w-full p-4 text-left font-bold text-xs md:text-sm text-light-text-main dark:text-white flex justify-between items-center bg-light-bg dark:bg-dark-card"
            >
              <span>{faq.q}</span>
              <span className={`material-symbols-outlined transition-transform duration-300 text-sm ${
                openFaq === idx ? 'rotate-180' : ''
              }`}>
                keyboard_arrow_down
              </span>
            </button>
            <div className={`transition-all duration-300 ${
              openFaq === idx ? 'p-4 max-h-40 border-t border-light-border dark:border-dark-border opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
            }`}>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                {faq.a}
              </p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}


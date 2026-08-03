import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Profile() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "Madina Karimova",
    email: "madina.karimova@gmail.com",
    phone: "+998 90 123-45-67",
    address: "24 Navoi Avenue, Tashkent"
  });

  const orders = [
    { num: "#AZ-90412", date: "July 28, 2026", status: "In Transit", total: "$1,890.00", items: "Nordic Velvet Azure Sofa x1" },
    { num: "#AZ-88301", date: "June 12, 2026", status: "Delivered", total: "$499.00", items: "Nordic Comfort Armchair x1" }
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-8">
      
      {/* Header Profile Dashboard */}
      <section className="bg-white dark:bg-dark-card p-6 md:p-8 rounded-2xl border border-light-border dark:border-dark-border flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-primary overflow-hidden bg-slate-200">
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80" 
                alt={user.name} 
                className="w-full h-full object-cover" 
              />
            </div>
            <div className="absolute bottom-0 right-0 w-4.5 h-4.5 bg-green-500 border-2 border-white dark:border-dark-card rounded-full" />
          </div>
          <div className="space-y-1 text-center md:text-left">
            <h2 className="font-manrope font-bold text-xl text-light-text-main dark:text-white">{user.name}</h2>
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary dark:text-dark-primary text-[10px] font-bold uppercase tracking-wider">
              {t('premium_member')}
            </span>
          </div>
        </div>

        <div className="flex gap-4">
          <Link 
            to="/addresses"
            className="px-4 py-2 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-xs font-bold rounded-lg text-light-text-main dark:text-white active:scale-95 transition-all"
          >
            {t('address_title')}
          </Link>
          <button 
            onClick={() => alert("Personal discount code is DAFNA15. Apply at checkout for 15% off!")}
            className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg active:scale-95 transition-all shadow-md"
          >
            {t('get_promo')}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form Update Details */}
        <section className="lg:col-span-4 bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
          <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white pb-3 border-b border-light-border/60 dark:border-dark-border/40">
            {t('personal_info')}
          </h3>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('full_name')}</label>
              <input 
                type="text" 
                value={user.name}
                onChange={(e) => setUser({...user, name: e.target.value})}
                className="w-full p-2.5 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('email_field')}</label>
              <input 
                type="email" 
                value={user.email}
                onChange={(e) => setUser({...user, email: e.target.value})}
                className="w-full p-2.5 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('phone_field')}</label>
              <input 
                type="text" 
                value={user.phone}
                onChange={(e) => setUser({...user, phone: e.target.value})}
                className="w-full p-2.5 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          
          <button 
            onClick={() => alert("Personal details saved successfully!")}
            className="w-full bg-primary text-white py-3 rounded-lg font-bold text-xs active:scale-95 transition-all shadow-md"
          >
            {t('save_changes')}
          </button>
        </section>

        {/* Right Active Orders list */}
        <section className="lg:col-span-8 bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
          <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white pb-3 border-b border-light-border/60 dark:border-dark-border/40">
            {t('active_orders')}
          </h3>

          <div className="space-y-4">
            {orders.map((ord, idx) => (
              <div 
                key={idx} 
                className="p-4 rounded-xl border border-light-border dark:border-dark-border flex flex-col md:flex-row justify-between md:items-center gap-4 text-xs hover:border-primary transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-light-text-main dark:text-white">{ord.num}</span>
                    <span className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary">{ord.date}</span>
                  </div>
                  <p className="text-light-text-secondary dark:text-dark-text-secondary opacity-85">{ord.items}</p>
                </div>
                <div className="flex justify-between md:flex-col items-center md:items-end gap-2">
                  <span className="font-bold text-primary dark:text-dark-primary text-sm">{ord.total}</span>
                  <span className={`px-2.5 py-1 rounded-full font-bold text-[9px] uppercase tracking-wider ${
                    ord.status === 'Delivered' 
                      ? 'bg-green-100 dark:bg-green-950/20 text-green-700' 
                      : 'bg-primary/10 text-primary dark:text-dark-primary'
                  }`}>
                    {ord.status === 'Delivered' ? t('order_delivered') : t('order_transit')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

    </div>
  );
}

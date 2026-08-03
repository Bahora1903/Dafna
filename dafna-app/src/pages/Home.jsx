import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { mockProducts } from '../data/products';
import ProductCard from '../components/ProductCard';
import ShowcaseCarousel from '../components/ShowcaseCarousel';

export default function Home() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('blog');

  return (
    <div className="space-y-16 pb-16">
      
      {/* Premium Showcase Carousel Section */}
      <ShowcaseCarousel />

      {/* Promotional Grid of 4 Boxes */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Flash Sale */}
          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-6 flex flex-col justify-end text-white h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div 
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80')` }}
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            
            <div className="absolute top-4 left-4 z-10">
              <span className="bg-red-500 text-white px-2.5 py-1 rounded text-[9px] font-extrabold uppercase tracking-widest shadow-sm">
                {t('flash_sale')}
              </span>
            </div>
            
            <div className="relative z-10 space-y-1 text-left">
              <h3 className="font-manrope font-bold text-lg text-white">{t('hurry_buy')}</h3>
              <p className="text-[11px] text-slate-200/90 leading-relaxed line-clamp-2">{t('hurry_buy_sub')}</p>
              <button 
                onClick={() => navigate('/catalog')}
                className="mt-2 flex items-center gap-1.5 font-bold hover:gap-3 transition-all text-xs text-[#C8A97E]"
              >
                {t('shop_deals')} <span className="material-symbols-outlined text-sm">trending_flat</span>
              </button>
            </div>
          </div>

          {/* Card 2: New Arrivals */}
          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-6 flex flex-col justify-end text-white h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div 
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=600&q=80')` }}
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            
            <div className="relative z-10 space-y-1 text-left">
              <span className="text-[#C8A97E] text-[9px] font-extrabold uppercase tracking-widest block mb-1">{t('collections_badge')}</span>
              <h3 className="font-manrope font-bold text-lg text-white">{t('new_arrivals')}</h3>
              <p className="text-[11px] text-slate-200/90 leading-relaxed line-clamp-2">{t('new_arrivals_sub')}</p>
              <button 
                onClick={() => navigate('/catalog')}
                className="mt-2 flex items-center gap-1.5 font-bold hover:gap-3 transition-all text-xs text-[#C8A97E]"
              >
                {t('view_now')} <span className="material-symbols-outlined text-sm">trending_flat</span>
              </button>
            </div>
          </div>

          {/* Card 3: 10 Year Warranty */}
          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-6 flex flex-col justify-end text-white h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div 
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=600&q=80')` }}
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1 bg-[#C8A97E] text-black px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider shadow-sm">
              <span className="material-symbols-outlined text-[10px] font-bold">verified_user</span>
              {t('quality_badge')}
            </div>

            <div className="relative z-10 space-y-1 text-left">
              <h3 className="font-manrope font-bold text-lg text-white">{t('warranty_title')}</h3>
              <p className="text-[11px] text-slate-200/90 leading-relaxed line-clamp-2">{t('warranty_sub')}</p>
              <Link 
                to="/about"
                className="mt-2 inline-flex items-center gap-1.5 font-bold hover:gap-3 transition-all text-xs text-[#C8A97E]"
              >
                {t('read_story')} <span className="material-symbols-outlined text-sm">trending_flat</span>
              </Link>
            </div>
          </div>

          {/* Card 4: Kids Section */}
          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-6 flex flex-col justify-end text-white h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div 
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=600&q=80')` }}
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            
            <div className="relative z-10 space-y-1 text-left">
              <span className="text-[#C8A97E] text-[9px] font-extrabold uppercase tracking-widest block mb-1">{t('nursery_badge')}</span>
              <h3 className="font-manrope font-bold text-lg text-white">{t('kids_section')}</h3>
              <p className="text-[11px] text-slate-200/90 leading-relaxed line-clamp-2">{t('kids_section_sub')}</p>
              <button 
                onClick={() => navigate('/catalog')}
                className="mt-2 flex items-center gap-1.5 font-bold hover:gap-3 transition-all text-xs text-[#C8A97E]"
              >
                {t('shop_nursery')} <span className="material-symbols-outlined text-sm">trending_flat</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-16 border-t border-light-border/40 dark:border-dark-border/40">
        <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">
                {t('best_sellers')}
              </h2>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
                {t('best_sellers_sub')}
              </p>
            </div>
            <Link 
              to="/catalog"
              className="px-4 py-2 border border-light-border dark:border-dark-border hover:bg-light-border/40 dark:hover:bg-dark-border/45 rounded-lg text-xs font-bold transition-all text-light-text-main dark:text-white"
            >
              {t('browse_all')}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {mockProducts.slice(0, 8).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Interesting Reads Block */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop border-t border-light-border/40 dark:border-dark-border/40 pt-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">
            {t('interesting_title')}
          </h2>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-2">
            {t('interesting_sub')}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center border-b border-light-border dark:border-dark-border mb-8 max-w-xs mx-auto">
          {['blog', 'projects', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 ${
                activeTab === tab 
                  ? 'border-primary text-primary dark:text-dark-primary' 
                  : 'border-transparent text-light-text-secondary dark:text-dark-text-secondary opacity-70'
              }`}
            >
              {t(`${tab}_tab`)}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="transition-all duration-300">
          {activeTab === 'blog' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="group cursor-pointer space-y-3 bg-white dark:bg-dark-card p-4 rounded-2xl border border-light-border dark:border-dark-border shadow-sm hover:shadow-md transition-all">
                <div className="overflow-hidden rounded-xl aspect-video relative bg-slate-200">
                  <div 
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" 
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80')` }}
                  />
                </div>
                <span className="text-accent font-bold text-[10px] uppercase tracking-widest block">{t('blog_tag_1')}</span>
                <h4 className="font-manrope font-bold text-base group-hover:text-primary dark:group-hover:text-dark-primary transition-colors text-light-text-main dark:text-white leading-snug">
                  {t('blog_title_1')}
                </h4>
                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                  {t('blog_desc_1')}
                </p>
              </div>

              <div className="group cursor-pointer space-y-3 bg-white dark:bg-dark-card p-4 rounded-2xl border border-light-border dark:border-dark-border shadow-sm hover:shadow-md transition-all">
                <div className="overflow-hidden rounded-xl aspect-video relative bg-slate-200">
                  <div 
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" 
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80')` }}
                  />
                </div>
                <span className="text-accent font-bold text-[10px] uppercase tracking-widest block">{t('blog_tag_2')}</span>
                <h4 className="font-manrope font-bold text-base group-hover:text-primary dark:group-hover:text-dark-primary transition-colors text-light-text-main dark:text-white leading-snug">
                  {t('blog_title_2')}
                </h4>
                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                  {t('blog_desc_2')}
                </p>
              </div>

              <div className="group cursor-pointer space-y-3 bg-white dark:bg-dark-card p-4 rounded-2xl border border-light-border dark:border-dark-border shadow-sm hover:shadow-md transition-all">
                <div className="overflow-hidden rounded-xl aspect-video relative bg-slate-200">
                  <div 
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" 
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80')` }}
                  />
                </div>
                <span className="text-accent font-bold text-[10px] uppercase tracking-widest block">{t('blog_tag_3')}</span>
                <h4 className="font-manrope font-bold text-base group-hover:text-primary dark:group-hover:text-dark-primary transition-colors text-light-text-main dark:text-white leading-snug">
                  {t('blog_title_3')}
                </h4>
                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                  {t('blog_desc_3')}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="relative rounded-2xl overflow-hidden h-80 group shadow-md border border-light-border dark:border-dark-border">
                <div 
                  className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500" 
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10 flex flex-col justify-end p-8 text-white z-10">
                  <h4 className="font-manrope font-bold text-xl text-white">{t('project_title_1')}</h4>
                  <p className="text-xs text-slate-200 mt-1">{t('project_desc_1')}</p>
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden h-80 group shadow-md border border-light-border dark:border-dark-border">
                <div 
                  className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500" 
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10 flex flex-col justify-end p-8 text-white z-10">
                  <h4 className="font-manrope font-bold text-xl text-white">{t('project_title_2')}</h4>
                  <p className="text-xs text-slate-200 mt-1">{t('project_desc_2')}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { nameKey: "review_name_1", textKey: "review_text_1", initials: "MK" },
                { nameKey: "review_name_2", textKey: "review_text_2", initials: "SA" },
                { nameKey: "review_name_3", textKey: "review_text_3", initials: "EP" }
              ].map((rev, idx) => (
                <div key={idx} className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-light-border dark:border-dark-border flex flex-col justify-between">
                  <div>
                    <div className="flex text-yellow-500 mb-4">
                      {Array(5).fill(0).map((_, i) => (
                        <span key={i} className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      ))}
                    </div>
                    <p className="text-xs md:text-sm text-light-text-secondary dark:text-dark-text-secondary italic leading-relaxed mb-6">
                      "{t(rev.textKey)}"
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center font-bold text-xs">
                      {rev.initials}
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-light-text-main dark:text-white">{t(rev.nameKey)}</h5>
                      <span className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary">{t('verified_buyer')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop">
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-8 md:p-12 text-center space-y-6 relative overflow-hidden shadow-sm">
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <h2 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">{t('subscribe_title')}</h2>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
              {t('subscribe_sub')}
            </p>
            <form onSubmit={e => e.preventDefault()} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder={t('email_placeholder')}
                className="flex-1 px-5 py-3 rounded-lg text-xs bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white border border-light-border dark:border-dark-border focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <button className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-lg text-xs transition-all active:scale-95 shadow-md">
                {t('subscribe_btn')}
              </button>
            </form>
          </div>
        </div>
      </section>

    </div>
  );
}

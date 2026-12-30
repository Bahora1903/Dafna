import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { catalogApi, commerceApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import ShowcaseCarousel from '../components/ShowcaseCarousel';

export default function Home() {
  const { currentLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('blog');
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [email, setEmail] = useState('');
  const [submittingSub, setSubmittingSub] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    catalogApi
      .products({ best_sellers: true, limit: 8, lang: currentLang })
      .then((res) => {
        if (active) setBestSellers(res.items || []);
      })
      .catch((err) => {
        if (active) setLoadError(err.message || t('err_load_best_sellers'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentLang, t]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmittingSub(true);
    try {
      await commerceApi.subscribeNewsletter(email.trim());
      showToast(t('newsletter_success'), 'success');
      setEmail('');
    } catch (err) {
      showToast(err.message || t('err_subscribe'), 'error');
    } finally {
      setSubmittingSub(false);
    }
  };

  return (
    <div className="space-y-12 md:space-y-16 pb-12 md:pb-16">
      <ShowcaseCarousel />

      {/* Promotional Grid */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-5 sm:p-6 flex flex-col justify-end text-white h-[280px] sm:h-[320px] lg:h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('/images/hero_slide_1.jpg')` }}
            />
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

          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-5 sm:p-6 flex flex-col justify-end text-white h-[280px] sm:h-[320px] lg:h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('/images/hero_slide_2.jpg')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            <div className="relative z-10 space-y-1 text-left">
              <span className="text-[#C8A97E] text-[9px] font-extrabold uppercase tracking-widest block mb-1">
                {t('collections_badge')}
              </span>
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

          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-5 sm:p-6 flex flex-col justify-end text-white h-[280px] sm:h-[320px] lg:h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('/images/hero_slide_3.jpg')` }}
            />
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

          <div className="group relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-dark-card border border-light-border dark:border-dark-border p-5 sm:p-6 flex flex-col justify-end text-white h-[280px] sm:h-[320px] lg:h-[350px] shadow-sm hover:shadow-lg transition-all duration-300">
            <div
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
              style={{ backgroundImage: `url('/images/kids_bookshelf.jpg')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
            <div className="relative z-10 space-y-1 text-left">
              <span className="text-[#C8A97E] text-[9px] font-extrabold uppercase tracking-widest block mb-1">
                {t('nursery_badge')}
              </span>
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

      {/* Best Sellers */}
      <section className="py-16 border-t border-light-border/40 dark:border-dark-border/40">
        <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop">
          <div className="flex flex-wrap justify-between items-end gap-4 mb-8 sm:mb-10">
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

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array(4)
                .fill(0)
                .map((_, i) => (
                  <div key={i} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl p-4 space-y-3">
                    <div className="aspect-square rounded-lg shimmer-bg" />
                    <div className="h-4 w-2/3 shimmer-bg rounded" />
                    <div className="h-3 w-1/2 shimmer-bg rounded" />
                  </div>
                ))}
            </div>
          ) : loadError ? (
            <div className="p-8 text-center rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold">
              {loadError}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interesting Reads */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop border-t border-light-border/40 dark:border-dark-border/40 pt-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">
            {t('interesting_title')}
          </h2>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-2">
            {t('interesting_sub')}
          </p>
        </div>

        <div className="flex justify-center border-b border-light-border dark:border-dark-border mb-8 max-w-md mx-auto overflow-x-auto custom-scroll-hide">
          {['blog', 'projects', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 pb-3 px-2 whitespace-nowrap text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 ${
                activeTab === tab
                  ? 'border-primary text-primary dark:text-dark-primary'
                  : 'border-transparent text-light-text-secondary dark:text-dark-text-secondary opacity-70'
              }`}
            >
              {t(`${tab}_tab`)}
            </button>
          ))}
        </div>

        {activeTab === 'blog' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="group cursor-pointer space-y-3 bg-white dark:bg-dark-card p-4 rounded-2xl border border-light-border dark:border-dark-border shadow-sm hover:shadow-md transition-all"
              >
                <div className="overflow-hidden rounded-xl aspect-video relative bg-slate-200">
                  <div
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                    style={{
                      backgroundImage: `url('${
                        idx === 1
                          ? '/images/leather_recliner.jpg'
                          : idx === 2
                          ? '/images/aiko_bedroom_vanity.jpg'
                          : '/images/italy_office_shelf.jpg'
                      }')`,
                    }}
                  />
                </div>
                <span className="text-accent font-bold text-[10px] uppercase tracking-widest block">
                  {t(`blog_tag_${idx}`)}
                </span>
                <h4 className="font-manrope font-bold text-base text-light-text-main dark:text-white leading-snug">
                  {t(`blog_title_${idx}`)}
                </h4>
                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                  {t(`blog_desc_${idx}`)}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map((idx) => (
              <div
                key={idx}
                className="relative rounded-2xl overflow-hidden h-80 group shadow-md border border-light-border dark:border-dark-border"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                  style={{
                    backgroundImage: `url('${
                      idx === 1 ? '/images/italy_outdoor_sofa.jpg' : '/images/promo_grid_office.jpg'
                    }')`,
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10 flex flex-col justify-end p-8 text-white z-10">
                  <h4 className="font-manrope font-bold text-xl text-white">{t(`project_title_${idx}`)}</h4>
                  <p className="text-xs text-slate-200 mt-1">{t(`project_desc_${idx}`)}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { nameKey: 'review_name_1', textKey: 'review_text_1', initials: 'MK' },
              { nameKey: 'review_name_2', textKey: 'review_text_2', initials: 'SA' },
              { nameKey: 'review_name_3', textKey: 'review_text_3', initials: 'EP' },
            ].map((rev, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-light-border dark:border-dark-border flex flex-col justify-between"
              >
                <div>
                  <div className="flex text-yellow-500 mb-4">
                    {Array(5)
                      .fill(0)
                      .map((_, i) => (
                        <span
                          key={i}
                          className="material-symbols-outlined text-sm"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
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
                    <h5 className="font-bold text-xs text-light-text-main dark:text-white">
                      {t(rev.nameKey)}
                    </h5>
                    <span className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary">
                      {t('verified_buyer')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop">
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-8 md:p-12 text-center space-y-6 relative overflow-hidden shadow-sm">
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <h2 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">
              {t('subscribe_title')}
            </h2>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
              {t('subscribe_sub')}
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-md mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('email_placeholder')}
                className="flex-1 px-5 py-3 rounded-lg text-xs bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white border border-light-border dark:border-dark-border focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingSub}
                className="bg-primary hover:bg-primary-hover disabled:bg-slate-400 text-white font-bold px-6 py-3 min-h-[44px] w-full sm:w-auto rounded-lg text-xs transition-all active:scale-95 shadow-md whitespace-nowrap"
              >
                {submittingSub ? '...' : t('subscribe_btn')}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

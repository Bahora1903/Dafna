import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
  const { t } = useLanguage();

  const values = [
    { title: t('about_val1_title'), desc: t('about_val1_desc'), icon: "architecture" },
    { title: t('about_val2_title'), desc: t('about_val2_desc'), icon: "chair" },
    { title: t('about_val3_title'), desc: t('about_val3_desc'), icon: "forest" }
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-16">
      
      {/* Hero section */}
      <section className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-xs uppercase font-extrabold text-primary dark:text-dark-primary tracking-widest">EST. 1995</span>
        <h1 className="font-manrope font-extrabold text-3xl md:text-5xl text-light-text-main dark:text-white leading-tight">
          {t('about_hero_title')}
        </h1>
        <p className="text-xs md:text-base text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
          {t('about_hero_sub')}
        </p>
      </section>

      {/* Production Facility Statistics */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {[
          { stat: "30+", label: t('about_stat_1') },
          { stat: "50,000+", label: t('about_stat_2') },
          { stat: "5+", label: t('about_stat_3') },
          { stat: "10 Years", label: t('about_stat_4') }
        ].map((item, idx) => (
          <div key={idx} className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border p-6 rounded-2xl shadow-sm">
            <span className="font-manrope font-extrabold text-2xl md:text-3xl text-primary dark:text-dark-primary block mb-1">
              {item.stat}
            </span>
            <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary font-bold">
              {item.label}
            </span>
          </div>
        ))}
      </section>

      {/* Centered history timeline nodes with images */}
      <section className="space-y-12 max-w-[1100px] mx-auto">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">
            {t('about_journey_title')}
          </h2>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
            {t('about_journey_sub')}
          </p>
        </div>

        <div className="space-y-16 relative pt-4">
          {/* Vertical central timeline line for desktop */}
          <div className="absolute left-1/2 -translate-x-1/2 top-4 bottom-4 w-0.5 bg-[#C8A97E]/30 hidden md:block" />

          {/* Timeline Node 1: 1995 */}
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 relative">
            {/* Left side: Text details */}
            <div className="w-full md:w-1/2 text-left md:text-right space-y-3 md:pr-8">
              <span className="text-[#C8A97E] font-manrope font-extrabold text-4xl md:text-5xl block">1995</span>
              <h4 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">
                {t('about_node1_title')}
              </h4>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                {t('about_node1_desc')}
              </p>
            </div>
            {/* Center dot */}
            <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#C8A97E] border-4 border-white dark:border-dark-bg z-10 hidden md:block" />
            {/* Right side: Photo card */}
            <div className="w-full md:w-1/2">
              <div className="overflow-hidden rounded-2xl aspect-[4/3] shadow-md border border-light-border dark:border-dark-border bg-slate-100 dark:bg-dark-card">
                <img 
                  src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80" 
                  alt="Dafna 1995" 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Timeline Node 2: 2005 */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-8 md:gap-16 relative">
            {/* Left side: Text details */}
            <div className="w-full md:w-1/2 text-left space-y-3 md:pl-8">
              <span className="text-[#C8A97E] font-manrope font-extrabold text-4xl md:text-5xl block">2005</span>
              <h4 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">
                {t('about_node2_title')}
              </h4>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                {t('about_node2_desc')}
              </p>
            </div>
            {/* Center dot */}
            <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#C8A97E] border-4 border-white dark:border-dark-bg z-10 hidden md:block" />
            {/* Right side: Photo card */}
            <div className="w-full md:w-1/2">
              <div className="overflow-hidden rounded-2xl aspect-[4/3] shadow-md border border-light-border dark:border-dark-border bg-slate-100 dark:bg-dark-card">
                <img 
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" 
                  alt="Dafna Modern Office Space 2005" 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Timeline Node 3: 2016 */}
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 relative">
            {/* Left side: Text details */}
            <div className="w-full md:w-1/2 text-left md:text-right space-y-3 md:pr-8">
              <span className="text-[#C8A97E] font-manrope font-extrabold text-4xl md:text-5xl block">2016</span>
              <h4 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">
                {t('about_node3_title')}
              </h4>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                {t('about_node3_desc')}
              </p>
            </div>
            {/* Center dot */}
            <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#C8A97E] border-4 border-white dark:border-dark-bg z-10 hidden md:block" />
            {/* Right side: Photo card */}
            <div className="w-full md:w-1/2">
              <div className="overflow-hidden rounded-2xl aspect-[4/3] shadow-md border border-light-border dark:border-dark-border bg-slate-100 dark:bg-dark-card">
                <img 
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80" 
                  alt="Dafna 2016" 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Timeline Node 4: 2026 */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-8 md:gap-16 relative">
            {/* Left side: Text details */}
            <div className="w-full md:w-1/2 text-left space-y-3 md:pl-8">
              <span className="text-[#C8A97E] font-manrope font-extrabold text-4xl md:text-5xl block">2026</span>
              <h4 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">
                {t('about_node4_title')}
              </h4>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                {t('about_node4_desc')}
              </p>
            </div>
            {/* Center dot */}
            <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#C8A97E] border-4 border-white dark:border-dark-bg z-10 hidden md:block" />
            {/* Right side: Photo card */}
            <div className="w-full md:w-1/2">
              <div className="overflow-hidden rounded-2xl aspect-[4/3] shadow-md border border-light-border dark:border-dark-border bg-slate-100 dark:bg-dark-card">
                <img 
                  src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=700&q=80" 
                  alt="Dafna 2026" 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Values Bento */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {values.map((v, i) => (
          <div key={i} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary dark:text-dark-primary mx-auto">
              <span className="material-symbols-outlined text-2xl">{v.icon}</span>
            </div>
            <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white">{v.title}</h3>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">{v.desc}</p>
          </div>
        ))}
      </section>

    </div>
  );
}

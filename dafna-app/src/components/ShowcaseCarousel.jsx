import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function ShowcaseCarousel() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const timerRef = useRef(null);

  const slides = [
    {
      id: 1,
      title: t('hero_title_1'),
      sub: t('hero_tag_1'),
      desc: t('hero_sub_1'),
      image: "/images/leather_recliner.jpg"
    },
    {
      id: 2,
      title: t('hero_title_2'),
      sub: t('hero_tag_2'),
      desc: t('hero_sub_2'),
      image: "/images/minimalist_sideboard.jpg"
    },
    {
      id: 3,
      title: t('hero_title_3'),
      sub: t('hero_tag_3'),
      desc: t('hero_sub_3'),
      image: "/images/nightstand_set.jpg"
    },
    {
      id: 4,
      title: t('hero_title_4'),
      sub: t('hero_tag_4'),
      desc: t('hero_sub_4'),
      image: "/images/showcase_carousel_4.jpg"
    }
  ];

  // Relaxed 6-second autoplay loop with reset
  useEffect(() => {
    if (isHovered) return;
    
    timerRef.current = setTimeout(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isHovered, currentSlide, slides.length]);

  const handleNext = () => {
    setCurrentSlide(prev => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  };

  // Mobile swipe support calculations
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }
  };

  // Keyboard navigation accessibility
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      handlePrev();
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-4 sm:py-6 md:py-8">
      <div 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onKeyDown={handleKeyDown}
        tabIndex="0"
        aria-roledescription="carousel"
        aria-label={t('carousel_label')}
        className="relative w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px] rounded-2xl sm:rounded-3xl overflow-hidden group shadow-xl border border-light-border/40 dark:border-dark-border/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
      >
        {/* Slides layers */}
        {slides.map((slide, idx) => {
          const isActive = currentSlide === idx;
          
          return (
            <div 
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full transition-all duration-[750ms] ease-in-out ${
                isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-95 pointer-events-none'
              }`}
            >
              {/* Ken burns backdrop image */}
              <div 
                className={`absolute inset-0 bg-cover bg-center transition-transform duration-[8000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
                style={{ backgroundImage: `url('${slide.image}')` }}
              />

              {/* Dark luxury gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent flex items-center px-6 md:px-16" />

              {/* Slide text contents */}
              <div className="absolute inset-y-0 left-0 flex items-center px-5 sm:px-10 md:px-16 z-20 max-w-xl text-left">
                <div className="space-y-3 sm:space-y-4 text-white">
                  
                  {/* Subtitle */}
                  <span 
                    className={`inline-block text-[#C8A97E] text-[10px] font-extrabold uppercase tracking-widest transition-all duration-700 transform ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
                    }`}
                  >
                    {slide.sub}
                  </span>

                  {/* Heading */}
                  <h2 
                    className={`font-manrope text-2xl sm:text-3xl md:text-5xl font-extrabold leading-tight text-white transition-all duration-700 delay-100 transform ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                  >
                    {slide.title}
                  </h2>

                  {/* Description */}
                  <p 
                    className={`text-xs md:text-sm text-slate-200/90 leading-relaxed font-medium transition-all duration-700 delay-200 transform ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                  >
                    {slide.desc}
                  </p>

                  {/* Actions buttons */}
                  <div 
                    className={`flex flex-wrap gap-2.5 sm:gap-3 pt-2 sm:pt-4 transition-all duration-700 delay-300 transform ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                  >
                    <button 
                      onClick={() => navigate('/catalog')}
                      className="bg-primary hover:bg-primary-hover text-white px-5 sm:px-6 py-2.5 rounded-lg font-bold text-xs shadow-md transition-all active:scale-95 hover:scale-105 whitespace-nowrap"
                    >
                      {t('buy_now')}
                    </button>
                    <Link 
                      to="/about"
                      className="border border-white/40 bg-white/10 hover:bg-white/20 text-white px-5 sm:px-6 py-2.5 rounded-lg font-bold text-xs transition-all hover:scale-105 whitespace-nowrap"
                    >
                      {t('browse_all')}
                    </Link>
                  </div>

                </div>
              </div>

            </div>
          );
        })}

        {/* Outlined glassmorphism chevron arrows */}
        <button 
          onClick={handlePrev}
          aria-label={t('prev_slide')}
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full border border-white/20 bg-white/10 dark:bg-black/20 backdrop-blur-md items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/20 active:scale-90"
        >
          <span className="material-symbols-outlined text-lg">chevron_left</span>
        </button>
        <button 
          onClick={handleNext}
          aria-label={t('next_slide')}
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full border border-white/20 bg-white/10 dark:bg-black/20 backdrop-blur-md items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/20 active:scale-90"
        >
          <span className="material-symbols-outlined text-lg">chevron_right</span>
        </button>

        {/* Small animated pagination dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={t('go_to_slide', { num: idx + 1 })}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentSlide === idx 
                  ? 'bg-[#C8A97E] w-6' 
                  : 'bg-white/40 w-2 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

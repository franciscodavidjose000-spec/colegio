import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Megaphone, Sparkles } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { getHomeBundle } from '../lib/homeBundleClient.ts';
import { SchoolEmblem } from './SchoolEmblem.tsx';

export interface PublicHeroSlide {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

const FALLBACK_SLIDE: PublicHeroSlide = {
  id: 0,
  title: 'Campus Principal — Complexo Escolar Nzala Nsenga',
  subtitle: 'Soyo, Província do Zaire, Angola',
  imageUrl: '/assets/aistudio/images__6__5b60e265.jpg',
  altText: 'Edifício principal do Complexo Escolar Nzala Nsenga em Soyo, Angola',
  sortOrder: 1,
};

export function HeroSlideshow({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { content } = useSiteContent();
  const [slides, setSlides] = useState<PublicHeroSlide[]>([FALLBACK_SLIDE]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;
    getHomeBundle()
      .then((bundle) => {
        if (active && bundle?.heroSlides && bundle.heroSlides.length > 0) {
          setSlides(bundle.heroSlides);
          setCurrentIndex(0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const intervalMs = Math.max(4000, Math.min(12000, Number(content.home.heroSlideIntervalMs) || 6000));

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs, isPaused]);

  const activeSlide = slides[currentIndex] || FALLBACK_SLIDE;

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative min-h-[78vh] sm:min-h-[84vh] flex items-center bg-navy-950 text-white overflow-hidden"
    >
      {/* Background Slideshow (pure GPU opacity & scale transition) */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <m.div
            key={activeSlide.imageUrl + activeSlide.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.72, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.9, ease: 'easeInOut' },
              scale: { duration: intervalMs / 1000 + 0.5, ease: 'easeOut' },
            }}
            className="absolute inset-0 will-change-[opacity,transform]"
          >
            <img
              src={activeSlide.imageUrl}
              alt={activeSlide.altText || activeSlide.title}
              loading={currentIndex === 0 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={currentIndex === 0 ? 'high' : 'auto'}
              className="w-full h-full object-cover object-center"
            />
          </m.div>
        </AnimatePresence>

        {/* High Contrast Readability Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/35" />
      </div>

      {/* Static Subtle Watermark Emblem (zero continuous animation cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex items-center justify-center absolute right-14 top-1/2 -translate-y-1/2 opacity-10"
      >
        <SchoolEmblem className="h-72 w-72" logoUrl={content.identity.logoUrl} />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-3xl space-y-6">
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.04 }}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wider uppercase text-orange-300"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-orange" />
            <span>
              {content.identity.locationLabel} · Ano Letivo {content.identity.academicYear}
            </span>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-3"
          >
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] text-white text-balance">
              {content.home.heroHeadline}
            </h1>
            <p className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-orange-400 tracking-tight">
              {content.home.heroSupportingHeadline}
            </p>
          </m.div>

          <m.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl"
          >
            {content.home.heroSubtitle}
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="pt-3 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => onNavigate('/sobre-cursos#instituicao')}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-bold tracking-wide text-white bg-navy-900/90 hover:bg-navy-800 border border-white/25 rounded-lg transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>CONHEÇA A NOSSA ESCOLA</span>
              <ArrowRight className="h-4 w-4 text-orange-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/comunicados')}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-bold tracking-wide text-navy-950 bg-white hover:bg-slate-100 rounded-lg transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Megaphone className="h-4 w-4 text-brand-orange" />
              <span>CONSULTE OS COMUNICADOS</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/contactos#matriculas')}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-bold tracking-wide text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg shadow-lg shadow-orange-950/30 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>FAÇA A SUA MATRÍCULA</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </m.div>

          {/* Active Slide Caption & Controls */}
          {slides.length > 0 && (
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/15 max-w-2xl">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{activeSlide.title}</p>
                {activeSlide.subtitle && (
                  <p className="text-xs text-slate-300 truncate">{activeSlide.subtitle}</p>
                )}
              </div>

              {slides.length > 1 && (
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        aria-label={`Ver slide ${idx + 1}: ${s.title}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === currentIndex
                            ? 'w-7 bg-brand-orange'
                            : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Fotografia anterior"
                      className="h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Próxima fotografia"
                      className="h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import {
  ArrowDownToLine,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pause,
  Play,
  Star,
  X,
} from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { getHomeBundle } from '../lib/homeBundleClient.ts';
import { SchoolImage } from './SchoolEmblem.tsx';
import { RevealBlock } from './MotionPrimitives.tsx';

export interface HomeAnnouncementItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  isFeatured: boolean;
  featuredImageUrl: string;
  pdfFileId: number | null;
  publishedAt: string;
  pdfOriginalName: string | null;
}

export function PublicationSlider({
  onNavigate,
  onCountLoaded,
}: {
  onNavigate: (path: string) => void;
  onCountLoaded?: (count: number) => void;
}) {
  const { content } = useSiteContent();
  const [items, setItems] = useState<HomeAnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedItem, setSelectedItem] = useState<HomeAnnouncementItem | null>(null);
  const [itemsPerView, setItemsPerView] = useState(3);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const updateView = () => {
      if (window.innerWidth < 640) setItemsPerView(1);
      else if (window.innerWidth < 1024) setItemsPerView(2);
      else setItemsPerView(3);
    };
    updateView();
    window.addEventListener('resize', updateView);
    return () => window.removeEventListener('resize', updateView);
  }, []);

  useEffect(() => {
    let active = true;
    getHomeBundle()
      .then((bundle) => {
        if (active && bundle?.homeAnnouncements) {
          setItems(bundle.homeAnnouncements);
          onCountLoaded?.(bundle.homeAnnouncements.length);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onCountLoaded]);

  const maxIndex = Math.max(0, items.length - itemsPerView);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(0);
    }
  }, [currentIndex, maxIndex]);

  const intervalMs = Math.max(
    4000,
    Math.min(10000, Number(content.home.publicationSliderIntervalMs) || 5000)
  );

  useEffect(() => {
    if (items.length <= itemsPerView || isPaused || selectedItem) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [items.length, itemsPerView, maxIndex, intervalMs, isPaused, selectedItem]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('pt-AO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
      } else {
        setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
      }
    }
    touchStartX.current = null;
  };

  return (
    <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-orange">
              Publicações Automáticas e Oficiais
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              Últimos Comunicados, Exames e Eventos
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {items.length > itemsPerView && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPaused((v) => !v)}
                  aria-label={isPaused ? 'Retomar rotação automática' : 'Pausar rotação automática'}
                  className="h-9 w-9 rounded-lg border border-slate-300 bg-white text-navy-900 hover:border-navy-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1))
                  }
                  aria-label="Publicação anterior"
                  className="h-9 w-9 rounded-lg border border-slate-300 bg-white text-navy-900 hover:border-navy-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1))
                  }
                  aria-label="Próxima publicação"
                  className="h-9 w-9 rounded-lg border border-slate-300 bg-white text-navy-900 hover:border-navy-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/comunicados')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-orange transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver todos os comunicados
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </RevealBlock>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 p-6 h-80 animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600">
            Ainda não existem publicações disponíveis para exibição na página inicial.
          </div>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative overflow-hidden"
          >
            <m.div
              animate={{ x: `-${(currentIndex * 100) / itemsPerView}%` }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="flex -mx-3"
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{ flex: `0 0 ${100 / itemsPerView}%` }}
                  className="px-3"
                >
                  <article
                    onClick={() => setSelectedItem(item)}
                    className="group h-full bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-brand-orange/60 hover:shadow-lg transition-all cursor-pointer"
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-navy-950 overflow-hidden">
                        <SchoolImage
                          src={item.featuredImageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          fallbackTitle={item.category}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-md bg-navy-950/85 backdrop-blur-sm text-[11px] font-semibold text-white">
                            {item.category}
                          </span>
                          {item.isFeatured && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-orange text-[11px] font-bold text-white">
                              <Star className="h-3 w-3" /> Destaque
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-6 space-y-2.5">
                        <time
                          className="block font-mono tabular-nums text-xs text-slate-500"
                          dateTime={item.publishedAt}
                        >
                          {formatDate(item.publishedAt)}
                        </time>
                        <h3 className="font-display text-lg font-bold text-navy-900 leading-snug group-hover:text-brand-orange transition-colors line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 group-hover:text-brand-orange transition-colors">
                        Abrir detalhes completos
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                      {item.pdfFileId && (
                        <a
                          href={`/api/files/${item.pdfFileId}?download=1`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-orange hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </a>
                      )}
                    </div>
                  </article>
                </div>
              ))}
            </m.div>

            {/* Pagination Indicators */}
            {maxIndex > 0 && (
              <div className="mt-7 flex items-center justify-center gap-2">
                {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Ir para página de publicações ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === currentIndex
                        ? 'w-7 bg-brand-orange'
                        : 'w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Publication Detail Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-pub-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 overflow-y-auto"
          onClick={() => setSelectedItem(null)}
        >
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-brand-orange">{selectedItem.category}</span>
                <span aria-hidden="true">·</span>
                <time className="font-mono tabular-nums">
                  {formatDate(selectedItem.publishedAt)}
                </time>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Fechar publicação"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-navy-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {selectedItem.featuredImageUrl && (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-[460px] flex items-center justify-center">
                  <img
                    src={selectedItem.featuredImageUrl}
                    alt={selectedItem.title}
                    className="w-full h-full max-h-[460px] object-contain bg-navy-950/5"
                  />
                </div>
              )}

              <h3
                id="home-pub-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-navy-900 leading-tight"
              >
                {selectedItem.title}
              </h3>

              <p className="text-base font-medium text-slate-700 leading-relaxed">
                {selectedItem.summary}
              </p>

              <div className="pt-4 border-t border-slate-200 space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedItem.content}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const slug = selectedItem.slug;
                    setSelectedItem(null);
                    onNavigate(`/comunicados?artigo=${encodeURIComponent(slug)}`);
                  }}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 hover:text-brand-orange cursor-pointer"
                >
                  Abrir na página de Comunicados
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {selectedItem.pdfFileId && (
                  <a
                    href={`/api/files/${selectedItem.pdfFileId}?download=1`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors"
                  >
                    <ArrowDownToLine className="h-4 w-4" />
                    <span>Descarregar PDF</span>
                  </a>
                )}
              </div>
            </div>
          </m.div>
        </div>
      )}
    </section>
  );
}

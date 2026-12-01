import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { getHomeBundle } from '../lib/homeBundleClient.ts';
import { SchoolImage } from './SchoolEmblem.tsx';
import { RevealBlock } from './MotionPrimitives.tsx';

export interface PublicGalleryPhoto {
  id: number;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export function PhotoGallerySection({
  onCountLoaded,
}: {
  onCountLoaded?: (count: number) => void;
}) {
  const [photos, setPhotos] = useState<PublicGalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    getHomeBundle()
      .then((bundle) => {
        if (active && bundle?.gallery) {
          setPhotos(bundle.gallery);
          onCountLoaded?.(bundle.gallery.length);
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

  const categories = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.category)));
    return ['Todas', ...unique];
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'Todas') return photos;
    return photos.filter((p) => p.category === selectedCategory);
  }, [photos, selectedCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filteredPhotos.length]);

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] ?? null : null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || filteredPhotos.length === 0) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % filteredPhotos.length
        );
      } else {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    }
    touchStartX.current = null;
  };

  return (
    <section id="galeria" className="py-16 sm:py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-orange">
              <Camera className="h-4 w-4" />
              <span>Galeria Oficial da Escola</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              Registos Reais do Nosso Campus, Atividades e Conquistas
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Clique em qualquer fotografia para ampliar, ler a legenda institucional e navegar pela galeria.
            </p>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-navy-900/40 hover:text-navy-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </RevealBlock>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-[4/3] rounded-2xl bg-slate-100 border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="p-10 rounded-2xl border border-slate-200 bg-slate-50 text-center text-sm text-slate-600">
            Nenhuma fotografia registada nesta categoria.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredPhotos.map((photo, index) => {
              const isFeatureTile = index === 0 || index === 2;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className={`group relative rounded-2xl overflow-hidden border border-slate-200 bg-navy-950 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange ${
                    isFeatureTile ? 'sm:col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
                  }`}
                >
                  <SchoolImage
                    src={photo.imageUrl}
                    alt={photo.altText || photo.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    fallbackTitle={photo.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                  <div className="absolute top-3 right-3 h-8 w-8 rounded-lg bg-navy-950/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="h-4 w-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-1">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-orange-300">
                      {photo.category}
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug line-clamp-1">
                      {photo.title}
                    </h3>
                    {photo.caption && (
                      <p className="text-xs text-slate-200/90 line-clamp-2">{photo.caption}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            onClick={() => setLightboxIndex(null)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 bg-navy-950/95 flex flex-col justify-between p-4 sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between text-white max-w-6xl w-full mx-auto"
            >
              <div className="space-y-0.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                  {activePhoto.category} ·{' '}
                  <span className="font-mono tabular-nums">
                    {lightboxIndex + 1} / {filteredPhotos.length}
                  </span>
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold">
                  {activePhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Fechar galeria"
                className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-4"
            >
              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                    )
                  }
                  aria-label="Fotografia anterior"
                  className="absolute left-2 sm:left-4 z-10 h-11 w-11 rounded-full bg-navy-900/80 hover:bg-brand-orange text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <m.img
                key={activePhoto.id}
                initial={{ opacity: 0.4, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                src={activePhoto.imageUrl}
                alt={activePhoto.altText || activePhoto.title}
                className="max-h-[72vh] max-w-full rounded-xl object-contain shadow-2xl"
              />

              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                  }
                  aria-label="Próxima fotografia"
                  className="absolute right-2 sm:right-4 z-10 h-11 w-11 rounded-full bg-navy-900/80 hover:bg-brand-orange text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full mx-auto text-center text-sm text-slate-200"
            >
              {activePhoto.caption}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}

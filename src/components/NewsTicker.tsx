import { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { getHomeBundle } from '../lib/homeBundleClient.ts';

export interface PublicTickerItem {
  id: number;
  message: string;
  category: string;
  linkUrl: string;
  priority: number;
}

export function NewsTicker({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { content } = useSiteContent();
  const [items, setItems] = useState<PublicTickerItem[]>([]);

  useEffect(() => {
    let active = true;
    getHomeBundle()
      .then((bundle) => {
        if (active && bundle?.ticker) {
          setItems(bundle.ticker);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!content.home.tickerEnabled || items.length === 0) {
    return null;
  }

  const durationSeconds = Math.max(15, Math.min(90, Number(content.home.tickerSpeedSeconds) || 34));
  const repeatedItems = [...items, ...items];

  return (
    <div
      className="ticker-container relative bg-navy-900 text-white border-b border-navy-800 overflow-hidden select-none"
      role="region"
      aria-label="Avisos e atualizações em destaque"
    >
      <div className="max-w-7xl mx-auto flex items-stretch">
        <div className="relative z-10 bg-brand-orange px-3 sm:px-4 py-2 flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider shrink-0 shadow-md">
          <BellRing className="h-3.5 w-3.5 shrink-0" />
          <span>Destaques</span>
        </div>

        <div className="relative flex-1 overflow-hidden py-2">
          <div
            className="ticker-track items-center gap-8 text-xs sm:text-sm"
            style={{ ['--ticker-duration' as string]: `${durationSeconds}s` }}
          >
            {repeatedItems.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => onNavigate(item.linkUrl || '/comunicados')}
                className="inline-flex items-center gap-3 whitespace-nowrap text-slate-100 hover:text-orange-300 transition-colors cursor-pointer px-2"
              >
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-white/10 text-orange-300 border border-white/10">
                  {item.category}
                </span>
                <span className="font-medium">{item.message}</span>
                <span className="text-orange-400 font-bold" aria-hidden="true">
                  |
                </span>
              </button>
            ))}
          </div>

          {/* Edge fade masks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-navy-900 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-navy-900 to-transparent" />
        </div>
      </div>
    </div>
  );
}

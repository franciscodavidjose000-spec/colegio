import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getHomeBundle, invalidateClientHomeBundle } from '../lib/homeBundleClient.ts';
import { DEFAULT_SITE_CONTENT, type SiteContentData } from '../shared/defaultSiteContent.ts';

interface SiteContentContextValue {
  content: SiteContentData;
  loading: boolean;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  loading: false,
  refreshContent: async () => {},
});

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshContent = useCallback(async () => {
    try {
      invalidateClientHomeBundle();
      const res = await fetch('/api/public/site-content');
      if (res.ok) {
        const data = (await res.json()) as SiteContentData;
        setContent(data);
      }
    } catch {
      // Keep default fallback content on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getHomeBundle()
      .then((bundle) => {
        if (active && bundle?.siteContent) {
          setContent(bundle.siteContent);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteContentContext.Provider value={{ content, loading, refreshContent }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}

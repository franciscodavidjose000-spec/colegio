import type { SiteContentData } from '../shared/defaultSiteContent.ts';

export interface HomeBundlePayload {
  siteContent: SiteContentData;
  heroSlides: {
    id: number;
    title: string;
    subtitle: string;
    imageUrl: string;
    altText: string;
    sortOrder: number;
  }[];
  ticker: {
    id: number;
    message: string;
    category: string;
    linkUrl: string;
    priority: number;
  }[];
  homeAnnouncements: {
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
  }[];
  gallery: {
    id: number;
    title: string;
    caption: string;
    category: string;
    imageUrl: string;
    altText: string;
    sortOrder: number;
  }[];
}

let cachedBundle: HomeBundlePayload | null = null;
let cacheExpiresAt = 0;
let inFlightPromise: Promise<HomeBundlePayload | null> | null = null;

export function invalidateClientHomeBundle() {
  cachedBundle = null;
  cacheExpiresAt = 0;
}

export async function getHomeBundle(): Promise<HomeBundlePayload | null> {
  const now = Date.now();
  if (cachedBundle && cacheExpiresAt > now) {
    return cachedBundle;
  }
  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = fetch('/api/public/home-bundle')
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as HomeBundlePayload;
      cachedBundle = data;
      cacheExpiresAt = Date.now() + 30_000;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}

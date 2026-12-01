import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Images,
  Layers,
  Plus,
  Radio,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { GALLERY_CATEGORIES } from '../../shared/defaultSiteContent.ts';

type SubTab = 'slides' | 'ticker' | 'gallery';

interface HeroSlideRow {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  isActive: boolean;
}

interface TickerItemRow {
  id: number;
  message: string;
  category: string;
  linkUrl: string;
  priority: number;
  isActive: boolean;
}

interface GalleryPhotoRow {
  id: number;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  isActive: boolean;
}

interface MediaOption {
  id: number;
  originalName: string;
  mimeType: string;
}

const OFFICIAL_SCHOOL_IMAGES = [
  { label: 'Edifício Principal da Escola (Exterior)', url: '/assets/aistudio/images__6__5b60e265.jpg' },
  { label: 'Aula Prática de Eletricidade', url: '/assets/aistudio/images__7__fe34770f.jpg' },
  { label: 'Cartaz Exames Provinciais 6ª e 9ª Classe', url: '/assets/aistudio/images__8__448dfbb8.jpg' },
  { label: 'Cartaz Anúncio de Vagas para Professores', url: '/assets/aistudio/images__9__bf1f6f91.jpg' },
  { label: 'Programa Abertura Ano Lectivo (Soyo)', url: '/assets/aistudio/images__10__9f815dcb.jpg' },
  { label: 'Cerimónia de Graduação e Diplomas', url: '/assets/aistudio/images__11__db072415.jpg' },
  { label: 'Emblema Oficial — Placa Institucional', url: '/assets/aistudio/images__12__f058cf1c.jpg' },
  { label: 'Transporte Escolar Dedicado', url: '/src/assets/images/school_transport_service_1796126201291.jpg' },
];

export function VisualMediaManager() {
  const { getAuthHeaders } = useAuth();
  const [subTab, setSubTab] = useState<SubTab>('slides');
  const [slides, setSlides] = useState<HeroSlideRow[]>([]);
  const [tickerItems, setTickerItems] = useState<TickerItemRow[]>([]);
  const [gallery, setGallery] = useState<GalleryPhotoRow[]>([]);
  const [mediaImages, setMediaImages] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Slide form modal state
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState<number | null>(null);
  const [slideTitle, setSlideTitle] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideImageUrl, setSlideImageUrl] = useState('');
  const [slideAltText, setSlideAltText] = useState('');
  const [slideActive, setSlideActive] = useState(true);

  // Ticker form modal state
  const [tickerModalOpen, setTickerModalOpen] = useState(false);
  const [editingTickerId, setEditingTickerId] = useState<number | null>(null);
  const [tickerMessage, setTickerMessage] = useState('');
  const [tickerCategory, setTickerCategory] = useState('AVISO');
  const [tickerLinkUrl, setTickerLinkUrl] = useState('/comunicados');
  const [tickerPriority, setTickerPriority] = useState(50);
  const [tickerActive, setTickerActive] = useState(true);

  // Gallery form modal state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<number | null>(null);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [galleryImageUrl, setGalleryImageUrl] = useState('');
  const [galleryAltText, setGalleryAltText] = useState('');
  const [galleryActive, setGalleryActive] = useState(true);

  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const [slidesRes, tickerRes, galleryRes, mediaRes] = await Promise.all([
        fetch('/api/admin/hero-slides', { headers }),
        fetch('/api/admin/ticker', { headers }),
        fetch('/api/admin/gallery', { headers }),
        fetch('/api/admin/media', { headers }),
      ]);
      if (slidesRes.ok) {
        const data = await slidesRes.json();
        setSlides(Array.isArray(data) ? data : []);
      }
      if (tickerRes.ok) {
        const data = await tickerRes.json();
        setTickerItems(Array.isArray(data) ? data : []);
      }
      if (galleryRes.ok) {
        const data = await galleryRes.json();
        setGallery(Array.isArray(data) ? data : []);
      }
      if (mediaRes.ok) {
        const data = await mediaRes.json();
        if (Array.isArray(data)) {
          setMediaImages(data.filter((m: MediaOption) => m.mimeType.startsWith('image/')));
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados visuais.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleUploadImage = async (file: File, onSuccess: (url: string) => void) => {
    setUploading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', 'image');
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao carregar imagem.');
      setMediaImages((prev) => [data, ...prev]);
      onSuccess(`/api/files/${data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar imagem.');
    } finally {
      setUploading(false);
    }
  };

  // --- HERO SLIDES HANDLERS ---
  const openCreateSlide = () => {
    setEditingSlideId(null);
    setSlideTitle('');
    setSlideSubtitle('');
    setSlideImageUrl('');
    setSlideAltText('');
    setSlideActive(true);
    setSlideModalOpen(true);
  };

  const openEditSlide = (slide: HeroSlideRow) => {
    setEditingSlideId(slide.id);
    setSlideTitle(slide.title);
    setSlideSubtitle(slide.subtitle);
    setSlideImageUrl(slide.imageUrl);
    setSlideAltText(slide.altText);
    setSlideActive(slide.isActive);
    setSlideModalOpen(true);
  };

  const submitSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const url = editingSlideId
        ? `/api/admin/hero-slides/${editingSlideId}`
        : '/api/admin/hero-slides';
      const method = editingSlideId ? 'PUT' : 'POST';
      const payload = {
        title: slideTitle,
        subtitle: slideSubtitle,
        imageUrl: slideImageUrl,
        altText: slideAltText || slideTitle,
        sortOrder: editingSlideId
          ? slides.find((s) => s.id === editingSlideId)?.sortOrder ?? slides.length + 1
          : slides.length + 1,
        isActive: slideActive,
      };
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar slide.');
      setSlideModalOpen(false);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar slide.');
    } finally {
      setSaving(false);
    }
  };

  const toggleSlideActive = async (slide: HeroSlideRow) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/hero-slides/${slide.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !slide.isActive }),
      });
      if (res.ok) {
        setSlides((prev) =>
          prev.map((s) => (s.id === slide.id ? { ...s, isActive: !slide.isActive } : s))
        );
      }
    } catch {
      setError('Erro ao atualizar estado do slide.');
    }
  };

  const moveSlide = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= slides.length) return;
    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setSlides(reordered);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/hero-slides/reorder', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
      });
      if (res.ok) {
        const updated = await res.json();
        if (Array.isArray(updated)) setSlides(updated);
      }
    } catch {
      setError('Erro ao reordenar slides.');
    }
  };

  const deleteSlide = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/hero-slides/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        setSlides((prev) => prev.filter((s) => s.id !== id));
      }
    } catch {
      setError('Erro ao remover slide.');
    }
  };

  // --- TICKER HANDLERS ---
  const openCreateTicker = () => {
    setEditingTickerId(null);
    setTickerMessage('');
    setTickerCategory('AVISO');
    setTickerLinkUrl('/comunicados');
    setTickerPriority(50);
    setTickerActive(true);
    setTickerModalOpen(true);
  };

  const openEditTicker = (item: TickerItemRow) => {
    setEditingTickerId(item.id);
    setTickerMessage(item.message);
    setTickerCategory(item.category);
    setTickerLinkUrl(item.linkUrl);
    setTickerPriority(item.priority);
    setTickerActive(item.isActive);
    setTickerModalOpen(true);
  };

  const submitTicker = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const url = editingTickerId
        ? `/api/admin/ticker/${editingTickerId}`
        : '/api/admin/ticker';
      const method = editingTickerId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: tickerMessage,
          category: tickerCategory,
          linkUrl: tickerLinkUrl,
          priority: Number(tickerPriority) || 50,
          isActive: tickerActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar aviso da barra.');
      setTickerModalOpen(false);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar aviso.');
    } finally {
      setSaving(false);
    }
  };

  const toggleTickerActive = async (item: TickerItemRow) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/ticker/${item.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (res.ok) {
        setTickerItems((prev) =>
          prev.map((t) => (t.id === item.id ? { ...t, isActive: !item.isActive } : t))
        );
      }
    } catch {
      setError('Erro ao atualizar aviso.');
    }
  };

  const deleteTicker = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/ticker/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        setTickerItems((prev) => prev.filter((t) => t.id !== id));
      }
    } catch {
      setError('Erro ao remover aviso.');
    }
  };

  // --- GALLERY HANDLERS ---
  const openCreateGallery = () => {
    setEditingGalleryId(null);
    setGalleryTitle('');
    setGalleryCaption('');
    setGalleryCategory(GALLERY_CATEGORIES[0]);
    setGalleryImageUrl('');
    setGalleryAltText('');
    setGalleryActive(true);
    setGalleryModalOpen(true);
  };

  const openEditGallery = (photo: GalleryPhotoRow) => {
    setEditingGalleryId(photo.id);
    setGalleryTitle(photo.title);
    setGalleryCaption(photo.caption);
    setGalleryCategory(photo.category);
    setGalleryImageUrl(photo.imageUrl);
    setGalleryAltText(photo.altText);
    setGalleryActive(photo.isActive);
    setGalleryModalOpen(true);
  };

  const submitGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const url = editingGalleryId
        ? `/api/admin/gallery/${editingGalleryId}`
        : '/api/admin/gallery';
      const method = editingGalleryId ? 'PUT' : 'POST';
      const payload = {
        title: galleryTitle,
        caption: galleryCaption,
        category: galleryCategory,
        imageUrl: galleryImageUrl,
        altText: galleryAltText || galleryTitle,
        sortOrder: editingGalleryId
          ? gallery.find((g) => g.id === editingGalleryId)?.sortOrder ?? gallery.length + 1
          : gallery.length + 1,
        isActive: galleryActive,
      };
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar fotografia.');
      setGalleryModalOpen(false);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar fotografia.');
    } finally {
      setSaving(false);
    }
  };

  const toggleGalleryActive = async (photo: GalleryPhotoRow) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/gallery/${photo.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !photo.isActive }),
      });
      if (res.ok) {
        setGallery((prev) =>
          prev.map((g) => (g.id === photo.id ? { ...g, isActive: !photo.isActive } : g))
        );
      }
    } catch {
      setError('Erro ao atualizar visibilidade da fotografia.');
    }
  };

  const moveGallery = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= gallery.length) return;
    const reordered = [...gallery];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setGallery(reordered);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/gallery/reorder', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: reordered.map((g) => g.id) }),
      });
      if (res.ok) {
        const updated = await res.json();
        if (Array.isArray(updated)) setGallery(updated);
      }
    } catch {
      setError('Erro ao reordenar galeria.');
    }
  };

  const deleteGallery = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        setGallery((prev) => prev.filter((g) => g.id !== id));
      }
    } catch {
      setError('Erro ao remover fotografia.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Slideshow Hero, Barra de Notícias & Galeria
          </h2>
          <p className="text-sm text-slate-600">
            Controle as fotografias do slideshow inicial, os avisos deslizantes no topo e a galeria fotográfica oficial.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === 'slides') openCreateSlide();
            else if (subTab === 'ticker') openCreateTicker();
            else openCreateGallery();
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>
            {subTab === 'slides'
              ? 'Novo Slide Hero'
              : subTab === 'ticker'
                ? 'Novo Aviso Ticker'
                : 'Nova Fotografia'}
          </span>
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setSubTab('slides')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subTab === 'slides'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-brand-orange" />
          <span>Slideshow Hero ({slides.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('ticker')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subTab === 'ticker'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          <Radio className="h-3.5 w-3.5 text-brand-orange" />
          <span>Barra de Notícias ({tickerItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('gallery')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subTab === 'gallery'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          <Images className="h-3.5 w-3.5 text-brand-orange" />
          <span>Galeria Fotográfica ({gallery.length})</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
          A carregar conteúdos visuais...
        </div>
      ) : (
        <>
          {/* TAB 1: HERO SLIDES */}
          {subTab === 'slides' && (
            <div className="space-y-3">
              {slides.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  Nenhum slide configurado. Adicione o primeiro slide acima.
                </div>
              ) : (
                slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={slide.imageUrl}
                        alt={slide.altText || slide.title}
                        className="h-16 w-24 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-bold text-slate-400">
                            #{idx + 1}
                          </span>
                          <p className="font-semibold text-sm text-navy-900 truncate">
                            {slide.title}
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {slide.subtitle || 'Sem subtítulo'}
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 truncate mt-1">
                          {slide.imageUrl}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void moveSlide(idx, -1)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-navy-900 disabled:opacity-35 cursor-pointer"
                        title="Mover para cima"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === slides.length - 1}
                        onClick={() => void moveSlide(idx, 1)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-navy-900 disabled:opacity-35 cursor-pointer"
                        title="Mover para baixo"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleSlideActive(slide)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          slide.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-50 text-slate-500'
                        }`}
                      >
                        {slide.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        <span>{slide.isActive ? 'Ativo' : 'Oculto'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditSlide(slide)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:text-navy-900 cursor-pointer"
                        title="Editar"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteSlide(slide.id)}
                        className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: NEWS TICKER */}
          {subTab === 'ticker' && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Categoria</th>
                    <th className="px-5 py-3.5">Mensagem Deslizante</th>
                    <th className="px-5 py-3.5">Prioridade</th>
                    <th className="px-5 py-3.5">Estado</th>
                    <th className="px-5 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickerItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy-900 text-white">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 max-w-md">
                        <p className="font-medium text-navy-900 line-clamp-1">{item.message}</p>
                        <p className="text-[11px] font-mono text-slate-400">{item.linkUrl}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        {item.priority}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void toggleTickerActive(item)}
                          className={`text-xs font-semibold underline underline-offset-2 cursor-pointer ${
                            item.isActive ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {item.isActive ? 'Ativo' : 'Oculto'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditTicker(item)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:text-navy-900 cursor-pointer"
                            title="Editar"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteTicker(item.id)}
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: PHOTO GALLERY */}
          {subTab === 'gallery' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gallery.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                    <img
                      src={photo.imageUrl}
                      alt={photo.altText || photo.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded bg-navy-950/85 text-white">
                      {photo.category}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-navy-900">{photo.title}</p>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1">{photo.caption}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => void moveGallery(idx, -1)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-35 cursor-pointer"
                          title="Subir na ordem"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => void moveGallery(idx, 1)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-35 cursor-pointer"
                          title="Descer na ordem"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void toggleGalleryActive(photo)}
                          className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                            photo.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-50 text-slate-500'
                          }`}
                        >
                          {photo.isActive ? 'Visível' : 'Oculta'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditGallery(photo)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:text-navy-900 cursor-pointer"
                          title="Editar"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteGallery(photo.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* MODAL: HERO SLIDE */}
      {slideModalOpen && (
        <ModalShell
          title={editingSlideId ? 'Editar Slide Hero' : 'Novo Slide Hero'}
          onClose={() => setSlideModalOpen(false)}
        >
          <form onSubmit={submitSlide} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Título / Legenda do Slide *
              </label>
              <input
                type="text"
                required
                value={slideTitle}
                onChange={(e) => setSlideTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Subtítulo Descritivo
              </label>
              <input
                type="text"
                value={slideSubtitle}
                onChange={(e) => setSlideSubtitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <ImageSourceField
              label="Imagem do Slide *"
              value={slideImageUrl}
              onChange={setSlideImageUrl}
              mediaImages={mediaImages}
              uploading={uploading}
              onUpload={(file) => void handleUploadImage(file, setSlideImageUrl)}
            />
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Texto Alternativo (Acessibilidade & SEO)
              </label>
              <input
                type="text"
                value={slideAltText}
                onChange={(e) => setSlideAltText(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={slideActive}
                onChange={(e) => setSlideActive(e.target.checked)}
              />
              <span>Slide ativo na página inicial</span>
            </label>
            <ModalFooter saving={saving} onCancel={() => setSlideModalOpen(false)} />
          </form>
        </ModalShell>
      )}

      {/* MODAL: TICKER */}
      {tickerModalOpen && (
        <ModalShell
          title={editingTickerId ? 'Editar Aviso da Barra' : 'Novo Aviso na Barra de Notícias'}
          onClose={() => setTickerModalOpen(false)}
        >
          <form onSubmit={submitTicker} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Mensagem Deslizante *
              </label>
              <textarea
                rows={2}
                required
                value={tickerMessage}
                onChange={(e) => setTickerMessage(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Etiqueta / Categoria
                </label>
                <input
                  type="text"
                  required
                  value={tickerCategory}
                  onChange={(e) => setTickerCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Ligação (Rota)
                </label>
                <input
                  type="text"
                  value={tickerLinkUrl}
                  onChange={(e) => setTickerLinkUrl(e.target.value)}
                  placeholder="/comunicados"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Prioridade (0–999)
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={tickerPriority}
                  onChange={(e) => setTickerPriority(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={tickerActive}
                onChange={(e) => setTickerActive(e.target.checked)}
              />
              <span>Aviso ativo na barra de notícias</span>
            </label>
            <ModalFooter saving={saving} onCancel={() => setTickerModalOpen(false)} />
          </form>
        </ModalShell>
      )}

      {/* MODAL: GALLERY PHOTO */}
      {galleryModalOpen && (
        <ModalShell
          title={editingGalleryId ? 'Editar Fotografia' : 'Adicionar Fotografia à Galeria'}
          onClose={() => setGalleryModalOpen(false)}
        >
          <form onSubmit={submitGallery} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={galleryTitle}
                  onChange={(e) => setGalleryTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Categoria
                </label>
                <select
                  value={galleryCategory}
                  onChange={(e) => setGalleryCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Legenda Descritiva
              </label>
              <textarea
                rows={2}
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <ImageSourceField
              label="Fotografia *"
              value={galleryImageUrl}
              onChange={setGalleryImageUrl}
              mediaImages={mediaImages}
              uploading={uploading}
              onUpload={(file) => void handleUploadImage(file, setGalleryImageUrl)}
            />
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Texto Alternativo (SEO)
              </label>
              <input
                type="text"
                value={galleryAltText}
                onChange={(e) => setGalleryAltText(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={galleryActive}
                onChange={(e) => setGalleryActive(e.target.checked)}
              />
              <span>Visível na galeria pública</span>
            </label>
            <ModalFooter saving={saving} onCancel={() => setGalleryModalOpen(false)} />
          </form>
        </ModalShell>
      )}
    </div>
  );
}

function ImageSourceField({
  label,
  value,
  onChange,
  mediaImages,
  uploading,
  onUpload,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  mediaImages: MediaOption[];
  uploading: boolean;
  onUpload: (file: File) => void;
}) {
  return (
    <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <label className="block text-xs font-semibold text-navy-900">{label}</label>
      <input
        type="text"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/assets/aistudio/... ou /api/files/..."
        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
        >
          <option value="">Escolher imagem oficial da escola...</option>
          {OFFICIAL_SCHOOL_IMAGES.map((img) => (
            <option key={img.url} value={img.url}>
              {img.label}
            </option>
          ))}
        </select>

        {mediaImages.length > 0 && (
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="">Escolher imagem carregada...</option>
            {mediaImages.map((m) => (
              <option key={m.id} value={`/api/files/${m.id}`}>
                {m.originalName}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 cursor-pointer hover:text-brand-orange">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'A carregar...' : 'Carregar nova fotografia'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
            }}
          />
        </label>
        {value && (
          <img
            src={value}
            alt="Pré-visualização"
            className="h-12 w-16 rounded border border-slate-200 object-cover bg-white"
          />
        )}
      </div>
    </div>
  );
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-navy-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function ModalFooter({
  saving,
  onCancel,
}: {
  saving: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={saving}
        className="px-5 py-2 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer disabled:opacity-60"
      >
        {saving ? 'A guardar...' : 'Guardar'}
      </button>
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, FileText, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { ANNOUNCEMENT_CATEGORIES } from '../../shared/defaultSiteContent.ts';

interface AdminAnnouncement {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  status: 'draft' | 'published';
  isFeatured: boolean;
  showOnHome: boolean;
  featuredImageUrl: string;
  pdfFileId: number | null;
  publishedAt: string;
  authorEmail: string;
  pdfOriginalName: string | null;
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

export function AnnouncementsManager({
  openNewOnMount = false,
}: {
  openNewOnMount?: boolean;
}) {
  const { getAuthHeaders } = useAuth();
  const [items, setItems] = useState<AdminAnnouncement[]>([]);
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(openNewOnMount);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<string>(ANNOUNCEMENT_CATEGORIES[0]);
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [isFeatured, setIsFeatured] = useState(false);
  const [showOnHome, setShowOnHome] = useState(true);
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [pdfFileId, setPdfFileId] = useState<number | null>(null);
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [saving, setSaving] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const [annRes, mediaRes] = await Promise.all([
        fetch('/api/admin/announcements', { headers }),
        fetch('/api/admin/media', { headers }),
      ]);
      if (!annRes.ok) throw new Error('Falha ao carregar comunicados.');
      const annData = await annRes.json();
      setItems(Array.isArray(annData) ? annData : []);
      if (mediaRes.ok) {
        const mediaData = await mediaRes.json();
        setMedia(Array.isArray(mediaData) ? mediaData : []);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setContent('');
    setCategory(ANNOUNCEMENT_CATEGORIES[0]);
    setStatus('published');
    setIsFeatured(false);
    setShowOnHome(true);
    setFeaturedImageUrl('');
    setPdfFileId(null);
    setPublishedAt(new Date().toISOString().slice(0, 16));
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (item: AdminAnnouncement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setContent(item.content);
    setCategory(item.category);
    setStatus(item.status);
    setIsFeatured(item.isFeatured);
    setShowOnHome(item.showOnHome ?? true);
    setFeaturedImageUrl(item.featuredImageUrl);
    setPdfFileId(item.pdfFileId);
    setPublishedAt(new Date(item.publishedAt).toISOString().slice(0, 16));
    setFormOpen(true);
  };

  const handleQuickUpload = async (
    file: File,
    target: 'image' | 'pdf'
  ) => {
    setUploadingFile(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', target === 'pdf' ? 'document' : 'image');
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao carregar ficheiro.');
      setMedia((prev) => [data, ...prev]);
      if (target === 'pdf') {
        setPdfFileId(data.id);
      } else {
        setFeaturedImageUrl(`/api/files/${data.id}`);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro no upload.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const payload = {
        title,
        summary,
        content,
        category,
        status,
        isFeatured,
        showOnHome,
        featuredImageUrl,
        pdfFileId,
        publishedAt: new Date(publishedAt).toISOString(),
      };
      const url = editingId
        ? `/api/admin/announcements/${editingId}`
        : '/api/admin/announcements';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar comunicado.');
      setFormOpen(false);
      resetForm();
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Erro ao eliminar.');
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao eliminar.');
    }
  };

  const handleToggleStatus = async (item: AdminAnnouncement) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/announcements/${item.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((x) => (x.id === item.id ? { ...x, status: nextStatus } : x))
        );
      }
    } catch {
      setError('Erro ao alterar estado de publicação.');
    }
  };

  const handleToggleShowOnHome = async (item: AdminAnnouncement) => {
    const nextVal = !(item.showOnHome ?? true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/announcements/${item.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ showOnHome: nextVal }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((x) => (x.id === item.id ? { ...x, showOnHome: nextVal } : x))
        );
      }
    } catch {
      setError('Erro ao alterar exibição no slider inicial.');
    }
  };

  const filtered = items.filter((item) =>
    statusFilter === 'all' ? true : item.status === statusFilter
  );

  const pdfOptions = media.filter((m) => m.mimeType === 'application/pdf');
  const imageOptions = media.filter((m) => m.mimeType.startsWith('image/'));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Comunicados, Notícias e Avisos
          </h2>
          <p className="text-sm text-slate-600">
            Publique comunicados oficiais, calendários e documentos PDF visíveis no portal público.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Comunicado</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Segmented Status Filter */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {[
          { key: 'all', label: `Todos (${items.length})` },
          {
            key: 'published',
            label: `Publicados (${items.filter((i) => i.status === 'published').length})`,
          },
          {
            key: 'draft',
            label: `Rascunhos (${items.filter((i) => i.status === 'draft').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key as 'all' | 'published' | 'draft')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              statusFilter === tab.key
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
          A carregar comunicados...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">Nenhum comunicado encontrado neste filtro.</p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-navy-900 rounded-lg cursor-pointer"
          >
            Criar primeiro comunicado
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">Título e Categoria</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5">Slider Home</th>
                <th className="px-5 py-3.5">Data</th>
                <th className="px-5 py-3.5">Anexo</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 max-w-md">
                    <div className="flex items-center gap-2">
                      {item.isFeatured && (
                        <Star className="h-3.5 w-3.5 text-brand-orange shrink-0" />
                      )}
                      <span className="font-semibold text-navy-900 line-clamp-1">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{item.category}</p>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(item)}
                      className={`text-xs font-semibold underline underline-offset-2 cursor-pointer ${
                        item.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.status === 'published' ? 'Publicado' : 'Rascunho'}
                    </button>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleToggleShowOnHome(item)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                        item.showOnHome ?? true
                          ? 'bg-orange-50 text-brand-orange border-orange-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200'
                      }`}
                    >
                      {item.showOnHome ?? true ? 'Na Home' : 'Oculto'}
                    </button>
                  </td>
                  <td className="px-5 py-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                    {new Date(item.publishedAt).toLocaleDateString('pt-AO')}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                    {item.pdfFileId ? (
                      <span className="inline-flex items-center gap-1 text-navy-900 font-medium">
                        <FileText className="h-3.5 w-3.5 text-brand-orange" />
                        PDF
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:text-navy-900 hover:border-slate-300 cursor-pointer"
                        title="Editar"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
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

      {/* Create / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900">
                {editingId ? 'Editar Comunicado' : 'Novo Comunicado'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-navy-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Título do Comunicado *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Categoria
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {ANNOUNCEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Estado
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="published">Publicado</option>
                    <option value="draft">Rascunho</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Data de Publicação
                  </label>
                  <input
                    type="datetime-local"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Resumo Breve *
                </label>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Conteúdo Completo *
                </label>
                <textarea
                  rows={6}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              {/* Image Picker + Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Imagem de Capa (URL, Oficial ou Média)
                  </label>
                  <input
                    type="text"
                    value={featuredImageUrl}
                    onChange={(e) => setFeaturedImageUrl(e.target.value)}
                    placeholder="/assets/aistudio/... ou /api/files/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 mb-2 font-mono"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setFeaturedImageUrl(e.target.value);
                    }}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 mb-2"
                  >
                    <option value="">Selecionar imagem oficial da escola...</option>
                    {OFFICIAL_SCHOOL_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  {imageOptions.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setFeaturedImageUrl(e.target.value);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 mb-2"
                    >
                      <option value="">Selecionar imagem carregada...</option>
                      {imageOptions.map((img) => (
                        <option key={img.id} value={`/api/files/${img.id}`}>
                          {img.originalName}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 cursor-pointer hover:text-brand-orange">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingFile ? 'A carregar...' : 'Carregar nova imagem'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleQuickUpload(f, 'image');
                        }}
                      />
                    </label>
                    {featuredImageUrl && (
                      <img
                        src={featuredImageUrl}
                        alt="Capa"
                        className="h-10 w-14 rounded border border-slate-200 object-cover"
                      />
                    )}
                  </div>
                </div>

                {/* PDF Picker + Upload */}
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Documento PDF Anexo (opcional)
                  </label>
                  <select
                    value={pdfFileId ?? ''}
                    onChange={(e) =>
                      setPdfFileId(e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white mb-2"
                  >
                    <option value="">Sem anexo PDF</option>
                    {pdfOptions.map((pdf) => (
                      <option key={pdf.id} value={pdf.id}>
                        {pdf.originalName}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 cursor-pointer hover:text-brand-orange">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingFile ? 'A carregar...' : 'Carregar novo PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleQuickUpload(f, 'pdf');
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Destacar no topo dos comunicados</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnHome}
                    onChange={(e) => setShowOnHome(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Exibir automaticamente no slider da Página Inicial</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'A guardar...' : 'Guardar Comunicado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

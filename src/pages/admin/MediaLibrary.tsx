import React, { useCallback, useEffect, useState } from 'react';
import { Copy, FileText, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';

interface MediaItem {
  id: number;
  originalName: string;
  storedName: string;
  mimeType: string;
  fileSize: number;
  category: string;
  altText: string;
  uploadedByEmail: string;
  createdAt: string;
}

export function MediaLibrary() {
  const { getAuthHeaders } = useAuth();
  const [files, setFiles] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('image');
  const [altText, setAltText] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/media', { headers });
      if (!res.ok) throw new Error('Falha ao carregar ficheiros.');
      const data = await res.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar biblioteca.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', category);
      fd.append('altText', altText);
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao carregar ficheiro.');
      setAltText('');
      setFiles((prev) => [data, ...prev]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro no carregamento.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/media/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Não foi possível eliminar o ficheiro.');
      setFiles((prev) => prev.filter((f) => f.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao eliminar.');
    }
  };

  const copyUrl = async (id: number) => {
    const url = `/api/files/${id}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-navy-900">
          Biblioteca de Média e Documentos
        </h2>
        <p className="text-sm text-slate-600">
          Carregue fotografias, logótipos, banners e documentos PDF oficiais (máximo 10 MB por ficheiro).
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Upload Box */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-navy-900 mb-1">
            Tipo de Recurso
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="image">Fotografia</option>
            <option value="banner">Banner / Capa</option>
            <option value="logo">Logótipo / Emblema</option>
            <option value="document">Documento PDF</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-navy-900 mb-1">
            Descrição / Texto Alternativo (SEO)
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Ex.: Laboratório de Eletricidade — Complexo Escolar Nzala Nsenga"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>

        <div>
          <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer transition-colors">
            <Upload className="h-4 w-4" />
            <span>{uploading ? 'A carregar...' : 'Carregar Ficheiro'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
          A carregar biblioteca de média...
        </div>
      ) : files.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          Nenhum ficheiro carregado até ao momento. Utilize o painel acima para adicionar imagens ou PDFs.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {files.map((file) => {
            const isPdf = file.mimeType === 'application/pdf';
            return (
              <div
                key={file.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/10] bg-slate-100 flex items-center justify-center overflow-hidden">
                  {isPdf ? (
                    <div className="text-center p-4">
                      <FileText className="h-10 w-10 text-brand-orange mx-auto mb-2" />
                      <span className="text-xs font-mono text-slate-600">PDF Oficial</span>
                    </div>
                  ) : (
                    <img
                      src={`/api/files/${file.id}`}
                      alt={file.altText || file.originalName}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      {isPdf ? (
                        <FileText className="h-3.5 w-3.5 text-brand-orange" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5 text-navy-700" />
                      )}
                      <span>{file.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatBytes(file.fileSize)}</span>
                    </div>
                    <p className="font-medium text-sm text-navy-900 truncate mt-1">
                      {file.originalName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => void copyUrl(file.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-brand-orange cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedId === file.id ? 'URL Copiado!' : 'Copiar URL'}</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <a
                        href={`/api/files/${file.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-slate-600 hover:text-navy-900"
                      >
                        Abrir
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDelete(file.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        title="Eliminar ficheiro"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

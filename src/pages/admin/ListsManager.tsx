import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { LIST_CATEGORIES } from '../../shared/defaultSiteContent.ts';

interface ListEntryRow {
  id: number;
  listId: number;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
}

interface AdminList {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  visibility: 'public' | 'private';
  columnsJson: string[];
  pdfFileId: number | null;
  pdfOriginalName: string | null;
  entries: ListEntryRow[];
}

interface PdfOption {
  id: number;
  originalName: string;
  mimeType: string;
}

export function ListsManager({ openNewOnMount = false }: { openNewOnMount?: boolean }) {
  const { getAuthHeaders } = useAuth();
  const [lists, setLists] = useState<AdminList[]>([]);
  const [pdfs, setPdfs] = useState<PdfOption[]>([]);
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(openNewOnMount);
  const [editingListId, setEditingListId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(LIST_CATEGORIES[0]);
  const [visibility, setVisibility] = useState<'public' | 'private'>('private');
  const [cols, setCols] = useState<[string, string, string, string]>([
    'Nome / Item',
    'Referência',
    'Turma / Nível',
    'Observação',
  ]);
  const [pdfFileId, setPdfFileId] = useState<number | null>(null);

  // Entry add form
  const [col1, setCol1] = useState('');
  const [col2, setCol2] = useState('');
  const [col3, setCol3] = useState('');
  const [col4, setCol4] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const [listRes, mediaRes] = await Promise.all([
        fetch('/api/admin/lists', { headers }),
        fetch('/api/admin/media', { headers }),
      ]);
      if (!listRes.ok) throw new Error('Falha ao carregar listas.');
      const data: AdminList[] = await listRes.json();
      setLists(data);
      setSelectedListId((prev) => prev ?? (data.length > 0 ? data[0].id : null));
      if (mediaRes.ok) {
        const m: PdfOption[] = await mediaRes.json();
        setPdfs(m.filter((f) => f.mimeType === 'application/pdf'));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar listas.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedList = lists.find((l) => l.id === selectedListId) ?? null;

  const openCreateList = () => {
    setEditingListId(null);
    setTitle('');
    setDescription('');
    setCategory(LIST_CATEGORIES[0]);
    setVisibility('private');
    setCols(['Nome / Item', 'Referência', 'Turma / Nível', 'Observação']);
    setPdfFileId(null);
    setModalOpen(true);
  };

  const openEditList = (list: AdminList) => {
    setEditingListId(list.id);
    setTitle(list.title);
    setDescription(list.description);
    setCategory(list.category);
    setVisibility(list.visibility);
    const c = list.columnsJson || ['Col 1', 'Col 2', 'Col 3', 'Col 4'];
    setCols([c[0] || 'Col 1', c[1] || 'Col 2', c[2] || 'Col 3', c[3] || 'Col 4']);
    setPdfFileId(list.pdfFileId);
    setModalOpen(true);
  };

  const handleSaveList = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const url = editingListId ? `/api/admin/lists/${editingListId}` : '/api/admin/lists';
      const method = editingListId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          visibility,
          columnsJson: cols,
          pdfFileId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar lista.');
      setModalOpen(false);
      setSelectedListId(data.id);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar.');
    }
  };

  const handleDeleteList = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/lists/${id}`, { method: 'DELETE', headers });
      if (res.ok) {
        setSelectedListId(null);
        await loadData();
      }
    } catch {
      setError('Erro ao eliminar lista.');
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedList || !col1.trim()) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/lists/${selectedList.id}/entries`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ col1, col2, col3, col4 }),
      });
      if (!res.ok) throw new Error('Erro ao adicionar registo.');
      setCol1('');
      setCol2('');
      setCol3('');
      setCol4('');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar registo.');
    }
  };

  const handleDeleteEntry = async (entryId: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/lists/entries/${entryId}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        await loadData();
      }
    } catch {
      setError('Erro ao remover registo.');
    }
  };

  const handleCsvUpload = async (file: File) => {
    if (!selectedList) return;
    setError(null);
    try {
      const csvText = await file.text();
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/lists/${selectedList.id}/import-csv`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText, skipHeader: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Falha na importação CSV.');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao importar CSV.');
    }
  };

  const handleExportCsv = async () => {
    if (!selectedList) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/lists/${selectedList.id}/export-csv`, {
        headers,
      });
      if (!res.ok) throw new Error('Falha ao exportar CSV.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedList.slug}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao exportar.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Gestão de Listas e Registos
          </h2>
          <p className="text-sm text-slate-600">
            Crie listas públicas ou privadas (internas), importe CSV/Excel, exporte dados e anexe PDFs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateList}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Nova Lista</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
          A carregar listas...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lists Sidebar */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {lists.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Nenhuma lista criada.</div>
            ) : (
              lists.map((list) => {
                const active = list.id === selectedListId;
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => setSelectedListId(list.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      active ? 'bg-navy-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{list.category}</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          list.visibility === 'public' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {list.visibility === 'public' ? (
                          <>
                            <Eye className="h-3 w-3" /> Pública
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Privada
                          </>
                        )}
                      </span>
                    </div>
                    <p className="font-display font-semibold text-sm text-navy-900 mt-1">
                      {list.title}
                    </p>
                    <p className="font-mono tabular-nums text-xs text-slate-500 mt-1">
                      {list.entries.length} registos
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected List Details & Entries */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-6">
            {!selectedList ? (
              <p className="text-sm text-slate-500">Selecione uma lista para gerir os registos.</p>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-brand-orange">
                        {selectedList.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          selectedList.visibility === 'public'
                            ? 'text-emerald-700 font-semibold'
                            : 'text-amber-700 font-semibold'
                        }
                      >
                        {selectedList.visibility === 'public'
                          ? 'Visível no portal público'
                          : 'Privada (apenas administradores)'}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-navy-900">
                      {selectedList.title}
                    </h3>
                    {selectedList.description && (
                      <p className="text-sm text-slate-600">{selectedList.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditList(selectedList)}
                      className="px-3 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Configurar Lista
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteList(selectedList.id)}
                      className="px-3 py-2 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>

                {/* CSV Import / Export Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <FileSpreadsheet className="h-4 w-4 text-brand-orange shrink-0" />
                    <span>Importar CSV (colunas separadas por ; ou ,) ou exportar para Excel.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Importar CSV</span>
                      <input
                        type="file"
                        accept=".csv,text/csv"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleCsvUpload(f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => void handleExportCsv()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
                    >
                      <ArrowDownToLine className="h-3.5 w-3.5" />
                      <span>Exportar CSV</span>
                    </button>
                  </div>
                </div>

                {/* Add New Entry Row */}
                <form onSubmit={handleAddEntry} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  <input
                    type="text"
                    required
                    value={col1}
                    onChange={(e) => setCol1(e.target.value)}
                    placeholder={selectedList.columnsJson[0] || 'Coluna 1'}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    type="text"
                    value={col2}
                    onChange={(e) => setCol2(e.target.value)}
                    placeholder={selectedList.columnsJson[1] || 'Coluna 2'}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    type="text"
                    value={col3}
                    onChange={(e) => setCol3(e.target.value)}
                    placeholder={selectedList.columnsJson[2] || 'Coluna 3'}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    type="text"
                    value={col4}
                    onChange={(e) => setCol4(e.target.value)}
                    placeholder={selectedList.columnsJson[3] || 'Coluna 4'}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer"
                  >
                    Adicionar
                  </button>
                </form>

                {/* Entries Table */}
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <tr>
                        {selectedList.columnsJson.map((col, idx) => (
                          <th key={idx} className="px-4 py-3">
                            {col}
                          </th>
                        ))}
                        <th className="px-4 py-3 text-right">Remover</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedList.entries.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                            Esta lista ainda não tem registos. Adicione manualmente ou importe um ficheiro CSV.
                          </td>
                        </tr>
                      ) : (
                        selectedList.entries.map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-medium text-navy-900">{entry.col1}</td>
                            <td className="px-4 py-2.5 font-mono tabular-nums text-slate-700">
                              {entry.col2}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600">{entry.col3}</td>
                            <td className="px-4 py-2.5 text-slate-600">{entry.col4}</td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => void handleDeleteEntry(entry.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                title="Remover"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* List Settings Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-navy-900">
                {editingListId ? 'Configurar Lista' : 'Nova Lista Institucional'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveList} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Título da Lista *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Descrição
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Categoria
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {LIST_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Privacidade / Visibilidade
                  </label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="private">Privada (Apenas Administração)</option>
                    <option value="public">Pública (Visível no Portal)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Títulos das 4 Colunas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {cols.map((c, idx) => (
                    <input
                      key={idx}
                      type="text"
                      required
                      value={c}
                      onChange={(e) => {
                        const next = [...cols] as [string, string, string, string];
                        next[idx] = e.target.value;
                        setCols(next);
                      }}
                      className="px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Anexo PDF (opcional)
                </label>
                <select
                  value={pdfFileId ?? ''}
                  onChange={(e) =>
                    setPdfFileId(e.target.value ? Number(e.target.value) : null)
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">Sem anexo PDF</option>
                  {pdfs.map((pdf) => (
                    <option key={pdf.id} value={pdf.id}>
                      {pdf.originalName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer"
                >
                  Guardar Lista
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

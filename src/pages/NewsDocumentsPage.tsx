import { useEffect, useMemo, useState } from 'react';
import { m } from 'motion/react';
import { ArrowDownToLine, FileText, ListChecks, Search, X } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { ANNOUNCEMENT_CATEGORIES } from '../shared/defaultSiteContent.ts';
import { SchoolImage } from '../components/SchoolEmblem.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { RevealBlock, StaggerCard, StaggerGrid } from '../components/MotionPrimitives.tsx';

interface AnnouncementItem {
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
  pdfFileSize: number | null;
}

interface PublicListItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  columnsJson: string[];
  pdfFileId: number | null;
  updatedAt: string;
  pdfOriginalName: string | null;
  entries: {
    id: number;
    col1: string;
    col2: string;
    col3: string;
    col4: string;
  }[];
}

export function NewsDocumentsPage() {
  const { content } = useSiteContent();
  const [activeTab, setActiveTab] = useState<'announcements' | 'lists'>('announcements');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'title'>('newest');

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [lists, setLists] = useState<PublicListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<AnnouncementItem | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const articleSlug = params.get('artigo');
    if (articleSlug) {
      fetch(`/api/public/announcements/${encodeURIComponent(articleSlug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setSelectedArticle(data);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams({
      search,
      category,
      sort,
    });
    Promise.all([
      fetch(`/api/public/announcements?${qs.toString()}`).then((r) => {
        if (!r.ok) throw new Error('Falha ao carregar comunicados.');
        return r.json();
      }),
      fetch('/api/public/lists').then((r) => {
        if (!r.ok) throw new Error('Falha ao carregar listas.');
        return r.json();
      }),
    ])
      .then(([annData, listData]) => {
        if (!active) return;
        setAnnouncements(Array.isArray(annData) ? annData : []);
        setLists(Array.isArray(listData) ? listData : []);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar dados.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, sort]);

  const filteredLists = useMemo(() => {
    if (!search.trim()) return lists;
    const q = search.toLowerCase();
    return lists.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.entries.some(
          (e) =>
            e.col1.toLowerCase().includes(q) ||
            e.col2.toLowerCase().includes(q) ||
            e.col3.toLowerCase().includes(q)
        )
    );
  }, [lists, search]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('pt-AO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const articleJsonLd = useMemo(() => {
    if (!selectedArticle) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: selectedArticle.title,
      description: selectedArticle.summary,
      datePublished: selectedArticle.publishedAt,
      publisher: {
        '@type': 'EducationalOrganization',
        name: content.identity.institutionName,
      },
      mainEntityOfPage: `${window.location.origin}/comunicados?artigo=${encodeURIComponent(
        selectedArticle.slug
      )}`,
    };
  }, [selectedArticle, content.identity.institutionName]);

  return (
    <div className="bg-slate-50 min-h-[75vh]">
      <SeoHead
        title={selectedArticle ? `${selectedArticle.title} — ${content.identity.institutionName}` : content.seo.newsTitle}
        description={selectedArticle ? selectedArticle.summary : content.seo.newsDescription}
        path={
          selectedArticle
            ? `/comunicados?artigo=${encodeURIComponent(selectedArticle.slug)}`
            : '/comunicados'
        }
        jsonLd={articleJsonLd}
      />

      {/* Page Header */}
      <section className="bg-navy-950 text-white py-14 sm:py-18">
        <RevealBlock className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
            Centro de Comunicação Institucional
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Comunicados, Listas Públicas e Documentos
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            Aceda a avisos oficiais, informações de matrículas, calendários escolares, horários de exames autorizados e documentos PDF para download.
          </p>
        </RevealBlock>
      </section>

      {/* Filter & Navigation Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Interactive View Switcher */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setActiveTab('announcements')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'announcements'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Comunicados e Avisos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('lists')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'lists'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Listas e Documentos ({lists.length})
              </button>
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Pesquisar comunicados ou listas..."
                  aria-label="Pesquisar comunicados ou listas"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              {activeTab === 'announcements' && (
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as 'newest' | 'oldest' | 'title')}
                  aria-label="Ordenar por"
                  className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                >
                  <option value="newest">Mais recentes</option>
                  <option value="oldest">Mais antigos</option>
                  <option value="title">Ordem alfabética</option>
                </select>
              )}
            </div>
          </div>

          {activeTab === 'announcements' && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['Todos', ...ANNOUNCEMENT_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-navy-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-8 p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-slate-200 p-6 h-64 animate-pulse"
              />
            ))}
          </div>
        ) : activeTab === 'announcements' ? (
          announcements.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-2">
              <FileText className="h-8 w-8 text-slate-400 mx-auto" />
              <h2 className="font-display text-lg font-semibold text-navy-900">
                Nenhum comunicado encontrado
              </h2>
              <p className="text-sm text-slate-600">
                Altere os critérios de pesquisa ou selecione outra categoria para consultar mais publicações.
              </p>
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {announcements.map((item) => (
                <StaggerCard key={item.id}>
                  <article
                    className="h-full bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-brand-orange/50 hover:shadow-md hover:-translate-y-1 transition-all duration-200"
                  >
                    <div>
                      <div
                        onClick={() => setSelectedArticle(item)}
                        className="aspect-[16/10] bg-navy-950 overflow-hidden cursor-pointer group"
                      >
                        <SchoolImage
                          src={item.featuredImageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          fallbackTitle={item.category}
                        />
                      </div>
                      <div className="p-6 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-brand-orange">{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <time className="font-mono tabular-nums" dateTime={item.publishedAt}>
                            {formatDate(item.publishedAt)}
                          </time>
                          {item.isFeatured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-navy-900">Destaque</span>
                            </>
                          )}
                        </div>
                        <h2
                          onClick={() => setSelectedArticle(item)}
                          className="font-display text-lg font-bold text-navy-900 leading-snug hover:text-brand-orange transition-colors cursor-pointer"
                        >
                          {item.title}
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(item)}
                        className="text-xs font-semibold text-navy-900 hover:text-brand-orange transition-colors cursor-pointer"
                      >
                        Abrir comunicado completo
                      </button>
                      {item.pdfFileId && (
                        <a
                          href={`/api/files/${item.pdfFileId}?download=1`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-orange hover:text-brand-orange-hover"
                        >
                          <ArrowDownToLine className="h-3.5 w-3.5" />
                          <span>Descarregar PDF</span>
                        </a>
                      )}
                    </div>
                  </article>
                </StaggerCard>
              ))}
            </StaggerGrid>
          )
        ) : filteredLists.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-2">
            <ListChecks className="h-8 w-8 text-slate-400 mx-auto" />
            <h2 className="font-display text-lg font-semibold text-navy-900">
              Nenhuma lista pública encontrada
            </h2>
            <p className="text-sm text-slate-600">
              Apenas listas autorizadas para publicação pública são apresentadas nesta página.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredLists.map((list) => (
              <RevealBlock
                key={list.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
              >
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-brand-orange">{list.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Atualizado em {formatDate(list.updatedAt)}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-navy-900">
                      {list.title}
                    </h2>
                    {list.description && (
                      <p className="text-sm text-slate-600">{list.description}</p>
                    )}
                  </div>
                  {list.pdfFileId && (
                    <a
                      href={`/api/files/${list.pdfFileId}?download=1`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <ArrowDownToLine className="h-4 w-4" />
                      <span>Descarregar Anexo PDF</span>
                    </a>
                  )}
                </div>

                {list.entries.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <tr>
                          {(list.columnsJson || ['Item', 'Referência', 'Área', 'Observação']).map(
                            (col, idx) => (
                              <th key={idx} className="px-6 py-3 whitespace-nowrap">
                                {col}
                              </th>
                            )
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {list.entries.map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-3.5 font-medium text-navy-900">
                              {entry.col1}
                            </td>
                            <td className="px-6 py-3.5 font-mono tabular-nums text-slate-700">
                              {entry.col2}
                            </td>
                            <td className="px-6 py-3.5 text-slate-600">{entry.col3}</td>
                            <td className="px-6 py-3.5 text-slate-600">{entry.col4}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 text-sm text-slate-500">
                    Consulte o ficheiro PDF anexo para visualizar esta publicação.
                  </div>
                )}
              </RevealBlock>
            ))}
          </div>
        )}
      </section>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => setSelectedArticle(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 overflow-y-auto"
        >
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-brand-orange">
                  {selectedArticle.category}
                </span>
                <span aria-hidden="true">·</span>
                <time className="font-mono tabular-nums">
                  {formatDate(selectedArticle.publishedAt)}
                </time>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label="Fechar comunicado"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-navy-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {selectedArticle.featuredImageUrl && (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-[480px] flex items-center justify-center">
                  <img
                    src={selectedArticle.featuredImageUrl}
                    alt={selectedArticle.title}
                    className="w-full h-full max-h-[480px] object-contain"
                  />
                </div>
              )}

              <h2
                id="article-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-navy-900 leading-tight"
              >
                {selectedArticle.title}
              </h2>

              <p className="text-base font-medium text-slate-700 leading-relaxed">
                {selectedArticle.summary}
              </p>

              <div className="pt-4 border-t border-slate-200 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedArticle.content}
              </div>

              {selectedArticle.pdfFileId && (
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-brand-orange shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-navy-900">
                        {selectedArticle.pdfOriginalName || 'Documento Oficial PDF'}
                      </p>
                      <p className="text-xs text-slate-500">Documento anexo oficial</p>
                    </div>
                  </div>
                  <a
                    href={`/api/files/${selectedArticle.pdfFileId}?download=1`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors whitespace-nowrap"
                  >
                    <ArrowDownToLine className="h-4 w-4" />
                    <span>Descarregar PDF</span>
                  </a>
                </div>
              )}
            </div>
          </m.div>
        </div>
      )}
    </div>
  );
}

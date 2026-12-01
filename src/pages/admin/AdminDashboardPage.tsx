import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  FileText,
  FolderOpen,
  Images,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Megaphone,
  PenSquare,
  Plus,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { SchoolEmblem } from '../../components/SchoolEmblem.tsx';
import { SeoHead } from '../../components/SeoHead.tsx';
import { AnnouncementsManager } from './AnnouncementsManager.tsx';
import { ListsManager } from './ListsManager.tsx';
import { ContentEditor } from './ContentEditor.tsx';
import { MediaLibrary } from './MediaLibrary.tsx';
import { InquiriesManager } from './InquiriesManager.tsx';
import { AdminSettings } from './AdminSettings.tsx';
import { VisualMediaManager } from './VisualMediaManager.tsx';

type AdminTab =
  | 'overview'
  | 'announcements'
  | 'lists'
  | 'content'
  | 'visual'
  | 'media'
  | 'inquiries'
  | 'settings';

interface OverviewData {
  stats: {
    publishedAnnouncements: number;
    draftAnnouncements: number;
    publicLists: number;
    privateLists: number;
    totalFiles: number;
    totalDocuments: number;
    pendingInquiries: number;
    totalInquiries: number;
    activeSlides?: number;
    activeTicker?: number;
    activeGallery?: number;
  };
  recentLogs: {
    id: number;
    actorEmail: string;
    action: string;
    details: string;
    createdAt: string;
  }[];
  recentInquiries: {
    id: number;
    fullName: string;
    type: string;
    status: string;
    createdAt: string;
  }[];
}

export function AdminDashboardPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const {
    firebaseUser,
    adminUser,
    needsBootstrap,
    canBootstrap,
    loading,
    error,
    signInWithGoogle,
    logout,
    claimBootstrapAdmin,
    getAuthHeaders,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [quickNewAnnouncement, setQuickNewAnnouncement] = useState(false);
  const [quickNewList, setQuickNewList] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!adminUser) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/overview', { headers });
      if (res.ok) {
        setOverview(await res.json());
      }
    } catch {
      // handled gracefully
    }
  }, [adminUser, getAuthHeaders]);

  useEffect(() => {
    if (adminUser && activeTab === 'overview') {
      void loadOverview();
    }
  }, [adminUser, activeTab, loadOverview]);

  // 1. Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <SeoHead
          title="Portal Administrativo — Complexo Escolar Nzala Nsenga"
          description="Área administrativa segura do Complexo Escolar Nzala Nsenga."
          path="/admin"
        />
        <div className="text-center space-y-3">
          <SchoolEmblem className="h-12 w-12 mx-auto" />
          <p className="text-sm font-medium text-slate-600">
            A verificar sessão administrativa segura...
          </p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Login Gate
  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4">
        <SeoHead
          title="Acesso Administrativo — Complexo Escolar Nzala Nsenga"
          description="Autenticação segura para administradores do Complexo Escolar Nzala Nsenga."
          path="/admin"
        />
        <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-8 space-y-6">
          <div className="flex items-center gap-3">
            <SchoolEmblem className="h-11 w-11 shrink-0" />
            <div>
              <h1 className="font-display text-lg font-bold text-navy-900">
                Portal Administrativo
              </h1>
              <p className="text-xs text-slate-500">Complexo Escolar Nzala Nsenga · Soyo</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Acesso reservado à direção e equipa autorizada para gestão de comunicados, listas, documentos e conteúdos institucionais.
          </p>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
          >
            Entrar com Conta Google Autorizada
          </button>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 hover:text-navy-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao website público</span>
            </button>
            <span>Acesso Protegido</span>
          </div>
        </div>
      </div>
    );
  }

  // 3. First-Time Super Admin Bootstrap Gate
  if (needsBootstrap) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-8 space-y-5">
          <div className="flex items-center gap-3 text-navy-900">
            <ShieldCheck className="h-7 w-7 text-brand-orange" />
            <h1 className="font-display text-xl font-bold">
              Configuração Inicial do Administrador Principal
            </h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ainda não existe nenhum administrador registado na base de dados. Conta autenticada:{' '}
            <span className="font-mono font-semibold text-navy-900">{firebaseUser.email}</span>.
          </p>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {canBootstrap ? (
            <button
              type="button"
              onClick={() => void claimBootstrapAdmin()}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer"
            >
              Ativar Conta como Administrador Principal
            </button>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Esta conta não corresponde ao e-mail inicial autorizado na configuração do servidor.
            </div>
          )}

          <button
            type="button"
            onClick={() => void logout()}
            className="w-full py-2.5 px-4 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
          >
            Terminar Sessão
          </button>
        </div>
      </div>
    );
  }

  // 4. Unauthorized Signed-In User Gate
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-8 space-y-5 text-center">
          <h1 className="font-display text-xl font-bold text-navy-900">
            Acesso Não Autorizado
          </h1>
          <p className="text-sm text-slate-600">
            {error ||
              `A conta ${firebaseUser.email} não possui autorização administrativa neste portal.`}
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-navy-900 rounded-lg cursor-pointer"
            >
              Trocar de Conta
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
            >
              Regressar ao Website Público
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { key: AdminTab; label: string; icon: typeof LayoutDashboard; perm?: string }[] = [
    { key: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { key: 'announcements', label: 'Comunicados', icon: Megaphone, perm: 'announcements' },
    { key: 'lists', label: 'Listas e Pautas', icon: ListChecks, perm: 'lists' },
    { key: 'content', label: 'Editor do Site', icon: PenSquare, perm: 'content' },
    { key: 'visual', label: 'Slides, Ticker & Galeria', icon: Images, perm: 'content' },
    { key: 'media', label: 'Biblioteca Média', icon: FolderOpen, perm: 'media' },
    { key: 'inquiries', label: 'Pedidos e Matrículas', icon: Inbox, perm: 'inquiries' },
    { key: 'settings', label: 'Definições', icon: Settings },
  ];

  const allowedNavItems = navItems.filter(
    (item) =>
      !item.perm ||
      adminUser.role === 'super_admin' ||
      adminUser.permissions.includes(item.perm)
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <SeoHead
        title="Painel Administrativo — Complexo Escolar Nzala Nsenga"
        description="Gestão institucional do Complexo Escolar Nzala Nsenga."
        path="/admin"
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy-950 text-slate-200 flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-navy-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <SchoolEmblem className="h-8 w-8 shrink-0" />
              <span className="font-display text-sm font-bold text-white truncate">
                Administração
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {allowedNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setQuickNewAnnouncement(false);
                    setQuickNewList(false);
                    setActiveTab(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand-orange text-white'
                      : 'text-slate-300 hover:bg-navy-900 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-navy-800 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-white truncate">{adminUser.displayName}</p>
            <p className="text-slate-400 truncate font-mono">{adminUser.email}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-navy-900 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver Website Público</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-300 hover:text-red-200 hover:bg-navy-900 rounded-lg cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Terminar Sessão</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-navy-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs sm:text-sm font-medium text-slate-500">
              Complexo Escolar Nzala Nsenga /{' '}
              <span className="text-navy-900 font-semibold">
                {allowedNavItems.find((n) => n.key === activeTab)?.label}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuickNewAnnouncement(true);
              setActiveTab('announcements');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Publicar Comunicado</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900">
                  Painel de Gestão Institucional
                </h1>
                <p className="text-sm text-slate-600">
                  Resumo em tempo real das publicações, documentos e pedidos recebidos.
                </p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                  label="Comunicados Publicados"
                  value={overview?.stats.publishedAnnouncements ?? 0}
                  sub={`${overview?.stats.draftAnnouncements ?? 0} em rascunho`}
                />
                <StatCard
                  label="Listas Oficiais"
                  value={(overview?.stats.publicLists ?? 0) + (overview?.stats.privateLists ?? 0)}
                  sub={`${overview?.stats.publicLists ?? 0} públicas · ${overview?.stats.privateLists ?? 0} privadas`}
                />
                <StatCard
                  label="Documentos e Média"
                  value={overview?.stats.totalFiles ?? 0}
                  sub={`${overview?.stats.totalDocuments ?? 0} PDFs carregados`}
                />
                <StatCard
                  label="Pedidos de Matrícula / Contacto"
                  value={overview?.stats.pendingInquiries ?? 0}
                  sub={`${overview?.stats.totalInquiries ?? 0} registados no total`}
                />
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Ações Rápidas de Publicação
                </h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickNewAnnouncement(true);
                      setActiveTab('announcements');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer"
                  >
                    <Megaphone className="h-4 w-4" />
                    <span>Novo Comunicado</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickNewList(true);
                      setActiveTab('lists');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
                  >
                    <ListChecks className="h-4 w-4" />
                    <span>Criar Nova Lista</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('media')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-navy-900 border border-slate-300 hover:border-navy-900 rounded-lg cursor-pointer"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Carregar Documento PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-navy-900 border border-slate-300 hover:border-navy-900 rounded-lg cursor-pointer"
                  >
                    <PenSquare className="h-4 w-4" />
                    <span>Editar Textos do Site</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('visual')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-navy-900 border border-slate-300 hover:border-navy-900 rounded-lg cursor-pointer"
                  >
                    <Images className="h-4 w-4" />
                    <span>
                      Slides, Ticker & Galeria ({overview?.stats.activeSlides ?? 0} slides ·{' '}
                      {overview?.stats.activeGallery ?? 0} fotos)
                    </span>
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Atividade Recente
                </h2>
                {!overview?.recentLogs.length ? (
                  <p className="text-sm text-slate-500">Nenhuma atividade registada ainda.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {overview.recentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-semibold text-navy-900">{log.action}</span>
                          <span className="text-slate-500"> · {log.details}</span>
                        </div>
                        <div className="font-mono tabular-nums text-slate-400">
                          {new Date(log.createdAt).toLocaleString('pt-AO')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'announcements' && (
            <AnnouncementsManager openNewOnMount={quickNewAnnouncement} />
          )}
          {activeTab === 'lists' && <ListsManager openNewOnMount={quickNewList} />}
          {activeTab === 'content' && <ContentEditor />}
          {activeTab === 'visual' && <VisualMediaManager />}
          {activeTab === 'media' && <MediaLibrary />}
          {activeTab === 'inquiries' && <InquiriesManager />}
          {activeTab === 'settings' && <AdminSettings />}
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-1.5">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="font-display text-3xl font-bold text-navy-900 tabular-nums">{value}</p>
      <p className="text-xs text-slate-500">{sub}</p>
    </div>
  );
}

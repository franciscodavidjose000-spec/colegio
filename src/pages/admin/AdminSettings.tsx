import React, { useCallback, useEffect, useState } from 'react';
import { Shield, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';

interface AdminUserRow {
  id: number;
  email: string;
  displayName: string;
  role: 'super_admin' | 'editor' | 'publisher';
  permissions: string[];
  isActive: boolean;
  lastLoginAt: string | null;
}

interface AuditLogRow {
  id: number;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

const ALL_PERMISSIONS = [
  { key: 'announcements', label: 'Comunicados' },
  { key: 'lists', label: 'Listas' },
  { key: 'content', label: 'Editor do Site' },
  { key: 'media', label: 'Biblioteca Média' },
  { key: 'inquiries', label: 'Pedidos' },
];

export function AdminSettings() {
  const { adminUser, getAuthHeaders, refreshSession } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [selfName, setSelfName] = useState(adminUser?.displayName || '');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'editor' | 'publisher'>('editor');
  const [newPerms, setNewPerms] = useState<string[]>(['announcements', 'lists', 'media']);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const headers = await getAuthHeaders();
      const [uRes, lRes] = await Promise.all([
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/audit-logs', { headers }),
      ]);
      if (uRes.ok) setUsers(await uRes.json());
      if (lRes.ok) setLogs(await lRes.json());
    } catch {
      setError('Erro ao carregar definições administrativas.');
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveSelf = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/users/self', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: selfName }),
      });
      if (!res.ok) throw new Error('Erro ao atualizar perfil.');
      await refreshSession();
      setFeedback('Perfil atualizado com sucesso.');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar perfil.');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newEmail,
          displayName: newName,
          role: newRole,
          permissions: newRole === 'super_admin' ? ALL_PERMISSIONS.map((p) => p.key) : newPerms,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao adicionar administrador.');
      setNewEmail('');
      setNewName('');
      setFeedback(`Administrador ${data.email} autorizado.`);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar administrador.');
    }
  };

  const handleDeleteAdmin = async (id: number) => {
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao remover.');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao remover administrador.');
    }
  };

  const togglePerm = (key: string) => {
    setNewPerms((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-navy-900">
          Definições, Contas e Segurança
        </h2>
        <p className="text-sm text-slate-600">
          Gira o seu perfil, contas de administradores autorizados, permissões e registo de atividade.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Profile & Security Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveSelf}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
        >
          <h3 className="font-display font-bold text-navy-900">O Seu Perfil</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Conta Google Associada
            </label>
            <input
              type="text"
              disabled
              value={adminUser?.email || ''}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-600 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">
              Nome de Exibição
            </label>
            <input
              type="text"
              required
              value={selfName}
              onChange={(e) => setSelfName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
          >
            Atualizar Perfil
          </button>
        </form>

        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-navy-900">
            <Shield className="h-5 w-5 text-brand-orange" />
            <h3 className="font-display font-bold">Proteção de Conta e Palavra-Passe</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            A autenticação do painel utiliza verificação criptográfica de sessão via Google / Firebase Auth. A gestão da palavra-passe, recuperação de conta e verificação em dois passos são protegidas diretamente pela sua Conta Google institucional.
          </p>
          <p className="text-xs text-slate-500">
            Perfil atual: <span className="font-semibold text-navy-900">{adminUser?.role}</span>
          </p>
        </div>
      </div>

      {/* Super Admin: Manage Authorized Accounts */}
      {adminUser?.role === 'super_admin' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Administradores Autorizados e Permissões
          </h3>

          <form
            onSubmit={handleAddAdmin}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  E-mail Google Autorizado *
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="exemplo@gmail.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Função
                </label>
                <select
                  value={newRole}
                  onChange={(e) =>
                    setNewRole(e.target.value as 'super_admin' | 'editor' | 'publisher')
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="editor">Editor</option>
                  <option value="publisher">Publicador</option>
                  <option value="super_admin">Administrador Principal</option>
                </select>
              </div>
            </div>

            {newRole !== 'super_admin' && (
              <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                {ALL_PERMISSIONS.map((perm) => (
                  <label key={perm.key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newPerms.includes(perm.key)}
                      onChange={() => togglePerm(perm.key)}
                    />
                    <span>{perm.label}</span>
                  </label>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Autorizar Administrador</span>
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Função</th>
                  <th className="px-4 py-3">Último Acesso</th>
                  <th className="px-4 py-3 text-right">Remover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-navy-900">{u.displayName}</td>
                    <td className="px-4 py-3 font-mono text-slate-700">{u.email}</td>
                    <td className="px-4 py-3">{u.role}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-500">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleString('pt-AO')
                        : 'Nunca'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id !== adminUser?.id && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteAdmin(u.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Logs */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-navy-900">
          Registo Recente de Atividades
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-2.5">Data/Hora</th>
                <th className="px-4 py-2.5">Administrador</th>
                <th className="px-4 py-2.5">Ação</th>
                <th className="px-4 py-2.5">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                    Sem registos de atividade.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('pt-AO')}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-navy-900">{log.actorEmail}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-700">{log.action}</td>
                    <td className="px-4 py-2.5 text-slate-600">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';

interface InquiryItem {
  id: number;
  type: string;
  fullName: string;
  phone: string;
  studentName: string;
  educationLevel: string;
  needsTransport: boolean;
  subject: string;
  message: string;
  status: 'novo' | 'em_analise' | 'contactado' | 'arquivado';
  adminNotes: string;
  createdAt: string;
}

export function InquiriesManager() {
  const { getAuthHeaders } = useAuth();
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/inquiries', { headers });
      if (!res.ok) throw new Error('Falha ao carregar pedidos.');
      const data = await res.json();
      setInquiries(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar pedidos.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleUpdate = async (item: InquiryItem, nextStatus: InquiryItem['status'], notes: string) => {
    setSavingId(item.id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/inquiries/${item.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, adminNotes: notes }),
      });
      if (!res.ok) throw new Error('Erro ao atualizar estado.');
      const updated = await res.json();
      setInquiries((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar.');
    } finally {
      setSavingId(null);
    }
  };

  const typeLabel = (t: string) =>
    t === 'admissions' ? 'Matrícula' : t === 'transport' ? 'Transporte' : 'Contacto Geral';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-navy-900">
          Pedidos de Matrícula e Contacto
        </h2>
        <p className="text-sm text-slate-600">
          Acompanhe e responda às solicitações enviadas pelas famílias através do website.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
          A carregar pedidos...
        </div>
      ) : inquiries.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          Ainda não existem pedidos submetidos.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-brand-orange">{typeLabel(item.type)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(item.createdAt).toLocaleString('pt-AO')}
                    </span>
                    {item.educationLevel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.educationLevel}</span>
                      </>
                    )}
                    {item.needsTransport && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-navy-900">Solicita Transporte</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    {item.fullName}
                    {item.studentName ? ` — Aluno: ${item.studentName}` : ''}
                  </h3>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={`tel:${item.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 rounded-lg font-mono tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-orange" />
                    {item.phone}
                  </a>
                  <select
                    value={item.status}
                    disabled={savingId === item.id}
                    onChange={(e) =>
                      void handleUpdate(
                        item,
                        e.target.value as InquiryItem['status'],
                        item.adminNotes
                      )
                    }
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="novo">Novo</option>
                    <option value="em_analise">Em Análise</option>
                    <option value="contactado">Contactado</option>
                    <option value="arquivado">Arquivado</option>
                  </select>
                </div>
              </div>

              {item.subject && (
                <p className="text-xs font-semibold text-slate-700">Assunto: {item.subject}</p>
              )}
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {item.message}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  defaultValue={item.adminNotes}
                  onBlur={(e) => {
                    if (e.target.value !== item.adminNotes) {
                      void handleUpdate(item, item.status, e.target.value);
                    }
                  }}
                  placeholder="Nota interna da secretaria (guarda automaticamente ao sair do campo)..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

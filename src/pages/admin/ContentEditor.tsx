import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useSiteContent } from '../../contexts/SiteContentContext.tsx';
import type { SiteContentData } from '../../shared/defaultSiteContent.ts';

type SectionTab = keyof SiteContentData;

const SECTION_TABS: { key: SectionTab; label: string }[] = [
  { key: 'identity', label: 'Identidade' },
  { key: 'home', label: 'Página Inicial' },
  { key: 'about', label: 'Sobre e Cursos' },
  { key: 'contact', label: 'Contactos e Horários' },
  { key: 'transport', label: 'Transporte Escolar' },
  { key: 'footer', label: 'Rodapé' },
  { key: 'seo', label: 'SEO' },
];

export function ContentEditor() {
  const { content, refreshContent } = useSiteContent();
  const { getAuthHeaders } = useAuth();
  const [activeSection, setActiveSection] = useState<SectionTab>('home');
  const [draft, setDraft] = useState<SiteContentData>(() => structuredClone(content));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(structuredClone(content));
  }, [content]);

  const updateField = <K extends SectionTab, F extends keyof SiteContentData[K]>(
    section: K,
    field: F,
    value: SiteContentData[K][F]
  ) => {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/site-content/${activeSection}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(draft[activeSection]),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar alterações.');
      await refreshContent();
      setFeedback('Alterações guardadas e publicadas no website.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao guardar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-navy-900">
          Editor de Conteúdo do Website
        </h2>
        <p className="text-sm text-slate-600">
          Atualize títulos, descrições, cursos, contactos, horários, imagens e metadados SEO sem editar código.
        </p>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
        {SECTION_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setActiveSection(t.key);
              setFeedback(null);
              setError(null);
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSection === t.key
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {feedback}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSaveSection}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
      >
        {activeSection === 'identity' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              label="Nome da Instituição"
              value={draft.identity.institutionName}
              onChange={(v) => updateField('identity', 'institutionName', v)}
            />
            <FieldInput
              label="Nome Curto"
              value={draft.identity.shortName}
              onChange={(v) => updateField('identity', 'shortName', v)}
            />
            <FieldInput
              label="Localização Principal"
              value={draft.identity.locationLabel}
              onChange={(v) => updateField('identity', 'locationLabel', v)}
            />
            <FieldInput
              label="Ano Letivo em Curso / Campanha"
              value={draft.identity.academicYear}
              onChange={(v) => updateField('identity', 'academicYear', v)}
            />
            <div className="sm:col-span-2">
              <FieldInput
                label="URL do Logótipo Personalizado (deixe vazio para usar o emblema oficial vetorial)"
                value={draft.identity.logoUrl}
                onChange={(v) => updateField('identity', 'logoUrl', v)}
              />
            </div>
          </div>
        )}

        {activeSection === 'home' && (
          <div className="space-y-4">
            <FieldInput
              label="Título Principal (Hero)"
              value={draft.home.heroHeadline}
              onChange={(v) => updateField('home', 'heroHeadline', v)}
            />
            <FieldInput
              label="Subtítulo / Lema Hero"
              value={draft.home.heroSupportingHeadline}
              onChange={(v) => updateField('home', 'heroSupportingHeadline', v)}
            />
            <FieldTextarea
              label="Descrição de Apoio (Hero)"
              value={draft.home.heroSubtitle}
              onChange={(v) => updateField('home', 'heroSubtitle', v)}
            />
            <FieldInput
              label="URL da Imagem Hero Principal (fallback)"
              value={draft.home.heroImageUrl}
              onChange={(v) => updateField('home', 'heroImageUrl', v)}
            />

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                Temporização do Slideshow, Slider e Barra de Notícias
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Intervalo Hero (ms, 4000–12000)
                  </label>
                  <input
                    type="number"
                    min={4000}
                    max={12000}
                    step={500}
                    value={draft.home.heroSlideIntervalMs}
                    onChange={(e) =>
                      updateField(
                        'home',
                        'heroSlideIntervalMs',
                        Math.max(4000, Math.min(12000, Number(e.target.value) || 6000))
                      )
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Intervalo Slider Publicações (ms, 4000–10000)
                  </label>
                  <input
                    type="number"
                    min={4000}
                    max={10000}
                    step={500}
                    value={draft.home.publicationSliderIntervalMs}
                    onChange={(e) =>
                      updateField(
                        'home',
                        'publicationSliderIntervalMs',
                        Math.max(4000, Math.min(10000, Number(e.target.value) || 5000))
                      )
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Velocidade Barra Notícias (seg, 15–90)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={90}
                    step={1}
                    value={draft.home.tickerSpeedSeconds}
                    onChange={(e) =>
                      updateField(
                        'home',
                        'tickerSpeedSeconds',
                        Math.max(15, Math.min(90, Number(e.target.value) || 34))
                      )
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 font-mono bg-white"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.home.tickerEnabled}
                  onChange={(e) => updateField('home', 'tickerEnabled', e.target.checked)}
                />
                <span>Exibir barra animada de últimas notícias abaixo do menu principal</span>
              </label>
            </div>

            <FieldInput
              label="Título de Introdução Institucional"
              value={draft.home.introHeading}
              onChange={(v) => updateField('home', 'introHeading', v)}
            />
            <FieldTextarea
              label="Texto de Introdução Institucional"
              value={draft.home.introBody}
              onChange={(v) => updateField('home', 'introBody', v)}
            />
            <FieldInput
              label="Título da Campanha de Matrículas"
              value={draft.home.enrollmentHeading}
              onChange={(v) => updateField('home', 'enrollmentHeading', v)}
            />
            <FieldTextarea
              label="Texto da Campanha de Matrículas"
              value={draft.home.enrollmentBody}
              onChange={(v) => updateField('home', 'enrollmentBody', v)}
            />
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.home.enrollmentOpen}
                onChange={(e) => updateField('home', 'enrollmentOpen', e.target.checked)}
              />
              <span>Indicar matrículas e pré-inscrições abertas</span>
            </label>
            <FieldInput
              label="Título das Instalações"
              value={draft.home.facilitiesHeading}
              onChange={(v) => updateField('home', 'facilitiesHeading', v)}
            />
            <FieldTextarea
              label="Descrição das Instalações"
              value={draft.home.facilitiesBody}
              onChange={(v) => updateField('home', 'facilitiesBody', v)}
            />
            <FieldInput
              label="URL da Imagem das Instalações"
              value={draft.home.facilitiesImageUrl}
              onChange={(v) => updateField('home', 'facilitiesImageUrl', v)}
            />
          </div>
        )}

        {activeSection === 'about' && (
          <div className="space-y-4">
            <FieldInput
              label="Título de Apresentação"
              value={draft.about.presentationHeading}
              onChange={(v) => updateField('about', 'presentationHeading', v)}
            />
            <FieldTextarea
              label="Texto de Apresentação"
              value={draft.about.presentationBody}
              onChange={(v) => updateField('about', 'presentationBody', v)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldTextarea
                label="Missão Educativa"
                value={draft.about.missionBody}
                onChange={(v) => updateField('about', 'missionBody', v)}
              />
              <FieldTextarea
                label="Visão Institucional"
                value={draft.about.visionBody}
                onChange={(v) => updateField('about', 'visionBody', v)}
              />
            </div>
            <FieldTextarea
              label="Valores Educativos (um por linha)"
              rows={5}
              value={draft.about.valuesList.join('\n')}
              onChange={(v) =>
                updateField(
                  'about',
                  'valuesList',
                  v
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <FieldTextarea
                label="Ensino Pré-Escolar"
                value={draft.about.preschoolBody}
                onChange={(v) => updateField('about', 'preschoolBody', v)}
              />
              <FieldTextarea
                label="Ensino Primário"
                value={draft.about.primaryBody}
                onChange={(v) => updateField('about', 'primaryBody', v)}
              />
              <FieldTextarea
                label="Ensino Secundário"
                value={draft.about.secondaryBody}
                onChange={(v) => updateField('about', 'secondaryBody', v)}
              />
              <FieldTextarea
                label="Formação Técnico-Profissional"
                value={draft.about.technicalBody}
                onChange={(v) => updateField('about', 'technicalBody', v)}
              />
            </div>
            <FieldInput
              label="Nome do Curso Técnico em Destaque"
              value={draft.about.electricityCourseTitle}
              onChange={(v) => updateField('about', 'electricityCourseTitle', v)}
            />
            <FieldTextarea
              label="Descrição do Curso Técnico Médio de Eletricidade"
              value={draft.about.electricityCourseBody}
              onChange={(v) => updateField('about', 'electricityCourseBody', v)}
            />
            <FieldInput
              label="URL da Imagem do Curso de Eletricidade"
              value={draft.about.electricityCourseImageUrl}
              onChange={(v) => updateField('about', 'electricityCourseImageUrl', v)}
            />
          </div>
        )}

        {activeSection === 'contact' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FieldInput
                label="Telefone Principal"
                value={draft.contact.mainPhone}
                onChange={(v) => updateField('contact', 'mainPhone', v)}
              />
              <FieldInput
                label="Transporte Escolar (Linha 1)"
                value={draft.contact.transportPhone1}
                onChange={(v) => updateField('contact', 'transportPhone1', v)}
              />
              <FieldInput
                label="Transporte Escolar (Linha 2)"
                value={draft.contact.transportPhone2}
                onChange={(v) => updateField('contact', 'transportPhone2', v)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldInput
                label="Referência de Endereço"
                value={draft.contact.addressReference}
                onChange={(v) => updateField('contact', 'addressReference', v)}
              />
              <FieldInput
                label="Cidade, Província, País"
                value={draft.contact.cityProvinceCountry}
                onChange={(v) => updateField('contact', 'cityProvinceCountry', v)}
              />
            </div>
            <FieldInput
              label="Consulta de Pesquisa no Google Maps"
              value={draft.contact.mapSearchQuery}
              onChange={(v) => updateField('contact', 'mapSearchQuery', v)}
            />

            <div className="pt-2 space-y-2">
              <p className="text-xs font-semibold text-navy-900">Horário de Funcionamento</p>
              {draft.contact.openingHours.map((item, idx) => (
                <div key={item.day} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={item.day}
                    onChange={(e) => {
                      const next = [...draft.contact.openingHours];
                      next[idx] = { ...next[idx], day: e.target.value };
                      updateField('contact', 'openingHours', next);
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    type="text"
                    value={item.hours}
                    onChange={(e) => {
                      const next = [...draft.contact.openingHours];
                      next[idx] = { ...next[idx], hours: e.target.value };
                      updateField('contact', 'openingHours', next);
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 font-mono"
                  />
                  <input
                    type="text"
                    value={item.note || ''}
                    placeholder="Nota opcional"
                    onChange={(e) => {
                      const next = [...draft.contact.openingHours];
                      next[idx] = { ...next[idx], note: e.target.value };
                      updateField('contact', 'openingHours', next);
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'transport' && (
          <div className="space-y-4">
            <FieldInput
              label="Título da Secção de Transporte"
              value={draft.transport.headline}
              onChange={(v) => updateField('transport', 'headline', v)}
            />
            <FieldInput
              label="Lema / Slogan do Transporte"
              value={draft.transport.slogan}
              onChange={(v) => updateField('transport', 'slogan', v)}
            />
            <FieldTextarea
              label="Descrição do Serviço"
              value={draft.transport.description}
              onChange={(v) => updateField('transport', 'description', v)}
            />
            <FieldInput
              label="URL da Imagem do Transporte Escolar"
              value={draft.transport.imageUrl}
              onChange={(v) => updateField('transport', 'imageUrl', v)}
            />
            <FieldTextarea
              label="Destaques do Transporte (um por linha)"
              rows={5}
              value={draft.transport.highlights.join('\n')}
              onChange={(v) =>
                updateField(
                  'transport',
                  'highlights',
                  v
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
            />
          </div>
        )}

        {activeSection === 'footer' && (
          <div className="space-y-4">
            <FieldTextarea
              label="Resumo Institucional no Rodapé"
              value={draft.footer.summary}
              onChange={(v) => updateField('footer', 'summary', v)}
            />
            <FieldInput
              label="Texto de Direitos Autorais"
              value={draft.footer.copyrightText}
              onChange={(v) => updateField('footer', 'copyrightText', v)}
            />
          </div>
        )}

        {activeSection === 'seo' && (
          <div className="space-y-4">
            <FieldInput
              label="Título SEO — Início"
              value={draft.seo.homeTitle}
              onChange={(v) => updateField('seo', 'homeTitle', v)}
            />
            <FieldTextarea
              label="Meta Descrição — Início"
              value={draft.seo.homeDescription}
              onChange={(v) => updateField('seo', 'homeDescription', v)}
            />
            <FieldInput
              label="Título SEO — Sobre e Cursos"
              value={draft.seo.aboutTitle}
              onChange={(v) => updateField('seo', 'aboutTitle', v)}
            />
            <FieldTextarea
              label="Meta Descrição — Sobre e Cursos"
              value={draft.seo.aboutDescription}
              onChange={(v) => updateField('seo', 'aboutDescription', v)}
            />
            <FieldInput
              label="Título SEO — Comunicados e Documentos"
              value={draft.seo.newsTitle}
              onChange={(v) => updateField('seo', 'newsTitle', v)}
            />
            <FieldTextarea
              label="Meta Descrição — Comunicados e Documentos"
              value={draft.seo.newsDescription}
              onChange={(v) => updateField('seo', 'newsDescription', v)}
            />
            <FieldInput
              label="Título SEO — Contactos e Admissões"
              value={draft.seo.contactTitle}
              onChange={(v) => updateField('seo', 'contactTitle', v)}
            />
            <FieldTextarea
              label="Meta Descrição — Contactos e Admissões"
              value={draft.seo.contactDescription}
              onChange={(v) => updateField('seo', 'contactDescription', v)}
            />
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'A guardar...' : 'Guardar Alterações'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-navy-900 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
      />
    </div>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-navy-900 mb-1">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
      />
    </div>
  );
}

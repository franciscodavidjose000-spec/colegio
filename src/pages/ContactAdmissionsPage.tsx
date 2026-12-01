import React, { useState } from 'react';
import {
  Bus,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { CampusMap } from '../components/CampusMap.tsx';
import { SchoolImage } from '../components/SchoolEmblem.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { RevealBlock, StaggerCard, StaggerGrid } from '../components/MotionPrimitives.tsx';

export function ContactAdmissionsPage() {
  const { content } = useSiteContent();

  const [formType, setFormType] = useState<'admissions' | 'contact' | 'transport'>('admissions');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [studentName, setStudentName] = useState('');
  const [educationLevel, setEducationLevel] = useState('Ensino Primário');
  const [needsTransport, setNeedsTransport] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (fullName.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Indique o seu nome completo.' });
      return;
    }
    if (!/^[+0-9\s()-]{7,30}$/.test(phone.trim())) {
      setFeedback({ type: 'error', text: 'Indique um número de telefone válido.' });
      return;
    }
    if (message.trim().length < 5) {
      setFeedback({
        type: 'error',
        text: 'Escreva uma mensagem com pelo menos 5 caracteres.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: formType,
          fullName: fullName.trim(),
          phone: phone.trim(),
          studentName: formType === 'admissions' ? studentName.trim() : '',
          educationLevel: formType === 'admissions' ? educationLevel : '',
          needsTransport: formType === 'admissions' ? needsTransport : formType === 'transport',
          subject:
            formType === 'admissions'
              ? `Pedido de Matrícula ${content.identity.academicYear}`
              : subject.trim() || 'Contacto Geral',
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Erro ao enviar pedido.' });
      } else {
        setFeedback({
          type: 'success',
          text:
            data.message ||
            'Pedido enviado com sucesso. A nossa secretaria entrará em contacto em breve.',
        });
        setFullName('');
        setPhone('');
        setStudentName('');
        setSubject('');
        setMessage('');
        setNeedsTransport(false);
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Erro de ligação. Verifique a sua internet ou ligue diretamente para a secretaria.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = (num: string, text: string) =>
    `https://wa.me/${num.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;

  return (
    <div>
      <SeoHead
        title={content.seo.contactTitle}
        description={content.seo.contactDescription}
        path="/contactos"
      />

      {/* Header */}
      <section className="bg-navy-950 text-white py-14 sm:py-18">
        <RevealBlock className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
            Atendimento, Admissões e Localização
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Contactos, Matrículas {content.identity.academicYear} e Transporte Escolar
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {content.contact.admissionsBody}
          </p>
        </RevealBlock>
      </section>

      {/* Direct Contact Cards & Opening Hours */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <StaggerGrid className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Main Telephone */}
            <StaggerCard>
              <div className="h-full p-6 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4 hover:border-brand-orange/40 transition-colors">
                <div className="flex items-center gap-2 text-navy-900">
                  <Phone className="h-5 w-5 text-brand-orange" />
                  <h2 className="font-display font-bold text-base">Secretaria e Admissões</h2>
                </div>
                <p className="font-mono tabular-nums text-xl font-bold text-navy-900">
                  {content.contact.mainPhone}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`tel:${content.contact.mainPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Ligar Agora</span>
                  </a>
                  <a
                    href={whatsappUrl(
                      content.contact.mainPhone,
                      `Olá! Gostaria de obter informações sobre matrículas no ${content.identity.institutionName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </StaggerCard>

            {/* Address */}
            <StaggerCard>
              <div className="h-full p-6 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4 hover:border-brand-orange/40 transition-colors">
                <div className="flex items-center gap-2 text-navy-900">
                  <MapPin className="h-5 w-5 text-brand-orange" />
                  <h2 className="font-display font-bold text-base">Localização Oficial</h2>
                </div>
                <div className="space-y-1 text-sm text-slate-700">
                  <p className="font-semibold text-navy-900">{content.contact.addressReference}</p>
                  <p>{content.contact.cityProvinceCountry}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    content.contact.mapSearchQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-navy-900 border border-slate-300 hover:border-navy-900 rounded-lg transition-colors"
                >
                  <span>Abrir no Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </StaggerCard>

            {/* Transportation Contacts */}
            <StaggerCard className="sm:col-span-2">
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-orange/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-navy-900">
                    <Bus className="h-5 w-5 text-brand-orange" />
                    <h2 className="font-display font-bold text-base">
                      Contactos do Transporte Escolar
                    </h2>
                  </div>
                  <p className="text-xs text-slate-600">{content.transport.slogan}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${content.contact.transportPhone1.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 hover:border-navy-900 rounded-lg font-mono tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-orange" />
                    {content.contact.transportPhone1}
                  </a>
                  <a
                    href={`tel:${content.contact.transportPhone2.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 hover:border-navy-900 rounded-lg font-mono tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-orange" />
                    {content.contact.transportPhone2}
                  </a>
                </div>
              </div>
            </StaggerCard>
          </StaggerGrid>

          {/* Opening Hours */}
          <RevealBlock
            delay={0.1}
            className="lg:col-span-5 p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white space-y-4 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-brand-orange" />
              <h2 className="font-display text-lg font-bold text-navy-900">
                Horário de Funcionamento
              </h2>
            </div>
            <dl className="divide-y divide-slate-100 text-sm">
              {content.contact.openingHours.map((entry) => (
                <div key={entry.day} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <dt className="font-medium text-navy-900">{entry.day}</dt>
                    {entry.note && (
                      <dd className="text-xs text-slate-500 mt-0.5">{entry.note}</dd>
                    )}
                  </div>
                  <dd className="font-mono tabular-nums font-semibold text-slate-800 whitespace-nowrap">
                    {entry.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </RevealBlock>
        </div>
      </section>

      {/* Google Map + Enrollment / Contact Form */}
      <section id="matriculas" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Interactive Enrollment & Contact Form */}
          <RevealBlock className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-navy-900">
                {content.contact.admissionsHeading}
              </h2>
              <p className="text-sm text-slate-600">
                Selecione o tipo de atendimento pretendido e preencha os seus dados para contacto direto pela instituição.
              </p>
            </div>

            {/* Segmented Form Type Switch */}
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setFormType('admissions')}
                className={`flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  formType === 'admissions'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Matrícula {content.identity.academicYear}
              </button>
              <button
                type="button"
                onClick={() => setFormType('contact')}
                className={`flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  formType === 'contact'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Contacto Geral
              </button>
              <button
                type="button"
                onClick={() => setFormType('transport')}
                className={`flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  formType === 'transport'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Transporte Escolar
              </button>
            </div>

            {feedback && (
              <div
                role="status"
                className={`p-4 rounded-xl text-sm border ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                    Nome Completo do Encarregado / Solicitante *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex.: António Manuel"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+244 9XX XXX XXX"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>
              </div>

              {formType === 'admissions' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                      Nome do Estudante (opcional)
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Nome completo do aluno"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                      Nível / Curso Pretendido
                    </label>
                    <select
                      value={educationLevel}
                      onChange={(e) => setEducationLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    >
                      <option value="Ensino Pré-Escolar">Ensino Pré-Escolar</option>
                      <option value="Ensino Primário">Ensino Primário</option>
                      <option value="Ensino Secundário">Ensino Secundário</option>
                      <option value="Curso Técnico Médio de Eletricidade">
                        Curso Técnico Médio de Eletricidade
                      </option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={needsTransport}
                        onChange={(e) => setNeedsTransport(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-brand-orange focus:ring-brand-orange"
                      />
                      <span>Tenho interesse no serviço de Transporte Escolar</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                    Assunto
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={
                      formType === 'transport'
                        ? 'Consulta sobre rota de transporte no Soyo'
                        : 'Assunto do seu contacto'
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Mensagem *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Indique a classe pretendida, bairro de residência ou dúvidas sobre documentação..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 rounded-lg transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'A enviar pedido...' : 'Enviar Pedido'}</span>
              </button>
            </form>
          </RevealBlock>

          {/* Interactive Google Map */}
          <RevealBlock delay={0.12} className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Mapa de Localização — Soyo
              </h2>
              <p className="text-sm text-slate-600">
                Pesquisa de localização configurada com o endereço oficial:{' '}
                <span className="font-medium text-navy-900">
                  {content.contact.mapSearchQuery}
                </span>
              </p>
            </div>
            <CampusMap
              institutionName={content.identity.institutionName}
              addressReference={content.contact.addressReference}
              cityProvinceCountry={content.contact.cityProvinceCountry}
              searchQuery={content.contact.mapSearchQuery}
            />
          </RevealBlock>
        </div>
      </section>

      {/* Dedicated Transportation Section */}
      <section id="transporte" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <RevealBlock className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-orange">
              <Bus className="h-4 w-4" />
              <span>{content.transport.slogan}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 text-balance">
              {content.transport.headline}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {content.transport.description}
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {content.transport.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={whatsappUrl(
                  content.contact.transportPhone1,
                  `Olá! Gostaria de informações sobre o Transporte Escolar do ${content.identity.institutionName}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors font-mono tabular-nums"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp {content.contact.transportPhone1}</span>
              </a>
              <a
                href={whatsappUrl(
                  content.contact.transportPhone2,
                  `Olá! Gostaria de informações sobre o Transporte Escolar do ${content.identity.institutionName}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-navy-900 border border-slate-300 hover:border-navy-900 rounded-lg transition-colors font-mono tabular-nums"
              >
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                <span>WhatsApp {content.contact.transportPhone2}</span>
              </a>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.12} className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
              <SchoolImage
                src={content.transport.imageUrl}
                alt="Transporte escolar seguro e pontual do Complexo Escolar Nzala Nsenga"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                fallbackTitle={content.transport.headline}
              />
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}

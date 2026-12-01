import { useState } from 'react';
import { ArrowRight, Bus, Calendar, MapPin, Phone, ShieldCheck, Zap } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { SchoolImage } from '../components/SchoolEmblem.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { HeroSlideshow } from '../components/HeroSlideshow.tsx';
import { PublicationSlider } from '../components/PublicationSlider.tsx';
import { PhotoGallerySection } from '../components/PhotoGallerySection.tsx';
import {
  AnimatedCounter,
  RevealBlock,
  StaggerCard,
  StaggerGrid,
} from '../components/MotionPrimitives.tsx';

export function HomePage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { content } = useSiteContent();
  const [pubCount, setPubCount] = useState(0);
  const [galleryCount, setGalleryCount] = useState(0);

  const levels = [
    {
      index: '01',
      title: content.about.preschoolTitle,
      description: content.about.preschoolBody,
      image: content.about.preschoolImageUrl,
    },
    {
      index: '02',
      title: content.about.primaryTitle,
      description: content.about.primaryBody,
      image: '/assets/aistudio/images__6__5b60e265.jpg',
    },
    {
      index: '03',
      title: content.about.secondaryTitle,
      description: content.about.secondaryBody,
      image: content.about.secondaryImageUrl,
    },
    {
      index: '04',
      title: content.about.technicalTitle,
      description: content.about.technicalBody,
      image: content.about.electricityCourseImageUrl,
    },
  ];

  return (
    <div>
      <SeoHead
        title={content.seo.homeTitle}
        description={content.seo.homeDescription}
        path="/"
      />

      {/* Animated Rotating Full-Screen Hero */}
      <HeroSlideshow onNavigate={onNavigate} />

      {/* Operational Utility & Live Institutional Metrics Strip */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <RevealBlock delay={0} className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-navy-900">Localização</p>
              <p className="text-slate-600">
                {content.contact.addressReference}, {content.contact.cityProvinceCountry}
              </p>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.05} className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-navy-900">Secretaria e Admissões</p>
              <a
                href={`tel:${content.contact.mainPhone.replace(/\s+/g, '')}`}
                className="font-mono tabular-nums text-slate-700 hover:text-brand-orange transition-colors"
              >
                {content.contact.mainPhone}
              </a>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.1} className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-navy-900">
                Matrículas {content.identity.academicYear}
              </p>
              <p className="text-slate-600">
                {content.home.enrollmentOpen
                  ? 'Pré-inscrições e atendimento abertos'
                  : 'Consulte o calendário junto da secretaria'}
              </p>
            </div>
          </RevealBlock>

          <RevealBlock
            delay={0.15}
            className="flex items-center justify-between gap-4 bg-white px-4 py-3 rounded-xl border border-slate-200"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500">Níveis de Ensino</p>
              <p className="font-display text-2xl font-extrabold text-navy-900">
                <AnimatedCounter value={4} />
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Publicações</p>
              <p className="font-display text-2xl font-extrabold text-brand-orange">
                <AnimatedCounter value={pubCount} />
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Registos</p>
              <p className="font-display text-2xl font-extrabold text-navy-900">
                <AnimatedCounter value={galleryCount} />
              </p>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Institutional Introduction with Official Crest Plaque */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealBlock className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-orange">
              Identidade Institucional · &ldquo;Aqui, o teu filho também é nosso&rdquo;
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 text-balance">
              {content.home.introHeading}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {content.home.introBody}
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/sobre-cursos')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                Conhecer missão, visão e proposta educativa
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.12} className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-7 aspect-[4/5] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
                <SchoolImage
                  src={content.home.facilitiesImageUrl}
                  alt="Emblema oficial do Complexo Escolar Nzala Nsenga"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  fallbackTitle={content.home.facilitiesHeading}
                />
              </div>
              <div className="col-span-5 space-y-4">
                <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
                  <SchoolImage
                    src="/assets/aistudio/images__6__5b60e265.jpg"
                    alt="Edifício oficial do Complexo Escolar Nzala Nsenga"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    fallbackTitle="Campus Soyo"
                  />
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
                  <SchoolImage
                    src="/assets/aistudio/images__11__db072415.jpg"
                    alt="Celebração e graduação de alunos"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    fallbackTitle="Conquistas"
                  />
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Educational Levels with Real Official Photographs */}
      <section className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-2xl mb-12 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-orange">
              Oferta Educativa
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 text-balance">
              Percurso escolar completo do Pré-Escolar ao Ensino Técnico
            </h2>
          </RevealBlock>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {levels.map((level) => (
              <StaggerCard key={level.index}>
                <article
                  className="h-full bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:border-brand-orange/50 hover:shadow-md transition-all duration-200"
                >
                  <div>
                    <div className="aspect-[16/10] bg-navy-950 overflow-hidden">
                      <SchoolImage
                        src={level.image}
                        alt={level.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        fallbackTitle={level.title}
                      />
                    </div>
                    <div className="p-6 space-y-2.5">
                      <span className="font-mono text-xs font-semibold text-brand-orange tabular-nums">
                        {level.index}.
                      </span>
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        {level.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {level.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onNavigate('/sobre-cursos')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-brand-orange transition-colors cursor-pointer"
                    >
                      Ver programa
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Featured Technical & Vocational Course */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch bg-navy-900 text-white rounded-2xl overflow-hidden border border-navy-800 shadow-lg">
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-orange-400">
                <Zap className="h-4 w-4" />
                <span>Formação Técnico-Profissional em Destaque</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                {content.about.electricityCourseTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {content.about.electricityCourseBody}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/sobre-cursos#tecnico')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors cursor-pointer"
                >
                  Detalhes do Curso
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contactos#matriculas')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  Pedir Informações
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 min-h-[320px] overflow-hidden group">
              <SchoolImage
                src={content.about.electricityCourseImageUrl}
                alt="Estudantes em prática do Curso Técnico Médio de Eletricidade"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                fallbackTitle={content.about.electricityCourseTitle}
              />
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Automatic Rotating Publication Slider (Admin-Managed) */}
      <PublicationSlider onNavigate={onNavigate} onCountLoaded={setPubCount} />

      {/* Interactive Official Photo Gallery with Lightbox */}
      <PhotoGallerySection onCountLoaded={setGalleryCount} />

      {/* School Transportation Section */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <RevealBlock className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
              <SchoolImage
                src={content.transport.imageUrl}
                alt="Transporte escolar do Complexo Escolar Nzala Nsenga"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                fallbackTitle={content.transport.headline}
              />
            </div>
          </RevealBlock>
          <RevealBlock delay={0.1} className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-orange">
              <Bus className="h-4 w-4" />
              <span>Transporte Escolar · {content.transport.slogan}</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy-900 text-balance">
              {content.transport.headline}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {content.transport.description}
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              {content.transport.highlights.slice(0, 4).map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contactos#transporte')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
              >
                Contactar Transporte Escolar
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={`https://wa.me/${content.contact.transportPhone1.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-navy-900 bg-white border border-slate-300 hover:border-navy-900 rounded-lg transition-colors font-mono tabular-nums"
              >
                WhatsApp: {content.contact.transportPhone1}
              </a>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Enrollment Campaign Callout */}
      <section className="py-14 bg-navy-900 text-white">
        <RevealBlock className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {content.home.enrollmentHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {content.home.enrollmentBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contactos#matriculas')}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-all hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              Solicitar Matrícula
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={`tel:${content.contact.mainPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors font-mono tabular-nums whitespace-nowrap"
            >
              <Phone className="h-4 w-4" />
              {content.contact.mainPhone}
            </a>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}

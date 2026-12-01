import { ArrowRight, BookOpen, CheckCircle2, Compass, GraduationCap, ShieldCheck, Zap } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { SchoolImage } from '../components/SchoolEmblem.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { RevealBlock, StaggerCard, StaggerGrid } from '../components/MotionPrimitives.tsx';

export function AboutProgramsPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { content } = useSiteContent();

  return (
    <div>
      <SeoHead
        title={content.seo.aboutTitle}
        description={content.seo.aboutDescription}
        path="/sobre-cursos"
      />

      {/* Editorial Header */}
      <section id="instituicao" className="relative bg-navy-950 text-white py-16 sm:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <RevealBlock className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
              {content.identity.locationLabel}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance">
              {content.about.presentationHeading}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              {content.about.presentationBody}
            </p>
          </RevealBlock>
          <RevealBlock delay={0.12} className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-navy-800 bg-navy-900 shadow-xl group">
              <SchoolImage
                src={content.home.heroImageUrl}
                alt={content.about.presentationHeading}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                fallbackTitle={content.identity.institutionName}
                priority
              />
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <StaggerGrid className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <StaggerCard>
            <div
              className="h-full p-8 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4 hover:border-brand-orange/40 hover:-translate-y-1 transition-all duration-200"
            >
              <Compass className="h-6 w-6 text-brand-orange" />
              <h2 className="font-display text-xl font-bold text-navy-900">
                {content.about.missionTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {content.about.missionBody}
              </p>
            </div>
          </StaggerCard>

          <StaggerCard>
            <div
              className="h-full p-8 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4 hover:border-brand-orange/40 hover:-translate-y-1 transition-all duration-200"
            >
              <BookOpen className="h-6 w-6 text-brand-orange" />
              <h2 className="font-display text-xl font-bold text-navy-900">
                {content.about.visionTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {content.about.visionBody}
              </p>
            </div>
          </StaggerCard>

          <StaggerCard>
            <div
              className="h-full p-8 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4 hover:border-brand-orange/40 hover:-translate-y-1 transition-all duration-200"
            >
              <ShieldCheck className="h-6 w-6 text-brand-orange" />
              <h2 className="font-display text-xl font-bold text-navy-900">
                {content.about.valuesTitle}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {content.about.valuesList.map((val) => (
                  <li key={val} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                    <span>{val}</span>
                  </li>
                ))}
              </ul>
            </div>
          </StaggerCard>
        </StaggerGrid>
      </section>

      {/* Academic Levels */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <RevealBlock className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-orange">
              Níveis de Ensino
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              Programas Académicos Estruturados
            </h2>
          </RevealBlock>

          {/* Preschool & Primary */}
          <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                <SchoolImage
                  src={content.about.preschoolImageUrl}
                  alt="Celebração e formatura de alunos do Complexo Escolar Nzala Nsenga"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  fallbackTitle={content.about.preschoolTitle}
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-2.5">
                <span className="font-mono text-xs font-semibold text-brand-orange">01.</span>
                <h3 className="font-display text-2xl font-bold text-navy-900">
                  {content.about.preschoolTitle}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {content.about.preschoolBody}
                </p>
              </div>
              <div className="pt-6 border-t border-slate-200 space-y-2.5">
                <span className="font-mono text-xs font-semibold text-brand-orange">02.</span>
                <h3 className="font-display text-2xl font-bold text-navy-900">
                  {content.about.primaryTitle}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {content.about.primaryBody}
                </p>
              </div>
            </div>
          </RevealBlock>

          {/* Secondary */}
          <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm">
            <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
              <span className="font-mono text-xs font-semibold text-brand-orange">03.</span>
              <h3 className="font-display text-2xl font-bold text-navy-900">
                {content.about.secondaryTitle}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {content.about.secondaryBody}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/contactos#matriculas')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-orange transition-colors cursor-pointer"
                >
                  Consultar vagas para {content.identity.academicYear}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                <SchoolImage
                  src={content.about.secondaryImageUrl}
                  alt="Estudantes e preparação para Exames Provinciais no Ensino Secundário"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  fallbackTitle={content.about.secondaryTitle}
                />
              </div>
            </div>
          </RevealBlock>

          {/* Technical & Vocational + Electricity */}
          <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-navy-900 text-white rounded-2xl border border-navy-800 p-6 sm:p-10 shadow-lg">
            <div id="tecnico" className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-navy-700 bg-navy-950 group">
                <SchoolImage
                  src={content.about.electricityCourseImageUrl}
                  alt="Prática do Curso Técnico Médio de Eletricidade"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  fallbackTitle={content.about.electricityCourseTitle}
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-orange-400">
                  <GraduationCap className="h-4 w-4" />
                  <span>04. {content.about.technicalTitle}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {content.about.technicalBody}
                </p>
              </div>
              <div className="pt-6 border-t border-navy-800 space-y-3">
                <div className="flex items-center gap-2 text-orange-400">
                  <Zap className="h-5 w-5" />
                  <h3 className="font-display text-2xl font-bold text-white">
                    {content.about.electricityCourseTitle}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {content.about.electricityCourseBody}
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/contactos#matriculas')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  Candidatar-se ao Ensino Técnico
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Facilities & Learning Environment */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <RevealBlock className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-orange">
              Espaços Escolares e Comunidade
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy-900">
              {content.about.environmentHeading}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {content.about.environmentBody}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contactos')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
              >
                Agendar contacto ou visita
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/#galeria')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-navy-900 border border-slate-300 hover:border-navy-900 rounded-lg transition-colors cursor-pointer"
              >
                Ver Galeria Completa
              </button>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.12} className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
              <SchoolImage
                src={content.home.facilitiesImageUrl}
                alt="Identidade oficial e campus do Complexo Escolar Nzala Nsenga"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                fallbackTitle={content.about.environmentHeading}
              />
            </div>
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
              <SchoolImage
                src="/assets/aistudio/images__10__9f815dcb.jpg"
                alt="Acto Municipal de Abertura do Ano Lectivo no Soyo"
                className="w-full h-full object-contain bg-white group-hover:scale-105 transition-transform duration-700"
                fallbackTitle="Soyo, Angola"
              />
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}

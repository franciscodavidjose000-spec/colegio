import React, { useState } from 'react';
import { m } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext.tsx';
import { SchoolEmblem } from './SchoolEmblem.tsx';
import { NewsTicker } from './NewsTicker.tsx';

export type PublicRoute = '/' | '/sobre-cursos' | '/comunicados' | '/contactos' | '/admin';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const NAV_LINKS: { label: string; path: PublicRoute }[] = [
  { label: 'Início', path: '/' },
  { label: 'Sobre e Cursos', path: '/sobre-cursos' },
  { label: 'Comunicados', path: '/comunicados' },
  { label: 'Contactos', path: '/contactos' },
];

export function Layout({ currentPath, onNavigate, children }: LayoutProps) {
  const { content } = useSiteContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded-md py-1"
          >
            <SchoolEmblem className="h-9 w-9 shrink-0" logoUrl={content.identity.logoUrl} />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0">
              {content.identity.institutionName}
            </span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links with Animated Underline */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {NAV_LINKS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`relative whitespace-nowrap shrink-0 py-2 transition-colors ${
                    isActive
                      ? 'text-navy-900 font-semibold'
                      : 'hover:text-navy-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <m.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-orange rounded-full"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/contactos#matriculas"
              onClick={(e) => handleLinkClick(e, '/contactos#matriculas')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
            >
              Matrículas {content.identity.academicYear}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg border border-slate-200 text-navy-900 hover:bg-slate-50 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {NAV_LINKS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-navy-50 text-navy-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/contactos#matriculas"
              onClick={(e) => handleLinkClick(e, '/contactos#matriculas')}
              className="block w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover transition-colors"
            >
              Matrículas {content.identity.academicYear}
            </a>
          </div>
        )}
      </header>

      {/* Animated Institutional News Ticker */}
      <NewsTicker onNavigate={onNavigate} />

      {/* Main Page Viewport */}
      <main className="flex-1">{children}</main>

      {/* Editorial Navy Footer */}
      <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-navy-800/80">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <SchoolEmblem className="h-10 w-10 shrink-0" logoUrl={content.identity.logoUrl} />
                <span className="font-display text-base font-bold text-white tracking-tight">
                  {content.identity.institutionName}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300/90">
                {content.footer.summary}
              </p>
              <p className="text-xs text-slate-400">
                {content.contact.addressReference}, {content.contact.cityProvinceCountry}
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-white mb-4">
                Navegação
              </h3>
              <ul className="space-y-2.5 text-sm">
                {NAV_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-white mb-4">
                Contactos Diretos
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <span className="block text-xs text-slate-400">Secretaria Geral</span>
                  <a
                    href={`tel:${content.contact.mainPhone.replace(/\s+/g, '')}`}
                    className="font-mono tabular-nums text-white hover:text-orange-400 transition-colors"
                  >
                    {content.contact.mainPhone}
                  </a>
                </li>
                <li>
                  <span className="block text-xs text-slate-400">Transporte Escolar</span>
                  <div className="space-y-0.5 font-mono tabular-nums">
                    <a
                      href={`tel:${content.contact.transportPhone1.replace(/\s+/g, '')}`}
                      className="block text-white hover:text-orange-400 transition-colors"
                    >
                      {content.contact.transportPhone1}
                    </a>
                    <a
                      href={`tel:${content.contact.transportPhone2.replace(/\s+/g, '')}`}
                      className="block text-white hover:text-orange-400 transition-colors"
                    >
                      {content.contact.transportPhone2}
                    </a>
                  </div>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-white mb-4">
                Horário Semanal
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {content.contact.openingHours.map((entry) => (
                  <li key={entry.day} className="flex items-center justify-between gap-4">
                    <span>{entry.day}</span>
                    <span className="font-mono tabular-nums text-white">{entry.hours}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>{content.footer.copyrightText}</p>
            <a
              href="/admin"
              onClick={(e) => handleLinkClick(e, '/admin')}
              className="text-slate-400 hover:text-white underline underline-offset-4 transition-colors"
            >
              Área Administrativa
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

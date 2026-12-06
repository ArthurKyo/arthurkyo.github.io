import { Command, FileText, Menu, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import { Magnetic } from './Magnetic';

interface NavbarProps {
  onOpenPalette: () => void;
  onOpenCv: () => void;
  isScrolled: boolean;
  reducedMotion: boolean;
  onToggleMotion: () => void;
}

function PinwheelLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M 228 0 C 172.772 0 128 44.772 128 100 L 128 0 L 0 0 L 0 28 C 0 83.228 44.772 128 100 128 L 0 128 L 0 256 L 28 256 C 83.228 256 128 211.228 128 156 L 128 256 L 256 256 L 256 228 C 256 172.772 211.228 128 156 128 L 256 128 L 256 0 Z" />
    </svg>
  );
}

export function Navbar({
  onOpenPalette,
  onOpenCv,
  isScrolled,
  reducedMotion,
  onToggleMotion,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#sistemas', label: 'Projetos' },
    { href: '#engenharia', label: 'Engenharia' },
    { href: '#contato', label: 'Contato' },
  ];

  return (
    <header className={`aurai-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="scroll-rail" aria-hidden="true">
        <div className="scroll-rail-fill" />
      </div>

      <nav className="aurai-nav-inner" aria-label="Navegação principal">
        <div className="aurai-nav-pill liquid-glass">
          <a href="#topo" className="aurai-brand" aria-label="Voltar ao início">
            <Magnetic disabled={reducedMotion} strength={0.28}>
              <PinwheelLogo className="aurai-logo-svg" />
            </Magnetic>
            <span className="aurai-brand-name">{PROFILE.handle}</span>
          </a>

          <div className="aurai-desktop-links">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="aurai-nav-link">
                {item.label}
              </a>
            ))}
          </div>

          <div className="aurai-pill-tools">
            <button
              type="button"
              className={`liquid-tool-btn ${!reducedMotion ? 'is-active' : ''}`}
              onClick={onToggleMotion}
              aria-pressed={!reducedMotion}
              title={reducedMotion ? 'Ativar animações' : 'Reduzir animações'}
            >
              <Sparkles size={13} />
              <span className="aurai-tool-label">{reducedMotion ? 'Estático' : 'Motion'}</span>
            </button>

            <button
              type="button"
              className="liquid-tool-btn cmd-only"
              onClick={onOpenPalette}
              aria-label="Busca rápida (Ctrl+K)"
              title="Busca rápida (Ctrl+K ou ⌘K)"
            >
              <Command size={13} />
              <span>K</span>
            </button>

            <button
              type="button"
              className="aurai-hamburger"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        <div className="aurai-nav-right">
          <Magnetic disabled={reducedMotion} strength={0.25}>
            <button
              type="button"
              onClick={onOpenCv}
              className="liquid-btn-primary btn-shimmer"
            >
              <FileText size={14} />
              <span>Currículo PDF</span>
            </button>
          </Magnetic>
        </div>
      </nav>

      {mobileOpen && (
        <div className="aurai-mobile-drawer liquid-glass-dark" role="dialog" aria-label="Menu de navegação">
          <div className="aurai-mobile-links">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="aurai-mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              className="liquid-btn-primary aurai-mobile-cta"
              onClick={() => {
                setMobileOpen(false);
                onOpenCv();
              }}
            >
              <FileText size={15} />
              <span>Visualizar Currículo PDF</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

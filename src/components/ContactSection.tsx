import { ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { KineticText } from './KineticText';
import { Magnetic } from './Magnetic';

interface ContactSectionProps {
  onOpenCv: () => void;
  reducedMotion: boolean;
}

export function ContactSection({ onOpenCv, reducedMotion }: ContactSectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.14);
  const [copiedKey, setCopiedKey] = useState<'github' | 'linkedin' | 'email' | null>(null);

  const copyLink = async (key: 'github' | 'linkedin' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard API indisponível fora de contexto seguro
    }
  };

  const handlePanelPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      ref={ref}
      className={`section-block contact-section scroll-reveal-3d ${visible ? 'is-visible' : ''}`}
      id="contato"
    >
      <div className="container">
        <div
          className="contact-panel liquid-glass spotlight-surface"
          onPointerMove={handlePanelPointer}
        >
          <div className="contact-copy">
            <span className="contact-availability">
              <span className="status-pulse-dot" aria-hidden="true" />
              {PROFILE.availability}
            </span>

            <KineticText
              text="Vamos construir sistemas sólidos juntos."
              as="h2"
              className="contact-headline"
              trigger="scroll"
            />

            <p className="contact-body">
              Busco oportunidade de <strong>estágio ou desenvolvimento júnior</strong> com foco em
              back-end, full-stack, arquitetura de APIs e produtos que combinam rigor técnico com
              experiência marcante.
            </p>

            <div className="contact-cv-row">
              <Magnetic disabled={reducedMotion}>
                <button type="button" className="liquid-btn-primary btn-shimmer" onClick={onOpenCv}>
                  <FileText size={16} />
                  <span>Visualizar / Salvar CV em PDF</span>
                </button>
              </Magnetic>
            </div>
          </div>

          <div className="contact-actions">
            {PROFILE.email && (
              <div className="contact-link-card liquid-glass-dark">
                <a href={`mailto:${PROFILE.email}`} className="contact-main-link">
                  <Mail size={20} />
                  <div>
                    <strong>E-mail</strong>
                    <span>{PROFILE.email}</span>
                  </div>
                  <ArrowUpRight size={17} />
                </a>
                <button
                  type="button"
                  className="copy-mini-btn"
                  onClick={() => copyLink('email', PROFILE.email)}
                  aria-label="Copiar e-mail"
                >
                  {copiedKey === 'email' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            )}

            <div className="contact-link-card liquid-glass-dark">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-main-link"
                data-cursor-label="ABRIR"
              >
                <Linkedin size={20} />
                <div>
                  <strong>LinkedIn</strong>
                  <span>linkedin.com/in/arthur-kyo</span>
                </div>
                <ArrowUpRight size={17} />
              </a>
              <button
                type="button"
                className="copy-mini-btn"
                onClick={() => copyLink('linkedin', PROFILE.linkedinUrl)}
                aria-label="Copiar link do LinkedIn"
              >
                {copiedKey === 'linkedin' ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>

            <div className="contact-link-card liquid-glass-dark">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-main-link"
                data-cursor-label="ABRIR"
              >
                <Github size={20} />
                <div>
                  <strong>GitHub</strong>
                  <span>github.com/ArthurKyo</span>
                </div>
                <ArrowUpRight size={17} />
              </a>
              <button
                type="button"
                className="copy-mini-btn"
                onClick={() => copyLink('github', PROFILE.githubUrl)}
                aria-label="Copiar link do GitHub"
              >
                {copiedKey === 'github' ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>

            {copiedKey && (
              <div className="copy-toast liquid-glass" role="status" aria-live="polite">
                {copiedKey === 'linkedin'
                  ? 'Link do LinkedIn'
                  : copiedKey === 'github'
                    ? 'Link do GitHub'
                    : 'E-mail'}{' '}
                copiado para a área de transferência.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

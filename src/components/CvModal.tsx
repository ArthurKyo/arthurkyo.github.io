import { ExternalLink, Printer, X } from 'lucide-react';
import { useEffect } from 'react';
import { PROFILE, PROJECTS, TECH_MATRIX } from '../data/portfolioData';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

export function CvModal({ open, onClose }: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const productionTech = TECH_MATRIX.filter((t) => t.status === 'production').map((t) => t.name);
  const studyingTech = TECH_MATRIX.filter((t) => t.status === 'studying').map((t) => t.name);

  return (
    <div
      className="cv-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Currículo Técnico de Arthur Pereira da Costa"
      onClick={onClose}
    >
      <div className="cv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cv-toolbar no-print">
          <span>Pré-visualização para impressão / PDF</span>
          <div className="cv-toolbar-actions">
            <button type="button" className="btn-primary cv-print-btn" onClick={() => window.print()}>
              <Printer size={15} />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button type="button" className="palette-close" onClick={onClose} aria-label="Fechar currículo">
              <X size={18} />
            </button>
          </div>
        </div>

        <article className="cv-sheet">
          <header className="cv-header">
            <div>
              <h1>{PROFILE.name}</h1>
              <p className="cv-role">
                {PROFILE.role} · {PROFILE.availability}
              </p>
            </div>
            <div className="cv-links">
              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
                github.com/ArthurKyo <ExternalLink size={11} />
              </a>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
                linkedin.com/in/arthur-kyo <ExternalLink size={11} />
              </a>
              {PROFILE.email && <span>{PROFILE.email}</span>}
            </div>
          </header>

          <section className="cv-section">
            <h2>Resumo Técnico</h2>
            <p>{PROFILE.bioShort}</p>
          </section>

          <section className="cv-section">
            <h2>Sistemas &amp; Projetos Relevantes</h2>
            <div className="cv-projects">
              {PROJECTS.map((p) => (
                <div key={p.id} className="cv-project-row">
                  <div className="cv-project-head">
                    <strong>{p.name}</strong>
                    <span>{p.categoryLabel}</span>
                  </div>
                  <p>{p.engineeringHighlight}</p>
                  <small>{p.stack.join(' · ')}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="cv-section cv-two-col">
            <div>
              <h2>Em uso nos projetos</h2>
              <p>{productionTech.join(' · ')}</p>
            </div>
            <div>
              <h2>Em estudo contínuo</h2>
              <p>{studyingTech.join(' · ')}</p>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}


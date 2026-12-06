import { Compass, ExternalLink, FileText, Search, Terminal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PROFILE, PROJECTS } from '../data/portfolioData';
import { LabTab } from './SystemsLab';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectLabTab: (tab: LabTab) => void;
  onOpenCv: () => void;
}

interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  group: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectLabTab,
  onOpenCv,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo<PaletteAction[]>(() => {
    const jump = (id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      onClose();
    };

    const items: PaletteAction[] = [
      {
        id: 'open-cv',
        label: 'Visualizar / Salvar Currículo (PDF)',
        hint: 'CV Técnico',
        group: 'Currículo',
        run: () => {
          onClose();
          onOpenCv();
        },
      },
      {
        id: 'lab-catraca',
        label: 'Inspecionar catraca Control iD (FitManager)',
        hint: 'Engenharia',
        group: 'Execução',
        run: () => {
          onSelectLabTab('catraca');
          jump('engenharia');
        },
      },
      {
        id: 'lab-security',
        label: 'Testar quarentena IP+email e MFA (Nexus+)',
        hint: 'Engenharia',
        group: 'Execução',
        run: () => {
          onSelectLabTab('security');
          jump('engenharia');
        },
      },
      {
        id: 'lab-jwt',
        label: 'Inspecionar rotação de Refresh Token (Auth API)',
        hint: 'Engenharia',
        group: 'Execução',
        run: () => {
          onSelectLabTab('jwt');
          jump('engenharia');
        },
      },
      {
        id: 'sec-sistemas',
        label: 'Ir para Projetos selecionados',
        hint: '#sistemas',
        group: 'Navegação',
        run: () => jump('sistemas'),
      },
      {
        id: 'sec-engenharia',
        label: 'Ir para Engenharia & Stack',
        hint: '#engenharia',
        group: 'Navegação',
        run: () => jump('engenharia'),
      },
      {
        id: 'sec-contato',
        label: 'Ir para Contato',
        hint: '#contato',
        group: 'Navegação',
        run: () => jump('contato'),
      },
      {
        id: 'ext-github',
        label: 'Abrir perfil no GitHub (ArthurKyo)',
        hint: 'Externo',
        group: 'Links',
        run: () => {
          window.open(PROFILE.githubUrl, '_blank', 'noreferrer');
          onClose();
        },
      },
      {
        id: 'ext-linkedin',
        label: 'Abrir LinkedIn (Arthur Pereira)',
        hint: 'Externo',
        group: 'Links',
        run: () => {
          window.open(PROFILE.linkedinUrl, '_blank', 'noreferrer');
          onClose();
        },
      },
    ];

    for (const p of PROJECTS) {
      if (p.liveUrl) {
        items.push({
          id: `live-${p.id}`,
          label: `Acessar aplicação: ${p.name}`,
          hint: 'Online',
          group: 'Aplicações',
          run: () => {
            window.open(p.liveUrl, '_blank', 'noreferrer');
            onClose();
          },
        });
      }
    }

    return items;
  }, [onClose, onOpenCv, onSelectLabTab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const activeItem = filtered[selectedIndex];

  return (
    <div
      className="palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida"
      onClick={onClose}
    >
      <div className="palette-modal liquid-glass-dark" onClick={(e) => e.stopPropagation()}>
        <div className="palette-search-row">
          <Search size={17} className="palette-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar projeto, módulo, CV ou link... (↑ ↓)"
            className="palette-input"
            aria-activedescendant={activeItem ? `palette-opt-${activeItem.id}` : undefined}
            onKeyDown={(e) => {
              if (filtered.length === 0) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % filtered.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
              } else if (e.key === 'Home') {
                e.preventDefault();
                setSelectedIndex(0);
              } else if (e.key === 'End') {
                e.preventDefault();
                setSelectedIndex(filtered.length - 1);
              } else if (e.key === 'Enter' && activeItem) {
                e.preventDefault();
                activeItem.run();
              }
            }}
          />
          <button
            type="button"
            className="liquid-icon-close"
            onClick={onClose}
            aria-label="Fechar busca"
          >
            <X size={16} />
          </button>
        </div>

        <div className="palette-results" role="listbox">
          {filtered.length === 0 ? (
            <div className="palette-empty">Nenhum resultado para "{query}".</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                id={`palette-opt-${item.id}`}
                type="button"
                role="option"
                aria-selected={idx === selectedIndex}
                className={`palette-item ${idx === selectedIndex ? 'is-selected' : ''}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={item.run}
              >
                <span className="palette-item-left">
                  {item.group === 'Currículo' ? (
                    <FileText size={14} />
                  ) : item.group === 'Execução' ? (
                    <Terminal size={14} />
                  ) : item.group === 'Aplicações' || item.group === 'Links' ? (
                    <ExternalLink size={14} />
                  ) : (
                    <Compass size={14} />
                  )}
                  <span>{item.label}</span>
                </span>
                <span className="palette-item-hint">{item.hint}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

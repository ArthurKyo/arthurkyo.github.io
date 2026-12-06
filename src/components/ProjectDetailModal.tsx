import {
  Activity,
  ArrowUpRight,
  Check,
  Github,
  Image as ImageIcon,
  Layers,
  Play,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ProjectItem } from '../data/portfolioData';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  reducedMotion: boolean;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  reducedMotion,
  onClose,
}: ProjectDetailModalProps) {
  const [selectedNodeId, setSelectedNodeId] = useState('');
  const [selectedEndpointIdx, setSelectedEndpointIdx] = useState(0);
  const [showDemoGif, setShowDemoGif] = useState(false);
  const [isTracing, setIsTracing] = useState(false);
  const [traceStep, setTraceStep] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!project) return;
    setSelectedNodeId(project.architectureFlow[0]?.id ?? '');
    setSelectedEndpointIdx(0);
    setShowDemoGif(false);
    setIsTracing(false);
    setTraceStep(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [project, onClose]);

  if (!project) return null;

  const activeNodeIdx = Math.max(
    0,
    project.architectureFlow.findIndex((n) => n.id === selectedNodeId),
  );
  const activeNode = project.architectureFlow[activeNodeIdx] ?? project.architectureFlow[0];
  const busProgress =
    ((traceStep !== null ? traceStep : activeNodeIdx) + 1) /
    Math.max(1, project.architectureFlow.length);

  const activeMediaUrl =
    showDemoGif && project.demoGifUrl ? project.demoGifUrl : project.bannerUrl;

  const runTrace = () => {
    if (isTracing) return;
    if (reducedMotion) {
      const last = project.architectureFlow[project.architectureFlow.length - 1];
      if (last) setSelectedNodeId(last.id);
      return;
    }

    setIsTracing(true);
    let step = 0;

    const advance = () => {
      const node = project.architectureFlow[step];
      if (!node) {
        setIsTracing(false);
        setTraceStep(null);
        return;
      }
      setTraceStep(step);
      setSelectedNodeId(node.id);
      step += 1;
      timerRef.current = window.setTimeout(advance, 520);
    };

    advance();
  };

  return createPortal(
    <div
      className="glass-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes técnicos de ${project.name}`}
      onClick={onClose}
    >
      <div className="glass-modal-panel liquid-glass-dark" onClick={(e) => e.stopPropagation()}>
        <div className="glass-modal-header">
          <div>
            <span className="glass-modal-kicker">
              {project.categoryLabel} · {project.year}
            </span>
            <h2 className="glass-modal-title">{project.name}</h2>
          </div>

          <div className="glass-modal-actions">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="liquid-btn-primary"
              >
                <span>Acessar aplicação</span>
                <ArrowUpRight size={15} />
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="liquid-btn"
            >
              <Github size={15} />
              <span>GitHub</span>
            </a>
            <button
              type="button"
              className="liquid-icon-close"
              onClick={onClose}
              aria-label="Fechar detalhes do projeto"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="glass-modal-scroll">
          <p className="glass-modal-tagline">{project.tagline}</p>
          <p className="glass-modal-summary">{project.summary}</p>

          <div className="glass-modal-grid">
            <div className="glass-modal-col">
              <div className="glass-callout">
                <span className="glass-callout-label">Decisão de engenharia</span>
                <p>{project.engineeringHighlight}</p>
              </div>

              <ul className="glass-facts-list">
                {project.facts.map((fact) => (
                  <li key={fact}>
                    <Check size={14} className="fact-icon" aria-hidden="true" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>

              <div className="glass-stack-row">
                {project.stack.map((tech) => (
                  <span key={tech} className="liquid-chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-modal-col">
              {activeMediaUrl && (
                <div className="glass-media-stage">
                  <img
                    src={activeMediaUrl}
                    alt={`Tela do sistema ${project.name}`}
                    className="project-media-img"
                  />
                  {project.demoGifUrl && (
                    <button
                      type="button"
                      className="liquid-btn media-glass-toggle"
                      onClick={() => setShowDemoGif((prev) => !prev)}
                    >
                      <ImageIcon size={13} />
                      <span>{showDemoGif ? 'Ver capa' : 'Ver em funcionamento'}</span>
                    </button>
                  )}
                </div>
              )}

              {project.apiPreview && project.apiPreview.length > 0 && (
                <div className="api-preview-card">
                  <div className="api-preview-head">
                    <span>Endpoints implementados</span>
                    <span>{project.apiPreview[selectedEndpointIdx]?.access}</span>
                  </div>
                  <div className="api-endpoints-list" role="tablist">
                    {project.apiPreview.map((ep, idx) => (
                      <button
                        key={ep.path}
                        type="button"
                        role="tab"
                        aria-selected={idx === selectedEndpointIdx}
                        className={`api-ep-btn ${idx === selectedEndpointIdx ? 'is-active' : ''}`}
                        onClick={() => setSelectedEndpointIdx(idx)}
                      >
                        <span className={`api-method method-${ep.method.toLowerCase()}`}>
                          {ep.method}
                        </span>
                        <span className="api-path">{ep.path}</span>
                        <span className="api-status">{ep.status}</span>
                      </button>
                    ))}
                  </div>
                  <pre className="api-response-box">
                    {project.apiPreview[selectedEndpointIdx]?.response}
                  </pre>
                </div>
              )}

              <div className="arch-explorer">
                <div className="arch-explorer-top">
                  <div className="arch-explorer-head">
                    <Layers size={15} />
                    <span>Fluxo arquitetural</span>
                  </div>
                  <button
                    type="button"
                    className={`liquid-btn trace-glass-btn ${isTracing ? 'is-running' : ''}`}
                    onClick={runTrace}
                    disabled={isTracing}
                  >
                    {isTracing ? <Activity size={13} /> : <Play size={13} />}
                    <span>{isTracing ? 'Rastreando...' : 'Rastrear fluxo'}</span>
                  </button>
                </div>

                <div className="arch-signal-bus" aria-hidden="true">
                  <div
                    className={`arch-signal-fill ${isTracing ? 'is-pulsing' : ''}`}
                    style={{ transform: `scaleX(${busProgress})` }}
                  />
                </div>

                <div className="arch-pipeline" role="tablist">
                  {project.architectureFlow.map((node, i) => {
                    const isSelected = node.id === activeNode?.id;
                    const isPassed = traceStep !== null && i < traceStep;
                    const isCurrent = traceStep === i;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className={`arch-node-btn ${isSelected ? 'is-selected' : ''} ${
                          isPassed ? 'is-traced' : ''
                        } ${isCurrent ? 'is-tracing-now' : ''}`}
                        onClick={() => {
                          setTraceStep(null);
                          setIsTracing(false);
                          setSelectedNodeId(node.id);
                        }}
                      >
                        <div className="arch-node-head">
                          <span className="arch-protocol">{node.protocol}</span>
                          <span className="arch-latency">{node.latency}</span>
                        </div>
                        <span className="arch-label">{node.label}</span>
                      </button>
                    );
                  })}
                </div>

                {activeNode && (
                  <div className="arch-detail-panel" role="tabpanel" key={activeNode.id}>
                    <div className="arch-detail-title">
                      <span>{activeNode.label}</span>
                      <span className="arch-detail-proto">
                        {activeNode.protocol} · {activeNode.latency}
                      </span>
                    </div>
                    <p className="arch-detail-copy">{activeNode.detail}</p>
                    <code className="arch-payload-line">{activeNode.samplePayload}</code>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

import { Cpu } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { TECH_MATRIX, TechItem } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { GlowingPillars } from './GlowingPillars';
import { KineticText } from './KineticText';
import { LiveFlowGraph, TelemetryState } from './LiveFlowGraph';
import { SlidingTabs } from './SlidingTabs';
import { LabTab, SystemsLab } from './SystemsLab';
import { TiltStage3D } from './TiltStage3D';

type GroupFilter = 'all' | TechItem['group'];

const GROUP_TABS: { id: GroupFilter; label: string }[] = [
  { id: 'all', label: 'Tudo' },
  { id: 'backend', label: 'Back-end' },
  { id: 'security', label: 'Segurança' },
  { id: 'frontend', label: 'Front-end' },
  { id: 'quality', label: 'Infra' },
  { id: 'learning', label: 'Estudo' },
];

interface EngineeringStudioProps {
  activeLabTab: LabTab;
  onChangeLabTab: (tab: LabTab) => void;
  reducedMotion: boolean;
}

export function EngineeringStudio({
  activeLabTab,
  onChangeLabTab,
  reducedMotion,
}: EngineeringStudioProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.1);
  const [group, setGroup] = useState<GroupFilter>('all');
  const [selectedTechId, setSelectedTechId] = useState<string>(TECH_MATRIX[0].id);
  const [autoPlay, setAutoPlay] = useState(true);
  const [sequenceKey, setSequenceKey] = useState(0);
  const [telemetry, setTelemetry] = useState<TelemetryState>({
    tab: activeLabTab,
    status: 'scanning',
    label: 'Pipeline de acesso ativo',
    latency: '11 ms',
    pulseKey: 1,
  });

  const handleTelemetryChange = useCallback((next: TelemetryState) => {
    setTelemetry(next);
  }, []);

  const visibleItems =
    group === 'all' ? TECH_MATRIX : TECH_MATRIX.filter((t) => t.group === group);
  const activeTech =
    visibleItems.find((t) => t.id === selectedTechId) ?? visibleItems[0] ?? TECH_MATRIX[0];

  return (
    <section
      ref={ref}
      id="engenharia"
      className={`section-block scroll-reveal-3d ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <div className="section-head">
          <div>
            <KineticText
              text="Engenharia em execução"
              as="h2"
              className="section-title"
              trigger="scroll"
            />
            <p className="section-lead">
              Três frentes integradas — e um console ao vivo para testar regras de catraca, MFA e
              rotação JWT em tempo real.
            </p>
          </div>
        </div>

        <GlowingPillars reducedMotion={reducedMotion} />

        <div className="studio-split">
          <div className="studio-console-col" id="apresentacao">
            <TiltStage3D maxTilt={2.6} disabled={reducedMotion}>
              <div className="studio-lab-shell">
                <LiveFlowGraph telemetry={telemetry} reducedMotion={reducedMotion} />
                <SystemsLab
                  activeTab={activeLabTab}
                  onChangeTab={(tab) => {
                    onChangeLabTab(tab);
                    setSequenceKey((k) => k + 1);
                  }}
                  autoPlay={autoPlay && visible}
                  sequenceKey={sequenceKey}
                  reducedMotion={reducedMotion}
                  onUserInteract={() => setAutoPlay(false)}
                  onResumeAuto={() => {
                    setAutoPlay(true);
                    setSequenceKey((k) => k + 1);
                  }}
                  onTelemetryChange={handleTelemetryChange}
                />
              </div>
            </TiltStage3D>
          </div>

          <div className="studio-stack-col">
            <div className="studio-stack-panel liquid-glass spotlight-surface">
              <div className="studio-stack-head">
                <span className="inspector-badge">
                  <Cpu size={15} />
                  <span>Stack &amp; aplicação real</span>
                </span>
                <SlidingTabs
                  items={GROUP_TABS}
                  activeId={group}
                  onChange={setGroup}
                  ariaLabel="Filtrar tecnologias"
                  variant="compact"
                  roleMode="group"
                />
              </div>

              <div className="studio-tech-pills">
                {visibleItems.map((tech) => {
                  const selected = tech.id === activeTech.id;
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      className={`studio-tech-pill ${selected ? 'is-selected' : ''} ${
                        tech.status === 'studying' ? 'is-studying' : ''
                      }`}
                      onClick={() => setSelectedTechId(tech.id)}
                    >
                      <span>{tech.name}</span>
                      <span className="studio-pill-badge">
                        {tech.status === 'production' ? 'Uso' : 'Estudo'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTech.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="studio-tech-detail liquid-glass-dark"
                >
                  <div className="studio-detail-head">
                    <strong>{activeTech.name}</strong>
                    <span>{activeTech.groupLabel}</span>
                  </div>
                  <p>{activeTech.howUsed}</p>
                  <div className="editorial-stack-strip">
                    {activeTech.projects.map((p) => (
                      <span key={p} className="liquid-chip">
                        {p}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

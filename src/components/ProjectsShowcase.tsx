import { ArrowUpRight, ExternalLink, Github, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useState } from 'react';
import { OTHER_REPOS, PROJECTS, ProjectItem } from '../data/portfolioData';
import { KineticText } from './KineticText';
import { ProjectDetailModal } from './ProjectDetailModal';
import { SlidingTabs } from './SlidingTabs';

const ProjectsRibbon3D = lazy(() =>
  import('./ProjectsRibbon3D').then((m) => ({ default: m.ProjectsRibbon3D })),
);

type CategoryFilter = 'all' | ProjectItem['category'];

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Todos (5)' },
  { id: 'saas', label: 'SaaS' },
  { id: 'backend', label: 'Back-end' },
  { id: 'web', label: 'Web' },
];

function DogSilhouetteHomage() {
  const [turbo, setTurbo] = useState(false);

  return (
    <button
      type="button"
      className={`dog-homage liquid-chip ${turbo ? 'is-turbo' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        setTurbo((prev) => !prev);
      }}
      title="Clique para acelerar — homenagem ao mascote SVG animado do Flaw Medeiros"
      aria-label="Homenagem ao mascote SVG animado do Flaw Medeiros"
    >
      <svg viewBox="0 0 120 44" className="dog-svg" aria-hidden="true">
        <g className="dog-body-group">
          <path
            d="M28 24 C36 17, 56 17, 68 20 L76 13 L84 14 L88 18 L82 22 L73 25 C64 29, 44 29, 31 28 Z"
            fill="currentColor"
          />
          <path d="M77 13 L74 7 L80 11 Z" fill="currentColor" />
          <path
            className="dog-tail"
            d="M29 23 Q19 16 16 20"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          <line
            className="dog-leg leg-back"
            x1="34"
            y1="27"
            x2="29"
            y2="39"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line
            className="dog-leg leg-front"
            x1="68"
            y1="25"
            x2="75"
            y2="39"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
        <circle className="paw-dust d1" cx="20" cy="39" r="1.4" fill="currentColor" />
        <circle className="paw-dust d2" cx="12" cy="37" r="1.1" fill="currentColor" />
      </svg>
      <span className="dog-caption">{turbo ? 'Sprint' : 'SVG'}</span>
    </button>
  );
}

interface ProjectsShowcaseProps {
  reducedMotion: boolean;
}

export function ProjectsShowcase({ reducedMotion }: ProjectsShowcaseProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleProjects =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section id="sistemas" className="projects-act">
      <Suspense fallback={null}>
        <ProjectsRibbon3D
          reducedMotion={reducedMotion}
          onSelectProject={setSelectedProject}
        />
      </Suspense>

      <div id="catalogo-projetos" className="section-block catalog-section">
        <div className="container">
          <div className="section-head">
            <div>
              <KineticText
                text="Índice técnico dos sistemas"
                as="h2"
                className="section-title"
                trigger="scroll"
              />
              <p className="section-lead">
                Cada card abre o raio-x arquitetural completo, rotas da API e links diretos para
                aplicação e código-fonte.
              </p>
            </div>

            <SlidingTabs
              items={CATEGORY_TABS}
              activeId={filter}
              onChange={setFilter}
              ariaLabel="Filtrar projetos por área"
              roleMode="group"
            />
          </div>

          <motion.div layout className="compact-projects-grid">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, idx) => {
                const hasBanner = Boolean(project.bannerUrl && !brokenImages[project.id]);
                return (
                  <motion.article
                    key={project.id}
                    id={`projeto-${project.slug}`}
                    layout
                    initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                    viewport={{ once: true, amount: 0.06 }}
                    transition={{
                      duration: 0.45,
                      delay: reducedMotion ? 0 : idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="compact-project-card liquid-glass spotlight-surface"
                    onClick={() => setSelectedProject(project)}
                    data-cursor-label={project.name}
                    data-cursor-sub="Abrir arquitetura ↗"
                  >
                    <div className="compact-project-media">
                      {hasBanner ? (
                        <img
                          src={project.bannerUrl}
                          alt={`Interface real do ${project.name}`}
                          loading="lazy"
                          className="compact-media-img"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [project.id]: true }))
                          }
                        />
                      ) : (
                        <div className="compact-api-thumb">
                          <span className="compact-api-kicker">{project.categoryLabel}</span>
                          <div className="compact-api-mini-list">
                            {project.apiPreview?.slice(0, 2).map((ep) => (
                              <div key={ep.path} className="compact-api-mini-row">
                                <span className={`api-method method-${ep.method.toLowerCase()}`}>
                                  {ep.method}
                                </span>
                                <span className="api-path">{ep.path}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <span
                        className="compact-accent-dot"
                        style={{ backgroundColor: project.accent }}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="compact-project-body">
                      <div className="compact-project-top">
                        <span className="editorial-cat">{project.categoryLabel}</span>
                        {project.id === 'flaw-medeiros' && <DogSilhouetteHomage />}
                      </div>

                      <h3 className="compact-project-title">{project.name}</h3>
                      <p className="compact-project-tagline">{project.tagline}</p>

                      <div className="editorial-stack-strip">
                        {project.stack.slice(0, 3).map((tech) => (
                          <span key={tech} className="liquid-chip">
                            {tech}
                          </span>
                        ))}
                        {project.stack.length > 3 && (
                          <span className="liquid-chip">+{project.stack.length - 3}</span>
                        )}
                      </div>

                      <div
                        className="compact-project-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="liquid-btn-primary compact-action-btn"
                          onClick={() => setSelectedProject(project)}
                        >
                          <Layers size={14} />
                          <span>Arquitetura</span>
                        </button>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="liquid-btn compact-action-btn"
                          >
                            <ExternalLink size={14} />
                            <span>Ao vivo</span>
                          </a>
                        )}

                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="liquid-btn compact-action-icon"
                          aria-label={`Código-fonte de ${project.name} no GitHub`}
                          title="Código no GitHub"
                        >
                          <Github size={15} />
                        </a>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>

          <div className="other-repos-block">
            <div className="other-repos-head">
              <div>
                <h3 className="other-repos-title">Outros repositórios no GitHub</h3>
                <p className="other-repos-lead">
                  Modelagens distribuídas, estudos de código-fonte e front-end analítico.
                </p>
              </div>
            </div>

            <div className="other-repos-grid">
              {OTHER_REPOS.map((repo) => (
                <a
                  key={repo.id}
                  href={repo.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="other-repo-card liquid-glass spotlight-surface"
                  data-cursor-label={repo.name}
                  data-cursor-sub="GitHub ↗"
                >
                  <div className="other-repo-top">
                    <span className="other-repo-kind">{repo.kind}</span>
                    <ArrowUpRight size={15} />
                  </div>
                  <strong className="other-repo-name">{repo.name}</strong>
                  <p className="other-repo-desc">{repo.description}</p>
                  <div className="editorial-stack-strip">
                    {repo.stack.slice(0, 3).map((tech) => (
                      <span key={tech} className="liquid-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        reducedMotion={reducedMotion}
      />
    </section>
  );
}

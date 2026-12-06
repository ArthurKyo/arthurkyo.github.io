import { useEffect, useRef, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { ContactSection } from './components/ContactSection';
import { CvModal } from './components/CvModal';
import { EngineeringStudio } from './components/EngineeringStudio';
import { InteractiveCursor } from './components/InteractiveCursor';
import { Navbar } from './components/Navbar';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { ScrollVideoHero } from './components/ScrollVideoHero';
import { SectionWayfinder } from './components/SectionWayfinder';
import { LabTab } from './components/SystemsLab';
import { WildManifesto } from './components/WildManifesto';
import { PROFILE } from './data/portfolioData';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [activeLabTab, setActiveLabTab] = useState<LabTab>('catraca');
  const [isScrolled, setIsScrolled] = useState(false);
  const abyssRef = useRef<HTMLDivElement | null>(null);

  const [systemReducedMotion, setSystemReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);

  const reducedMotion = motionOverride ?? systemReducedMotion;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('motion-reduced', reducedMotion);
    return () => document.documentElement.classList.remove('motion-reduced');
  }, [reducedMotion]);

  useEffect(() => {
    let rafId = 0;
    let lastScrolled = false;

    const updateScroll = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const max = document.documentElement.scrollHeight - vh;
      const progress = max > 0 ? clamp01(window.scrollY / max) : 0;

      // Update scroll progress bar via CSS var — zero React tree re-renders on scroll
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

      const scrolledNow = progress > 0.08;
      if (scrolledNow !== lastScrolled) {
        lastScrolled = scrolledNow;
        setIsScrolled(scrolledNow);
      }

      // Continuous scroll-driven atmospheric depth (zero abrupt cut)
      const abyss = abyssRef.current;
      if (abyss) {
        const sistemas = document.getElementById('sistemas');
        const contato = document.getElementById('contato');
        if (sistemas) {
          const sRect = sistemas.getBoundingClientRect();
          const enterAbyss = clamp01((vh * 0.9 - sRect.top) / (vh * 0.95));
          let liftAtContact = 0;
          if (contato) {
            const cRect = contato.getBoundingClientRect();
            liftAtContact = clamp01((vh * 0.95 - cRect.top) / (vh * 0.85));
          }
          const opacity = enterAbyss * 0.86 - liftAtContact * 0.42;
          abyss.style.opacity = clamp01(opacity).toFixed(3);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app-shell">
      {/* Continuous atmospheric sky-ocean backdrop with scroll-driven sapphire depth */}
      <div className="atmosphere-canvas" aria-hidden="true">
        <div className="atmo-orb orb-sky" />
        <div className="atmo-orb orb-cyan" />
        <div className="atmo-orb orb-amber" />
        <div ref={abyssRef} className="atmosphere-abyss" />
      </div>

      <InteractiveCursor disabled={reducedMotion} />

      <a href="#sistemas" className="skip-link">
        Pular para os projetos
      </a>

      <Navbar
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenCv={() => setCvOpen(true)}
        isScrolled={isScrolled}
        reducedMotion={reducedMotion}
        onToggleMotion={() => setMotionOverride((prev) => !(prev ?? systemReducedMotion))}
      />

      <SectionWayfinder />

      <main className="main-stage">
        <ScrollVideoHero
          reducedMotion={reducedMotion}
          onOpenCv={() => setCvOpen(true)}
        />
        <WildManifesto reducedMotion={reducedMotion} />
        <ProjectsShowcase reducedMotion={reducedMotion} />
        <EngineeringStudio
          activeLabTab={activeLabTab}
          onChangeLabTab={setActiveLabTab}
          reducedMotion={reducedMotion}
        />
        <ContactSection
          onOpenCv={() => setCvOpen(true)}
          reducedMotion={reducedMotion}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>
            {PROFILE.name} ({PROFILE.handle})
          </span>
          <div className="footer-links">
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectLabTab={setActiveLabTab}
        onOpenCv={() => setCvOpen(true)}
      />

      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </div>
  );
}

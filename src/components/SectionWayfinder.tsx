import { useEffect, useState } from 'react';

const WAYPOINTS = [
  { id: 'topo', label: 'Início' },
  { id: 'manifesto', label: 'Manifesto' },
  { id: 'sistemas', label: 'Projetos' },
  { id: 'engenharia', label: 'Engenharia' },
  { id: 'contato', label: 'Contato' },
];

export function SectionWayfinder() {
  const [activeId, setActiveId] = useState('topo');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const evaluate = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const hero = document.getElementById('topo');
      const threshold = hero ? hero.offsetHeight - vh * 0.65 : 600;
      setVisible(window.scrollY > threshold);

      const probeY = vh * 0.42;
      let current = WAYPOINTS[0].id;

      for (const wp of WAYPOINTS) {
        const el = document.getElementById(wp.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY * 0.35) {
          current = wp.id;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluate);
      }
    };

    evaluate();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <aside
      className={`wayfinder ${visible ? 'is-shown' : ''}`}
      aria-label="Navegação por seções"
    >
      {WAYPOINTS.map((wp) => {
        const isActive = wp.id === activeId;
        return (
          <a
            key={wp.id}
            href={`#${wp.id}`}
            className={`wayfinder-dot ${isActive ? 'is-active' : ''}`}
            aria-current={isActive ? 'location' : undefined}
          >
            <span className="wayfinder-label">{wp.label}</span>
            <span className="wayfinder-pip" aria-hidden="true" />
          </a>
        );
      })}
    </aside>
  );
}

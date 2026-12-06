import { Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { ReactNode, useEffect, useRef } from 'react';

interface GlowingCardProps {
  title: string;
  description: string;
  metric: string;
  icon: ReactNode;
  gradientStops: string;
  delay: number;
  reducedMotion: boolean;
}

function GlowingFeatureCard({
  title,
  description,
  metric,
  icon,
  gradientStops,
  delay,
  reducedMotion,
}: GlowingCardProps) {
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const angleRef = useRef(137);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    angleRef.current = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 90;

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = 0;
        surfaceRef.current?.style.setProperty('--border-angle', `${angleRef.current.toFixed(1)}deg`);
      });
    }
  };

  const staticAuraGradient = `linear-gradient(137deg, ${gradientStops})`;
  const reactiveBorderGradient = `linear-gradient(var(--border-angle, 137deg), ${gradientStops})`;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={reducedMotion ? undefined : { y: -5 }}
      whileTap={reducedMotion ? undefined : { scale: 0.985 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : delay }}
      onPointerMove={handlePointerMove}
      className="glow-card-wrap"
    >
      {/* Decoupled static GPU aura — never repaints on mousemove */}
      <div
        className="glow-card-aura"
        style={{ background: staticAuraGradient }}
        aria-hidden="true"
      />

      <div
        ref={surfaceRef}
        className="glow-card-surface"
        style={{
          background: `linear-gradient(155deg, rgba(10, 22, 36, 0.94), rgba(14, 29, 48, 0.9)) padding-box, ${reactiveBorderGradient} border-box`,
        }}
      >
        <div className="glow-card-inner">
          <div className="glow-card-top">
            <div className="glow-card-icon">{icon}</div>
            <span className="glow-card-metric">{metric}</span>
          </div>

          <div className="glow-card-copy">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface GlowingPillarsProps {
  reducedMotion: boolean;
}

export function GlowingPillars({ reducedMotion }: GlowingPillarsProps) {
  return (
    <div className="glow-pillars-grid" aria-label="Pilares de engenharia full-stack">
      <GlowingFeatureCard
        title="Back-end & Hardware"
        metric="Node · Python · .fcgi"
        icon={<Cpu size={30} strokeWidth={2.2} />}
        description="APIs em Python e Node.js com regras determinísticas, webhooks idempotentes e ponte direta para catracas Control iD."
        gradientStops="#FF3D77 0%, #FFB1CE 45%, #FF9D3C 100%"
        delay={0.08}
        reducedMotion={reducedMotion}
      />

      <GlowingFeatureCard
        title="Front-end & Motion"
        metric="Three.js · GLSL · 60fps"
        icon={<Sparkles size={30} strokeWidth={2.2} />}
        description="Shaders WebGL, coreografias Web Animations, SVG quadro a quadro e interfaces Liquid Glass desenhadas para fluidez real."
        gradientStops="#FFFFFF 0%, #7DD3FC 45%, #06B6D4 100%"
        delay={0.18}
        reducedMotion={reducedMotion}
      />

      <GlowingFeatureCard
        title="Segurança & Escala"
        metric="scrypt · MFA · RLS"
        icon={<ShieldCheck size={30} strokeWidth={2.2} />}
        description="Quarentena IP+e-mail, MFA step-up, Row Level Security no PostgreSQL e auditoria append-only cobertas por testes."
        gradientStops="#4361EE 0%, #E0AEFF 45%, #F72585 100%"
        delay={0.28}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

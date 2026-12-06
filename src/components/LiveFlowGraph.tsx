import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { LabTab } from './SystemsLab';

export type TelemetryStatus = 'ok' | 'err' | 'warn' | 'scanning';

export interface TelemetryState {
  tab: LabTab;
  status: TelemetryStatus;
  label: string;
  latency: string;
  pulseKey: number;
}

interface LiveFlowGraphProps {
  telemetry: TelemetryState;
  reducedMotion: boolean;
}

const FLOW_TOPOLOGIES: Record<LabTab, { nodes: string[]; protocol: string }> = {
  catraca: {
    nodes: ['Control iD', 'Bridge .fcgi', '10 Regras', 'SSE + Pix'],
    protocol: 'HTTP .fcgi → EventStream',
  },
  security: {
    nodes: ['Cliente', 'IP+Email Guard', 'scrypt + MFA', 'Audit Log'],
    protocol: 'Rate Limit → Append-Only',
  },
  jwt: {
    nodes: ['Cliente', '/auth/refresh', 'Revoke vN', 'Issue vN+1'],
    protocol: 'PyJWT → PostgreSQL 16',
  },
};

const NODE_X = [66, 236, 404, 574];
const NODE_Y = 46;

export function LiveFlowGraph({ telemetry, reducedMotion }: LiveFlowGraphProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Pause SVG packet animations whenever the engineering section is offscreen
  useEffect(() => {
    const el = containerRef.current;
    const svg = svgRef.current;
    if (!el || !svg || typeof svg.pauseAnimations !== 'function') return;

    if (reducedMotion) {
      svg.pauseAnimations();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          svg.unpauseAnimations();
        } else {
          svg.pauseAnimations();
        }
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const topology = FLOW_TOPOLOGIES[telemetry.tab];
  const colorMap: Record<TelemetryStatus, string> = {
    ok: '#5eead4',
    err: '#ff8e9e',
    warn: '#fcd34d',
    scanning: '#7cebf7',
  };
  const strokeColor = colorMap[telemetry.status];

  return (
    <div
      ref={containerRef}
      className={`live-flow-graph is-${telemetry.status}`}
      aria-label="Fluxo de dados em tempo real"
    >
      <div className="live-flow-meta">
        <span className="live-flow-status">
          <span className="live-flow-dot" style={{ backgroundColor: strokeColor }} />
          <span>{telemetry.label}</span>
        </span>
        <span className="live-flow-proto">
          {topology.protocol} · {telemetry.latency}
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 640 88"
        className="live-flow-svg"
        role="img"
        aria-label={`Pipeline ${topology.nodes.join(' para ')}`}
      >
        {[0, 1, 2].map((segIdx) => {
          const x1 = NODE_X[segIdx] + 44;
          const x2 = NODE_X[segIdx + 1] - 44;
          const midX = (x1 + x2) / 2;
          const arcY = segIdx % 2 === 0 ? NODE_Y - 14 : NODE_Y + 14;
          const pathD = `M ${x1} ${NODE_Y} Q ${midX} ${arcY} ${x2} ${NODE_Y}`;
          const pathId = `flow-seg-${telemetry.tab}-${segIdx}`;

          return (
            <g key={pathId}>
              <path
                d={pathD}
                fill="none"
                stroke="rgba(255, 255, 255, 0.16)"
                strokeWidth="1.6"
              />
              <motion.path
                id={pathId}
                key={`${pathId}-${telemetry.pulseKey}`}
                d={pathD}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2"
                strokeLinecap="round"
                initial={reducedMotion ? false : { pathLength: 0, opacity: 0.35 }}
                animate={{ pathLength: 1, opacity: 0.92 }}
                transition={{
                  duration: 0.5,
                  delay: segIdx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
              {!reducedMotion && (
                /* Filter-free pure vector optical glow (0 feGaussianBlur overhead) */
                <g>
                  <circle r="6.2" fill={strokeColor} opacity="0.28" />
                  <circle r="2.8" fill={strokeColor} />
                  <animateMotion
                    dur={`${1.4 + segIdx * 0.12}s`}
                    begin={`${segIdx * 0.25}s`}
                    repeatCount="indefinite"
                    path={pathD}
                  />
                </g>
              )}
            </g>
          );
        })}

        {topology.nodes.map((nodeLabel, idx) => {
          const cx = NODE_X[idx];
          const isAlertNode = telemetry.status === 'err' && idx === 2;
          const nodeStroke = isAlertNode ? '#ff8e9e' : strokeColor;

          return (
            <g key={nodeLabel}>
              <rect
                x={cx - 46}
                y={NODE_Y - 17}
                width="92"
                height="34"
                rx="17"
                fill="rgba(8, 22, 38, 0.88)"
                stroke={nodeStroke}
                strokeOpacity={isAlertNode ? 0.95 : 0.45}
                strokeWidth="1.2"
              />
              <text
                x={cx}
                y={NODE_Y + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10.2"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="500"
              >
                {nodeLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

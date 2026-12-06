import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OTHER_REPOS, PROJECTS, ProjectItem } from '../data/portfolioData';
import { dispatchCursorPill } from './InteractiveCursor';

interface ProjectsRibbon3DProps {
  reducedMotion: boolean;
  onSelectProject: (project: ProjectItem) => void;
}

interface RibbonWorkItem {
  indexLabel: string;
  title: string;
  subtitle: string;
  category: string;
  accent: string;
  stack: string[];
  bannerUrl?: string;
  routes?: { method: string; path: string; status: string }[];
  project?: ProjectItem;
  repoUrl: string;
}

const RIBBON_WORK: RibbonWorkItem[] = [
  ...PROJECTS.map((project, idx) => ({
    indexLabel: `0${idx + 1}`,
    title: project.name,
    subtitle: project.tagline,
    category: project.categoryLabel,
    accent: project.accent,
    stack: project.stack.slice(0, 3),
    bannerUrl: project.bannerUrl,
    routes: project.apiPreview?.map((ep) => ({
      method: ep.method,
      path: ep.path,
      status: ep.status,
    })),
    project,
    repoUrl: project.repoUrl,
  })),
  ...OTHER_REPOS.slice(0, 3).map((repo, idx) => ({
    indexLabel: `0${PROJECTS.length + idx + 1}`,
    title: repo.name,
    subtitle: repo.description.slice(0, 74) + '…',
    category: repo.kind,
    accent: idx === 0 ? '#38bdf8' : idx === 1 ? '#a78bfa' : '#5eead4',
    stack: repo.stack.slice(0, 3),
    repoUrl: repo.repoUrl,
  })),
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintCardCanvas(
  canvas: HTMLCanvasElement,
  item: RibbonWorkItem,
  loadedImg: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 1280;
  const H = 800;
  ctx.save();
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);

  // Deep sapphire-obsidian base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a192b');
  bg.addColorStop(0.55, '#071220');
  bg.addColorStop(1, '#050c17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient glow tinted by project accent
  const glow = ctx.createRadialGradient(W * 0.78, H * 0.16, 20, W * 0.78, H * 0.16, W * 0.62);
  glow.addColorStop(0, `${item.accent}40`);
  glow.addColorStop(0.5, `${item.accent}12`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const stageX = 36;
  const stageY = 34;
  const stageW = W - 72;
  const stageH = 446;

  ctx.save();
  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 24);
  ctx.clip();

  if (loadedImg && loadedImg.naturalWidth > 0) {
    const isSvg = item.bannerUrl?.toLowerCase().endsWith('.svg');
    if (isSvg) {
      // Contain-fit SVG banners cleanly with padding so wide brand text never crops
      const pad = 28;
      const availW = stageW - pad * 2;
      const availH = stageH - pad * 2;
      const imgRatio = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const boxRatio = availW / availH;
      let dw = availW;
      let dh = availH;
      if (imgRatio > boxRatio) {
        dh = availW / imgRatio;
      } else {
        dw = availH * imgRatio;
      }
      const dx = stageX + (stageW - dw) * 0.5;
      const dy = stageY + (stageH - dh) * 0.5;
      ctx.fillStyle = '#071425';
      ctx.fillRect(stageX, stageY, stageW, stageH);
      ctx.drawImage(loadedImg, dx, dy, dw, dh);
    } else {
      // Cover-crop real raster project screenshots
      const imgRatio = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const boxRatio = stageW / stageH;
      let dw = stageW;
      let dh = stageH;
      let dx = stageX;
      let dy = stageY;
      if (imgRatio > boxRatio) {
        dw = stageH * imgRatio;
        dx = stageX - (dw - stageW) * 0.5;
      } else {
        dh = stageW / imgRatio;
        dy = stageY - (dh - stageH) * 0.5;
      }
      ctx.drawImage(loadedImg, dx, dy, dw, dh);
    }

    // Subtle atmospheric bottom vignette on banner
    const vig = ctx.createLinearGradient(0, stageY + stageH * 0.55, 0, stageY + stageH);
    vig.addColorStop(0, 'rgba(7, 18, 32, 0)');
    vig.addColorStop(1, 'rgba(7, 18, 32, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(stageX, stageY, stageW, stageH);
  } else {
    // Crisp architectural / API stage for backend & blueprint repos
    const stageBg = ctx.createLinearGradient(stageX, stageY, stageX + stageW, stageY + stageH);
    stageBg.addColorStop(0, 'rgba(18, 42, 68, 0.82)');
    stageBg.addColorStop(1, 'rgba(8, 22, 38, 0.92)');
    ctx.fillStyle = stageBg;
    ctx.fillRect(stageX, stageY, stageW, stageH);

    // Subtle technical grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let gx = stageX; gx < stageX + stageW; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, stageY);
      ctx.lineTo(gx, stageY + stageH);
      ctx.stroke();
    }
    for (let gy = stageY; gy < stageY + stageH; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(stageX, gy);
      ctx.lineTo(stageX + stageW, gy);
      ctx.stroke();
    }

    // Top bar inside API/architecture preview (aligned right of the index badge)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.font = '500 21px "IBM Plex Mono", monospace';
    ctx.fillText(`GITHUB / ARTHURKYO · ${item.category.toUpperCase()}`, stageX + 114, stageY + 48);

    const rows =
      item.routes && item.routes.length > 0
        ? item.routes
        : item.stack.map((tech, idx) => ({
            method: idx === 0 ? 'CORE' : idx === 1 ? 'SYNC' : 'DATA',
            path: tech,
            status: 'REAL ARCH',
          }));

    rows.slice(0, 3).forEach((row, idx) => {
      const ry = stageY + 98 + idx * 102;
      drawRoundedRect(ctx, stageX + 32, ry, stageW - 64, 80, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Method badge
      drawRoundedRect(ctx, stageX + 52, ry + 20, 108, 40, 10);
      ctx.fillStyle = `${item.accent}2e`;
      ctx.fill();
      ctx.fillStyle = item.accent;
      ctx.font = '600 21px "IBM Plex Mono", monospace';
      ctx.fillText(row.method, stageX + 74, ry + 48);

      // Path
      ctx.fillStyle = '#ffffff';
      ctx.font = '500 24px "IBM Plex Mono", monospace';
      ctx.fillText(row.path, stageX + 184, ry + 48);

      // Status right-aligned
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.font = '500 20px "IBM Plex Mono", monospace';
      const sw = ctx.measureText(row.status).width;
      ctx.fillText(row.status, stageX + stageW - 58 - sw, ry + 48);
    });
  }
  ctx.restore();

  // Glass border around stage
  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 24);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top-left index badge
  drawRoundedRect(ctx, stageX + 20, stageY + 20, 72, 42, 21);
  ctx.fillStyle = 'rgba(7, 20, 36, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText(item.indexLabel, stageX + 43, stageY + 48);

  // Editorial bottom copy
  ctx.fillStyle = item.accent;
  ctx.font = '500 21px "IBM Plex Mono", monospace';
  ctx.fillText(item.category.toUpperCase(), 42, 542);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 54px "Inter Tight", "Inter", sans-serif';
  ctx.fillText(item.title, 40, 610);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '400 25px "Inter", sans-serif';
  const maxSub = item.subtitle.length > 62 ? `${item.subtitle.slice(0, 61)}…` : item.subtitle;
  ctx.fillText(maxSub, 42, 654);

  // Stack glass pills
  let px = 42;
  const py = 696;
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  for (const tag of item.stack) {
    const tw = ctx.measureText(tag).width + 34;
    if (px + tw > W - 42) break;
    drawRoundedRect(ctx, px, py, tw, 44, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillText(tag, px + 17, py + 29);
    px += tw + 12;
  }
  ctx.restore();
}

interface CardRuntime {
  i: number;
  item: RibbonWorkItem;
  tex: THREE.CanvasTexture;
  geo: THREE.PlaneGeometry;
  mat: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  hoverVal: number;
  hoverTarget: number;
  rect: {
    x: number;
    y: number;
    w: number;
    h: number;
    vw: number;
    vh: number;
    c: number;
    r: number;
  } | null;
}

const VERT_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG_SHADER = `
  uniform sampler2D map;
  uniform float aspect;
  uniform float radius;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vec2 q = (abs(vUv - 0.5) - 0.5) * vec2(aspect, 1.0) + radius;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    float px = fwidth(d);
    float a = 1.0 - smoothstep(-px, px, d);
    if (a < 0.01) discard;

    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

    vec3 c = texture2D(map, uv).rgb;
    c *= mix(1.0, 1.08, uHover);

    float edge = smoothstep(-0.014 - px, -0.014, d);
    vec3 rimColor = mix(vec3(0.75, 0.92, 1.0), vec3(0.49, 0.92, 0.97), uHover);
    float rimStrength = mix(0.16, 0.52, uHover);
    gl_FragColor = vec4(mix(c, rimColor, edge * rimStrength), a);
  }
`;

export function ProjectsRibbon3D({ reducedMotion, onSelectProject }: ProjectsRibbon3DProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const l1Ref = useRef<HTMLDivElement | null>(null);
  const l2Ref = useRef<HTMLDivElement | null>(null);
  const capRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const crossRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const gridHintRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);

  const onSelectRef = useRef(onSelectProject);
  onSelectRef.current = onSelectProject;

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || !isDesktop) {
      dispatchCursorPill(null);
      return;
    }

    const canvas = canvasRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!canvas || !track || !stage) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    const scene = new THREE.Scene();
    const FOV = 35;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    // Ribbon CatmullRomCurve3 rail
    const SAMPLES = 1200;
    const pathP: THREE.Vector3[] = [];
    const pathT: THREE.Vector3[] = [];
    const PH0 = -1.5;
    const PH1 = Math.PI * 2 + 1.35;

    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const ph = mix(PH0, PH1, t);
      const cs = Math.cos(ph);
      const u = 2 * t - 1;
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(
        new THREE.Vector3(
          edge * Math.sin(ph) * depth * 0.561,
          0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
          -depth,
        ),
      );
    }
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    path.arcLengthDivisions = 1500;
    const PATH_L = path.getLength();
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }

    const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    const CARD_W = 2.1;
    const CARD_H = 1.32;
    const GAP = 0.035;
    const STEP = CARD_W + GAP;
    const NX = 18;
    const NY = 2;

    let disposed = false;
    let scheduleRenderRef: () => void = () => {};
    const cards: CardRuntime[] = RIBBON_WORK.map((item, i) => {
      const offscreen = document.createElement('canvas');
      offscreen.width = 960;
      offscreen.height = 600;
      paintCardCanvas(offscreen, item, null);

      const tex = new THREE.CanvasTexture(offscreen);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;

      if (item.bannerUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (disposed) return;
          paintCardCanvas(offscreen, item, img);
          tex.needsUpdate = true;
          scheduleRenderRef();
        };
        img.src = item.bannerUrl;
      }

      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT_SHADER,
        fragmentShader: FRAG_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: tex },
          aspect: { value: CARD_W / CARD_H },
          radius: { value: 0.022 },
          uHover: { value: 0 },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      return {
        i,
        item,
        tex,
        geo,
        mat,
        mesh,
        hoverVal: 0,
        hoverTarget: 0,
        rect: null,
      };
    });

    const GZ = 8;
    let W = 1;
    let H = 1;
    let asp = 1;
    let cols = 3;
    let rows = 2;
    let tanH = 0.3153;

    const resize = () => {
      W = stage.clientWidth || window.innerWidth;
      H = stage.clientHeight || window.innerHeight;
      asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
      cols = asp < 0.9 ? 2 : 3;
      rows = asp < 0.9 ? 3 : 2;
      scheduleRenderRef();
    };

    resize();
    window.addEventListener('resize', resize);

    const gridPoseMetrics = (i: number) => {
      const vh = 2 * GZ * tanH;
      const vw = vh * asp;
      const gw = vw * (cols === 3 ? 0.74 : 0.88);
      const gap = gw * 0.022;
      const cw = (gw - gap * (cols - 1)) / cols;
      const ch = cw / (CARD_W / CARD_H);
      const gh = ch * rows + gap * 1.55 * (rows - 1);
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        x: -gw / 2 + cw / 2 + c * (cw + gap),
        y: gh / 2 - ch / 2 - r * (ch + gap * 1.55),
        w: cw,
        h: ch,
        vw,
        vh,
        c,
        r,
      };
    };

    let target = 0;
    let p = 0;
    let isActiveViewport = false;
    let hoveredCard: CardRuntime | null = null;

    const readScroll = () => {
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const nextTarget = clamp(-rect.top / maxScroll, 0, 1);

      // Fade bottom HUD smoothly as sticky stage unsticks so it never collides with navbar
      if (hudRef.current) {
        const exitFade = clamp((rect.bottom - window.innerHeight * 0.78) / (window.innerHeight * 0.22), 0, 1);
        hudRef.current.style.opacity = exitFade.toFixed(3);
      }

      if (Math.abs(nextTarget - target) > 0.00005) {
        target = nextTarget;
        scheduleRenderRef();
      }
    };

    readScroll();
    p = target;
    window.addEventListener('scroll', readScroll, { passive: true });

    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    const poseRibbon = (c: CardRuntime, head: number) => {
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    };

    const poseGrid = (c: CardRuntime, q: number) => {
      const g = gridPoseMetrics(c.i);
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const dx = (g.c - (cols - 1) / 2) * 1.2;
      const dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.6 * (1 - q);
      const oy = dy * g.vh * (g.c === 1 ? 0.92 : 0.34) * (1 - q);
      const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);
      const liftZ = c.hoverVal * 0.24;

      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ + liftZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI),
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    };

    const RIB_A = 0.14;
    const RIB_B = 0.63;

    const renderFrame = () => {
      const pp = p;
      const rise = 1 - outCubic(span(pp, 0, 0.12));
      const run = mix(-48, 86, span(pp, 0, 0.58));
      const hlOpacity = 1 - span(pp, 0.52, 0.62);

      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${run.toFixed(2)}vw, ${(rise * 32).toFixed(2)}vh, 0)`;
        l1Ref.current.style.opacity = hlOpacity.toFixed(3);
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `translate3d(${(-run).toFixed(2)}vw, ${(rise * 32).toFixed(2)}vh, 0)`;
        l2Ref.current.style.opacity = hlOpacity.toFixed(3);
      }
      if (capRef.current) {
        capRef.current.style.opacity = String(1 - span(pp, 0.52, 0.57));
        capRef.current.style.transform = `translate(-50%, calc(-50% + ${(rise * 32).toFixed(2)}vh))`;
      }

      const intro = 1 - span(pp, 0, 0.06);
      if (glowRef.current) glowRef.current.style.opacity = String(intro);
      if (crossRef.current) crossRef.current.style.opacity = String(intro);
      if (hintRef.current) hintRef.current.style.opacity = String(intro);

      if (ruleRef.current) {
        ruleRef.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86)).toFixed(4)})`;
      }
      if (gridHintRef.current) {
        gridHintRef.current.style.opacity = String(span(pp, 0.82, 0.92));
      }

      if (pp <= 0.82 && hoveredCard) {
        hoveredCard.hoverTarget = 0;
        hoveredCard = null;
        stage.style.cursor = 'default';
        dispatchCursorPill(null);
      }

      const pr = span(pp, RIB_A, RIB_B);
      const head = mix(0, PATH_L + cards.length * STEP, pr);

      for (const c of cards) {
        c.hoverVal += (c.hoverTarget - c.hoverVal) * 0.14;
        c.mat.uniforms.uHover.value = c.hoverVal;

        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > CARD_W;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else if (c.i < cols * rows) {
          const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
          const q = outCubic(span(pp, st, st + 0.13));
          c.mesh.visible = q > 0.001;
          if (c.mesh.visible) poseGrid(c, q);
        } else {
          c.mesh.visible = false;
          c.rect = null;
        }
      }

      renderer.render(scene, camera);
    };

    const hitTest = (clientX: number, clientY: number): CardRuntime | null => {
      if (p < 0.82) return null;
      const bounds = stage.getBoundingClientRect();
      const nx = (clientX - bounds.left) / W - 0.5;
      const ny = 0.5 - (clientY - bounds.top) / H;
      for (const c of cards) {
        const g = c.rect;
        if (!g) continue;
        const x = nx * g.vw;
        const y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
          return c;
        }
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit !== hoveredCard) {
        if (hoveredCard) hoveredCard.hoverTarget = 0;
        hoveredCard = hit;
        if (hit) {
          hit.hoverTarget = 1;
          stage.style.cursor = 'pointer';
          dispatchCursorPill({
            label: hit.item.title,
            sub: hit.item.project ? 'Explorar arquitetura ↗' : 'Ver no GitHub ↗',
          });
        } else {
          stage.style.cursor = 'default';
          dispatchCursorPill(null);
        }
        scheduleRenderRef();
      }
    };

    const onPointerLeave = () => {
      if (hoveredCard) {
        hoveredCard.hoverTarget = 0;
        hoveredCard = null;
        scheduleRenderRef();
      }
      stage.style.cursor = 'default';
      dispatchCursorPill(null);
    };

    const onClick = (e: MouseEvent) => {
      const hit = hitTest(e.clientX, e.clientY);
      if (!hit) return;
      dispatchCursorPill(null);
      if (hit.item.project) {
        onSelectRef.current(hit.item.project);
      } else {
        window.open(hit.item.repoUrl, '_blank', 'noopener,noreferrer');
      }
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('click', onClick);

    let rafId = 0;
    const loop = () => {
      rafId = 0;
      if (disposed || !isActiveViewport) return;

      p += (target - p) * 0.14;
      const scrollSettled = Math.abs(target - p) < 0.0001;
      if (scrollSettled) p = target;

      let hoverAnimating = false;
      for (const c of cards) {
        if (Math.abs(c.hoverTarget - c.hoverVal) > 0.002) {
          hoverAnimating = true;
          break;
        }
      }

      renderFrame();

      if (!scrollSettled || hoverAnimating) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    scheduleRenderRef = () => {
      if (!rafId && !disposed && isActiveViewport) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isActiveViewport = Boolean(entries[0]?.isIntersecting);
        if (isActiveViewport) {
          readScroll();
          scheduleRenderRef();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
          dispatchCursorPill(null);
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(track);

    // Initial static paint so stage is never blank
    renderFrame();

    return () => {
      disposed = true;
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('click', onClick);
      dispatchCursorPill(null);
      cards.forEach((c) => {
        c.geo.dispose();
        c.mat.dispose();
        c.tex.dispose();
      });
      renderer.dispose();
    };
  }, [isDesktop, reducedMotion]);

  if (reducedMotion || !isDesktop) {
    return null;
  }

  return (
    <div ref={trackRef} className="vante-track" aria-label="Galeria 3D interativa dos projetos">
      <div ref={stageRef} className="vante-stage">
        <div ref={glowRef} className="vante-glow" aria-hidden="true" />
        <div ref={crossRef} className="vante-cross" aria-hidden="true">
          <i>+</i>
        </div>

        <h2 className="vante-headline-wrap" aria-label="Sistemas em movimento">
          <div ref={l1Ref} className="vante-hl vante-l1" aria-hidden="true">
            <span>SISTEMAS EM</span>
          </div>
          <div ref={l2Ref} className="vante-hl vante-l2" aria-hidden="true">
            <span>MOVIMENTO</span>
          </div>
        </h2>

        <div ref={capRef} className="vante-cap">
          Projetos reais do GitHub em fita WebGL 3D.
        </div>

        <div ref={ruleRef} className="vante-rule" aria-hidden="true" />

        <canvas ref={canvasRef} className="vante-canvas" />

        <div ref={hintRef} className="vante-top-hint">
          ROLE PARA GUIAR A FITA 3D · 6 DESTAQUES NA GRADE
        </div>

        <div ref={hudRef} className="vante-bottom-hud">
          <span className="vante-hud-mono">THREE.JS · CATMULL-ROM RAIL · GLSL</span>

          <div ref={gridHintRef} className="vante-grid-ready-pill liquid-chip">
            Clique em qualquer projeto para explorar a arquitetura
          </div>

          <a href="#catalogo-projetos" className="vante-skip-link liquid-tool-btn">
            <span>Catálogo rápido</span>
            <ArrowDown size={13} />
          </a>
        </div>
      </div>
    </div>
  );
}

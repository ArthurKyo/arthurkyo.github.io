import { ArrowDown, ArrowUpRight, FileText, Github, Linkedin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HERO_VIDEO_URL, PROFILE } from '../data/portfolioData';
import { KineticText } from './KineticText';
import { Magnetic } from './Magnetic';

interface ScrollVideoHeroProps {
  reducedMotion: boolean;
  onOpenCv: () => void;
}

const SCENE_CHAPTER_PILLS = [
  'FitManager · Control iD + SQLite WASM',
  'Flaw Medeiros · Clínica Real + Supabase RLS',
  'Auth API & Nexus+ · FastAPI, scrypt & MFA',
];

export function ScrollVideoHero({ reducedMotion, onOpenCv }: ScrollVideoHeroProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrubHudRef = useRef<HTMLDivElement | null>(null);
  const sceneOneRef = useRef<HTMLDivElement | null>(null);
  const sceneTwoRef = useRef<HTMLDivElement | null>(null);
  const videoReadyRef = useRef(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.pause();

    let duration = 0;
    let targetProgress = 0;
    let smoothProgress = 0;
    let rafId = 0;
    let playBlocked = false;
    let touchUnlocked = false;

    const computeScrollProgress = () => {
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      return Math.min(1, Math.max(0, raw));
    };

    const applyVisualState = (p: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.03, p).toFixed(4)})`;
      }

      // Seamless mist-dissolve: video dissolves gently into the identical cerulean atmosphere at 82%..100%
      if (videoReadyRef.current) {
        const dissolve = Math.min(1, Math.max(0, (p - 0.82) / 0.18));
        video.style.opacity = (1 - dissolve).toFixed(3);
      }

      if (scrubHudRef.current) {
        const hudFade = Math.min(1, Math.max(0, (p - 0.8) / 0.15));
        scrubHudRef.current.style.opacity = (1 - hudFade).toFixed(3);
      }

      // Scene 1 visible at 0..0.38, fades out smoothly
      if (sceneOneRef.current) {
        const fadeOut = Math.min(1, Math.max(0, (p - 0.14) / 0.25));
        const opacity = 1 - fadeOut;
        const shiftY = -fadeOut * 34;
        sceneOneRef.current.style.opacity = opacity.toFixed(3);
        sceneOneRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        sceneOneRef.current.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
      }

      // Scene 2 rises while the woman moves (0.38..0.86)
      if (sceneTwoRef.current) {
        const enter = Math.min(1, Math.max(0, (p - 0.36) / 0.18));
        const leave = Math.min(1, Math.max(0, (p - 0.78) / 0.16));
        const opacity = Math.max(0, enter * (1 - leave));
        const shiftY = (1 - enter) * 28 - leave * 22;
        sceneTwoRef.current.style.opacity = opacity.toFixed(3);
        sceneTwoRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        sceneTwoRef.current.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
      }
    };

    const syncVideoPlayback = () => {
      if (!duration || reducedMotion) return false;
      const targetTime = Math.min(
        duration - 0.05,
        Math.max(0.001, targetProgress * (duration - 0.05)),
      );
      const delta = targetTime - video.currentTime;

      if (!playBlocked && delta > 0.045 && delta < 2.4) {
        const rate = Math.min(4.0, Math.max(0.85, delta * 3.6));
        if (Math.abs(video.playbackRate - rate) > 0.08) {
          video.playbackRate = rate;
        }
        if (video.paused && video.readyState >= 2) {
          video.play().catch(() => {
            playBlocked = true;
            if (!video.seeking) {
              try {
                video.currentTime = targetTime;
              } catch {
                // Ignore seek error
              }
            }
          });
        }
        return true;
      }

      if (Math.abs(delta) <= 0.045) {
        if (!video.paused) {
          video.pause();
        }
        return false;
      }

      if (!video.paused) {
        video.pause();
      }
      if (!video.seeking) {
        const stepTime =
          delta < -2.0 || delta >= 2.4 ? targetTime : video.currentTime + delta * 0.45;
        try {
          video.currentTime = Math.min(duration - 0.05, Math.max(0.001, stepTime));
        } catch {
          // Ignore seek errors before full buffer readiness
        }
      }
      return true;
    };

    const tick = () => {
      rafId = 0;
      const diff = targetProgress - smoothProgress;
      smoothProgress += diff * 0.16;

      if (Math.abs(diff) < 0.0006) {
        smoothProgress = targetProgress;
      }

      applyVisualState(smoothProgress);
      const videoStillChasing = syncVideoPlayback();

      if (Math.abs(targetProgress - smoothProgress) >= 0.0006 || videoStillChasing) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const rect = stage.getBoundingClientRect();
      // Completely offscreen below header: pause 4K decoder & skip unnecessary frames
      if (rect.bottom <= -40) {
        if (!video.paused) video.pause();
        if (smoothProgress !== 1) {
          targetProgress = 1;
          smoothProgress = 1;
          applyVisualState(1);
        }
        return;
      }

      targetProgress = computeScrollProgress();
      if (reducedMotion) {
        smoothProgress = targetProgress;
        applyVisualState(smoothProgress);
        return;
      }
      scheduleTick();
    };

    const onLoadedMetadata = () => {
      duration = Number.isFinite(video.duration) ? video.duration : 0;
      video.pause();
      try {
        video.currentTime = 0.001;
      } catch {
        // Ignore initial frame seek errors
      }
      videoReadyRef.current = true;
      setVideoReady(true);
      targetProgress = computeScrollProgress();
      smoothProgress = targetProgress;
      applyVisualState(smoothProgress);
      scheduleTick();
    };

    const onSeeked = () => {
      if (!reducedMotion) {
        scheduleTick();
      }
    };

    if (video.readyState >= 1) {
      onLoadedMetadata();
    } else {
      applyVisualState(0);
    }

    const onLoadedData = () => {
      if (!duration && Number.isFinite(video.duration)) {
        duration = video.duration;
      }
      videoReadyRef.current = true;
      setVideoReady(true);
    };

    // iOS Safari / Android mobile touch unlock: primes decoder on first tap/scroll gesture
    const onFirstTouch = () => {
      if (touchUnlocked || reducedMotion) return;
      touchUnlocked = true;
      playBlocked = false;
      if (video.readyState < 2) {
        video.load();
      }
      video
        .play()
        .then(() => {
          video.pause();
          scheduleTick();
        })
        .catch(() => {
          playBlocked = true;
          scheduleTick();
        });
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('canplay', onLoadedData);
    video.addEventListener('seeked', onSeeked);
    window.addEventListener('touchstart', onFirstTouch, { passive: true, once: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      video.pause();
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('canplay', onLoadedData);
      video.removeEventListener('seeked', onSeeked);
      window.removeEventListener('touchstart', onFirstTouch);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={stageRef}
      id="topo"
      className={`video-hero-track ${reducedMotion ? 'is-static' : ''}`}
      aria-label="Apresentação principal"
    >
      <div className="video-hero-sticky">
        <video
          ref={videoRef}
          src={HERO_VIDEO_URL}
          poster="./og-cover.jpg"
          preload="auto"
          muted
          playsInline
          className={`video-hero-bg ${videoReady ? 'is-ready' : ''}`}
        />

        <div className="video-hero-layer">
          <div ref={sceneOneRef} className="video-scene-one">
            <div className="video-scene-spacer" aria-hidden="true" />

            <div className="video-hero-content">
              <div className="video-hero-left">
                <div
                  className="hero-glass-author liquid-glass hero-enter"
                  style={{ animationDelay: '60ms' }}
                >
                  <div className="avatar-orbit">
                    <img
                      src={PROFILE.avatarUrl}
                      alt={`Foto de ${PROFILE.name}`}
                      width={44}
                      height={44}
                      className="avatar-img"
                    />
                    <span className="avatar-orbit-ring" aria-hidden="true" />
                  </div>
                  <div className="hero-author-copy">
                    <strong>{PROFILE.name}</strong>
                    <span>{PROFILE.role}</span>
                  </div>
                </div>

                <KineticText
                  text="Sistemas vivos, do código à experiência."
                  as="h1"
                  className="aurai-hero-heading"
                  trigger="mount"
                  baseDelayMs={110}
                  staggerMs={55}
                />

                <p className="aurai-hero-subtitle hero-enter" style={{ animationDelay: '340ms' }}>
                  {PROFILE.bioShort}
                </p>

                <div
                  className="aurai-action-pill liquid-glass hero-enter"
                  style={{ animationDelay: '430ms' }}
                >
                  <div className="aurai-action-links">
                    <Magnetic disabled={reducedMotion} strength={0.28}>
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="aurai-glass-icon"
                        aria-label="GitHub de ArthurKyo"
                        data-cursor-label="GITHUB"
                      >
                        <Github size={16} />
                        <span>GitHub</span>
                      </a>
                    </Magnetic>
                    <Magnetic disabled={reducedMotion} strength={0.28}>
                      <a
                        href={PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="aurai-glass-icon"
                        aria-label="LinkedIn de Arthur Pereira"
                        data-cursor-label="LINKEDIN"
                      >
                        <Linkedin size={16} />
                        <span>LinkedIn</span>
                      </a>
                    </Magnetic>
                    <button
                      type="button"
                      onClick={onOpenCv}
                      className="aurai-glass-icon aurai-cv-inline"
                    >
                      <FileText size={15} />
                      <span>CV PDF</span>
                    </button>
                  </div>

                  <Magnetic disabled={reducedMotion} strength={0.22}>
                    <a href="#sistemas" className="liquid-btn-primary btn-shimmer">
                      <span>Ver projetos</span>
                      <ArrowUpRight size={15} />
                    </a>
                  </Magnetic>
                </div>

                <div className="aurai-pills-mobile hero-enter" style={{ animationDelay: '520ms' }}>
                  {PROFILE.focusAreas.map((area) => (
                    <span key={area} className="liquid-chip">
                      {area}
                    </span>
                  ))}
                </div>
              </div>

              <div className="aurai-pills-desktop hero-enter" style={{ animationDelay: '480ms' }}>
                {PROFILE.focusAreas.map((area) => (
                  <span key={area} className="liquid-chip is-lg">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div ref={sceneTwoRef} className="video-scene-two" aria-hidden={reducedMotion}>
            <div className="scene-two-card liquid-glass">
              <span className="scene-two-kicker">Full-Stack · Produção Real</span>
              <h2 className="scene-two-title">
                Back-end rigoroso. Front-end memorável.
              </h2>
              <p className="scene-two-desc">
                Da integração física com catraca Control iD e APIs em FastAPI/Node.js até
                interfaces com movimento nativo, Canvas 2D e sincronização offline em nuvem.
              </p>
              <div className="scene-two-pills">
                {SCENE_CHAPTER_PILLS.map((pill) => (
                  <span key={pill} className="liquid-chip">
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {!reducedMotion && (
            <div ref={scrubHudRef} className="video-scrub-hud" aria-hidden="true">
              <div className="video-scrub-label liquid-chip">
                <ArrowDown size={13} />
                <span>Role para animar a cena</span>
              </div>
              <div className="video-scrub-track">
                <div ref={progressBarRef} className="video-scrub-fill" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

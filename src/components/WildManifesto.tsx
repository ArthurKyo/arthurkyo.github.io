import { RotateCcw, Volume2, VolumeX, Wind } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface WildManifestoProps {
  reducedMotion: boolean;
}

const WILD_VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/175fbbcd-e50a-480c-bab2-ca16d4678322.mp4';
const WILD_POSTER_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/726b168c-da47-4682-a255-cc3e02f89bae.jpg';

const FLOWING_CURVES = [
  { d: 'M -80 860 C 240 760, 480 540, 820 430 S 1340 260, 1620 40', w: 2.8, o: 0.24 },
  { d: 'M -60 920 C 280 790, 560 580, 910 470 S 1380 300, 1640 110', w: 1.5, o: 0.18 },
  { d: 'M -120 740 C 180 660, 420 460, 740 350 S 1220 190, 1580 -30', w: 3.4, o: 0.2 },
  { d: 'M -40 980 C 330 850, 620 650, 990 540 S 1410 380, 1660 190', w: 2.1, o: 0.22 },
  { d: 'M -100 640 C 210 560, 460 390, 760 280 S 1180 120, 1520 -80', w: 1.4, o: 0.16 },
  { d: 'M 40 1020 C 390 880, 720 710, 1080 590 S 1460 440, 1680 280', w: 2.6, o: 0.2 },
  { d: 'M -140 540 C 160 460, 420 310, 700 200 S 1120 70, 1440 -100', w: 1.8, o: 0.15 },
  { d: 'M 140 1040 C 480 920, 800 760, 1140 650 S 1500 500, 1700 360', w: 3.1, o: 0.19 },
  { d: 'M -90 810 C 260 700, 520 510, 860 390 S 1300 220, 1600 10', w: 1.3, o: 0.26 },
  { d: 'M 240 1060 C 570 950, 880 810, 1210 700 S 1520 560, 1720 440', w: 1.7, o: 0.17 },
  { d: 'M -110 440 C 140 370, 380 240, 660 140 S 1060 30, 1360 -120', w: 2.4, o: 0.14 },
  { d: 'M 360 1080 C 680 980, 960 850, 1280 750 S 1560 640, 1740 520', w: 2.2, o: 0.16 },
  { d: 'M -70 700 C 230 610, 490 430, 800 320 S 1260 160, 1550 -50', w: 1.2, o: 0.22 },
  { d: 'M 90 990 C 440 870, 760 720, 1110 610 S 1480 460, 1690 310', w: 1.6, o: 0.18 },
  { d: 'M -130 600 C 190 520, 440 350, 740 240 S 1160 100, 1480 -90', w: 3.6, o: 0.13 },
];

export function WildManifesto({ reducedMotion }: WildManifestoProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordRowRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const hairlineRef = useRef<HTMLDivElement | null>(null);
  const curvesRef = useRef<SVGSVGElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const iconsRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const animsRef = useRef<Animation[]>([]);
  const hasPlayedRef = useRef(false);
  const [isReplaying, setIsReplaying] = useState(false);
  const [soundWavesOn, setSoundWavesOn] = useState(true);

  const clearAnimations = useCallback(() => {
    animsRef.current.forEach((a) => a.cancel());
    animsRef.current = [];
  }, []);

  const applyFinalStaticState = useCallback(() => {
    clearAnimations();
    const isPhone = window.innerWidth <= 720;
    const pill = pillRef.current;
    const row = wordRowRef.current;
    const hairline = hairlineRef.current;
    const curves = curvesRef.current;
    const footer = footerRef.current;
    const rule = ruleRef.current;
    const icons = iconsRef.current;

    if (pill) {
      if (isPhone) {
        const targetH = Math.round((window.innerWidth - 40) / 1.85);
        pill.style.width = '100%';
        pill.style.height = `${targetH}px`;
      } else {
        pill.style.width = '3.3em';
        pill.style.height = '1.65em';
      }
      pill.style.clipPath = 'inset(0)';
    }
    if (row) row.style.gap = isPhone ? '0.1em' : '0.085em';
    if (hairline) hairline.style.opacity = '0';
    if (curves) curves.style.opacity = '1';
    if (footer) {
      footer.style.opacity = '1';
      footer.style.transform = 'translate3d(0, 0, 0)';
    }
    if (rule) rule.style.transform = 'scaleX(1)';
    if (icons) icons.style.opacity = '1';
  }, [clearAnimations]);

  const runTimeline = useCallback(
    (direction: 'normal' | 'reverse' = 'normal'): Promise<void> => {
      const pill = pillRef.current;
      const row = wordRowRef.current;
      const hairline = hairlineRef.current;
      const curves = curvesRef.current;
      const footer = footerRef.current;
      const rule = ruleRef.current;
      const icons = iconsRef.current;

      if (!pill || !row || !hairline || !curves || !footer || !rule || !icons) {
        return Promise.resolve();
      }

      clearAnimations();

      const isPhone = window.innerWidth <= 720;
      const duration = direction === 'reverse' ? 1250 : 2100;
      const common: KeyframeAnimationOptions = {
        duration,
        fill: 'forwards',
        direction,
      };

      const created: Animation[] = [];

      if (isPhone) {
        const finalH = Math.round((window.innerWidth - 40) / 1.85);
        pill.style.width = '100%';
        created.push(
          pill.animate(
            [
              { height: '1.5px', offset: 0 },
              { height: '1.5px', offset: 0.14, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
              {
                height: `${Math.round(finalH * 0.12)}px`,
                offset: 0.3,
                easing: 'cubic-bezier(0.45, 0, 0.3, 1)',
              },
              {
                height: `${Math.round(finalH * 0.58)}px`,
                offset: 0.58,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              },
              { height: `${finalH}px`, offset: 1 },
            ],
            common,
          ),
        );
        created.push(
          pill.animate(
            [
              { clipPath: 'inset(0 50%)', offset: 0 },
              { clipPath: 'inset(0 0%)', offset: 0.14 },
              { clipPath: 'inset(0 0%)', offset: 1 },
            ],
            common,
          ),
        );
        created.push(
          row.animate(
            [
              { gap: '0.03em', offset: 0 },
              { gap: '0.03em', offset: 0.14 },
              { gap: '0.06em', offset: 0.58 },
              { gap: '0.1em', offset: 1 },
            ],
            common,
          ),
        );
      } else {
        pill.style.height = '1.65em';
        created.push(
          pill.animate(
            [
              { width: '0.014em', offset: 0 },
              { width: '0.014em', offset: 0.14, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
              { width: '0.18em', offset: 0.3, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' },
              { width: '1.65em', offset: 0.58, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
              { width: '3.3em', offset: 1 },
            ],
            common,
          ),
        );
        created.push(
          pill.animate(
            [
              { clipPath: 'inset(50% 0)', offset: 0 },
              { clipPath: 'inset(0% 0)', offset: 0.14 },
              { clipPath: 'inset(0% 0)', offset: 1 },
            ],
            common,
          ),
        );
        created.push(
          row.animate(
            [
              { gap: '0.026em', offset: 0 },
              { gap: '0.026em', offset: 0.14 },
              { gap: '0.052em', offset: 0.58 },
              { gap: '0.085em', offset: 1 },
            ],
            common,
          ),
        );
      }

      created.push(
        hairline.animate(
          [
            { opacity: 1, offset: 0 },
            { opacity: 1, offset: 0.14 },
            { opacity: 0, offset: 0.3 },
            { opacity: 0, offset: 1 },
          ],
          common,
        ),
      );

      created.push(
        curves.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.45 },
            { opacity: 1, offset: 0.78 },
            { opacity: 1, offset: 1 },
          ],
          common,
        ),
      );

      created.push(
        footer.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 72px, 0)', offset: 0 },
            {
              opacity: 0,
              transform: 'translate3d(0, 72px, 0)',
              offset: 0.52,
              easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
            },
            { opacity: 1, transform: 'translate3d(0, 0, 0)', offset: 0.9 },
            { opacity: 1, transform: 'translate3d(0, 0, 0)', offset: 1 },
          ],
          common,
        ),
      );

      created.push(
        rule.animate(
          [
            { transform: 'scaleX(0)', offset: 0 },
            { transform: 'scaleX(0)', offset: 0.4, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
            { transform: 'scaleX(1)', offset: 0.95 },
            { transform: 'scaleX(1)', offset: 1 },
          ],
          common,
        ),
      );

      created.push(
        icons.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.8 },
            { opacity: 1, offset: 1 },
          ],
          common,
        ),
      );

      animsRef.current = created;
      return Promise.all(created.map((a) => a.finished.catch(() => undefined))).then(() => undefined);
    },
    [clearAnimations],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (reducedMotion) {
      applyFinalStaticState();
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    const triggerReveal = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      const start = () => {
        void runTimeline('normal');
        video?.play().catch(() => {});
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(start);
      } else {
        start();
      }
    };

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && video && video.preload === 'none') {
          video.preload = 'auto';
          video.load();
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );
    preloadObserver.observe(section);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerReveal();
            if (video) {
              if (video.readyState < 2) video.load();
              video.play().catch(() => {});
            }
          } else {
            video?.pause();
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' },
    );

    observer.observe(section);

    const onResize = () => {
      if (hasPlayedRef.current) {
        applyFinalStaticState();
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      preloadObserver.disconnect();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      clearAnimations();
    };
  }, [applyFinalStaticState, clearAnimations, reducedMotion, runTimeline]);

  const handleReplay = async () => {
    if (reducedMotion || isReplaying) return;
    setIsReplaying(true);
    await runTimeline('reverse');
    await new Promise((resolve) => window.setTimeout(resolve, 140));
    await runTimeline('normal');
    videoRef.current?.play().catch(() => {});
    setIsReplaying(false);
  };

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="wild-manifesto"
      aria-label="Manifesto Full-Stack em movimento"
    >
      <svg
        ref={curvesRef}
        className="wild-bg-curves"
        viewBox="0 0 1600 960"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {FLOWING_CURVES.map((curve, idx) => (
          <path
            key={idx}
            d={curve.d}
            fill="none"
            stroke="rgba(255, 255, 255, 0.92)"
            strokeWidth={curve.w}
            strokeOpacity={curve.o}
            strokeLinecap="round"
          />
        ))}
      </svg>

      <div className="wild-inner">
        <div className="wild-kicker-row">
          <span className="wild-kicker-mono">ARQUITETURA · INTERAÇÃO · ESCALA</span>
          <span className="wild-kicker-mono">WEB ANIMATIONS TIMELINE · 60 FPS</span>
        </div>

        <div className="wild-stage">
          <div ref={wordRowRef} className="wild-word-row" aria-label="Full Stack">
            <span className="wild-half" aria-hidden="true">
              FULL
            </span>

            <div ref={pillRef} className="wild-pill">
              <video
                ref={videoRef}
                className="wild-pill-video"
                src={WILD_VIDEO_URL}
                poster={WILD_POSTER_URL}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                onCanPlay={() => {
                  if (!reducedMotion && hasPlayedRef.current) {
                    videoRef.current?.play().catch(() => {});
                  }
                }}
                aria-hidden="true"
              />
              <div ref={hairlineRef} className="wild-hairline-overlay" aria-hidden="true" />
              <div ref={iconsRef} className="wild-pill-icons">
                <span className="wild-pill-icon-left" aria-hidden="true">
                  <Wind size={15} strokeWidth={1.7} />
                </span>
                <button
                  type="button"
                  className="wild-pill-icon-right"
                  onClick={() => setSoundWavesOn((v) => !v)}
                  aria-label={soundWavesOn ? 'Alternar ondas visuais' : 'Ativar ondas visuais'}
                  title="Alternar ondas visuais"
                >
                  {soundWavesOn ? (
                    <Volume2 size={15} strokeWidth={1.7} />
                  ) : (
                    <VolumeX size={15} strokeWidth={1.7} />
                  )}
                </button>
              </div>
            </div>

            <span className="wild-half" aria-hidden="true">
              STACK
            </span>
          </div>
        </div>

        <div ref={footerRef} className="wild-footer-bar">
          <p className="wild-editorial-note">
            <span className="wild-dropcap">D</span>o protocolo físico de uma catraca à fluidez de
            shaders WebGL — cada sistema nasce para operar no mundo real com rigor de engenharia.
          </p>

          <div ref={ruleRef} className="wild-footer-rule" aria-hidden="true" />

          <button
            type="button"
            className="liquid-btn-primary wild-replay-btn"
            onClick={handleReplay}
            disabled={isReplaying || reducedMotion}
          >
            <RotateCcw size={14} className={isReplaying ? 'is-spinning' : ''} />
            <span>{isReplaying ? 'Coreografia...' : 'Rever abertura'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

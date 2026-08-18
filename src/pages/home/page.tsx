import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import WorksSection from "./components/WorksSection";
import Shuffle from "@/components/feature/Shuffle";
import ShapeBlur from "@/components/feature/ShapeBlur";

const DEFAULT_RATIO = 2978 / 1440;

export default function Home() {
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<HTMLImageElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const blackCardRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  const svgRatioRef = useRef<number>(DEFAULT_RATIO);
  const svgHeightRef = useRef<number>(0);
  const isMobileRef = useRef<boolean>(false);

  const [sectionHeight, setSectionHeight] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth * DEFAULT_RATIO : 2000
  );
  const [svgHeight, setSvgHeight] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth * DEFAULT_RATIO : 2000
  );
  const [blurStyle, setBlurStyle] = useState<React.CSSProperties>({ visibility: 'hidden' });
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const recompute = useCallback(() => {
    const w = window.innerWidth;
    const z = Math.round(w * svgRatioRef.current);
    svgHeightRef.current = z;
    setSvgHeight(z);
    // 高度限制在 1.5~2.5 屏之间，避免过长
    const minH = Math.round(window.innerHeight * 1.5);
    const maxH = Math.round(window.innerHeight * 2.5);
    setSectionHeight(Math.max(Math.min(z, maxH), minH));
  }, []);

  const handleSvgLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      const ratio = img.naturalHeight / img.naturalWidth;
      if (ratio > 0) {
        svgRatioRef.current = ratio;
        recompute();
      }
    },
    [recompute]
  );

  useEffect(() => {
    recompute();
    const handleResize = () => {
      recompute();
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      isMobileRef.current = mobile;
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [recompute]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const viewport = window.innerHeight;
      const h = section.offsetHeight;
      const z = svgHeightRef.current || h;

      const pinDistance = Math.max(1, h - viewport);
      const scrolled = window.scrollY - section.offsetTop;
      const progress = Math.max(0, Math.min(1, scrolled / pinDistance));

      // ── 背景图视差：缓慢上飘 ──
      const bgOffset = progress * viewport * 0.12;

      // ── ZiMu2 上移 ──
      const svgActualHeight = z * (isMobileRef.current ? 1.5 : 1);
      const svgTravel = Math.max(0, svgActualHeight - viewport);
      const svgOffset = progress * svgTravel * (isMobileRef.current ? 0.5 : 1);

      // intro 保持完全不透明：由 works 从下方带柔和渐变边缘上移覆盖，
      // 不再做整屏淡出（那会让顶部露出浅色背景，造成"泛白/黑屏"穿帮）。
      if (bgRef.current) {
        bgRef.current.style.transform = `translate3d(0, -${bgOffset}px, 0)`;
      }
      if (svgRef.current) {
        const xCenter = isMobileRef.current ? ' translateX(-50%)' : '';
        svgRef.current.style.transform = `translate3d(0, -${svgOffset}px, 0)${xCenter}`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── ShapeBlur 位置测量：左边缘对齐黑色框中轴线，尺寸 = h × 1.3 ──
  useLayoutEffect(() => {
    const card = blackCardRef.current;
    const sticky = stickyRef.current;
    if (!card || !sticky) return;

    const updateBlur = () => {
      const cardR = card.getBoundingClientRect();
      const stickyR = sticky.getBoundingClientRect();
      const cardH = cardR.height;
      const blurS = cardH * 2.6;
      const centerX = cardR.left + cardR.width / 2 - stickyR.left - 250;
      const cardTop = cardR.top - stickyR.top;
      const blurTop = cardTop + (cardH - blurS) / 2;

      setBlurStyle({
        visibility: 'visible',
        left: `${centerX}px`,
        top: `${blurTop}px`,
        width: `${blurS}px`,
        height: `${blurS}px`,
      });
    };

    updateBlur();
    const ro = new ResizeObserver(updateBlur);
    ro.observe(card);
    window.addEventListener('resize', updateBlur);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateBlur);
    };
  }, []);

  return (
    <main className="relative bg-background-50 min-h-screen">
      <section
        id="intro"
        ref={sectionRef}
        className="relative"
        style={{ height: `${sectionHeight}px` }}
      >
        {/* 钉住的视口容器 */}
        <div ref={stickyRef} className="sticky top-0 h-screen w-full overflow-hidden">
          {/* 纯黑底布 */}
          <div
            ref={backdropRef}
            className="absolute inset-0 bg-foreground-950"
            style={{ zIndex: -1 }}
          />

          {/* ── 背景图：比视口略高，随滚动缓慢上飘 ── */}
          <div
            ref={bgRef}
            className="absolute left-0 z-0 w-full will-change-transform"
            style={{
              top: "-5vh",
              height: "110vh",
              WebkitMaskImage:
                "linear-gradient(to top, transparent 0%, transparent 5%, black 18%)",
              maskImage:
                "linear-gradient(to top, transparent 0%, transparent 5%, black 18%)",
            }}
          >
            <img
              src="https://storage.helloreaddy.io/project_files/4b722c08-008c-4a53-b19e-adf3e7b0a8b7/c64f4fa2-d70a-4af9-afd2-1730813fd6ac_compressed_3.webp"
              alt="Background"
              className="w-full h-full object-cover"
              style={{ objectPosition: "center 30%" }}
            />
          </div>

          {/* 深色遮罩 */}
          <div
            ref={overlayRef}
            className="absolute inset-0 bg-foreground-950 z-[1] pointer-events-none"
            style={{ opacity: 0.2 }}
          />

          {/* ShapeBlur 弥散光效 — 左边缘对齐黑色框中轴线，尺寸 = h × 1.3 */}
          <div className="absolute z-[3] pointer-events-none" style={blurStyle}>
            <ShapeBlur
              variation={0}
              pixelRatioProp={2}
              shapeSize={1.28}
              roundness={0}
              borderSize={0.03}
              circleSize={0.4}
              circleEdge={0.7}
            />
          </div>

          {/* Intro底部渐变消失，与works背景无缝衔接 */}
          <div className="absolute inset-x-0 bottom-0 h-[25vh] bg-gradient-to-t from-foreground-950 via-foreground-950/60 to-transparent z-[5] pointer-events-none" />

          {/* ── ZiMu2 ── */}
          <img
            ref={svgRef}
            src="https://storage.readdy-site.link/project_files/4b722c08-008c-4a53-b19e-adf3e7b0a8b7/15e463e9-9436-4cfc-a657-41a0bdc17818_ZiMu2.svg"
            alt="Decorative letters"
            className="absolute top-0 pointer-events-none select-none will-change-transform z-[2]"
            style={{
              width: isMobile ? '150%' : '100%',
              left: isMobile ? '50%' : '0',
              top: 0,
              height: `${svgHeight * (isMobile ? 1.5 : 1)}px`,
              objectFit: isMobile ? 'cover' : 'fill',
              objectPosition: 'center top',
            }}
            onLoad={handleSvgLoad}
          />


          {/* Left content card */}
          <div
            ref={cardRef}
            className="relative z-[10] h-full flex flex-col justify-center pl-0 pr-8 sm:pr-10 md:pr-12 lg:pr-20"
          >
            <div ref={blackCardRef} className="relative bg-foreground-950 p-3 sm:p-5 md:p-10 max-w-[300px] sm:max-w-md md:max-w-xl">
              {/* Left accent line */}
              <div className="absolute left-0 top-3 bottom-3 md:top-6 md:bottom-6 w-px bg-primary-500/40" />

              <p className="text-[9px] md:text-xs text-primary-500 uppercase tracking-[0.3em] font-semibold mb-2 md:mb-5">
                全链路产品设计师 | DESIGN × AI × CODE
              </p>
              <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-background-50 leading-[1.1] tracking-tight">
                用设计与逻辑
                <br />
                让复杂变简单
              </h1>
              <p className="mt-3 md:mt-6 text-[10px] sm:text-xs md:text-base text-background-50/70 leading-relaxed">
                专注AI AGENT 与企业级产品设计，
                <br />
                探索人机协作的更多可能。
                <br />
                ——让好产品，不需要解释。
              </p>

              <div className="mt-4 md:mt-8 flex items-center gap-3 md:gap-6">
                <a
                  href="#"
                  className="inline-flex items-center gap-2 md:gap-3 cursor-pointer group"
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 md:w-11 md:h-11 rounded-full border border-background-50/30 text-primary-500 group-hover:border-primary-500 transition-colors duration-300">
                    <i className="ri-file-text-line text-xs md:text-sm" />
                  </span>
                  <span className="text-[11px] md:text-sm text-background-50 tracking-wide whitespace-nowrap">
                    个人简历下载
                  </span>
                </a>
                <a
                  href="#works"
                  className="inline-flex items-center gap-2 md:gap-3 cursor-pointer group"
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 md:w-11 md:h-11 rounded-full border border-background-50/30 text-primary-500 group-hover:border-primary-500 transition-colors duration-300">
                    <i className="ri-arrow-right-up-line text-xs md:text-sm" />
                  </span>
                  <span className="text-[11px] md:text-sm text-background-50 tracking-wide whitespace-nowrap">
                    查看我的作品
                  </span>
                </a>
              </div>

              <div className="mt-4 md:mt-10 flex items-end justify-between">
                <a
                  href="mailto:19816897311@163.com"
                  className="text-[10px] md:text-xs text-background-50/60 underline underline-offset-4 tracking-wider"
                >
                  19816897311@163.com
                </a>
                <div className="text-right">
                  <p className="text-[10px] md:text-xs text-background-50/60 tracking-wider">
                    杭州Hangzhou，中国China
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Transition band + Works section — single continuous container, no seams */}
      <div id="works" className="relative z-[30] bg-foreground-950">
        {/* Shuffle keyword centered */}
        <div
          className="relative z-[40] flex justify-center items-center px-4"
          style={{ paddingTop: "7vh", paddingBottom: 0 }}
        >
          <Shuffle
            text="AI × DESIGN × CODE"
            tag="h2"
            textAlign="center"
            duration={0.45}
            threshold={0.25}
            triggerOnce={false}
            triggerOnHover={true}
            loop
            loopDelay={1.6}
          />
        </div>

        <WorksSection />
      </div>
    </main>
  );
}
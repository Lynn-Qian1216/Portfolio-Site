import { useState, useRef, useEffect, useCallback } from "react";
import { works } from "@/mocks/portfolio";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import Noise from "@/components/feature/Noise";

const TV_SCREEN_PATH =
  "M185.417 8.68897C122.384 -2.69706 82.5022 -3.10118 14.2172 8.7105C9.58068 9.51251 5.97609 13.2254 5.31124 17.8836C-1.84462 68.0197 -1.68534 99.3395 5.27952 149.359C5.95639 154.22 9.827 158.037 14.6957 158.656C80.9693 167.092 120.849 166.939 184.925 158.647C189.698 158.029 193.519 154.334 194.279 149.582C202.339 99.1524 202.294 68.0125 194.211 17.6562C193.481 13.1114 189.947 9.5072 185.417 8.68897Z";

export default function WorksSection() {
  const { ref, visible } = useScrollReveal(0.08);
  const [activeWorkId, setActiveWorkId] = useState<number>(works[0]?.id ?? 1);
  const [displayWorkId, setDisplayWorkId] = useState<number>(works[0]?.id ?? 1);
  const [phase, setPhase] = useState<"idle" | "flash" | "snow" | "settle">("idle");

  // ── Transition state ──
  const [transitionProgress, setTransitionProgress] = useState(0);
  const [transitionFlash, setTransitionFlash] = useState(false);

  const prevWorkIdRef = useRef(activeWorkId);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const scrollActiveRef = useRef(false);

  const bgImgRef = useRef<HTMLImageElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const tvWrapperRef = useRef<HTMLDivElement>(null);
  const worksListRef = useRef<HTMLDivElement>(null);
  const endFadeRef = useRef<HTMLDivElement>(null);
  const [anchorStyle, setAnchorStyle] = useState<React.CSSProperties>({ visibility: "hidden" });

  // ── IntersectionObserver: 滚动时自动检测当前可见的作品 ──
  useEffect(() => {
    const items = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // 过渡期间不更新作品高亮
        if (transitionProgress > 0.1) return;

        const vh = window.innerHeight;
        const targetY = vh * 0.56;

        let closestId: number | null = null;
        let closestDist = Infinity;

        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const rect = entry.boundingClientRect;
          const itemCenter = rect.top + rect.height / 2;
          const dist = Math.abs(itemCenter - targetY);
          if (dist < closestDist) {
            closestDist = dist;
            closestId = Number(entry.target.getAttribute("data-work-id"));
          }
        });

        if (closestId !== null && closestDist < 180) {
          scrollActiveRef.current = true;
          setActiveWorkId(closestId);
          setTimeout(() => {
            scrollActiveRef.current = false;
          }, 300);
        }
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        rootMargin: "0px",
      }
    );

    items.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, [transitionProgress]);

  // ── hover 切换（桌面端优先，滚动锁定期内忽略） ──
  const handleMouseEnter = useCallback((workId: number) => {
    if (scrollActiveRef.current || transitionProgress > 0.05) return;
    setActiveWorkId(workId);
  }, [transitionProgress]);

  // ── 动态锚点：让 TV 屏幕跟随背景图片的实际渲染区域 ──
  const updateAnchor = useCallback(() => {
    const img = bgImgRef.current;
    const sticky = stickyRef.current;
    if (!img || !sticky || !img.naturalWidth) return;

    const cw = sticky.offsetWidth;
    const ch = sticky.offsetHeight;
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const imgRatio = nw / nh;
    const containerRatio = cw / ch;

    // object-position: center 55%
    const vPos = 0.55;

    let rw: number;
    let rh: number;
    let ox: number;
    let oy: number;
    if (imgRatio > containerRatio) {
      rh = ch;
      rw = ch * imgRatio;
      ox = (cw - rw) / 2;
      oy = 0;
    } else {
      rw = cw;
      rh = cw / imgRatio;
      ox = 0;
      oy = (ch - rh) * vPos;
    }

    setAnchorStyle({
      visibility: "visible",
      left: `${ox}px`,
      top: `${oy}px`,
      width: `${rw}px`,
      height: `${rh}px`,
    });
  }, []);

  useEffect(() => {
    const img = bgImgRef.current;
    if (img && img.complete) {
      updateAnchor();
    }
  }, [updateAnchor]);

  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;
    const ro = new ResizeObserver(() => updateAnchor());
    ro.observe(sticky);
    window.addEventListener("resize", updateAnchor);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateAnchor);
    };
  }, [updateAnchor]);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  // ── 作品切换时的 TV 雪花/闪屏效果 ──
  useEffect(() => {
    if (prevWorkIdRef.current !== activeWorkId) {
      clearAllTimers();

      setPhase("flash");
      const t1 = setTimeout(() => {
        setPhase("snow");
      }, 50);
      timersRef.current.push(t1);

      const t2 = setTimeout(() => {
        setDisplayWorkId(activeWorkId);
      }, 150);
      timersRef.current.push(t2);

      const t3 = setTimeout(() => {
        setPhase("settle");
      }, 250);
      timersRef.current.push(t3);

      const t4 = setTimeout(() => {
        setPhase("idle");
      }, 500);
      timersRef.current.push(t4);

      prevWorkIdRef.current = activeWorkId;
    }
    return clearAllTimers;
  }, [activeWorkId]);

  const isSnowing = phase === "snow" || phase === "flash";
  const isSettling = phase === "settle";
  const isActive = phase !== "idle";

  // ── Transition scroll handler ──
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      const section = ref.current;
      const sticky = stickyRef.current;
      const wrapper = tvWrapperRef.current;
      if (!section || !sticky || !wrapper) return;

      const sectionRect = section.getBoundingClientRect();
      const sectionH = section.offsetHeight;
      const vh = window.innerHeight;

      const rawProgress = -sectionRect.top / (sectionH - vh);
      const progress = Math.max(0, Math.min(1, rawProgress));

      // TV zoom phase: 0.6 ~ 1.0
      const zoomProgress = Math.max(0, Math.min(1, (progress - 0.6) / 0.4));
      setTransitionProgress(zoomProgress);

      // ── Works list fade out ──
      if (worksListRef.current) {
        const listFadeStart = 0.55;
        const listFadeEnd = 0.75;
        let listOpacity = 1;
        if (progress > listFadeStart) {
          listOpacity = Math.max(0, 1 - (progress - listFadeStart) / (listFadeEnd - listFadeStart));
        }
        worksListRef.current.style.opacity = `${listOpacity}`;
      }

      // ── End fade to dark: clean handoff into the About section below ──
      if (endFadeRef.current) {
        const fadeStart = 0.82;
        let f = 0;
        if (progress > fadeStart) {
          f = Math.min(0.9, ((progress - fadeStart) / (1 - fadeStart)) * 0.9);
        }
        endFadeRef.current.style.opacity = `${f}`;
      }

      // ── Trigger flash at transition start ──
      if (zoomProgress > 0.05 && zoomProgress < 0.3 && !transitionFlash) {
        setTransitionFlash(true);
        setPhase("flash");
        setTimeout(() => {
          setPhase("snow");
        }, 50);
        setTimeout(() => {
          setPhase("settle");
        }, 150);
        setTimeout(() => {
          setPhase("idle");
        }, 400);
      }

      if (zoomProgress <= 0 && transitionFlash) {
        setTransitionFlash(false);
      }

      // ── Apply TV wrapper transform (outer frame rotates + scales) ──
      const ox = parseFloat(String(anchorStyle.left ?? "0").replace("px", ""));
      const oy = parseFloat(String(anchorStyle.top ?? "0").replace("px", ""));
      const rw = parseFloat(String(anchorStyle.width ?? "0").replace("px", ""));
      const rh = parseFloat(String(anchorStyle.height ?? "0").replace("px", ""));

      if (rw > 0 && rh > 0) {
        const screenCx = ox + rw * 0.48;
        const screenCy = oy + rh * 0.56;

        const scale = 1 + zoomProgress * 8;
        const rotate = zoomProgress * 10;

        wrapper.style.transformOrigin = `${screenCx}px ${screenCy}px`;
        wrapper.style.transform = `rotate(${rotate}deg) scale(${scale})`;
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
  }, [anchorStyle, transitionFlash, ref]);

  // ── Computed transition values ──
  const worksListOpacity = Math.max(0, 1 - transitionProgress / 0.2);

  return (
    <>
      {/* ═══════════ WORKS: pinned TV-zoom animation ═══════════ */}
      <section
        ref={ref}
        className={`relative reveal ${visible ? "visible" : ""} bg-foreground-950`}
        style={{ minHeight: "300vh" }}
      >
        <div ref={stickyRef} className="sticky top-0 h-screen w-full overflow-hidden z-0">
          {/* ── TV Wrapper: 过渡期间同步旋转放大 ── */}
          <div ref={tvWrapperRef} className="absolute inset-0 will-change-transform">
            <img
              ref={bgImgRef}
              src="https://storage.readdy-site.link/project_files/4b722c08-008c-4a53-b19e-adf3e7b0a8b7/2b573ca3-39b6-41f1-a02e-44326079c0ef_compressed_Group-782.webp"
              alt="Works background"
              className="w-full h-full object-cover object-[center_55%]"
              onLoad={updateAnchor}
            />

            {/* 图片定位锚点层 */}
            <div data-anchor="tv" className="absolute z-[2] pointer-events-none" style={anchorStyle}>
              {/* TV Screen — 在图片坐标系内用百分比定位 */}
              <div
                className="absolute pointer-events-none"
                style={{
                  left: "48%",
                  top: "56%",
                  width: "14%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <svg viewBox="0 0 201 165" className="w-full h-auto block">
                  <defs>
                    <clipPath id="tv-screen-clip">
                      <path d={TV_SCREEN_PATH} />
                    </clipPath>

                    <clipPath id="tv-screen-clip-bb" clipPathUnits="objectBoundingBox">
                      <path d="M0.92247 0.05266C0.60888 -0.01635 0.41046 -0.01879 0.07073 0.05279C0.04766 0.05765 0.02973 0.08015 0.02642 0.10839C-0.00918 0.41224 -0.00839 0.60206 0.02627 0.90521C0.02963 0.93467 0.04889 0.95780 0.07311 0.96155C0.40283 1.01268 0.60124 1.01175 0.92002 0.96150C0.94377 0.95775 0.96278 0.93536 0.96656 0.90656C1.00666 0.60092 1.00644 0.41220 0.96622 0.10701C0.96259 0.07946 0.94501 0.05762 0.92247 0.05266Z" />
                    </clipPath>

                    <style>{`
                      @keyframes tv-roll {
                        0%   { transform: translateY(0px) scaleY(1); }
                        15%  { transform: translateY(-5px) scaleY(1.03); }
                        35%  { transform: translateY(3px) scaleY(0.97); }
                        55%  { transform: translateY(-2px) scaleY(1.01); }
                        75%  { transform: translateY(1px) scaleY(0.99); }
                        100% { transform: translateY(0px) scaleY(1); }
                      }
                      @keyframes scanline-sweep {
                        0%   { transform: translateY(-10px); opacity: 0; }
                        10%  { opacity: 1; }
                        90%  { opacity: 0.6; }
                        100% { transform: translateY(175px); opacity: 0; }
                      }
                      @keyframes flicker-bars {
                        0%, 100% { opacity: 0; }
                        20% { opacity: 0.8; }
                        40% { opacity: 0.3; }
                        60% { opacity: 0.9; }
                        80% { opacity: 0.2; }
                      }
                      .img-glitch {
                        animation: tv-roll 0.45s ease-out both;
                      }
                      .scanline-active {
                        animation: scanline-sweep 0.35s ease-out both;
                      }
                      .bars-active {
                        animation: flicker-bars 0.25s ease-in-out both;
                      }
                    `}</style>
                  </defs>

                  {/* === TV blackout during zoom transition === */}
                  <g clipPath="url(#tv-screen-clip)">
                    <rect
                      x="0" y="0" width="201" height="165"
                      fill="black"
                      style={{
                        opacity: Math.min(1, transitionProgress * 3),
                        transition: "opacity 80ms linear",
                      }}
                    />
                  </g>

                  {/* === Work images - fade out as TV zooms === */}
                  <g clipPath="url(#tv-screen-clip)">
                    {works.map((work) => {
                      const isCurrent = displayWorkId === work.id;
                      return (
                        <g key={work.id}
                          className={isCurrent && isActive ? "img-glitch" : ""}
                          style={{
                            opacity: isCurrent ? Math.max(0, 1 - transitionProgress * 6) : 0,
                            transition: isSnowing ? "none" : "opacity 200ms ease-out",
                          }}
                        >
                          <image
                            href={work.previewImage}
                            x="0"
                            y="0"
                            width="201"
                            height="165"
                            preserveAspectRatio="xMidYMid slice"
                          />
                          {isCurrent && isSnowing && (
                            <>
                              <image
                                href={work.previewImage}
                                x="-2"
                                y="0"
                                width="201"
                                height="165"
                                preserveAspectRatio="xMidYMid slice"
                                opacity="0.25"
                                style={{ mixBlendMode: "screen" }}
                              />
                              <image
                                href={work.previewImage}
                                x="2"
                                y="0"
                                width="201"
                                height="165"
                                preserveAspectRatio="xMidYMid slice"
                                opacity="0.25"
                                style={{ mixBlendMode: "screen" }}
                              />
                            </>
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* === Flash overlay === */}
                  <g clipPath="url(#tv-screen-clip)">
                    <rect
                      x="0" y="0" width="201" height="165"
                      fill="white"
                      style={{
                        opacity: phase === "flash" ? 0.55 : 0,
                        transition: "opacity 40ms ease-out",
                      }}
                    />
                  </g>

                  {/* === Snow white wash === */}
                  <g clipPath="url(#tv-screen-clip)">
                    <rect
                      x="0" y="0" width="201" height="165"
                      fill="rgba(220,225,235,0.18)"
                      style={{
                        opacity: phase === "snow" ? 1 : 0,
                        transition: "opacity 100ms ease-in-out",
                      }}
                    />
                  </g>

                  {/* === Flickering horizontal bars === */}
                  <g clipPath="url(#tv-screen-clip)" className={isSnowing ? "bars-active" : ""}>
                    <g style={{ opacity: isSnowing ? 1 : 0 }}>
                      <rect x="0" y="8"  width="201" height="2" fill="rgba(255,255,255,0.6)" />
                      <rect x="0" y="22" width="201" height="1" fill="rgba(255,255,255,0.4)" />
                      <rect x="0" y="38" width="201" height="3" fill="rgba(255,255,255,0.7)" />
                      <rect x="0" y="52" width="201" height="1" fill="rgba(255,255,255,0.5)" />
                      <rect x="0" y="68" width="201" height="2" fill="rgba(255,255,255,0.65)" />
                      <rect x="0" y="85" width="201" height="1" fill="rgba(255,255,255,0.45)" />
                      <rect x="0" y="100" width="201" height="3" fill="rgba(255,255,255,0.6)" />
                      <rect x="0" y="118" width="201" height="1" fill="rgba(255,255,255,0.5)" />
                      <rect x="0" y="132" width="201" height="2" fill="rgba(255,255,255,0.7)" />
                      <rect x="0" y="148" width="201" height="1" fill="rgba(255,255,255,0.4)" />
                      <rect x="0" y="158" width="201" height="2" fill="rgba(255,255,255,0.55)" />
                    </g>
                  </g>

                  {/* === Moving scanline === */}
                  <g clipPath="url(#tv-screen-clip)">
                    <rect
                      x="0" y="0" width="201" height="6"
                      fill="rgba(255,255,255,0.85)"
                      className={isSnowing ? "scanline-active" : ""}
                      style={{
                        opacity: isSnowing ? 1 : 0,
                        transition: "opacity 60ms ease-out",
                      }}
                    />
                  </g>

                  {/* === Screen edge shadow === */}
                  <path
                    d={TV_SCREEN_PATH}
                    fill="none"
                    stroke="rgba(0,0,0,0.35)"
                    strokeWidth="3"
                  />
                </svg>

                {/* Noise overlay */}
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{
                    clipPath: "url(#tv-screen-clip-bb)",
                    opacity: isSnowing ? 1 : isSettling ? 0.4 : 0,
                    transition: isSnowing ? "opacity 80ms ease-out" : "opacity 250ms ease-out",
                  }}
                >
                  <Noise
                    patternSize={160}
                    patternScaleX={2.8}
                    patternScaleY={5.2}
                    patternRefreshInterval={1}
                    patternAlpha={75}
                  />
                </div>
              </div>
            </div>

            <div className="absolute inset-x-0 top-0 h-[15vh] bg-gradient-to-b from-foreground-950 via-foreground-950/70 to-transparent z-[3] pointer-events-none" />
          </div>

          {/* ── End fade to dark: clean handoff into the About section below ── */}
          <div
            ref={endFadeRef}
            className="absolute inset-0 bg-foreground-950 z-[4] pointer-events-none"
            style={{ opacity: 0 }}
          />
        </div>

        {/* Scrolling works text */}
        <div
          ref={worksListRef}
          className="relative z-10 w-full px-4 md:px-6"
          style={{ marginTop: "-100vh", paddingTop: "56vh", paddingBottom: "40vh", opacity: worksListOpacity }}
        >
          <p className="text-xs md:text-sm text-background-50/70 uppercase tracking-[0.2em] mb-10 md:mb-16 font-medium">
            作品 Works 2021 — 2026
          </p>

          <ul className="space-y-0">
            {works.map((work, index) => (
              <li
                key={work.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                data-work-id={work.id}
                className="group border-t border-b border-transparent hover:border-background-50/10"
                onMouseEnter={() => handleMouseEnter(work.id)}
              >
                <a
                  href="#"
                  className="relative flex items-center justify-between py-3 md:py-4 cursor-pointer overflow-hidden block"
                >
                  <div className="relative">
                    <h3
                      className="invisible text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-works-serif uppercase tracking-tight leading-[1.1]"
                      aria-hidden="true"
                    >
                      {work.name}
                    </h3>
                    <div className="absolute inset-0 overflow-hidden">
                      <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-heading font-bold uppercase tracking-tight text-background-50 leading-[1.1] group-hover:-translate-y-full transition-transform duration-[250ms] ease-out">
                        {work.name}
                      </h3>
                    </div>
                    <div className="absolute inset-0 overflow-hidden">
                      <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-works-serif uppercase tracking-tight text-background-50 leading-[1.1] translate-y-full group-hover:translate-y-0 transition-transform duration-[250ms] ease-out">
                        {work.name}
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs text-background-50 uppercase tracking-wider transition-all duration-[250ms] ease-out hidden md:block opacity-0 translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 whitespace-nowrap">
                    {work.category}
                  </span>

                  <div
                    className="absolute left-0 bottom-0 h-[2px] bg-primary-500 origin-left transition-transform duration-[250ms] ease-out scale-x-0 group-hover:scale-x-100"
                    style={{ width: "100%" }}
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ═══════════ ABOUT: single container with full-bleed background image ═══════════ */}
      <section id="about" className="relative bg-foreground-950">
        <div className="relative w-full">
          {/* Background image — absolutely positioned, stretches to content height */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              src="https://storage.helloreaddy.io/project_files/4b722c08-008c-4a53-b19e-adf3e7b0a8b7/c09a4b67-c8a4-4db2-918b-6fa9c71f726a_compressed__20260805144926_44318_2.webp"
              alt="About background"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-foreground-950/50" />
          </div>

          {/* Top gradient fade — smooth transition from the dark Works section above */}
          <div className="absolute top-0 inset-x-0 h-32 md:h-40 bg-gradient-to-b from-foreground-950 to-transparent z-[2] pointer-events-none" />

          {/* Content layer */}
          <div className="relative z-10">
            {/* Hero text */}
            <div className="flex items-start justify-center">
              <div className="text-center px-6 max-w-3xl pt-24 md:pt-32 pb-16 md:pb-24">
                <p className="text-sm md:text-lg text-white/60 uppercase tracking-[0.3em] font-medium mb-4 md:mb-6">
                  关于我
                </p>
                <p className="text-xs sm:text-xs md:text-sm text-white/90 leading-relaxed mb-3 md:mb-4 drop-shadow-md max-w-lg mx-auto text-center font-light">
                  拥有 AI 产品从 0 到 1 的设计与落地经验，曾深度参与 AI 智能广告投放、AI 语音外呼等产品，覆盖用户研究、交互原型、视觉设计与设计系统搭建。
                </p>
                <p className="text-xs sm:text-xs md:text-sm text-white/90 leading-relaxed mb-3 md:mb-4 drop-shadow-md max-w-lg mx-auto text-center font-light">
                  AI 时代的设计师不仅要设计界面，也要理解模型行为、数据流动与技术实现。海外硕士学习经历赋予了我跨学科与批判性思考的视角，回国后，我希望将这些思考融入真实的互联网产品实践。我也热衷于 Vibe Coding 和 AI 视频创作——这个个人网站，也是我将设计想法落地的一次尝试。
                </p>
                <p className="text-xs sm:text-xs md:text-sm text-white/90 leading-relaxed mb-3 md:mb-4 drop-shadow-md max-w-lg mx-auto text-center font-light">
                  工作之外，我喜欢摄影、逛展和研究效率工具。它们也塑造了我的设计审美：克制、有序，同时保留一点意外之喜。
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 mb-6 md:mb-8">
                  <a
                    href="mailto:19816897311@163.com"
                    className="text-sm md:text-base text-white underline underline-offset-4 tracking-wider hover:text-white/80 transition-colors"
                  >
                    19816897311@163.com
                  </a>
                  <span className="hidden sm:inline text-white/40">|</span>
                  <span className="text-sm md:text-base text-white underline underline-offset-4 tracking-wider">
                    +86 19816897311
                  </span>
                </div>
              </div>
            </div>

            {/* Education Section */}
            <div className="max-w-5xl mx-auto px-6 py-20 md:py-28">
              <p className="text-xs md:text-sm text-white/50 uppercase tracking-[0.2em] font-medium mb-10 md:mb-14">
                教育背景
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* 爱丁堡大学 */}
                <div className="border border-white/10 rounded-lg p-6 md:p-8 backdrop-blur-sm bg-foreground-950/30">
                  <div className="flex items-baseline justify-between mb-3">
                    <h3 className="text-lg md:text-xl font-bold text-white">爱丁堡大学</h3>
                    <span className="text-xs text-white/40">2024.9 — 2025.11</span>
                  </div>
                  <p className="text-sm text-white/70 mb-1">设计信息学 · 硕士</p>
                  <p className="text-xs text-white/40 mb-4">QS 27 [2024] / 泰晤士 29</p>
                  <div className="flex flex-wrap gap-2">
                    {["设计数据科学", "用数据设计", "动态网页设计", "设计信息学案例研究", "数码制作", "技术的历史和未来", "超人类设计"].map((course) => (
                      <span key={course} className="px-2 py-1 text-xs text-white/50 bg-white/5 rounded">
                        {course}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 浙大城市学院 */}
                <div className="border border-white/10 rounded-lg p-6 md:p-8 backdrop-blur-sm bg-foreground-950/30">
                  <div className="flex items-baseline justify-between mb-3">
                    <h3 className="text-lg md:text-xl font-bold text-white">浙大城市学院</h3>
                    <span className="text-xs text-white/40">2020.9 — 2024.6</span>
                  </div>
                  <p className="text-sm text-white/70 mb-1">工业设计 / UI设计 · 本科</p>
                  <p className="text-xs text-white/40 mb-4">绩点 3.82/4.0 · 排名 1/58</p>
                  <div className="flex flex-wrap gap-2">
                    {["用户体验设计", "用户为中心设计", "品牌设计", "网页设计", "通信系统设计", "移动计算和物联网", "产品设计"].map((course) => (
                      <span key={course} className="px-2 py-1 text-xs text-white/50 bg-white/5 rounded">
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Awards Section */}
            <div className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-white/10">
              <p className="text-xs md:text-sm text-white/50 uppercase tracking-[0.2em] font-medium mb-10 md:mb-14">
                获奖荣誉 & 科研成果
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                {/* Left column */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                    校级荣誉
                  </h4>
                  <ul className="space-y-2.5">
                    {["国家奖学金", "求是荣誉奖章", "省级优秀毕业生", "学业优秀一等奖学金", "2022年省政府奖学金", "科技创新优秀一等奖学金", "学科竞赛优秀一等奖学金", "实践教育优秀奖学金", "优秀党员"].map((item) => (
                      <li key={item} className="text-sm text-white/60 flex items-start gap-2">
                        <span className="text-white/30 mt-1">—</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right column */}
                <div className="space-y-8">
                  <div>
                    <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-500" />
                      国家级学科竞赛
                    </h4>
                    <ul className="space-y-2.5">
                      {["作品展全国决赛二等奖", "正大杯第十三届全国大学生市场调查与分析大赛优秀论文奖"].map((item) => (
                        <li key={item} className="text-sm text-white/60 flex items-start gap-2">
                          <span className="text-white/30 mt-1">—</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary-500" />
                      省市级学科竞赛
                    </h4>
                    <ul className="space-y-2.5">
                      {['浙江省第十八届"挑战杯"大学生课外学术科技作品竞赛铜奖', "米兰设计周中国高校设计学科师生优秀作品展浙江赛区一等奖", "正大杯第十三届全国大学生市场调查与分析大赛浙江赛区三等奖", "2022年浙江省第十二届会展策划创意大赛三等奖"].map((item) => (
                        <li key={item} className="text-sm text-white/60 flex items-start gap-2">
                          <span className="text-white/30 mt-1">—</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                      科研成果
                    </h4>
                    <ul className="space-y-2.5">
                      {["实用新型专利 [第一发明人]", "软件著作权 × 2", "外观设计专利 [第一发明人]"].map((item) => (
                        <li key={item} className="text-sm text-white/60 flex items-start gap-2">
                          <span className="text-white/30 mt-1">—</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills at the bottom */}
            <div className="max-w-5xl mx-auto px-6 py-16 md:py-20 pb-24 md:pb-32">
              <div className="flex flex-wrap justify-center gap-2 md:gap-3">
                {["UX Design", "AI Products", "Figma", "React", "Design Systems"].map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 md:px-4 md:py-1.5 text-xs md:text-sm text-white/80 border border-white/30 rounded-full backdrop-blur-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
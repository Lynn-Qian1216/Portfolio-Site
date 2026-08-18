import { useEffect, useState, useCallback } from "react";

const NAV_ITEMS = [
  { label: "首页", href: "#intro" },
  { label: "作品", href: "#works" },
  { label: "关于我", href: "#about" },
  { label: "联系我", href: "#contact" },
];

export default function Navbar() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const checkScroll = useCallback(() => {
    const viewportH = window.innerHeight;
    const threshold = viewportH * 0.3;

    let active: string | null = null;
    for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
      const sectionId = NAV_ITEMS[i].href.replace("#", "");
      const el = document.getElementById(sectionId);
      if (!el) continue;
      const top = el.getBoundingClientRect().top;
      if (top < threshold) {
        active = sectionId;
        break;
      }
    }
    setActiveSection(active);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", checkScroll, { passive: true });
    checkScroll();
    return () => window.removeEventListener("scroll", checkScroll);
  }, [checkScroll]);

  return (
    <nav
      className="fixed z-50 flex items-center transition-all duration-500 ease-out left-1/2 -translate-x-1/2 md:left-auto md:right-4 md:translate-x-0"
      style={{
        top: "16px",
        width: "350px",
        maxWidth: "calc(100vw - 32px)",
        height: "38px",
        fontFamily:
          "'HarmonyOS Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
        fontSize: "12px",
      }}
    >
      {NAV_ITEMS.map((item) => {
        const sectionId = item.href.replace("#", "");
        const isActive = activeSection === sectionId;

        const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
          if (sectionId === 'works') {
            e.preventDefault();
            // 跳过 Shuffle "AI × DESIGN × CODE" 动画，直接滚到 WorksSection 的 section
            const worksDiv = document.getElementById('works');
            if (worksDiv) {
              const worksSectionEl = worksDiv.querySelector('section');
              if (worksSectionEl) {
                const rect = worksSectionEl.getBoundingClientRect();
                const target = rect.top + window.scrollY;
                window.scrollTo({ top: target, behavior: 'smooth' });
              } else {
                const rect = worksDiv.getBoundingClientRect();
                const target = rect.top + window.scrollY + rect.height * 0.08;
                window.scrollTo({ top: target, behavior: 'smooth' });
              }
            }
          } else if (sectionId === 'about') {
            e.preventDefault();
            // about 现在是正常文档流区块，直接平滑滚动到它
            const section = document.getElementById('about');
            if (section) {
              const rect = section.getBoundingClientRect();
              const target = rect.top + window.scrollY;
              window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
            }
          }
        };

        return (
          <a
            key={item.label}
            href={item.href}
            onClick={handleClick}
            className={`
              flex-1 flex items-center justify-center h-full
              tracking-wider uppercase whitespace-nowrap
              border transition-all duration-500 ease-out cursor-pointer
              ${
                isActive
                  ? "bg-background-50 text-foreground-950 border-background-50/20"
                  : "bg-foreground-950 text-background-50 border-background-50/20 hover:bg-background-50 hover:text-foreground-950"
              }
            `}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
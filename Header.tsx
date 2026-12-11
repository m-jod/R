import { useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Menu, X } from "lucide-react";
import { DEFAULT_SITE_CONFIG } from "../data/siteData";

const NAV_LINKS = [
  { href: "#about", label: "نبذة" },
  { href: "#services", label: "الخدمات" },
  { href: "#personal-ai", label: "المساعد" },
  { href: "#contact", label: "التواصل" },
];

interface HeaderProps {
  ownerName?: string;
}

export default function Header({
  ownerName = DEFAULT_SITE_CONFIG.ownerName,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06122B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand Wordmark with User Photo Logo */}
        <a
          href="#"
          className="inline-flex items-center gap-3 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded"
        >
          {!logoError ? (
            <img
              src="/assets/aistudio/IMG_0638_0074cae5.jpeg"
              alt={ownerName}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-9 w-9 shrink-0 rounded-lg border border-white/25 object-cover object-top"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-[#1D56FF] text-sm font-bold text-white">
              {ownerName.trim().slice(0, 1) || "م"}
            </span>
          )}
          <span>{ownerName}</span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#B8C9E8]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#personal-ai"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1D56FF] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#3B71FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            تحدث معي
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Track */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: "100% 50%" }}
        className="h-[2px] w-full bg-gradient-to-l from-[#1D56FF] via-[#60A5FA] to-[#93C5FD]"
      />

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#081736] px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="القائمة الجانبية">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center px-2 text-sm font-medium text-[#D5E1F5] hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

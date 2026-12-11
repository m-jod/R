import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDownLeft, ArrowUpLeft } from "lucide-react";
import { DEFAULT_SITE_CONFIG, SiteConfigData } from "../data/siteData";

interface HeroSectionProps {
  config?: SiteConfigData;
}

const FOCUS_TRACKS = [
  {
    title: "تطوير الويب",
    detail: "مواقع وتطبيقات متجاوبة وسريعة الأداء",
  },
  {
    title: "الأنظمة الخلفية",
    detail: "بنية مستقرة وربط برمجي موثوق",
  },
  {
    title: "الحلول الذكية",
    detail: "دمج الذكاء الاصطناعي وأتمتة الأعمال",
  },
];

export default function HeroSection({
  config = DEFAULT_SITE_CONFIG,
}: HeroSectionProps) {
  const [avatarError, setAvatarError] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden bg-[#06122B] pt-12 pb-14 text-white sm:pt-16 sm:pb-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-1/4 h-[420px] w-[520px] rounded-full bg-[#1D56FF]/18 blur-[120px]"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Typographic Column with Scroll Parallax */}
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between py-1 lg:col-span-7"
          >
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#7EB2FF]">
                {config.ownerName} <span aria-hidden="true">/</span>{" "}
                {config.tagline}
              </p>

              <h1 className="mt-4 font-display text-balance text-3xl font-bold leading-[1.24] tracking-tight text-white sm:text-[2.65rem]">
                {config.heroTitle}
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#C2D2EE]">
                {config.heroSubtitle}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <a
                href="#personal-ai"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D56FF] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(29,86,255,0.55)] transition-colors duration-150 hover:bg-[#3B71FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <span>اسأل مساعدي الشخصي</span>
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#services"
                className="inline-flex min-h-[44px] items-center border-b border-white/30 pb-0.5 text-sm font-semibold text-white transition-colors duration-150 hover:border-[#7EB2FF] hover:text-[#7EB2FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                استعراض الخدمات
              </a>
            </div>
          </motion.div>

          {/* Clean Architectural Focus Card with Scroll Parallax */}
          <motion.div
            style={{ y: cardY, scale: cardScale }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="flex h-full flex-col justify-between rounded-xl border border-white/15 bg-gradient-to-br from-[#0A1D44] to-[#071533] p-6 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.45)] sm:p-7">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3.5">
                  {!avatarError ? (
                    <img
                      src="/assets/aistudio/IMG_0638_0074cae5.jpeg"
                      alt={config.ownerName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="h-12 w-12 shrink-0 rounded-lg border border-white/25 object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-[#1D56FF] font-display text-base font-bold text-white">
                      {config.ownerName.trim().slice(0, 1) || "م"}
                    </span>
                  )}
                  <div>
                    <div className="font-display text-base font-bold text-white">
                      {config.ownerName}
                    </div>
                    <div dir="ltr" className="text-xs text-[#8CA3CC]">
                      @{config.handle}
                    </div>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-white/10 py-2">
                {FOCUS_TRACKS.map((track) => (
                  <div
                    key={track.title}
                    className="flex items-baseline justify-between gap-4 py-3.5"
                  >
                    <span className="font-display text-sm font-semibold text-white">
                      {track.title}
                    </span>
                    <span className="text-left text-xs text-[#B8C9E8]">
                      {track.detail}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#8CA3CC]">
                <span>{config.heroCaption}</span>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1 font-semibold text-[#7EB2FF] transition-colors hover:text-white"
                >
                  <span>تواصل مباشر</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

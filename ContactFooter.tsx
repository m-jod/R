import { motion } from "motion/react";
import { ArrowUpLeft, Mail, MessageCircle, Phone } from "lucide-react";
import {
  buildContactLinks,
  DEFAULT_SITE_CONFIG,
  SiteConfigData,
} from "../data/siteData";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface ContactFooterProps {
  config?: SiteConfigData;
}

export default function ContactFooter({
  config = DEFAULT_SITE_CONFIG,
}: ContactFooterProps) {
  const links = buildContactLinks(config);

  return (
    <footer
      id="contact"
      className="overflow-hidden border-t border-[#14254E] bg-[#050E22] text-white"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-2 border-b border-white/10 pb-6 sm:flex-row sm:items-baseline"
        >
          <h2 className="font-display text-lg font-bold text-white">
            حسابات التواصل المباشر
          </h2>
          <p className="text-xs text-[#9BB0D4]">
            اضغط على أي وسيلة للدخول والتواصل مباشرة
          </p>
        </motion.div>

        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Phone: Direct Call + Direct WhatsApp */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-2 rounded-lg border border-white/12 bg-white/[0.03] p-4 transition-colors hover:border-[#3B82F6]"
          >
            <a
              href={links.phoneHref}
              target="_top"
              className="group flex items-center justify-between gap-2 focus-visible:outline-none"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[#8CA3CC]">
                  <Phone className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>رقم الجوال</span>
                </div>
                <div
                  dir="ltr"
                  className="mt-1.5 text-sm font-semibold tabular-nums text-white transition-colors group-hover:text-[#93C5FD]"
                >
                  {links.phone}
                </div>
              </div>
              <ArrowUpLeft
                className="h-4 w-4 shrink-0 text-[#8CA3CC] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#60A5FA]"
                aria-hidden="true"
              />
            </a>

            <a
              href={links.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 border-t border-white/10 pt-2 text-xs font-medium text-[#93C5FD] transition-colors hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>محادثة واتساب مباشرة</span>
            </a>
          </motion.div>

          {/* Email */}
          <motion.a
            href={links.emailHref}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="group flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-white/[0.03] p-4 transition-colors hover:border-[#3B82F6] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#8CA3CC]">
                <Mail className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>البريد الإلكتروني</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 truncate text-sm font-semibold text-white transition-colors group-hover:text-[#93C5FD]"
              >
                {links.email}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#8CA3CC] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#60A5FA]"
              aria-hidden="true"
            />
          </motion.a>

          {/* TikTok */}
          <motion.a
            href={links.tiktokHref}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="group flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-white/[0.03] p-4 transition-colors hover:border-[#3B82F6] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#8CA3CC]">
                <TikTokIcon className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>تيك توك</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 truncate text-sm font-semibold text-white transition-colors group-hover:text-[#93C5FD]"
              >
                @{links.handle}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#8CA3CC] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#60A5FA]"
              aria-hidden="true"
            />
          </motion.a>

          {/* Instagram */}
          <motion.a
            href={links.instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="group flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-white/[0.03] p-4 transition-colors hover:border-[#3B82F6] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#8CA3CC]">
                <InstagramIcon className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>إنستغرام</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 truncate text-sm font-semibold text-white transition-colors group-hover:text-[#93C5FD]"
              >
                @{links.handle}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#8CA3CC] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#60A5FA]"
              aria-hidden="true"
            />
          </motion.a>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-[#8CA3CC] sm:flex-row">
          <div>
            © {new Date().getFullYear()} {config.ownerName}
          </div>
          <div className="flex items-center gap-5">
            <a href="#about" className="hover:text-white transition-colors">
              نبذة
            </a>
            <a href="#services" className="hover:text-white transition-colors">
              الخدمات
            </a>
            <a href="#personal-ai" className="hover:text-white transition-colors">
              المساعد
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

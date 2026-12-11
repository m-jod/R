import { motion } from "motion/react";
import { ArrowUpLeft } from "lucide-react";
import { DEFAULT_SERVICES, ProgrammingService } from "../data/siteData";

interface CapabilitiesSectionProps {
  services?: ProgrammingService[];
  onSelectService?: (serviceTitle: string) => void;
}

export default function CapabilitiesSection({
  services = DEFAULT_SERVICES,
  onSelectService,
}: CapabilitiesSectionProps) {
  return (
    <section
      id="services"
      className="overflow-hidden bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Start Title Column with Scroll Reveal */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4"
          >
            <p className="text-xs font-semibold tracking-wide text-[#1D56FF]">
              الخدمات البرمجية
            </p>
            <h2 className="mt-2 font-display text-balance text-2xl font-bold text-[#06122B] sm:text-[1.75rem]">
              ما الذي أساعدك في بنائه؟
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5F82]">
              تنفيذ مباشر ومركز حسب احتياج مشروعك. اضغط على أي خدمة لسؤال
              المساعد الشخصي عن تفاصيلها.
            </p>
          </motion.div>

          {/* Staggered Perspective-Depth Service Rows */}
          <div
            style={{ perspective: "1000px" }}
            className="divide-y divide-[#DCE5F2] border-y border-[#DCE5F2] lg:col-span-8"
          >
            {services.map((service, index) => (
              <motion.button
                key={service.id ?? service.number}
                type="button"
                onClick={() => onSelectService?.(service.title)}
                initial={{ opacity: 0, y: 26, rotateX: 8 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                whileHover={{ x: -4 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.44,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group grid w-full grid-cols-1 gap-2 py-5 text-right transition-colors duration-150 hover:bg-[#F5F8FE] sm:grid-cols-12 sm:items-center sm:gap-5 sm:px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF]"
              >
                <div className="font-display text-sm font-bold tabular-nums text-[#1D56FF] sm:col-span-1">
                  {service.number}
                </div>
                <h3 className="font-display text-base font-bold text-[#06122B] transition-colors group-hover:text-[#1D56FF] sm:col-span-5">
                  {service.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4B5F82] sm:col-span-5">
                  {service.summary}
                </p>
                <div className="hidden justify-end sm:col-span-1 sm:flex">
                  <ArrowUpLeft
                    className="h-4 w-4 text-[#8CA3CC] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1D56FF]"
                    aria-hidden="true"
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export interface ProgrammingService {
  id?: string;
  number: string;
  title: string;
  summary: string;
  order?: number;
  isActive?: boolean;
}

export interface ServiceRecord extends ProgrammingService {
  id: string;
  order: number;
  isActive: boolean;
}

export interface SiteConfigData {
  ownerName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCaption: string;
  phone: string;
  whatsappDigits: string;
  email: string;
  handle: string;
  aiHeadline: string;
  aiBio: string;
  aiTone: string;
  aiExtraNotes: string;
  quickPrompt1: string;
  quickPrompt2: string;
  quickPrompt3: string;
}

export const ADMIN_EMAIL = "say12846@gmail.com";
export const OWNER_NAME = "ماجد الحربي";

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  ownerName: "ماجد الحربي",
  tagline: "برمجة وتطوير حلول رقمية",
  heroTitle: "أبني مواقع وأنظمة ويب تُنجز العمل بهدوء ودقّة.",
  heroSubtitle:
    "أساعد الشركات والأفراد على تحويل الأفكار إلى منتجات برمجية واضحة وسريعة، من الواجهة الأمامية وحتى الأنظمة الخلفية والأتمتة الذكية.",
  heroCaption: "جودة التنفيذ والاستقرار التقني",
  phone: "0570534736",
  whatsappDigits: "966570534736",
  email: "say12846@gmail.com",
  handle: "m._jod",
  aiHeadline: "مطور برمجيات وبناء حلول الويب والأنظمة الذكية",
  aiBio:
    "أعمل على تطوير المواقع وتطبيقات الويب، وبناء الواجهات البرمجية والأنظمة الخلفية، ودمج الذكاء الاصطناعي وأتمتة الأعمال بدقة وجودة تنفيذ عالية.",
  aiTone:
    "أسلوب مهني، موجز، واضح، ومباشر باللغة العربية الفصحى المعاصرة (أو الإنجليزية إذا طُلب منك ذلك).",
  aiExtraNotes: "",
  quickPrompt1: "ما هي خدماتك البرمجية؟",
  quickPrompt2: "كيف أبدأ مشروعاً معك؟",
  quickPrompt3: "ما هي قنوات التواصل المباشر؟",
};

export const DEFAULT_SERVICES: ServiceRecord[] = [
  {
    id: "service-01",
    number: "01",
    title: "تطوير المواقع وتطبيقات الويب",
    summary:
      "مواقع وتطبيقات واضحة وسريعة التصفح، مصممة لتعمل بثبات على مختلف الأجهزة.",
    order: 1,
    isActive: true,
  },
  {
    id: "service-02",
    number: "02",
    title: "الواجهات البرمجية والأنظمة الخلفية",
    summary:
      "بناء قواعد البيانات والربط البرمجي ببنية مستقرة وآمنة تتحمل التوسع المستقبلي.",
    order: 2,
    isActive: true,
  },
  {
    id: "service-03",
    number: "03",
    title: "دمج الذكاء الاصطناعي وأتمتة الأعمال",
    summary:
      "توظيف الأدوات الذكية في خدمة عملائك وتنظيم المهام المتكررة لتوفير الوقت.",
    order: 3,
    isActive: true,
  },
];

export const PROGRAMMING_SERVICES: ProgrammingService[] = DEFAULT_SERVICES;

export const CONTACT_INFO = {
  phone: DEFAULT_SITE_CONFIG.phone,
  phoneHref: `tel:${DEFAULT_SITE_CONFIG.phone}`,
  whatsappHref: `https://wa.me/${DEFAULT_SITE_CONFIG.whatsappDigits}`,
  email: DEFAULT_SITE_CONFIG.email,
  emailHref: `mailto:${DEFAULT_SITE_CONFIG.email}`,
  handle: DEFAULT_SITE_CONFIG.handle,
  tiktokHref: `https://www.tiktok.com/@${DEFAULT_SITE_CONFIG.handle}`,
  instagramHref: `https://www.instagram.com/${DEFAULT_SITE_CONFIG.handle}`,
};

export function buildContactLinks(config: SiteConfigData) {
  const cleanPhone = config.phone.replace(/[^0-9+]/g, "") || DEFAULT_SITE_CONFIG.phone;
  const cleanWhatsapp =
    config.whatsappDigits.replace(/[^0-9]/g, "") || DEFAULT_SITE_CONFIG.whatsappDigits;
  const cleanHandle =
    config.handle.replace(/[^a-zA-Z0-9._-]/g, "") || DEFAULT_SITE_CONFIG.handle;
  const rawEmail = config.email.trim();
  const cleanEmail = /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(rawEmail)
    ? rawEmail
    : DEFAULT_SITE_CONFIG.email;

  return {
    phone: config.phone,
    phoneHref: `tel:${cleanPhone}`,
    whatsappHref: `https://wa.me/${cleanWhatsapp}`,
    email: cleanEmail,
    emailHref: `mailto:${cleanEmail}`,
    handle: cleanHandle,
    tiktokHref: `https://www.tiktok.com/@${cleanHandle}`,
    instagramHref: `https://www.instagram.com/${cleanHandle}`,
  };
}

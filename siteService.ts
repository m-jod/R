import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { User } from "firebase/auth";
import { db } from "../firebase";
import {
  ADMIN_EMAIL,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  ServiceRecord,
  SiteConfigData,
} from "../data/siteData";
import { handleFirestoreError, OperationType } from "./firestoreErrors";

export function isVerifiedAdmin(user: User | null): boolean {
  return Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL
  );
}

function mergeSiteConfig(raw: Record<string, unknown> | undefined): SiteConfigData {
  if (!raw) return { ...DEFAULT_SITE_CONFIG };
  return {
    ownerName:
      typeof raw.ownerName === "string" && raw.ownerName.trim()
        ? raw.ownerName
        : DEFAULT_SITE_CONFIG.ownerName,
    tagline:
      typeof raw.tagline === "string" && raw.tagline.trim()
        ? raw.tagline
        : DEFAULT_SITE_CONFIG.tagline,
    heroTitle:
      typeof raw.heroTitle === "string" && raw.heroTitle.trim()
        ? raw.heroTitle
        : DEFAULT_SITE_CONFIG.heroTitle,
    heroSubtitle:
      typeof raw.heroSubtitle === "string" && raw.heroSubtitle.trim()
        ? raw.heroSubtitle
        : DEFAULT_SITE_CONFIG.heroSubtitle,
    heroCaption:
      typeof raw.heroCaption === "string" && raw.heroCaption.trim()
        ? raw.heroCaption
        : DEFAULT_SITE_CONFIG.heroCaption,
    phone:
      typeof raw.phone === "string" && raw.phone.trim()
        ? raw.phone
        : DEFAULT_SITE_CONFIG.phone,
    whatsappDigits:
      typeof raw.whatsappDigits === "string" && raw.whatsappDigits.trim()
        ? raw.whatsappDigits
        : DEFAULT_SITE_CONFIG.whatsappDigits,
    email:
      typeof raw.email === "string" && raw.email.trim()
        ? raw.email
        : DEFAULT_SITE_CONFIG.email,
    handle:
      typeof raw.handle === "string" && raw.handle.trim()
        ? raw.handle
        : DEFAULT_SITE_CONFIG.handle,
    aiHeadline:
      typeof raw.aiHeadline === "string" && raw.aiHeadline.trim()
        ? raw.aiHeadline
        : DEFAULT_SITE_CONFIG.aiHeadline,
    aiBio:
      typeof raw.aiBio === "string" && raw.aiBio.trim()
        ? raw.aiBio
        : DEFAULT_SITE_CONFIG.aiBio,
    aiTone:
      typeof raw.aiTone === "string" && raw.aiTone.trim()
        ? raw.aiTone
        : DEFAULT_SITE_CONFIG.aiTone,
    aiExtraNotes:
      typeof raw.aiExtraNotes === "string"
        ? raw.aiExtraNotes
        : DEFAULT_SITE_CONFIG.aiExtraNotes,
    quickPrompt1:
      typeof raw.quickPrompt1 === "string" && raw.quickPrompt1.trim()
        ? raw.quickPrompt1
        : DEFAULT_SITE_CONFIG.quickPrompt1,
    quickPrompt2:
      typeof raw.quickPrompt2 === "string" && raw.quickPrompt2.trim()
        ? raw.quickPrompt2
        : DEFAULT_SITE_CONFIG.quickPrompt2,
    quickPrompt3:
      typeof raw.quickPrompt3 === "string" && raw.quickPrompt3.trim()
        ? raw.quickPrompt3
        : DEFAULT_SITE_CONFIG.quickPrompt3,
  };
}

export async function fetchPublicSiteState(): Promise<{
  config: SiteConfigData;
  services: ServiceRecord[];
}> {
  let config: SiteConfigData = { ...DEFAULT_SITE_CONFIG };
  let services: ServiceRecord[] = [...DEFAULT_SERVICES];

  try {
    const configSnap = await getDoc(doc(db, "siteConfig", "main"));
    if (configSnap.exists()) {
      config = mergeSiteConfig(configSnap.data());
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "siteConfig/main");
  }

  try {
    const servicesQuery = query(
      collection(db, "services"),
      where("isActive", "==", true),
      limit(50)
    );
    const snap = await getDocs(servicesQuery);
    if (!snap.empty) {
      services = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            number: typeof data.number === "string" ? data.number : "01",
            title: typeof data.title === "string" ? data.title : "",
            summary: typeof data.summary === "string" ? data.summary : "",
            order: typeof data.order === "number" ? data.order : 0,
            isActive: Boolean(data.isActive),
          };
        })
        .sort((a, b) => a.order - b.order);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "services");
  }

  return { config, services };
}

export async function fetchAdminServices(): Promise<{
  services: ServiceRecord[];
  isFromDatabase: boolean;
}> {
  try {
    const snap = await getDocs(query(collection(db, "services"), limit(50)));
    if (snap.empty) {
      return { services: [...DEFAULT_SERVICES], isFromDatabase: false };
    }
    const list = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          number: typeof data.number === "string" ? data.number : "01",
          title: typeof data.title === "string" ? data.title : "",
          summary: typeof data.summary === "string" ? data.summary : "",
          order: typeof data.order === "number" ? data.order : 0,
          isActive: Boolean(data.isActive),
        };
      })
      .sort((a, b) => a.order - b.order);
    return { services: list, isFromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "services");
  }
}

export function validateSiteConfigInput(input: SiteConfigData): string | null {
  if (!input.ownerName.trim() || input.ownerName.trim().length > 80) {
    return "الاسم مطلوب (بحد أقصى 80 حرفاً).";
  }
  if (!input.tagline.trim() || input.tagline.trim().length > 120) {
    return "السطر التعريفي مطلوب (بحد أقصى 120 حرفاً).";
  }
  if (!input.heroTitle.trim() || input.heroTitle.trim().length > 180) {
    return "العنوان الرئيسي مطلوب (بحد أقصى 180 حرفاً).";
  }
  if (!input.heroSubtitle.trim() || input.heroSubtitle.trim().length > 500) {
    return "النص التعريفي مطلوب (بحد أقصى 500 حرف).";
  }
  if (!input.heroCaption.trim() || input.heroCaption.trim().length > 120) {
    return "التعليق أسفل الصورة مطلوب (بحد أقصى 120 حرفاً).";
  }
  if (!/^[0-9+\-\s]{5,24}$/.test(input.phone.trim())) {
    return "رقم الجوال يجب أن يحتوي على أرقام صالحة فقط (من 5 إلى 24 خانة).";
  }
  if (!/^[0-9]{8,20}$/.test(input.whatsappDigits.trim())) {
    return "رقم الواتساب يجب أن يكون أرقاماً دولية فقط بدون + (مثال: 966570534736).";
  }
  if (
    input.email.trim().length > 120 ||
    !/^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(input.email.trim())
  ) {
    return "صيغة البريد الإلكتروني غير صحيحة.";
  }
  if (!/^[a-zA-Z0-9._-]{1,60}$/.test(input.handle.trim())) {
    return "معرف التواصل يجب أن يحتوي على أحرف إنجليزية أو أرقام أو (. _ -) فقط.";
  }
  if (!input.aiHeadline.trim() || input.aiHeadline.trim().length > 160) {
    return "المسمى الوظيفي للمساعد مطلوب (بحد أقصى 160 حرفاً).";
  }
  if (!input.aiBio.trim() || input.aiBio.trim().length > 600) {
    return "النبذة للمساعد مطلوبة (بحد أقصى 600 حرف).";
  }
  if (!input.aiTone.trim() || input.aiTone.trim().length > 300) {
    return "أسلوب الرد مطلوب (بحد أقصى 300 حرف).";
  }
  if (input.aiExtraNotes.trim().length > 1500) {
    return "الملاحظات الإضافية تتجاوز الحد المسموح (1500 حرف).";
  }
  if (
    !input.quickPrompt1.trim() ||
    input.quickPrompt1.trim().length > 140 ||
    !input.quickPrompt2.trim() ||
    input.quickPrompt2.trim().length > 140 ||
    !input.quickPrompt3.trim() ||
    input.quickPrompt3.trim().length > 140
  ) {
    return "الأسئلة الشائعة الثلاثة مطلوبة (بحد أقصى 140 حرفاً لكل سؤال).";
  }
  return null;
}

export async function saveSiteConfig(
  uid: string,
  input: SiteConfigData
): Promise<void> {
  const payload = {
    ownerName: input.ownerName.trim().slice(0, 80),
    tagline: input.tagline.trim().slice(0, 120),
    heroTitle: input.heroTitle.trim().slice(0, 180),
    heroSubtitle: input.heroSubtitle.trim().slice(0, 500),
    heroCaption: input.heroCaption.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 24),
    whatsappDigits: input.whatsappDigits.trim().slice(0, 20),
    email: input.email.trim().slice(0, 120),
    handle: input.handle.trim().slice(0, 60),
    aiHeadline: input.aiHeadline.trim().slice(0, 160),
    aiBio: input.aiBio.trim().slice(0, 600),
    aiTone: input.aiTone.trim().slice(0, 300),
    aiExtraNotes: input.aiExtraNotes.trim().slice(0, 1500),
    quickPrompt1: input.quickPrompt1.trim().slice(0, 140),
    quickPrompt2: input.quickPrompt2.trim().slice(0, 140),
    quickPrompt3: input.quickPrompt3.trim().slice(0, 140),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, "siteConfig", "main"), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "siteConfig/main");
  }
}

export function validateServiceInput(input: ServiceRecord): string | null {
  if (!/^[0-9]{1,4}$/.test(input.number.trim())) {
    return "رقم الخدمة يجب أن يكون أرقاماً فقط (مثال: 01).";
  }
  if (!input.title.trim() || input.title.trim().length > 120) {
    return "عنوان الخدمة مطلوب (بحد أقصى 120 حرفاً).";
  }
  if (!input.summary.trim() || input.summary.trim().length > 320) {
    return "وصف الخدمة مطلوب (بحد أقصى 320 حرفاً).";
  }
  if (!Number.isInteger(input.order) || input.order < 0 || input.order > 100) {
    return "الترتيب يجب أن يكون رقماً صحيحاً بين 0 و 100.";
  }
  return null;
}

export async function saveServiceItem(
  uid: string,
  service: ServiceRecord
): Promise<void> {
  const safeId = service.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  if (!safeId) {
    throw new Error("معرف الخدمة غير صالح.");
  }

  const payload = {
    number: service.number.trim().slice(0, 10),
    title: service.title.trim().slice(0, 120),
    summary: service.summary.trim().slice(0, 320),
    order: Math.max(0, Math.min(100, Math.trunc(service.order))),
    isActive: Boolean(service.isActive),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, "services", safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${safeId}`);
  }
}

export async function saveServicesBatch(
  uid: string,
  services: ServiceRecord[]
): Promise<void> {
  const batch = writeBatch(db);
  for (const service of services) {
    const safeId = service.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
    if (!safeId) continue;
    batch.set(doc(db, "services", safeId), {
      number: service.number.trim().slice(0, 10),
      title: service.title.trim().slice(0, 120),
      summary: service.summary.trim().slice(0, 320),
      order: Math.max(0, Math.min(100, Math.trunc(service.order))),
      isActive: Boolean(service.isActive),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "services");
  }
}

export async function deleteServiceItem(serviceId: string): Promise<void> {
  const safeId = serviceId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  if (!safeId) return;
  try {
    await deleteDoc(doc(db, "services", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${safeId}`);
  }
}

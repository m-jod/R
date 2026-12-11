import { FormEvent, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  LogOut,
  Phone,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { auth, googleProvider } from "../firebase";
import {
  ADMIN_EMAIL,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  ServiceRecord,
  SiteConfigData,
} from "../data/siteData";
import {
  deleteServiceItem,
  fetchAdminServices,
  fetchPublicSiteState,
  isVerifiedAdmin,
  saveServiceItem,
  saveServicesBatch,
  saveSiteConfig,
  validateServiceInput,
  validateSiteConfigInput,
} from "../lib/siteService";

type DashboardTab = "profile" | "services" | "contact" | "ai";

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onConfigUpdated: () => void;
}

export default function AdminDashboard({
  onNavigateHome,
  onConfigUpdated,
}: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<DashboardTab>("profile");
  const [config, setConfig] = useState<SiteConfigData>({ ...DEFAULT_SITE_CONFIG });
  const [services, setServices] = useState<ServiceRecord[]>([...DEFAULT_SERVICES]);
  const [servicesSeeded, setServicesSeeded] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newService, setNewService] = useState<{
    number: string;
    title: string;
    summary: string;
  }>({
    number: "04",
    title: "",
    summary: "",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const authorized = isVerifiedAdmin(user);

  useEffect(() => {
    if (!authReady || !authorized) return;

    let cancelled = false;
    setLoadingData(true);

    Promise.all([fetchPublicSiteState(), fetchAdminServices()])
      .then(([siteState, adminServices]) => {
        if (cancelled) return;
        setConfig(siteState.config);
        setServices(adminServices.services);
        setServicesSeeded(adminServices.isFromDatabase);
      })
      .catch(() => {
        if (!cancelled) {
          setStatusBanner({
            type: "error",
            text: "تعذر تحميل البيانات المحفوظة من قاعدة البيانات.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, authorized]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setStatusBanner(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setStatusBanner({
        type: "error",
        text: "تعذر إتمام تسجيل الدخول بحساب Google. تأكد من السماح للنوافذ المنبثقة ثم حاول مجدداً.",
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setStatusBanner(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveConfig = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !authorized) return;

    const validationError = validateSiteConfigInput(config);
    if (validationError) {
      setStatusBanner({ type: "error", text: validationError });
      return;
    }

    setSaving(true);
    setStatusBanner(null);
    try {
      await saveSiteConfig(user.uid, config);
      onConfigUpdated();
      setStatusBanner({
        type: "success",
        text: "تم حفظ التعديلات وتحديث الموقع والمساعد الشخصي بنجاح.",
      });
    } catch {
      setStatusBanner({
        type: "error",
        text: "تعذر حفظ البيانات. تأكد من صلاحيات الحساب والمحاولة مرة أخرى.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAllServices = async () => {
    if (!user || !authorized) return;

    for (const item of services) {
      const err = validateServiceInput(item);
      if (err) {
        setStatusBanner({ type: "error", text: err });
        return;
      }
    }

    setSaving(true);
    setStatusBanner(null);
    try {
      await saveServicesBatch(user.uid, services);
      setServicesSeeded(true);
      onConfigUpdated();
      setStatusBanner({
        type: "success",
        text: "تم حفظ قائمة الخدمات وترتيبها في الموقع بنجاح.",
      });
    } catch {
      setStatusBanner({
        type: "error",
        text: "تعذر حفظ الخدمات. يرجى التحقق من المدخلات والمحاولة مجدداً.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !authorized) return;

    const nextOrder =
      services.reduce((max, s) => Math.max(max, s.order), 0) + 1;
    const candidate: ServiceRecord = {
      id: `service-${Date.now()}`,
      number: newService.number.trim() || String(nextOrder).padStart(2, "0"),
      title: newService.title.trim(),
      summary: newService.summary.trim(),
      order: Math.min(100, nextOrder),
      isActive: true,
    };

    const err = validateServiceInput(candidate);
    if (err) {
      setStatusBanner({ type: "error", text: err });
      return;
    }

    setSaving(true);
    setStatusBanner(null);
    try {
      if (!servicesSeeded) {
        await saveServicesBatch(user.uid, [...services, candidate]);
        setServicesSeeded(true);
      } else {
        await saveServiceItem(user.uid, candidate);
      }
      setServices((prev) => [...prev, candidate]);
      setNewService({
        number: String(nextOrder + 1).padStart(2, "0"),
        title: "",
        summary: "",
      });
      onConfigUpdated();
      setStatusBanner({
        type: "success",
        text: "تمت إضافة الخدمة الجديدة ونشرها على الموقع.",
      });
    } catch {
      setStatusBanner({
        type: "error",
        text: "تعذر إضافة الخدمة الجديدة. حاول مرة أخرى.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!user || !authorized) return;
    if (services.length <= 1) {
      setStatusBanner({
        type: "error",
        text: "يجب الإبقاء على خدمة واحدة على الأقل في الموقع.",
      });
      return;
    }

    setSaving(true);
    setStatusBanner(null);
    try {
      if (servicesSeeded) {
        await deleteServiceItem(serviceId);
      }
      setServices((prev) => prev.filter((item) => item.id !== serviceId));
      onConfigUpdated();
      setStatusBanner({
        type: "success",
        text: "تم حذف الخدمة بنجاح.",
      });
    } catch {
      setStatusBanner({
        type: "error",
        text: "تعذر حذف الخدمة حالياً.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06122B] text-white">
        <div className="text-sm text-[#B8C9E8]">جاري التحقق من الجلسة...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06122B] px-5 py-12 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0A1B3F] p-7 shadow-2xl">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/IMG_0638_0074cae5.jpeg"
              alt={config.ownerName}
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-lg border border-white/25 object-cover object-top"
            />
            <div>
              <h1 className="font-display text-lg font-bold">
                لوحة التحكم الخاصة
              </h1>
              <p className="text-xs text-[#9BB0D4]">{config.ownerName}</p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#C2D2EE]">
            هذه الصفحة منفصلة عن واجهة الزوار ومخصصة لإدارة محتوى الموقع، الخدمات
            البرمجية، بيانات التواصل، وتوجيهات المساعد الذكي.
          </p>

          {statusBanner && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200"
            >
              {statusBanner.text}
            </div>
          )}

          <button
            type="button"
            disabled={authBusy}
            onClick={() => void handleGoogleSignIn()}
            className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D56FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B71FF] disabled:opacity-60"
          >
            <span>
              {authBusy ? "جاري فتح نافذة الدخول..." : "تسجيل الدخول بحساب Google"}
            </span>
          </button>

          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#9BB0D4] transition-colors hover:text-white"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>العودة إلى الموقع الرئيسي</span>
          </button>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06122B] px-5 py-12 text-white">
        <div className="w-full max-w-md rounded-2xl border border-red-400/25 bg-[#0A1B3F] p-7 text-center shadow-2xl">
          <ShieldAlert
            className="mx-auto h-10 w-10 text-red-300"
            aria-hidden="true"
          />
          <h1 className="mt-4 font-display text-lg font-bold">
            حساب غير مخول للتحكم
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#C2D2EE]">
            أنت مسجل الدخول بحساب{" "}
            <span dir="ltr" className="font-semibold text-white">
              {user.email || "غير معروف"}
            </span>
            ، بينما إدارة الموقع مقتصرة فقط على حساب المالك ({ADMIN_EMAIL}).
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleSignOut()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>تسجيل الخروج والتبديل</span>
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 text-xs font-medium text-[#9BB0D4] hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>العودة إلى الموقع الرئيسي</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: DashboardTab; label: string; icon: typeof Sparkles }> = [
    { id: "profile", label: "المقدمة والهوية", icon: Sparkles },
    { id: "services", label: "الخدمات البرمجية", icon: Layers },
    { id: "contact", label: "حسابات التواصل", icon: Phone },
    { id: "ai", label: "المساعد الذكي", icon: Bot },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#06122B]">
      {/* Dedicated Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#06122B] text-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/IMG_0638_0074cae5.jpeg"
              alt={config.ownerName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-lg border border-white/25 object-cover object-top"
            />
            <div>
              <div className="font-display text-sm font-bold sm:text-base">
                لوحة تحكم الموقع
              </div>
              <div dir="ltr" className="text-[11px] text-[#9BB0D4]">
                {user.email}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>عرض الموقع</span>
            </button>
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleSignOut()}
              aria-label="تسجيل الخروج"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#C2D2EE] transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        {/* Section Switcher Tabs */}
        <div
          role="tablist"
          aria-label="أقسام لوحة التحكم"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.id);
                  setStatusBanner(null);
                }}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "border-[#1D56FF] bg-[#1D56FF] text-white shadow-sm"
                    : "border-[#DCE5F2] bg-white text-[#354768] hover:border-[#9EB7E5] hover:text-[#06122B]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {statusBanner && (
          <div
            role={statusBanner.type === "error" ? "alert" : "status"}
            className={`mt-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              statusBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{statusBanner.text}</span>
          </div>
        )}

        {loadingData ? (
          <div className="mt-6 rounded-xl border border-[#DCE5F2] bg-white p-8 text-center text-sm text-[#4B5F82]">
            جاري تحميل بيانات الموقع...
          </div>
        ) : (
          <div className="mt-6">
            {/* Tab 1: Profile & Hero */}
            {activeTab === "profile" && (
              <form
                onSubmit={handleSaveConfig}
                className="space-y-5 rounded-xl border border-[#DCE5F2] bg-white p-5 shadow-xs sm:p-7"
              >
                <div className="border-b border-[#EAF0FA] pb-4">
                  <h2 className="font-display text-lg font-bold text-[#06122B]">
                    بيانات المقدمة والهوية
                  </h2>
                  <p className="mt-1 text-xs text-[#4B5F82]">
                    تتحكم هذه الحقول في اسمك الظاهر، وعنوان المقدمة، والنص التعريفي في الواجهة الرئيسية.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cfg-ownerName"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      الاسم الظاهر
                    </label>
                    <input
                      id="cfg-ownerName"
                      type="text"
                      maxLength={80}
                      required
                      value={config.ownerName}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, ownerName: e.target.value }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cfg-tagline"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      السطر التعريفي العلوي
                    </label>
                    <input
                      id="cfg-tagline"
                      type="text"
                      maxLength={120}
                      required
                      value={config.tagline}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cfg-heroTitle"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    العنوان الرئيسي
                  </label>
                  <input
                    id="cfg-heroTitle"
                    type="text"
                    maxLength={180}
                    required
                    value={config.heroTitle}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, heroTitle: e.target.value }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cfg-heroSubtitle"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    النص التعريفي تحت العنوان
                  </label>
                  <textarea
                    id="cfg-heroSubtitle"
                    rows={3}
                    maxLength={500}
                    required
                    value={config.heroSubtitle}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#CEDBF0] p-3.5 text-sm leading-relaxed focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cfg-heroCaption"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    العبارة الختامية في بطاقة المقدمة
                  </label>
                  <input
                    id="cfg-heroCaption"
                    type="text"
                    maxLength={120}
                    required
                    value={config.heroCaption}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, heroCaption: e.target.value }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end border-t border-[#EAF0FA] pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D56FF] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B71FF] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? "جاري الحفظ..." : "حفظ التغييرات"}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Tab 2: Programming Services */}
            {activeTab === "services" && (
              <div className="space-y-6">
                <div className="rounded-xl border border-[#DCE5F2] bg-white p-5 shadow-xs sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAF0FA] pb-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#06122B]">
                        الخدمات البرمجية المعروضة
                      </h2>
                      <p className="mt-1 text-xs text-[#4B5F82]">
                        عدّل النصوص أو الترتيب أو أخفِ أي خدمة مؤقتاً، ثم اضغط حفظ التغييرات.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveAllServices()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1D56FF] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3B71FF] disabled:opacity-60 sm:text-sm"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{saving ? "جاري الحفظ..." : "حفظ جميع الخدمات"}</span>
                    </button>
                  </div>

                  <div className="mt-5 space-y-4">
                    {services.map((service, idx) => (
                      <div
                        key={service.id}
                        className="rounded-xl border border-[#DCE5F2] bg-[#FAFBFD] p-4"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#4B5F82]">
                              الرقم
                            </label>
                            <input
                              type="text"
                              maxLength={10}
                              value={service.number}
                              onChange={(e) => {
                                const val = e.target.value;
                                setServices((prev) =>
                                  prev.map((s, i) =>
                                    i === idx ? { ...s, number: val } : s
                                  )
                                );
                              }}
                              className="mt-1 min-h-[40px] w-full rounded-lg border border-[#CEDBF0] bg-white px-3 text-sm tabular-nums focus:border-[#1D56FF] focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-8">
                            <label className="block text-[11px] font-semibold text-[#4B5F82]">
                              عنوان الخدمة
                            </label>
                            <input
                              type="text"
                              maxLength={120}
                              value={service.title}
                              onChange={(e) => {
                                const val = e.target.value;
                                setServices((prev) =>
                                  prev.map((s, i) =>
                                    i === idx ? { ...s, title: val } : s
                                  )
                                );
                              }}
                              className="mt-1 min-h-[40px] w-full rounded-lg border border-[#CEDBF0] bg-white px-3 text-sm focus:border-[#1D56FF] focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#4B5F82]">
                              الترتيب
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={service.order}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                setServices((prev) =>
                                  prev.map((s, i) =>
                                    i === idx ? { ...s, order: val } : s
                                  )
                                );
                              }}
                              className="mt-1 min-h-[40px] w-full rounded-lg border border-[#CEDBF0] bg-white px-3 text-sm tabular-nums focus:border-[#1D56FF] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="mt-3">
                          <label className="block text-[11px] font-semibold text-[#4B5F82]">
                            الوصف المختصر
                          </label>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={service.summary}
                            onChange={(e) => {
                              const val = e.target.value;
                              setServices((prev) =>
                                prev.map((s, i) =>
                                  i === idx ? { ...s, summary: val } : s
                                )
                              );
                            }}
                            className="mt-1 w-full rounded-lg border border-[#CEDBF0] bg-white p-2.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                          />
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setServices((prev) =>
                                prev.map((s, i) =>
                                  i === idx ? { ...s, isActive: !s.isActive } : s
                                )
                              )
                            }
                            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                              service.isActive
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            {service.isActive ? (
                              <>
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>ظاهرة في الموقع</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>مخفية</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDeleteService(service.id)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Service Form */}
                <form
                  onSubmit={handleAddService}
                  className="rounded-xl border border-[#DCE5F2] bg-white p-5 shadow-xs sm:p-7"
                >
                  <h3 className="font-display text-base font-bold text-[#06122B]">
                    إضافة خدمة جديدة
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="new-svc-num"
                        className="block text-xs font-semibold text-[#233454]"
                      >
                        الرقم
                      </label>
                      <input
                        id="new-svc-num"
                        type="text"
                        maxLength={10}
                        required
                        value={newService.number}
                        onChange={(e) =>
                          setNewService((prev) => ({
                            ...prev,
                            number: e.target.value,
                          }))
                        }
                        className="mt-1 min-h-[42px] w-full rounded-lg border border-[#CEDBF0] px-3 text-sm focus:border-[#1D56FF] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-10">
                      <label
                        htmlFor="new-svc-title"
                        className="block text-xs font-semibold text-[#233454]"
                      >
                        عنوان الخدمة
                      </label>
                      <input
                        id="new-svc-title"
                        type="text"
                        maxLength={120}
                        required
                        placeholder="مثال: تطوير المتاجر الإلكترونية"
                        value={newService.title}
                        onChange={(e) =>
                          setNewService((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        className="mt-1 min-h-[42px] w-full rounded-lg border border-[#CEDBF0] px-3 text-sm focus:border-[#1D56FF] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label
                      htmlFor="new-svc-summary"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      وصف الخدمة
                    </label>
                    <textarea
                      id="new-svc-summary"
                      rows={2}
                      maxLength={320}
                      required
                      placeholder="اشرح باختصار ماذا تقدم هذه الخدمة للعميل..."
                      value={newService.summary}
                      onChange={(e) =>
                        setNewService((prev) => ({
                          ...prev,
                          summary: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#CEDBF0] p-3 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#06122B] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D56FF] disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>إضافة الخدمة</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 3: Direct Contact Info */}
            {activeTab === "contact" && (
              <form
                onSubmit={handleSaveConfig}
                className="space-y-5 rounded-xl border border-[#DCE5F2] bg-white p-5 shadow-xs sm:p-7"
              >
                <div className="border-b border-[#EAF0FA] pb-4">
                  <h2 className="font-display text-lg font-bold text-[#06122B]">
                    بيانات التواصل المباشر
                  </h2>
                  <p className="mt-1 text-xs text-[#4B5F82]">
                    أي تعديل هنا يتحدث تلقائياً في أزرار التواصل أسفل الموقع وفي ردود المساعد الذكي.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cfg-phone"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      رقم الجوال
                    </label>
                    <input
                      id="cfg-phone"
                      type="text"
                      dir="ltr"
                      maxLength={24}
                      required
                      value={config.phone}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cfg-whatsapp"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      رقم الواتساب الدولي (بدون +)
                    </label>
                    <input
                      id="cfg-whatsapp"
                      type="text"
                      dir="ltr"
                      maxLength={20}
                      required
                      value={config.whatsappDigits}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          whatsappDigits: e.target.value,
                        }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cfg-email"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      البريد الإلكتروني
                    </label>
                    <input
                      id="cfg-email"
                      type="email"
                      dir="ltr"
                      maxLength={120}
                      required
                      value={config.email}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cfg-handle"
                      className="block text-xs font-semibold text-[#233454]"
                    >
                      حساب تيك توك وإنستغرام (بدون @)
                    </label>
                    <input
                      id="cfg-handle"
                      type="text"
                      dir="ltr"
                      maxLength={60}
                      required
                      value={config.handle}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, handle: e.target.value }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end border-t border-[#EAF0FA] pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D56FF] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B71FF] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? "جاري الحفظ..." : "حفظ التغييرات"}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Tab 4: Personal AI Config */}
            {activeTab === "ai" && (
              <form
                onSubmit={handleSaveConfig}
                className="space-y-5 rounded-xl border border-[#DCE5F2] bg-white p-5 shadow-xs sm:p-7"
              >
                <div className="border-b border-[#EAF0FA] pb-4">
                  <h2 className="font-display text-lg font-bold text-[#06122B]">
                    إعدادات وتوجيهات المساعد الذكي
                  </h2>
                  <p className="mt-1 text-xs text-[#4B5F82]">
                    حدد المعلومات التي يعرفها المساعد عنك، وأسلوب حديثه، والأسئلة الشائعة الجاهزة للزوار.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="cfg-aiHeadline"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    التخصص / المسمى في المساعد
                  </label>
                  <input
                    id="cfg-aiHeadline"
                    type="text"
                    maxLength={160}
                    required
                    value={config.aiHeadline}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, aiHeadline: e.target.value }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cfg-aiBio"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    نبذة عنك يعتمد عليها المساعد
                  </label>
                  <textarea
                    id="cfg-aiBio"
                    rows={3}
                    maxLength={600}
                    required
                    value={config.aiBio}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, aiBio: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#CEDBF0] p-3.5 text-sm leading-relaxed focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cfg-aiTone"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    نبرة وأسلوب الرد
                  </label>
                  <input
                    id="cfg-aiTone"
                    type="text"
                    maxLength={300}
                    required
                    value={config.aiTone}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, aiTone: e.target.value }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cfg-aiExtraNotes"
                    className="block text-xs font-semibold text-[#233454]"
                  >
                    تعليمات أو معلومات إضافية (مثل أوقات العمل، عروض، مشاريع سابقة)
                  </label>
                  <textarea
                    id="cfg-aiExtraNotes"
                    rows={4}
                    maxLength={1500}
                    placeholder="اكتب أي تفاصيل إضافية تريد أن يذكرها المساعد للزوار..."
                    value={config.aiExtraNotes}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, aiExtraNotes: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#CEDBF0] p-3.5 text-sm leading-relaxed focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div className="space-y-3 border-t border-[#EAF0FA] pt-4">
                  <div className="text-xs font-semibold text-[#233454]">
                    الأسئلة الشائعة السريعة في صندوق المحادثة
                  </div>
                  <input
                    type="text"
                    maxLength={140}
                    required
                    aria-label="السؤال الشائع الأول"
                    value={config.quickPrompt1}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, quickPrompt1: e.target.value }))
                    }
                    className="min-h-[42px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                  <input
                    type="text"
                    maxLength={140}
                    required
                    aria-label="السؤال الشائع الثاني"
                    value={config.quickPrompt2}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, quickPrompt2: e.target.value }))
                    }
                    className="min-h-[42px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                  <input
                    type="text"
                    maxLength={140}
                    required
                    aria-label="السؤال الشائع الثالث"
                    value={config.quickPrompt3}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, quickPrompt3: e.target.value }))
                    }
                    className="min-h-[42px] w-full rounded-lg border border-[#CEDBF0] px-3.5 text-sm focus:border-[#1D56FF] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end border-t border-[#EAF0FA] pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D56FF] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B71FF] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? "جاري الحفظ..." : "حفظ التغييرات"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import CapabilitiesSection from "./components/CapabilitiesSection";
import PersonalAiSection from "./components/PersonalAiSection";
import ContactFooter from "./components/ContactFooter";
import AdminDashboard from "./components/AdminDashboard";
import ErrorBoundary from "./components/ErrorBoundary";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  ServiceRecord,
  SiteConfigData,
} from "./data/siteData";
import { fetchPublicSiteState } from "./lib/siteService";

function isAdminRoute(pathname: string): boolean {
  return /^\/(admin|dashboard)(\/.*)?$/i.test(pathname);
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [services, setServices] = useState<ServiceRecord[]>(DEFAULT_SERVICES);
  const [selectedPrompt, setSelectedPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);

  const loadSiteState = useCallback(async () => {
    try {
      const state = await fetchPublicSiteState();
      setSiteConfig(state.config);
      setServices(state.services);
    } catch {
      // Fall back gracefully to bundled defaults if Firestore is unreachable
    }
  }, []);

  useEffect(() => {
    void loadSiteState();
  }, [loadSiteState]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateTo = (targetPath: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
      setPathname(targetPath);
      window.scrollTo({ top: 0 });
    }
  };

  const handleSelectService = (serviceTitle: string) => {
    setSelectedPrompt({
      id: Date.now(),
      text: `أخبرني باختصار عن خدمة: ${serviceTitle}`,
    });
    const el = document.getElementById("personal-ai");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {isAdminRoute(pathname) ? (
          <AdminDashboard
            onNavigateHome={() => navigateTo("/")}
            onConfigUpdated={() => void loadSiteState()}
          />
        ) : (
          <div className="min-h-screen bg-[#06122B] text-[#06122B]">
            <Header ownerName={siteConfig.ownerName} />
            <main>
              <HeroSection config={siteConfig} />
              <CapabilitiesSection
                services={services}
                onSelectService={handleSelectService}
              />
              <PersonalAiSection
                ownerName={siteConfig.ownerName}
                quickPrompts={[
                  siteConfig.quickPrompt1,
                  siteConfig.quickPrompt2,
                  siteConfig.quickPrompt3,
                ]}
                externalPrompt={selectedPrompt}
              />
            </main>
            <ContactFooter config={siteConfig} />
          </div>
        )}
      </MotionConfig>
    </ErrorBoundary>
  );
}

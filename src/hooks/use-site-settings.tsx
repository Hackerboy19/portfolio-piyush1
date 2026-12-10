import { createContext, useContext, type ReactNode } from "react";
import { defaultSiteContent, type SiteSettings } from "@/config/site-content";

const SiteSettingsContext = createContext<SiteSettings>(defaultSiteContent.site_settings);

export function SiteSettingsProvider({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: ReactNode;
}) {
  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
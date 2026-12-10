import {
  Outlet,
  ScriptOnce,
  createRootRoute,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { Navbar, Footer, AnimatedBackground, PageTransition } from "@/components/layout";
import { ErrorBoundary } from "@/components/site/ErrorBoundary";
import { NotFoundPage } from "@/components/site/NotFoundPage";
import { ThemeProvider, themeBootScript } from "@/hooks/use-theme";
import { SiteSettingsProvider } from "@/hooks/use-site-settings";
import { Toaster } from "@/components/ui/sonner";
import { ScrollUtilities } from "@/components/site/ScrollUtilities";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";

export const Route = createRootRoute({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    const resumeTitle = `${settings.name} — Resume (PDF)`;
    const resumeDescription = `Download the latest resume of ${settings.name}, ${settings.role}. One-page PDF.`;
    const resumeUrl = `${settings.url}${settings.resume.url}`;

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "author", content: settings.name },
        { name: "description", content: settings.description },
        { name: "google-site-verification", content: "rdSLnLDcbI7n1hlXBuunW1CoM_GYpPrG2gdpn3IMDo8" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: settings.brand },
        { property: "og:url", content: settings.url },
        { property: "og:image", content: settings.ogImage },
        { property: "og:image:alt", content: `${settings.name} — ${settings.role}` },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:type", content: "image/png" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: settings.twitterHandle },
        { name: "twitter:image", content: settings.ogImage },
        { name: "twitter:image:alt", content: `${settings.name} — ${settings.role}` },
        { name: "theme-color", content: "#7c5cff" },
        { name: "resume:title", content: resumeTitle },
        { name: "resume:description", content: resumeDescription },
        { name: "resume:url", content: resumeUrl },
        { property: "og:title", content: resumeTitle },
        { property: "og:description", content: resumeDescription },
        { property: "og:see_also", content: resumeUrl },
        { name: "twitter:title", content: resumeTitle },
        { name: "twitter:description", content: `Download the resume of ${settings.name}, ${settings.role}.` },
        { name: "twitter:label1", content: "Document" },
        { name: "twitter:data1", content: resumeUrl },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap",
        },
        { rel: "icon", href: "/favicon.ico" },
        { rel: "alternate", type: "application/pdf", href: resumeUrl, title: resumeTitle },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: settings.name,
            jobTitle: settings.role,
            email: settings.email,
            telephone: settings.phone,
            url: settings.url,
            address: { "@type": "PostalAddress", addressLocality: settings.location },
            subjectOf: {
              "@type": "DigitalDocument",
              name: `${settings.name} — Resume`,
              encodingFormat: "application/pdf",
              url: resumeUrl,
            },
          }),
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{themeBootScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const content = Route.useLoaderData();
  return (
    <SiteSettingsProvider settings={content.site_settings}>
      <ThemeProvider>
        <ErrorBoundary>
          <AnimatedBackground />
          <ScrollUtilities />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main id="main" className="flex-1">
              <PageTransition>
                <Outlet />
              </PageTransition>
            </main>
            <Footer />
          </div>
          <Toaster richColors position="top-right" />
        </ErrorBoundary>
      </ThemeProvider>
    </SiteSettingsProvider>
  );
}

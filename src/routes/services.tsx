import { createFileRoute } from "@tanstack/react-router";
import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";
import { getSocialIcon } from "@/lib/social-icons";

export const Route = createFileRoute("/services")({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const services = loaderData?.services ?? defaultSiteContent.services;
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    const url = `${settings.url}/services`;
    return {
      meta: [
        { title: services.seo.title },
        { name: "description", content: services.seo.description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: services.seo.title },
        { property: "og:description", content: services.seo.description },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: `${settings.name} — Services`,
            url,
            provider: { "@type": "Person", name: settings.name, url: settings.url },
            areaServed: "Worldwide",
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Services",
              itemListElement: services.items.map((service) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: service.title, description: service.desc },
              })),
            },
          }),
        },
      ],
    };
  },
  component: ServicesPage,
});

function ServicesPage() {
  const { services } = Route.useLoaderData();
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeader
        as="h1"
        eyebrow="Services"
        title={<span className="gradient-text">{services.heading}</span>}
        description={services.description}
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.items.map(({ iconName, title, desc }) => {
          const Icon = getSocialIcon(iconName);
          return (
          <article
            key={title}
            className="reveal group relative overflow-hidden rounded-2xl glass p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-glow"
          >
            {/* Gradient ring on hover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[var(--lavender)] via-[var(--peach)] to-[var(--mint)] opacity-0 transition-opacity duration-500 group-hover:opacity-20"
            />
            <div className="relative">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
            </div>
          </article>
          );
        })}
      </div>
    </div>
  );
}
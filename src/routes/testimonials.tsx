import { createFileRoute } from "@tanstack/react-router";
import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";
import { TestimonialCard } from "@/components/testimonials/TestimonialCard";

export const Route = createFileRoute("/testimonials")({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const content = loaderData?.testimonials ?? defaultSiteContent.testimonials;
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    return {
      meta: [
        { title: content.seo.title },
        { name: "description", content: content.seo.description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: content.seo.title },
        { property: "og:description", content: content.seo.description },
        { property: "og:url", content: `${settings.url}/testimonials` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${settings.url}/testimonials` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(
            content.items.map((quote) => ({
              "@context": "https://schema.org",
              "@type": "Review",
              reviewBody: quote.text,
              author: { "@type": "Person", name: quote.name, jobTitle: quote.role },
              reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
              itemReviewed: { "@type": "Person", name: settings.name, url: settings.url },
            })),
          ),
        },
      ],
    };
  },
  component: TestimonialsPage,
});

function TestimonialsPage() {
  const { testimonials } = Route.useLoaderData();
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeader
        as="h1"
        eyebrow="Testimonials"
        title={<span className="gradient-text">{testimonials.heading}</span>}
        description={testimonials.description}
      />
      <div
        className="testimonial-marquee mt-8"
        role="region"
        aria-label="Client testimonials"
        tabIndex={0}
      >
        <div className="testimonial-track">
          {[false, true].map((isDuplicate) => (
            <div
              key={isDuplicate ? "duplicate-testimonials" : "testimonials"}
              className="testimonial-group"
              aria-hidden={isDuplicate}
            >
              {testimonials.items.map((q) => (
                <div key={`${isDuplicate ? "copy-" : ""}${q.name}`} className="w-[min(84vw,22rem)] shrink-0">
                  <TestimonialCard {...q} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
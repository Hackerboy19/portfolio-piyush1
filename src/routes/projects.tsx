import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilters } from "@/components/projects/ProjectFilters";

export const Route = createFileRoute("/projects")({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const projects = loaderData?.projects ?? defaultSiteContent.projects;
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    const title = projects.seo.title;
    const description = projects.seo.description;
    const url = `${settings.url}/projects`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        {
          name: "keywords",
          content:
            "Piyush Mishra projects, React portfolio, web developer projects, SaaS, e-commerce, UI UX, frontend developer India",
        },
        { property: "og:type", content: "website" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:image", content: settings.ogImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: settings.ogImage },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            description,
            url,
            author: { "@type": "Person", name: settings.name, url: settings.url },
            hasPart: projects.items.map((p) => ({
              "@type": "CreativeWork",
              name: p.title,
              about: p.category,
              description: p.desc,
              url: p.live,
            })),
          }),
        },
      ],
    };
  },
  component: ProjectsPage,
});

function ProjectsPage() {
  const { projects } = Route.useLoaderData();
  const ref = useReveal<HTMLDivElement>();
  const [filter, setFilter] = useState("All");
  const filters = ["All", ...projects.filters];

  const visible = useMemo(
    () => (filter === "All" ? projects.items : projects.items.filter((p) => p.category === filter)),
    [filter, projects.items],
  );

  return (
    <div ref={ref} className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeader
        as="h1"
        eyebrow="Projects"
        title={<span className="gradient-text">{projects.heading}</span>}
        description={projects.description}
      />

      <ProjectFilters filters={filters} active={filter} onChange={setFilter} />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
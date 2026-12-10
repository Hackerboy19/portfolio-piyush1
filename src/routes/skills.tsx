import { createFileRoute } from "@tanstack/react-router";
import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";
import { SkillBar } from "@/components/skills/SkillBar";
import { StackBadges } from "@/components/skills/StackBadges";

export const Route = createFileRoute("/skills")({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const skills = loaderData?.skills ?? defaultSiteContent.skills;
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    const url = `${settings.url}/skills`;
    return {
      meta: [
        { title: skills.seo.title },
        { name: "description", content: skills.seo.description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: skills.seo.title },
        { property: "og:description", content: skills.seo.description },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: SkillsPage,
});

function SkillsPage() {
  const { skills } = Route.useLoaderData();
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeader
        as="h1"
        eyebrow="Skills"
        title={<span className="gradient-text">{skills.heading}</span>}
        description={skills.description}
      />

      <div className="grid gap-12 md:grid-cols-2">
        <div className="space-y-6">
          {skills.items.map((s) => <SkillBar key={s.name} {...s} />)}
        </div>

        <div className="reveal">
          <h3 className="mb-4 text-lg font-semibold">Tech stack</h3>
          <StackBadges items={skills.stack} />
        </div>
      </div>
    </div>
  );
}
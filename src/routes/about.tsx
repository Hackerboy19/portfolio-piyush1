import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, MapPin, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import heroCharacter from "@/assets/hero-character.png";
import { CyberDownloadButton } from "@/components/site/CyberDownloadButton";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";
import { getSocialIcon } from "@/lib/social-icons";

export const Route = createFileRoute("/about")({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const about = loaderData?.about ?? defaultSiteContent.about;
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    return {
      meta: [
        { title: about.seo.title },
        { name: "description", content: about.seo.description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: about.seo.title },
        { property: "og:description", content: about.seo.description },
        { property: "og:url", content: `${settings.url}/about` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${settings.url}/about` }],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  const { about } = Route.useLoaderData();
  const settings = useSiteSettings();
  const ref = useReveal<HTMLDivElement>();
  const reduceMotion = useReducedMotion() ?? true;
  return (
    <div ref={ref} className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeader
        as="h1"
        eyebrow={about.eyebrow}
        title={<span className="gradient-text">{about.heading}</span>}
        description={about.intro}
      />

      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="reveal relative mx-auto w-full max-w-sm">
          <div className="absolute inset-4 rounded-[2rem] bg-gradient-to-br from-[var(--lavender)] via-[var(--peach)] to-[var(--mint)] opacity-60 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] glass p-2 shadow-glow">
            <img
              src={heroCharacter}
              alt={`Illustrated portrait of ${settings.name}`}
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              sizes="(max-width: 768px) 80vw, 384px"
              className="h-auto w-full rounded-[1.6rem]"
            />
          </div>
        </div>

        <div className="reveal space-y-4 text-base text-muted-foreground sm:text-lg">
          {about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

          <ul className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            {[
              { icon: MapPin, label: `Based in ${settings.location}` },
              { icon: Sparkles, label: "Creative developer" },
              { icon: Heart, label: "Animation lover" },
              { icon: Sparkles, label: "Detail obsessed" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 rounded-xl glass px-4 py-2.5 text-sm text-foreground shadow-soft">
                <Icon className="h-4 w-4 text-primary" />
                {label}
              </li>
            ))}
          </ul>

          <div className="pt-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:-translate-y-0.5"
            >
              Let&rsquo;s work together
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="about-hobbies-title">
        <h2 id="about-hobbies-title" className="font-display text-2xl font-semibold">
          A little <span className="gradient-text">off the clock</span>
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {about.hobbies.map(({ iconName, title, detail }, index) => {
            const Icon = getSocialIcon(iconName);
            return (
            <motion.article
              key={title}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="rounded-2xl glass p-5 shadow-soft"
            >
              <span className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{detail}</p>
            </motion.article>
            );
          })}
        </div>
      </section>

      <section className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-2xl glass p-6 shadow-soft" aria-labelledby="about-resume-title">
        <div>
          <h2 id="about-resume-title" className="font-display text-xl font-semibold">A little more about my work</h2>
          <p className="mt-1 text-sm text-muted-foreground">Take a look at my resume.</p>
        </div>
        <CyberDownloadButton />
      </section>
    </div>
  );
}
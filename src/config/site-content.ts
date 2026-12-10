import { siteConfig, socialLinks } from "@/config/site";
import type { Project, Skill, Testimonial } from "@/types";

export const siteContentKeys = [
  "site_settings",
  "home",
  "about",
  "projects",
  "services",
  "skills",
  "testimonials",
  "contact",
] as const;

export type SiteContentKey = (typeof siteContentKeys)[number];
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface SEOContent {
  title: string;
  description: string;
}

export interface SocialLinkContent {
  id: string;
  label: string;
  href: string;
  iconName: string;
  show?: Array<"hero" | "contact" | "footer">;
}

export interface SiteSettings {
  name: string;
  shortName: string;
  brand: string;
  role: string;
  email: string;
  phone: string;
  phoneHref: string;
  location: string;
  url: string;
  description: string;
  ogImage: string;
  twitterHandle: string;
  resume: { url: string; label: string; filename: string };
  analytics: { gtag: boolean; plausible: boolean; dataLayer: boolean; customEvent: boolean };
  whatsapp: { number: string; defaultMessage: string };
  socialLinks: SocialLinkContent[];
}

export interface HomeContent {
  seo: SEOContent;
  roles: string[];
  heroDescription: string;
  highlights: Array<{ title: string; desc: string }>;
}

export interface AboutContent {
  seo: SEOContent;
  eyebrow: string;
  heading: string;
  intro: string;
  paragraphs: string[];
  hobbies: Array<{ iconName: string; title: string; detail: string }>;
}

export interface ProjectsContent {
  seo: SEOContent;
  heading: string;
  description: string;
  filters: string[];
  items: Project[];
}

export interface ServicesContent {
  seo: SEOContent;
  heading: string;
  description: string;
  items: Array<{ iconName: string; title: string; desc: string }>;
}

export interface SkillsContent {
  seo: SEOContent;
  heading: string;
  description: string;
  items: Skill[];
  stack: string[];
}

export interface TestimonialsContent {
  seo: SEOContent;
  heading: string;
  description: string;
  items: Testimonial[];
}

export interface ContactContent {
  seo: SEOContent;
  heading: string;
  description: string;
  quickAnswers: Array<{ question: string; answer: string }>;
}

export interface SiteContentMap {
  site_settings: SiteSettings;
  home: HomeContent;
  about: AboutContent;
  projects: ProjectsContent;
  services: ServicesContent;
  skills: SkillsContent;
  testimonials: TestimonialsContent;
  contact: ContactContent;
}

const socialIconNames: Record<string, string> = {
  github: "Github",
  linkedin: "Linkedin",
  email: "Mail",
  fortexa: "Briefcase",
  whatsapp: "MessageCircle",
};

export const defaultSiteContent: SiteContentMap = {
  site_settings: {
    name: siteConfig.name,
    shortName: siteConfig.shortName,
    brand: siteConfig.brand,
    role: siteConfig.role,
    email: siteConfig.email,
    phone: siteConfig.phone,
    phoneHref: siteConfig.phoneHref,
    location: siteConfig.location,
    url: siteConfig.url,
    description: siteConfig.description,
    ogImage: siteConfig.ogImage,
    twitterHandle: siteConfig.twitterHandle,
    resume: { ...siteConfig.resume },
    analytics: { ...siteConfig.analytics },
    whatsapp: { ...siteConfig.whatsapp },
    socialLinks: socialLinks.map(({ icon: _icon, ...link }) => ({
      ...link,
      iconName: socialIconNames[link.id] ?? "Link",
    })),
  },
  home: {
    seo: {
      title: "Piyush Mishra — Creative Developer & Designer",
      description: siteConfig.description,
    },
    roles: ["a Frontend Developer.", "a UI/UX Designer.", "a Creative Coder.", "an Anime Lover."],
    heroDescription:
      "I design and build calm, fast, beautifully animated interfaces — blending modern web tech with a soft anime aesthetic.",
    highlights: [
      { title: "Design Systems", desc: "Reusable, accessible component libraries that scale." },
      { title: "Web Apps", desc: "Snappy, modern React + TypeScript applications." },
      { title: "Motion & Polish", desc: "Subtle animation that brings interfaces to life." },
    ],
  },
  about: {
    seo: {
      title: "About — Piyush",
      description: "Learn about Piyush: my story, values, and what I love to build on the web.",
    },
    eyebrow: "About",
    heading: "Hi, I'm Piyush",
    intro: "A creative developer with a soft spot for animation, calm UI, and tiny delightful details.",
    paragraphs: [
      "I’ve been designing and building on the web for over five years. My favourite kind of problem sits where engineering meets a feeling — making things both fast and quietly joyful to use.",
      "Outside of work I draw a little, drink a lot of tea, and play through cosy indie games. I believe small details add up to something magical.",
    ],
    hobbies: [
      { iconName: "Pencil", title: "Drawing", detail: "Quick sketches and little visual ideas." },
      { iconName: "Coffee", title: "Tea", detail: "A quiet cup between creative sessions." },
      {
        iconName: "Gamepad2",
        title: "Cosy indie games",
        detail: "Gentle worlds, thoughtful stories, and small discoveries.",
      },
    ],
  },
  projects: {
    seo: {
      title: "Projects — Piyush Mishra | Web, SaaS & Design Work",
      description:
        "Explore selected projects by Piyush Mishra: e-commerce platforms, AI SaaS products, agency websites, and modern UI/UX concepts built with React and TypeScript.",
    },
    heading: "Selected work",
    description: "A small slice of recent things I've designed, built, or shipped.",
    filters: ["E-Commerce", "AI & SaaS", "Agency", "Spiritual", "Concepts"],
    items: [
      {
        title: "Coitonic",
        desc: "A cutting-edge e-commerce platform tailored for gym enthusiasts, offering high-performance activewear with a seamless UX, secure payments, and a sleek product showcase.",
        tags: ["E-Commerce", "Payments", "UX"],
        category: "E-Commerce",
        gradient: "from-rose-200 via-orange-200 to-amber-200",
        emoji: "🏋️",
        live: "https://coitonic.com/",
      },
      {
        title: "Consumable AI",
        desc: "A robust AI platform that automates SEO/AEO growth, performs target-audience content research, and fixes technical site issues to drive organic marketing success.",
        tags: ["AI", "SaaS", "SEO"],
        category: "AI & SaaS",
        gradient: "from-violet-300 via-fuchsia-200 to-pink-200",
        emoji: "🤖",
        live: "https://www.consumableai.com/",
      },
      {
        title: "Fortexatech",
        desc: "A premium digital agency website showcasing high-impact digital experiences across web development, mobile app engineering, and SEO services.",
        tags: ["Agency", "Web", "Mobile"],
        category: "Agency",
        gradient: "from-sky-200 via-cyan-200 to-emerald-200",
        emoji: "🏢",
        live: "https://fortexatech.com/",
      },
      {
        title: "Mahayagya",
        desc: "A comprehensive digital platform for sacred Vedic events — live streaming of past events, digital donation portals, and a detailed community directory.",
        tags: ["Streaming", "Donations", "Community"],
        category: "Spiritual",
        gradient: "from-amber-200 via-rose-200 to-pink-200",
        emoji: "🕉️",
        live: "http://mahayagya.com/",
      },
      {
        title: "Shri Jeen Mata Mandir Trust",
        desc: "Official portal for the revered Jeen Mata temple in Rajasthan. Integrates room booking, online prasad delivery, live darshan, and aarti participation.",
        tags: ["Booking", "Live", "Temple"],
        category: "Spiritual",
        gradient: "from-pink-200 via-rose-200 to-purple-200",
        emoji: "🛕",
        live: "https://shrijeenmata.org/",
      },
      {
        title: "UI/UX Concept Alpha",
        desc: "A staging environment project demonstrating versatile frontend development skills, responsive design principles, and modern web architecture.",
        tags: ["Frontend", "Responsive", "Concept"],
        category: "Concepts",
        gradient: "from-emerald-200 via-teal-200 to-sky-200",
        emoji: "🎨",
        live: "https://lightslategray-llama-254032.hostingersite.com/",
      },
      {
        title: "UI/UX Concept Beta",
        desc: "A conceptual web application showcasing dynamic layouts, interactive UI components, and seamless staging deployment.",
        tags: ["UI", "Interactive", "Staging"],
        category: "Concepts",
        gradient: "from-indigo-200 via-sky-200 to-cyan-200",
        emoji: "✨",
        live: "https://lightslategray-nightingale-732988.hostingersite.com/",
      },
    ],
  },
  services: {
    seo: {
      title: "Services — Piyush Portfolio",
      description:
        "Services by Piyush: web design, frontend engineering, Android & iOS app development, SEO, and digital marketing.",
    },
    heading: "What I can build for you",
    description: "Pick what you need — or let's talk and shape something together.",
    items: [
      { iconName: "Palette", title: "UI / UX Design", desc: "From wireframes to polished, accessible interfaces — designed in Figma, ready to ship." },
      { iconName: "Code2", title: "Frontend Engineering", desc: "Modern React + TypeScript apps that are fast, typed, and a joy to maintain." },
      { iconName: "Smartphone", title: "Android & iOS App Development", desc: "Cross-platform mobile apps with native feel — built with React Native and Flutter." },
      { iconName: "Search", title: "SEO Optimization", desc: "Technical SEO, on-page tuning, and Core Web Vitals work to help you rank and convert." },
      { iconName: "BarChart3", title: "Digital Marketing", desc: "Performance campaigns, analytics, and content strategy that turn traffic into customers." },
      { iconName: "Layers", title: "Design Systems", desc: "Reusable component libraries with tokens, theming, and rock-solid accessibility." },
      { iconName: "Wand2", title: "Motion & Micro-interactions", desc: "Subtle, performant animation that brings personality to every interaction." },
      { iconName: "Rocket", title: "Performance Audits", desc: "Identify bottlenecks and ship Lighthouse-friendly experiences across devices." },
      { iconName: "Sparkles", title: "Creative Coding", desc: "Hero animations, generative art, and one-of-a-kind landing experiences." },
    ],
  },
  skills: {
    seo: {
      title: "Skills — Piyush",
      description: "Piyush's tech stack and core skills: React, TypeScript, design systems, motion, and more.",
    },
    heading: "My toolkit",
    description: "The technologies and disciplines I reach for to ship great work.",
    items: [
      { name: "React & TypeScript", level: 95 },
      { name: "UI / UX Design", level: 88 },
      { name: "Tailwind CSS", level: 92 },
      { name: "Motion & Animation", level: 85 },
      { name: "Node.js & APIs", level: 78 },
      { name: "Accessibility", level: 82 },
    ],
    stack: ["React", "TypeScript", "Next.js", "TanStack", "Tailwind", "Figma", "Node.js", "Vite", "Zod", "PostgreSQL", "Supabase", "Vercel"],
  },
  testimonials: {
    seo: {
      title: "Testimonials — Piyush",
      description: "Kind words from teammates and clients Piyush has worked with.",
    },
    heading: "Kind words",
    description: "What people I've worked with say.",
    items: [
      { name: "Mika S.", role: "Product Lead, Lumen", text: "Piyush shipped a calm, fast UI that our users keep mentioning. Easy to work with and obsessed with the details.", avatar: "M" },
      { name: "Jonas T.", role: "Founder, Cozy Cafe", text: "Beautiful brand site, and it actually loads fast. Sales jumped after launch — couldn't be happier.", avatar: "J" },
      { name: "Priya K.", role: "Engineering Manager", text: "One of the strongest frontend collaborators I've worked with. Thoughtful, kind, and incredibly fast.", avatar: "P" },
      { name: "Ren H.", role: "Designer", text: "Piyush understood the design intent so well that the final build felt better than the mockups.", avatar: "R" },
      { name: "Lina O.", role: "PM, Sora", text: "Animations that finally made the dashboard feel premium. Tiny touches, huge difference.", avatar: "L" },
      { name: "Daniel V.", role: "CTO, Mochi", text: "We hired Piyush for a sprint. Two months later we're still finding new little delights they added.", avatar: "D" },
    ],
  },
  contact: {
    seo: {
      title: "Contact — Piyush Mishra",
      description: "Get in touch with Piyush for collaborations, freelance projects, or just to say hi.",
    },
    heading: "Let's build something together",
    description: "Got a project, idea, or just want to say hi? Drop a message — I read every one.",
    quickAnswers: [
      { question: "How long does a project take?", answer: "Timing depends on the scope. I’ll share a clear schedule and milestones before work begins." },
      { question: "What is the process?", answer: "We start with a short conversation, agree the scope and milestones, then design, build, review, and launch." },
      { question: "Are you available for new projects?", answer: "Yes — I’m currently open to new projects. Share your goals and preferred timing in the form." },
    ],
  },
};

function isJsonObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeJson(defaultValue: JsonValue, incoming: JsonValue): JsonValue {
  if (!isJsonObject(defaultValue) || !isJsonObject(incoming)) return incoming;

  const merged: { [key: string]: JsonValue } = { ...defaultValue };
  for (const [key, value] of Object.entries(incoming)) {
    const defaultField = defaultValue[key];
    merged[key] = defaultField === undefined ? value : mergeJson(defaultField, value);
  }
  return merged;
}

export function mergeSiteContent<K extends SiteContentKey>(
  key: K,
  incoming: JsonValue | null | undefined,
): SiteContentMap[K] {
  if (incoming === null || incoming === undefined) return defaultSiteContent[key];
  const defaults = defaultSiteContent[key] as unknown as JsonValue;
  return mergeJson(defaults, incoming) as unknown as SiteContentMap[K];
}

export function toJsonValue(value: unknown): JsonValue {
  if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) return value.map(toJsonValue);
  if (typeof value === "object") {
    const result: { [key: string]: JsonValue } = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (nestedValue !== undefined) result[key] = toJsonValue(nestedValue);
    }
    return result;
  }
  return null;
}

export function toJsonObject(value: unknown): Record<string, JsonValue> {
  const json = toJsonValue(value);
  if (typeof json === "object" && json !== null && !Array.isArray(json)) return json;
  return {};
}
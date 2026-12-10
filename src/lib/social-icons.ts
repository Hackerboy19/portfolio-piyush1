import {
  BarChart3,
  Briefcase,
  Coffee,
  Code2,
  Gamepad2,
  Github,
  Layers,
  Link as LinkIcon,
  Linkedin,
  Mail,
  MessageCircle,
  Palette,
  Pencil,
  Rocket,
  Search,
  Smartphone,
  Sparkles,
  Wand2,
  type LucideIcon,
} from "lucide-react";

const socialIcons: Record<string, LucideIcon> = {
  BarChart3,
  Briefcase,
  Coffee,
  Code2,
  Gamepad2,
  Github,
  Layers,
  Linkedin,
  Mail,
  MessageCircle,
  Palette,
  Pencil,
  Rocket,
  Search,
  Smartphone,
  Sparkles,
  Wand2,
};

export function getSocialIcon(name: string): LucideIcon {
  return socialIcons[name] ?? LinkIcon;
}

export function socialLinksFor(
  links: Array<{
    id: string;
    label: string;
    href: string;
    iconName: string;
    show?: Array<"hero" | "contact" | "footer">;
  }>,
  location: "hero" | "contact" | "footer",
) {
  return links.filter((link) => !link.show || link.show.includes(location));
}
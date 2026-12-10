import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { defaultSiteContent } from "@/config/site-content";
import { getPublicContent } from "@/lib/site-content.functions";
import { getSocialIcon, socialLinksFor } from "@/lib/social-icons";
import { submitContactMessage } from "@/server/contact.functions";
import { CyberDownloadButton } from "@/components/site/CyberDownloadButton";

export const Route = createFileRoute("/contact")({
  loader: () => getPublicContent(),
  head: ({ loaderData }) => {
    const contact = loaderData?.contact ?? defaultSiteContent.contact;
    const settings = loaderData?.site_settings ?? defaultSiteContent.site_settings;
    const url = `${settings.url}/contact`;
    return {
      meta: [
        { title: contact.seo.title },
        { name: "description", content: contact.seo.description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: contact.seo.title },
        { property: "og:description", content: contact.seo.description },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: contact.seo.title },
        { name: "twitter:description", content: contact.seo.description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: ContactPage,
});

function ContactPage() {
  const { contact } = Route.useLoaderData();
  const settings = useSiteSettings();
  const ref = useReveal<HTMLDivElement>();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const links = socialLinksFor(settings.socialLinks, "contact");

  const schema = z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().email("Please enter a valid email").max(255),
    message: z.string().trim().min(1, "Message is required").max(5000),
  });
  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus("sending");
    try {
      const res = await submitContactMessage({
        data: { ...values, source: "contact-page" },
      });
      if (res.ok) {
        setStatus("sent");
        toast.success("Message sent!", {
          description: "Thanks for reaching out — I'll get back to you soon.",
        });
        reset();
      } else {
        setStatus("idle");
        toast.error("Could not send message", { description: res.error });
      }
    } catch (err) {
      setStatus("idle");
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      toast.error("Could not send message", { description: msg });
    }
  });

  return (
    <div ref={ref} className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeader
        as="h1"
        eyebrow="Contact"
        title={<span className="gradient-text">{contact.heading}</span>}
        description={contact.description}
      />

      <section className="mb-8 grid gap-3 md:grid-cols-3" aria-label="Quick answers before you reach out">
        {contact.quickAnswers.map(({ question, answer }) => (
          <details key={question} className="rounded-2xl glass p-4 shadow-soft">
            <summary className="cursor-pointer font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {question}
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{answer}</p>
          </details>
        ))}
      </section>

      <div className="grid gap-8 md:grid-cols-5">
        {/* Form */}
        <form
          onSubmit={onSubmit}
          className="reveal md:col-span-3 rounded-2xl glass p-6 shadow-soft sm:p-8"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label htmlFor="contact-name" className="block">
              <span className="text-sm font-medium">Your name</span>
              <input
                id="contact-name"
                placeholder="Hayao Miyazaki"
                aria-invalid={!!errors.name}
                {...register("name")}
                className="mt-1.5 w-full rounded-xl border border-border bg-background/60 px-4 py-2.5 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
              {errors.name && (
                <span className="mt-1 block text-xs text-destructive">{errors.name.message}</span>
              )}
            </label>
            <label htmlFor="contact-email" className="block">
              <span className="text-sm font-medium">Email</span>
              <input
                id="contact-email"
                type="email"
                placeholder="hi@example.com"
                aria-invalid={!!errors.email}
                {...register("email")}
                className="mt-1.5 w-full rounded-xl border border-border bg-background/60 px-4 py-2.5 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
              {errors.email && (
                <span className="mt-1 block text-xs text-destructive">{errors.email.message}</span>
              )}
            </label>
          </div>
          <label htmlFor="contact-message" className="mt-4 block">
            <span className="text-sm font-medium">Message</span>
            <textarea
              id="contact-message"
              rows={6}
              placeholder="Tell me a bit about what you're working on…"
              aria-invalid={!!errors.message}
              {...register("message")}
              className="mt-1.5 w-full resize-none rounded-xl border border-border bg-background/60 px-4 py-3 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
            {errors.message && (
              <span className="mt-1 block text-xs text-destructive">{errors.message.message}</span>
            )}
          </label>

          {status === "sent" && (
            <p className="mt-3 text-sm font-medium text-primary">
              Thanks! Your message is on its way ✨
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={status === "sending"}
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:-translate-y-0.5 disabled:opacity-70"
            >
              <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              {status === "sending" ? "Sending…" : status === "sent" ? "Sent!" : "Send message"}
            </button>
            <CyberDownloadButton />
            <a
              href={`https://wa.me/${settings.whatsapp.number}?text=${encodeURIComponent(settings.whatsapp.defaultMessage)}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Message ${settings.shortName} on WhatsApp`}
              className="group inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-[#1ebe57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <MessageCircle className="h-4 w-4 transition-transform group-hover:scale-110" />
              WhatsApp
            </a>
          </div>
        </form>

        {/* Aside */}
        <aside className="reveal md:col-span-2 space-y-4">
          <div className="rounded-2xl glass p-6 shadow-soft">
            <h3 className="text-base font-semibold">Reach me directly</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <a href={`mailto:${settings.email}`} className="hover:text-foreground">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <a href={settings.phoneHref} className="hover:text-foreground">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" />
                <a
                  href={`https://wa.me/${settings.whatsapp.number}?text=${encodeURIComponent(settings.whatsapp.defaultMessage)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-foreground"
                >
                  WhatsApp chat
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> {settings.location}
              </li>
            </ul>
          </div>

          <div className="rounded-2xl glass p-6 shadow-soft">
            <h3 className="text-base font-semibold">Find me online</h3>
            <div className="mt-3 flex gap-2">
              {links.map(({ id, href, iconName, label }) => {
                const Icon = getSocialIcon(iconName);
                return (
                  <a
                    key={id}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-full bg-secondary/70 transition-transform hover:-translate-y-0.5 hover:scale-110"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
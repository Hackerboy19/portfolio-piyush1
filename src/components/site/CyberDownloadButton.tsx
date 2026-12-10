import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Terminal, Download } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";

interface CyberDownloadButtonProps {
  href?: string;
  label?: string;
  filename?: string;
  className?: string;
}

export function CyberDownloadButton({
  href,
  label,
  filename,
  className = "",
}: CyberDownloadButtonProps) {
  const settings = useSiteSettings();
  const downloadHref = href ?? settings.resume.url;
  const downloadLabel = label ?? settings.resume.label;
  const downloadFilename = filename ?? settings.resume.filename;
  const [downloading, setDownloading] = useState(false);
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // External links open in a new tab; same-origin downloads stay in-page so
  // the browser triggers the file download instead of a blank tab.
  const isExternal = /^https?:\/\//i.test(downloadHref);

  const handleClick = () => {
    setDownloading(true);
    window.setTimeout(() => setDownloading(false), 1600);

    // Analytics: fire to GA (gtag), Plausible, and a generic CustomEvent
    // so any analytics layer added later can listen without code changes.
    try {
      const payload = {
        file_name: downloadFilename,
        file_url: downloadHref,
        link_label: downloadLabel,
        location: typeof window !== "undefined" ? window.location.pathname : "",
      };

      const w = window as unknown as {
        gtag?: (...args: unknown[]) => void;
        plausible?: (event: string, opts?: { props?: Record<string, unknown> }) => void;
        dataLayer?: unknown[];
      };

      const a = settings.analytics;
      if (a.gtag) w.gtag?.("event", "resume_download", payload);
      if (a.plausible) w.plausible?.("Resume Download", { props: payload });
      if (a.dataLayer) w.dataLayer?.push({ event: "resume_download", ...payload });
      if (a.customEvent) {
        window.dispatchEvent(
          new CustomEvent("analytics:resume_download", { detail: payload }),
        );
      }

      // Lightweight console signal so you can verify in DevTools immediately.
      // eslint-disable-next-line no-console
      console.info("[analytics] resume_download", payload);
    } catch {
      // Never block the download for analytics failures.
    }
  };

  const text = downloading ? "[ Downloading... ]" : downloadLabel;

  return (
    <>
    <motion.a
      href={downloadHref}
      {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
      download={downloadFilename}
      aria-label={
        downloading
          ? `Downloading resume ${downloadFilename}`
          : `${downloadLabel} — download resume (${downloadFilename})`
      }
      aria-busy={downloading || undefined}
      onClick={handleClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      animate={{
        boxShadow: hovered
          ? "0 0 12px rgba(0,255,170,0.7), 0 0 28px rgba(0,255,170,0.45), inset 0 0 12px rgba(0,255,170,0.2)"
          : "0 0 0 rgba(0,0,0,0)",
      }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
      data-analytics-event="resume_download"
      data-analytics-href={downloadHref}
      className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-md border border-[rgba(0,255,170,0.6)] bg-[#05100c] px-5 py-3 font-mono text-sm font-semibold text-[#7CFFCB] no-underline outline-none focus-visible:ring-2 focus-visible:ring-[#7CFFCB] focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:shadow-[0_0_0_4px_rgba(0,255,170,0.35),0_0_24px_rgba(0,255,170,0.55)] ${className}`}
      style={{ textShadow: "0 0 6px rgba(0,255,170,0.6)" }}
    >
      {/* Scanline sweep on hover */}
      {!prefersReducedMotion && (
        <motion.span
          aria-hidden
          initial={{ x: "-110%" }}
          animate={{ x: hovered ? "110%" : "-110%" }}
          transition={{ duration: 0.9, ease: "easeInOut", repeat: hovered ? Infinity : 0 }}
          className="pointer-events-none absolute inset-y-0 w-1/3"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(0,255,170,0.18), transparent)",
          }}
        />
      )}

      {/* Glitch layers on hover */}
      <span className="relative inline-flex items-center gap-2">
        {downloading ? (
          <Download className={`h-4 w-4 ${prefersReducedMotion ? "" : "animate-pulse"}`} />
        ) : (
          <Terminal className="h-4 w-4" />
        )}
        <span className="relative">
          <span className="relative z-10">{text}</span>
          {hovered && !downloading && !prefersReducedMotion && (
            <>
              <motion.span
                aria-hidden
                className="pointer-events-none absolute left-0 top-0 text-[#ff00aa]"
                style={{ mixBlendMode: "screen" }}
                animate={{ x: [0, -2, 1, -1, 0], y: [0, 1, -1, 0, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                {text}
              </motion.span>
              <motion.span
                aria-hidden
                className="pointer-events-none absolute left-0 top-0 text-[#00e0ff]"
                style={{ mixBlendMode: "screen" }}
                animate={{ x: [0, 2, -1, 1, 0], y: [0, -1, 1, 0, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                {text}
              </motion.span>
            </>
          )}
        </span>
        <span
          className={`ml-1 inline-block h-4 w-[2px] bg-[#7CFFCB] ${prefersReducedMotion ? "" : "animate-blink"}`}
          aria-hidden
        />
      </span>
    </motion.a>
    {/* Screen-reader-only live region announcing label changes */}
    <span
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {downloading ? "Downloading resume" : ""}
    </span>
    </>
  );
}
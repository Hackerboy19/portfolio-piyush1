import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ScrollUtilities() {
  const [progress, setProgress] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let frame: number | null = null;

    const updateProgress = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const nextProgress =
          scrollable > 0 ? Math.round(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))) : 0;
        setProgress(nextProgress);
      });
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <progress
        className="scroll-progress"
        value={progress}
        max={100}
        aria-label="Page reading progress"
      />
      {progress >= 12 && (
        <Button
          type="button"
          variant="secondary"
          size="icon"
          title="Back to top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
          className="fixed bottom-6 right-4 z-40 rounded-full shadow-soft md:bottom-8 md:right-8"
        >
          <ArrowUp aria-hidden="true" />
        </Button>
      )}
    </>
  );
}
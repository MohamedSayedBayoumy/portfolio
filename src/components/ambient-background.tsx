"use client";

import { DATA } from "@/data/resume";
import { cn, withBasePath } from "@/lib/utils";
import { useEffect, useState } from "react";

type AmbientKey = "about" | "work" | "projects";

type Slot = {
  side: "left" | "right";
  offset: number; // % from the side edge (3-12)
  top: number; // % from top (12-82)
  size: number; // px (96-144)
  angle: number; // deg
  duration: number; // s (3.5-5.5)
  anim: "a" | "b" | "c";
};

const SLOTS: readonly Slot[] = [
  { side: "left", offset: 4, top: 12, size: 112, angle: -8, duration: 4.1, anim: "a" },
  { side: "right", offset: 5, top: 20, size: 128, angle: 10, duration: 4.9, anim: "b" },
  { side: "left", offset: 9, top: 32, size: 96, angle: 6, duration: 3.7, anim: "c" },
  { side: "right", offset: 10, top: 44, size: 144, angle: -6, duration: 5.4, anim: "a" },
  { side: "left", offset: 3, top: 54, size: 136, angle: 12, duration: 4.5, anim: "b" },
  { side: "right", offset: 4, top: 64, size: 104, angle: -12, duration: 3.9, anim: "c" },
  { side: "left", offset: 8, top: 74, size: 120, angle: -4, duration: 5.1, anim: "a" },
  { side: "right", offset: 9, top: 82, size: 112, angle: 8, duration: 3.5, anim: "b" },
  { side: "left", offset: 12, top: 22, size: 100, angle: 14, duration: 4.7, anim: "c" },
  { side: "right", offset: 12, top: 56, size: 96, angle: -10, duration: 4.3, anim: "a" },
];

// Every tracked section, mapped to the icon layer it owns (null = no icons).
const SECTION_OWNERS: ReadonlyArray<readonly [string, AmbientKey | null]> = [
  ["hero", "about"],
  ["about", "about"],
  ["work", "work"],
  ["projects", "projects"],
  ["education", null],
  ["contact", null],
];

// Active viewport band (fractions of innerHeight), centered around 45%.
const BAND_TOP = 0.35;
const BAND_BOTTOM = 0.55;

function computeActiveSection(): AmbientKey | null {
  const vh = window.innerHeight;
  if (vh <= 0) return null;
  const bandTop = vh * BAND_TOP;
  const bandBottom = vh * BAND_BOTTOM;
  let best: AmbientKey | null = null;
  let bestOverlap = 0;
  for (const [id, owner] of SECTION_OWNERS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    // Must genuinely intersect the viewport.
    if (!(rect.bottom > 0 && rect.top < vh)) continue;
    const overlap = Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop);
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      best = owner;
    }
  }
  return bestOverlap > 0 ? best : null;
}
const LAYERS: readonly AmbientKey[] = ["about", "work", "projects"];

const MASK =
  "linear-gradient(to right, black 0%, black 10%, transparent 22%, transparent 78%, black 90%, black 100%)";

export function AmbientBackground() {
  const [active, setActive] = useState<AmbientKey | null>(null);

  useEffect(() => {
    let prev: AmbientKey | null = null;
    const syncActiveSection = () => {
      const next = computeActiveSection();
      if (next !== prev) {
        prev = next;
        setActive(next);
      }
    };

    // Immediately on mount.
    syncActiveSection();

    // Double rAF to catch the first post-layout frame.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(syncActiveSection);
    });

    // Post-hydration settle timers for delayed scroll restoration.
    const t1 = window.setTimeout(syncActiveSection, 50);
    const t2 = window.setTimeout(syncActiveSection, 200);

    const passive: AddEventListenerOptions = { passive: true };
    window.addEventListener("load", syncActiveSection);
    window.addEventListener("pageshow", syncActiveSection);
    window.addEventListener("scroll", syncActiveSection, passive);
    window.addEventListener("resize", syncActiveSection, passive);

    // IntersectionObserver as an extra trigger; it always re-derives from the DOM,
    // so leaving every icon-owning section resolves to null.
    const observer = new IntersectionObserver(syncActiveSection, {
      rootMargin: "-35% 0px -45% 0px",
      threshold: 0,
    });
    for (const [id] of SECTION_OWNERS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("load", syncActiveSection);
      window.removeEventListener("pageshow", syncActiveSection);
      window.removeEventListener("scroll", syncActiveSection);
      window.removeEventListener("resize", syncActiveSection);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="hidden lg:block fixed inset-0 pointer-events-none overflow-hidden z-0 ambient-enter"
      style={{ maskImage: MASK, WebkitMaskImage: MASK }}
    >
      {LAYERS.map((key) => {
        const images = DATA.ambientBackground[`images_${key}`];
        return (
          <div
            key={key}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              active === key ? "opacity-100" : "opacity-0"
            )}
          >
            {images.map((src, i) => {
              const slot = SLOTS[i % SLOTS.length];
              return (
                <div
                  key={`${src}-${i}`}
                  className={cn("absolute", `ambient-float-${slot.anim}`)}
                  style={{
                    [slot.side]: `${slot.offset}%`,
                    top: `${slot.top}%`,
                    width: `min(${slot.size}px, 12vw)`,
                    height: `min(${slot.size}px, 12vw)`,
                    ["--ambient-angle" as string]: `${slot.angle}deg`,
                    ["--ambient-duration" as string]: `${slot.duration}s`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withBasePath(src)}
                    alt=""
                    draggable={false}
                    loading="lazy"
                    className={cn(
                      "h-full w-full opacity-[30] dark:opacity-[35] select-none",
                      key === "about" ? "object-contain" : "rounded-2xl object-cover"
                    )}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              );
            })}
          </div>
        );
      })}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_100%)]" />
    </div>
  );
}

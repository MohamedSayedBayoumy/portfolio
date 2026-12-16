"use client";

import { cn, withBasePath } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from "react";

export type TornPaperVariant = 0 | 1 | 2;

const LONG_PRESS_DELAY_MS = 220;
const TOUCH_MOVE_CANCEL_PX = 10;

export interface TornPaperCardProps {
  children: ReactNode;
  media?: ReactNode;
  image?: string;
  title?: string;
  variant?: TornPaperVariant;
  className?: string;
  contentClassName?: string;
  floatDurationSec?: number;
  floatDelaySec?: number;
  floatDelayMs?: number;
  isTouchMode?: boolean;
}

/**
 * Three distinct organic, hand-torn 4-edge polygon clip-paths (~66–68 irregular vertices each).
 * All vertices stay within ~0.2%–2.7% of each edge so the generous inner safe padding
 * guarantees card content never touches the jagged torn perimeter.
 */
const TORN_EDGE_POLYGONS: Record<TornPaperVariant, string> = {
  0: `polygon(
    1.1% 1.6%, 4.2% 1.1%, 8.7% 1.8%, 13.4% 0.9%, 18.8% 1.4%, 24.1% 0.5%, 29.6% 0.2%,
    34.8% 1.1%, 40.5% 1.7%, 46.2% 1.2%, 52.7% 2.0%, 58.4% 1.3%, 64.9% 0.8%, 71.3% 1.5%,
    77.8% 0.9%, 83.6% 1.6%, 89.2% 1.0%, 94.7% 1.4%, 98.4% 0.9%, 99.3% 2.3%,
    98.8% 7.4%, 99.5% 13.8%, 98.6% 19.6%, 99.2% 26.5%, 99.7% 33.1%, 98.5% 39.8%,
    99.3% 46.4%, 98.7% 53.7%, 99.6% 60.2%, 98.9% 67.1%, 99.4% 73.9%, 98.4% 80.5%,
    99.2% 86.8%, 98.6% 93.2%, 99.1% 97.6%, 97.8% 98.9%,
    93.4% 98.3%, 87.9% 99.2%, 82.1% 98.5%, 76.4% 99.4%, 70.2% 98.7%, 63.8% 99.3%,
    57.5% 98.4%, 51.1% 99.1%, 44.6% 99.7%, 38.2% 98.9%, 32.4% 99.5%, 26.1% 98.6%,
    20.3% 99.1%, 14.5% 98.2%, 8.8% 98.9%, 3.6% 98.1%, 1.3% 98.7%, 0.7% 96.4%,
    1.5% 90.6%, 0.6% 84.1%, 1.4% 77.8%, 0.8% 71.2%, 1.8% 64.5%, 0.9% 57.9%,
    1.6% 51.3%, 0.5% 44.6%, 1.3% 38.1%, 0.7% 31.4%, 1.5% 24.8%, 0.9% 18.2%,
    1.7% 11.7%, 0.8% 5.4%
  )`,
  1: `polygon(
    1.6% 1.1%, 6.1% 1.8%, 11.8% 0.8%, 17.3% 1.6%, 23.5% 1.0%, 29.1% 1.9%, 35.4% 1.1%,
    41.9% 0.6%, 48.2% 1.4%, 54.6% 0.7%, 61.2% 1.6%, 67.5% 1.1%, 73.9% 0.4%, 80.1% 1.2%,
    86.4% 1.8%, 92.3% 0.9%, 97.4% 1.5%, 99.1% 2.1%,
    98.5% 8.3%, 99.4% 15.1%, 98.7% 22.4%, 99.6% 29.2%, 98.8% 36.7%, 99.3% 43.5%,
    98.4% 50.8%, 99.5% 57.9%, 98.9% 64.6%, 99.4% 71.8%, 98.6% 78.9%, 99.2% 85.4%,
    98.3% 91.7%, 99.0% 97.2%, 97.2% 98.6%,
    91.8% 99.3%, 85.6% 98.4%, 79.3% 99.1%, 73.1% 98.6%, 66.8% 99.6%, 60.4% 98.8%,
    54.2% 99.2%, 47.9% 98.3%, 41.5% 99.1%, 35.1% 98.5%, 28.9% 99.4%, 22.7% 98.7%,
    16.4% 99.2%, 10.2% 98.4%, 4.8% 99.0%, 1.4% 97.9%, 0.8% 94.2%,
    1.6% 87.9%, 0.7% 81.3%, 1.5% 74.6%, 0.6% 67.8%, 1.4% 61.1%, 0.9% 54.3%,
    1.8% 47.5%, 0.7% 40.9%, 1.5% 34.2%, 0.8% 27.6%, 1.6% 20.8%, 0.9% 14.1%,
    1.4% 7.6%, 0.7% 3.1%
  )`,
  2: `polygon(
    0.9% 1.9%, 5.3% 0.9%, 10.6% 1.5%, 16.2% 1.9%, 22.4% 0.7%, 28.3% 1.3%, 34.1% 0.6%,
    40.2% 1.5%, 46.8% 0.9%, 53.1% 1.7%, 59.6% 1.0%, 65.8% 1.8%, 72.1% 0.9%, 78.4% 1.4%,
    84.9% 0.5%, 90.8% 1.3%, 96.2% 0.8%, 98.9% 1.8%,
    99.4% 7.1%, 98.6% 13.6%, 99.3% 20.3%, 98.5% 27.4%, 99.4% 34.6%, 98.7% 41.9%,
    99.6% 49.1%, 98.8% 56.2%, 99.3% 63.4%, 98.5% 70.6%, 99.4% 77.5%, 98.7% 84.3%,
    99.2% 90.9%, 98.5% 96.8%, 96.9% 98.8%,
    91.2% 98.3%, 84.7% 99.4%, 78.5% 98.6%, 72.3% 99.2%, 65.9% 98.4%, 59.4% 99.1%,
    53.0% 98.6%, 46.7% 99.5%, 40.3% 98.7%, 33.9% 99.2%, 27.6% 98.4%, 21.4% 99.3%,
    15.1% 98.6%, 9.3% 99.1%, 3.9% 98.3%, 1.2% 97.6%, 0.6% 92.8%,
    1.5% 86.2%, 0.8% 79.5%, 1.7% 72.9%, 0.9% 66.1%, 1.6% 59.3%, 0.7% 52.6%,
    1.4% 45.8%, 0.6% 39.1%, 1.5% 32.4%, 0.9% 25.7%, 1.7% 19.1%, 0.8% 12.4%,
    1.4% 6.1%
  )`,
};

const DEFAULT_FLOAT_DURATIONS: Record<TornPaperVariant, number> = {
  0: 4.8,
  1: 5.1,
  2: 4.5,
};

/**
 * Static inline SVG fractal noise data-URI used at very low opacity (~0.05)
 * for fine tactile paper grain without any live feDisplacementMap overhead.
 */
const PAPER_GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Multi-point radial & linear gradients simulating natural paper creasing,
 * warm ambient lighting, and subtle inner-edge darkening (vignette).
 */
const PAPER_DEPTH_GRADIENTS = [
  "radial-gradient(ellipse at 18% 14%, rgba(255, 253, 248, 0.72) 0%, transparent 48%)",
  "radial-gradient(ellipse at 86% 84%, rgba(164, 146, 118, 0.18) 0%, transparent 52%)",
  "linear-gradient(128deg, rgba(145, 128, 102, 0.08) 0%, transparent 28%, rgba(255, 255, 255, 0.35) 51%, rgba(140, 122, 96, 0.09) 54%, transparent 76%)",
  "radial-gradient(ellipse at 50% 50%, transparent 62%, rgba(120, 104, 78, 0.16) 100%)",
].join(", ");

const COVER_ACCENT_GRADIENTS: Record<TornPaperVariant, string> = {
  0: "radial-gradient(ellipse 80% 70% at 22% 28%, rgba(56, 189, 248, 0.16), transparent 62%), radial-gradient(ellipse 70% 60% at 82% 84%, rgba(251, 191, 36, 0.12), transparent 65%)",
  1: "radial-gradient(ellipse 75% 70% at 78% 24%, rgba(99, 102, 241, 0.17), transparent 62%), radial-gradient(ellipse 70% 60% at 20% 82%, rgba(56, 189, 248, 0.12), transparent 65%)",
  2: "radial-gradient(ellipse 80% 70% at 50% 22%, rgba(148, 163, 184, 0.16), transparent 62%), radial-gradient(ellipse 70% 60% at 84% 80%, rgba(56, 189, 248, 0.14), transparent 65%)",
};

function TechnicalCoverPlaceholder({ variant }: { variant: TornPaperVariant }) {
  const gradientId = useId();

  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#11192B] to-[#090E1A]"
    >
      {/* Subtle engineering coordinate grid */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148, 163, 184, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.18) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse 90% 85% at 50% 50%, black 45%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 85% at 50% 50%, black 45%, transparent 100%)",
        }}
      />

      {/* Soft ambient gradient sheen */}
      <div
        className="absolute inset-0"
        style={{ backgroundImage: COVER_ACCENT_GRADIENTS[variant] }}
      />

      {/* Minimalist schematic hairlines */}
      <svg
        viewBox="0 0 320 176"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-45"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(148, 163, 184, 0)" />
            <stop offset="50%" stopColor="rgba(203, 213, 225, 0.45)" />
            <stop offset="100%" stopColor="rgba(148, 163, 184, 0)" />
          </linearGradient>
        </defs>
        {variant === 0 && (
          <>
            <path d="M-16 146 L148 22 L336 124" stroke={`url(#${gradientId})`} strokeWidth="1" />
            <path d="M0 96 H320" stroke="rgba(148, 163, 184, 0.12)" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="148" cy="22" r="2.5" fill="rgba(186, 230, 253, 0.65)" />
            <circle cx="242" cy="73" r="24" stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1" />
            <circle cx="242" cy="73" r="2" fill="rgba(226, 232, 240, 0.5)" />
          </>
        )}
        {variant === 1 && (
          <>
            <path d="M-12 44 L176 132 L334 36" stroke={`url(#${gradientId})`} strokeWidth="1" />
            <path d="M96 0 V176" stroke="rgba(148, 163, 184, 0.12)" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="176" cy="132" r="2.5" fill="rgba(199, 210, 254, 0.65)" />
            <rect x="64" y="48" width="64" height="44" rx="2" stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1" />
            <circle cx="96" cy="70" r="2" fill="rgba(226, 232, 240, 0.5)" />
          </>
        )}
        {variant === 2 && (
          <>
            <path d="M-10 120 Q160 18 330 116" stroke={`url(#${gradientId})`} strokeWidth="1" />
            <path d="M0 72 H320" stroke="rgba(148, 163, 184, 0.12)" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="160" cy="68" r="28" stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1" />
            <circle cx="160" cy="68" r="2.5" fill="rgba(186, 230, 253, 0.65)" />
          </>
        )}
      </svg>

      {/* Bottom edge crisp seam */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
    </div>
  );
}

export function TornPaperCard({
  children,
  media,
  image,
  title,
  variant = 0,
  className,
  contentClassName,
  floatDurationSec,
  floatDelaySec = 0,
  floatDelayMs,
  isTouchMode = false,
}: TornPaperCardProps) {
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const longPressTriggeredRef = useRef(false);
  const movedRef = useRef(false);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isTouchMode) {
      clearHoldTimer();
      longPressTriggeredRef.current = false;
      movedRef.current = false;
    }
    return clearHoldTimer;
  }, [clearHoldTimer, isTouchMode]);

  const handleTouchStart = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (!isTouchMode) return;
      clearHoldTimer();
      setIsHolding(false);

      if (e.touches.length !== 1) {
        movedRef.current = true;
        return;
      }

      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      longPressTriggeredRef.current = false;
      movedRef.current = false;

      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        if (!movedRef.current) {
          longPressTriggeredRef.current = true;
          setIsHolding(true);
        }
      }, LONG_PRESS_DELAY_MS);
    },
    [clearHoldTimer, isTouchMode]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (!isTouchMode) return;
      const touch = e.touches[0];
      if (!touch) return;

      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      if (Math.hypot(dx, dy) > TOUCH_MOVE_CANCEL_PX) {
        clearHoldTimer();
        movedRef.current = true;
        setIsHolding(false);
      }
    },
    [clearHoldTimer, isTouchMode]
  );

  const handleTouchEndOrCancel = useCallback(() => {
    if (!isTouchMode) return;
    clearHoldTimer();
    setIsHolding(false);
  }, [clearHoldTimer, isTouchMode]);

  const handleClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!isTouchMode) return;
      if (longPressTriggeredRef.current) {
        e.preventDefault();
        e.stopPropagation();
        longPressTriggeredRef.current = false;
        movedRef.current = false;
        return;
      }
      if (movedRef.current) {
        e.preventDefault();
        e.stopPropagation();
        movedRef.current = false;
      }
    },
    [isTouchMode]
  );

  const handleContextMenu = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (isTouchMode) {
        e.preventDefault();
      }
    },
    [isTouchMode]
  );

  const trimmedImage = image?.trim() ?? "";
  const resolvedImage = trimmedImage ? withBasePath(trimmedImage) : "";
  const showImage = Boolean(resolvedImage) && failedImageSrc !== resolvedImage;
  const hasTopMedia = Boolean(media) || image !== undefined;

  const duration = floatDurationSec ?? DEFAULT_FLOAT_DURATIONS[variant];
  const animationDelay =
    floatDelayMs !== undefined
      ? `${-Math.abs(floatDelayMs)}ms`
      : floatDelaySec
        ? `${floatDelaySec}s`
        : undefined;

  const wrapperStyle: CSSProperties = isTouchMode
    ? {
        WebkitTouchCallout: "none",
        WebkitUserSelect: "none",
        userSelect: "none",
      }
    : {
        ["--paper-float-duration" as string]: `${duration}s`,
        animationDelay,
      };

  return (
    /* Outer Wrapper: calm ambient float on desktop only; static with long-press state on mobile/touch */
    <div
      style={wrapperStyle}
      data-holding={isTouchMode && isHolding ? "true" : undefined}
      onTouchStart={isTouchMode ? handleTouchStart : undefined}
      onTouchMove={isTouchMode ? handleTouchMove : undefined}
      onTouchEnd={isTouchMode ? handleTouchEndOrCancel : undefined}
      onTouchCancel={isTouchMode ? handleTouchEndOrCancel : undefined}
      onClick={isTouchMode ? handleClick : undefined}
      onContextMenu={isTouchMode ? handleContextMenu : undefined}
      className={cn(
        "group relative w-full",
        isTouchMode ? "select-none touch-callout-none" : "torn-paper-float",
        className
      )}
    >
      {/* Motion & Shadow Stack Layer: drop-shadow hugs the irregular torn polygon */}
      <div
        className={cn(
          "relative isolate w-full text-neutral-900",
          "transition-[transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "[filter:drop-shadow(0_10px_22px_rgba(15,23,42,0.12))_drop-shadow(0_2px_5px_rgba(15,23,42,0.08))]",
          "dark:[filter:drop-shadow(0_22px_36px_rgba(0,0,0,0.62))_drop-shadow(0_6px_12px_rgba(0,0,0,0.45))]",
          !isTouchMode &&
            "[@media(hover:hover)]:group-hover:scale-[1.03] [@media(hover:hover)]:group-focus-visible:scale-[1.03] [@media(hover:hover)]:group-hover:[filter:drop-shadow(0_16px_28px_rgba(15,23,42,0.16))_drop-shadow(0_4px_8px_rgba(15,23,42,0.1))] dark:[@media(hover:hover)]:group-hover:[filter:drop-shadow(0_28px_44px_rgba(0,0,0,0.72))_drop-shadow(0_8px_16px_rgba(0,0,0,0.52))]",
          isTouchMode &&
            isHolding &&
            "scale-[1.02] [filter:drop-shadow(0_16px_28px_rgba(15,23,42,0.16))_drop-shadow(0_4px_8px_rgba(15,23,42,0.1))] dark:[filter:drop-shadow(0_28px_44px_rgba(0,0,0,0.72))_drop-shadow(0_8px_16px_rgba(0,0,0,0.52))]"
        )}
      >
        {/* Clipped Paper Surface: torn edges clip both paper background and full-bleed top media */}
        <div
          style={{ clipPath: TORN_EDGE_POLYGONS[variant] }}
          className="relative isolate w-full bg-[#F3EFE6] dark:bg-[#F6F2E9]"
        >
          {/* Paper Background Texture Layers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
          >
            {/* Fold / crease shading & inner vignette */}
            <div
              className="absolute inset-0"
              style={{ backgroundImage: PAPER_DEPTH_GRADIENTS }}
            />
            {/* Fine tactile paper grain */}
            <div
              className="absolute inset-0 opacity-[0.05] mix-blend-multiply"
              style={{
                backgroundImage: PAPER_GRAIN_DATA_URI,
                backgroundSize: "140px 140px",
              }}
            />
            {/* Subtle inner rim depth along torn perimeter */}
            <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(110,95,72,0.14)]" />
          </div>

          {/* Full-Bleed Top Media Slot: zero top/side margin or padding */}
          {media ? (
            <div className="relative z-10 w-full leading-none">{media}</div>
          ) : image !== undefined ? (
            <div className="relative z-10 h-40 sm:h-44 w-full overflow-hidden leading-none">
              {showImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={resolvedImage}
                  alt={title ?? ""}
                  draggable={false}
                  decoding="async"
                  onLoad={() => setFailedImageSrc(null)}
                  onError={() => setFailedImageSrc(resolvedImage)}
                  className={cn(
                    "block h-full w-full object-cover select-none",
                    isTouchMode && "pointer-events-none touch-callout-none"
                  )}
                />
              ) : (
                <TechnicalCoverPlaceholder variant={variant} />
              )}
            </div>
          ) : null}

          {/* Content Layer: safe inner padding below the top image */}
          <div
            className={cn(
              "relative z-10",
              hasTopMedia
                ? "px-5 pt-4 pb-6 sm:px-6 sm:pt-5 sm:pb-7"
                : "px-6 py-7 sm:px-7 sm:py-8",
              contentClassName
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

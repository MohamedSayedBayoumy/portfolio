"use client";

import { TornPaperCard, type TornPaperVariant } from "@/components/torn-paper-card";
import { ARTICLES, type ArticleItem } from "@/data/articles";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";

const AUTO_SCROLL_SPEED_PX_PER_SEC = 38;
const MAX_FRAME_DELTA_MS = 50;
const MANUAL_SCROLL_RESUME_DELAY_MS = 1200;
const DRAG_THRESHOLD_PX = 6;

interface ArticleMarqueeCardProps {
  article: ArticleItem;
  index: number;
  isDuplicate?: boolean;
  isDragging: boolean;
  onCardPointerEnter: (e: PointerEvent<HTMLElement>) => void;
}

function ArticleMarqueeCard({
  article,
  index,
  isDuplicate = false,
  isDragging,
  onCardPointerEnter,
}: ArticleMarqueeCardProps) {
  const variant = (index % 3) as TornPaperVariant;

  return (
    <article
      className="w-[290px] sm:w-[320px] shrink-0"
      onPointerEnter={onCardPointerEnter}
    >
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isDuplicate ? -1 : undefined}
        draggable={false}
        className={cn(
          "group block w-full select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-sm",
          isDragging ? "cursor-grabbing" : "cursor-pointer"
        )}
      >
        <TornPaperCard
          variant={variant}
          image={article.image}
          title={article.title}
          floatDelayMs={index * 650}
        >
          <div className="flex flex-col gap-3.5 sm:gap-4">
            {/* Title & Hover-Expandable Description Preview */}
            <div className="flex flex-col">
              <h3 className="text-base sm:text-[17px] font-bold tracking-tight leading-snug text-neutral-900">
                {article.title}
              </h3>

              <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:mt-2.5 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:mt-2.5 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100">
                <div className="overflow-hidden">
                  <p className="text-xs sm:text-[13px] leading-relaxed text-neutral-700">
                    {article.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Meta & Read Cue */}
            <div className="mt-1 flex items-center justify-between gap-2.5 border-t border-neutral-900/10 pt-3">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-neutral-600">
                {article.hashtags.map((tag) => (
                  <span key={tag} className="truncate">
                    {tag}
                  </span>
                ))}
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-neutral-900/15 bg-neutral-900/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-900 transition-colors duration-200 group-hover:bg-neutral-900 group-hover:text-[#F6F2E9] group-focus-within:bg-neutral-900 group-focus-within:text-[#F6F2E9]">
                Read article
                <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </TornPaperCard>
      </a>
    </article>
  );
}

export default function ArticlesSection() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const secondSetRef = useRef<HTMLDivElement | null>(null);

  const singleSetWidthRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isMouseDownRef = useRef(false);
  const isReducedMotionRef = useRef(false);
  const manualPauseUntilRef = useRef(0);

  // JS-owned floating-point scroll position so sub-pixel accumulation and iOS Safari
  // async compositor read-backs never stall auto-scrolling at 60Hz or 120Hz.
  const virtualScrollLeftRef = useRef(0);
  const lastWrittenScrollLeftRef = useRef(0);
  const lastProgrammaticWriteTimeRef = useRef(0);
  const prevScrollLeftRef = useRef(0);
  const touchStartScrollLeftRef = useRef(0);
  const suppressNextClickRef = useRef(false);

  const dragStateRef = useRef({
    active: false,
    hasDragged: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });

  const [isDragging, setIsDragging] = useState(false);

  const pauseForManualInteraction = useCallback(
    (durationMs = MANUAL_SCROLL_RESUME_DELAY_MS) => {
      manualPauseUntilRef.current = performance.now() + durationMs;
    },
    []
  );

  const syncScrollRefs = useCallback((pos: number) => {
    virtualScrollLeftRef.current = pos;
    lastWrittenScrollLeftRef.current = pos;
    prevScrollLeftRef.current = pos;
  }, []);

  const measureSingleSetWidth = useCallback(() => {
    const first = firstSetRef.current;
    const second = secondSetRef.current;
    if (!first || !second) return;

    const offsetDistance = second.offsetLeft - first.offsetLeft;
    if (offsetDistance > 0) {
      singleSetWidthRef.current = offsetDistance;
      return;
    }

    const rectDistance = Math.round(
      second.getBoundingClientRect().left - first.getBoundingClientRect().left
    );
    if (rectDistance > 0) {
      singleSetWidthRef.current = rectDistance;
    }
  }, []);

  const getWrapBounds = useCallback((el: HTMLDivElement) => {
    const setWidth = singleSetWidthRef.current;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (setWidth <= 0 || maxScroll < setWidth) {
      return { setWidth, maxScroll, lowThreshold: 0, highThreshold: setWidth };
    }
    const slack = maxScroll - setWidth;
    const lowThreshold = Math.min(40, Math.floor(slack / 3));
    const highThreshold = setWidth + Math.min(80, Math.floor((slack * 2) / 3));
    return { setWidth, maxScroll, lowThreshold, highThreshold };
  }, []);

  const wrapScroll = useCallback(
    (el: HTMLDivElement, allowLowWrap: boolean) => {
      const { setWidth, maxScroll, lowThreshold, highThreshold } = getWrapBounds(el);
      if (setWidth <= 0) return;

      if (el.scrollLeft >= highThreshold && highThreshold > 0) {
        el.scrollLeft -= setWidth;
      } else if (
        allowLowWrap &&
        lowThreshold > 0 &&
        el.scrollLeft >= 0 &&
        el.scrollLeft < lowThreshold &&
        el.scrollLeft + setWidth <= maxScroll
      ) {
        el.scrollLeft += setWidth;
      }
    },
    [getWrapBounds]
  );

  // Delta-time rAF continuous auto-scroll (consistent across 60Hz, 120Hz, and mobile browsers)
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    isReducedMotionRef.current = mediaQuery.matches;
    const handleMotionChange = (event: MediaQueryListEvent) => {
      isReducedMotionRef.current = event.matches;
    };
    mediaQuery.addEventListener("change", handleMotionChange);

    measureSingleSetWidth();
    syncScrollRefs(el.scrollLeft);

    const resizeObserver = new ResizeObserver(measureSingleSetWidth);
    if (firstSetRef.current) resizeObserver.observe(firstSetRef.current);
    resizeObserver.observe(el);

    const resetTransientInteraction = () => {
      if (dragStateRef.current.active || isMouseDownRef.current) {
        dragStateRef.current.active = false;
        dragStateRef.current.hasDragged = false;
        isMouseDownRef.current = false;
        setIsDragging(false);
      }
      if (isTouchingRef.current) {
        isTouchingRef.current = false;
        syncScrollRefs(el.scrollLeft);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        resetTransientInteraction();
        isHoveredRef.current = false;
      }
    };

    window.addEventListener("pointerup", resetTransientInteraction, { passive: true });
    window.addEventListener("pointercancel", resetTransientInteraction, { passive: true });
    window.addEventListener("touchend", resetTransientInteraction, { passive: true });
    window.addEventListener("touchcancel", resetTransientInteraction, { passive: true });
    window.addEventListener("blur", resetTransientInteraction);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dtMs = Math.min(Math.max(now - lastTime, 0), MAX_FRAME_DELTA_MS);
      lastTime = now;

      if (singleSetWidthRef.current <= 0) {
        measureSingleSetWidth();
      }

      const isPaused =
        isReducedMotionRef.current ||
        isHoveredRef.current ||
        isFocusedRef.current ||
        isTouchingRef.current ||
        isMouseDownRef.current ||
        document.hidden ||
        now < manualPauseUntilRef.current;

      const setWidth = singleSetWidthRef.current;
      if (!isPaused && setWidth > 0 && el.scrollWidth > el.clientWidth) {
        let nextPos =
          virtualScrollLeftRef.current + (AUTO_SCROLL_SPEED_PX_PER_SEC * dtMs) / 1000;
        const { highThreshold } = getWrapBounds(el);
        if (highThreshold > 0 && nextPos >= highThreshold) {
          nextPos -= setWidth;
        }
        virtualScrollLeftRef.current = nextPos;

        const targetPx = Math.floor(nextPos);
        if (targetPx !== lastWrittenScrollLeftRef.current) {
          lastWrittenScrollLeftRef.current = targetPx;
          lastProgrammaticWriteTimeRef.current = now;
          el.scrollLeft = targetPx;
          prevScrollLeftRef.current = targetPx;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      mediaQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("pointerup", resetTransientInteraction);
      window.removeEventListener("pointercancel", resetTransientInteraction);
      window.removeEventListener("touchend", resetTransientInteraction);
      window.removeEventListener("touchcancel", resetTransientInteraction);
      window.removeEventListener("blur", resetTransientInteraction);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [getWrapBounds, measureSingleSetWidth, syncScrollRefs]);

  const handleTrackPointerEnter = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      isHoveredRef.current = true;
    }
  }, []);

  const handleTrackPointerLeave = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      isHoveredRef.current = false;
    }
  }, []);

  const handleCardPointerEnter = useCallback((e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") {
      isHoveredRef.current = true;
    }
  }, []);

  const handleFocus = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) {
      isFocusedRef.current = true;
    }
  }, []);

  const handleBlur = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      isFocusedRef.current = false;
    }
  }, []);

  const handleTouchStart = useCallback(() => {
    const el = scrollContainerRef.current;
    isTouchingRef.current = true;
    isHoveredRef.current = false;
    if (el) {
      touchStartScrollLeftRef.current = el.scrollLeft;
      syncScrollRefs(el.scrollLeft);
    }
  }, [syncScrollRefs]);

  const handleTouchEnd = useCallback(() => {
    const el = scrollContainerRef.current;
    isTouchingRef.current = false;
    if (el) {
      const movedHorizontally =
        Math.abs(el.scrollLeft - touchStartScrollLeftRef.current) > 2;
      syncScrollRefs(el.scrollLeft);
      if (movedHorizontally) {
        pauseForManualInteraction();
      }
    }
  }, [pauseForManualInteraction, syncScrollRefs]);

  const handleWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      const el = scrollContainerRef.current;
      if (!el) return;

      const horizontalDelta =
        Math.abs(e.deltaX) > 0 ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (horizontalDelta === 0) return;

      pauseForManualInteraction();

      const { setWidth, maxScroll, lowThreshold } = getWrapBounds(el);
      if (
        horizontalDelta < 0 &&
        setWidth > 0 &&
        el.scrollLeft <= Math.max(2, lowThreshold) &&
        el.scrollLeft + setWidth <= maxScroll
      ) {
        lastProgrammaticWriteTimeRef.current = performance.now();
        el.scrollLeft += setWidth;
        syncScrollRefs(el.scrollLeft);
      }
    },
    [getWrapBounds, pauseForManualInteraction, syncScrollRefs]
  );

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const now = performance.now();
    const current = el.scrollLeft;

    // Ignore scroll events triggered by our own rAF auto-scroll writes (including
    // delayed or duplicate trailing scroll events on iOS Safari).
    const isRecentProgrammaticWrite =
      now - lastProgrammaticWriteTimeRef.current < 150;
    if (
      !isTouchingRef.current &&
      !isMouseDownRef.current &&
      Math.abs(current - lastWrittenScrollLeftRef.current) <=
        (isRecentProgrammaticWrite ? 8 : 4)
    ) {
      prevScrollLeftRef.current = current;
      return;
    }

    const scrollingBackward = current < prevScrollLeftRef.current;
    pauseForManualInteraction();

    // Avoid mutating scrollLeft mid-touch on iOS Safari (interrupts native touch drag)
    if (!isTouchingRef.current) {
      wrapScroll(el, scrollingBackward);
      if (el.scrollLeft !== current) {
        lastProgrammaticWriteTimeRef.current = now;
      }
    }

    syncScrollRefs(el.scrollLeft);
  }, [pauseForManualInteraction, syncScrollRefs, wrapScroll]);

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const el = scrollContainerRef.current;
      if (!el) return;

      // Only handle desktop mouse drag here; native touch scrolling uses browser + touch events
      if (e.pointerType !== "mouse" || e.button !== 0) return;

      isMouseDownRef.current = true;
      pauseForManualInteraction();

      dragStateRef.current = {
        active: true,
        hasDragged: false,
        pointerId: e.pointerId,
        startX: e.clientX,
        startScrollLeft: el.scrollLeft,
      };
      suppressNextClickRef.current = false;
    },
    [pauseForManualInteraction]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const el = scrollContainerRef.current;
      const drag = dragStateRef.current;
      if (!el || !drag.active || e.pointerType !== "mouse") return;

      const dx = e.clientX - drag.startX;
      if (!drag.hasDragged) {
        if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
        drag.hasDragged = true;
        suppressNextClickRef.current = true;
        setIsDragging(true);
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture is unsupported or pointer already ended
        }
      }

      const { setWidth, maxScroll, lowThreshold, highThreshold } = getWrapBounds(el);
      let nextScrollLeft = drag.startScrollLeft - dx;

      if (setWidth > 0 && maxScroll >= setWidth) {
        while (nextScrollLeft < lowThreshold && nextScrollLeft + setWidth <= maxScroll) {
          nextScrollLeft += setWidth;
          drag.startScrollLeft += setWidth;
        }
        while (highThreshold > 0 && nextScrollLeft >= highThreshold) {
          nextScrollLeft -= setWidth;
          drag.startScrollLeft -= setWidth;
        }
      }

      lastProgrammaticWriteTimeRef.current = performance.now();
      el.scrollLeft = Math.max(0, nextScrollLeft);
      syncScrollRefs(el.scrollLeft);
    },
    [getWrapBounds, syncScrollRefs]
  );

  const finishPointerDrag = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;

      const el = scrollContainerRef.current;
      const drag = dragStateRef.current;
      isMouseDownRef.current = false;

      if (!drag.active) return;
      const didDrag = drag.hasDragged;
      drag.active = false;
      drag.hasDragged = false;

      if (didDrag) {
        setIsDragging(false);
        if (el) {
          syncScrollRefs(el.scrollLeft);
        }
        pauseForManualInteraction();
        if (el && el.hasPointerCapture(e.pointerId)) {
          try {
            el.releasePointerCapture(e.pointerId);
          } catch {
            // Ignore release errors
          }
        }
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 0);
      }
    },
    [pauseForManualInteraction, syncScrollRefs]
  );

  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  return (
    <div className="flex min-h-0 flex-col gap-y-2">
      {/* Section Header: stays centered at standard max-w-2xl page width */}
      <div className="flex flex-col items-center justify-center gap-y-4">
        <div className="flex w-full items-center">
          <div className="h-px flex-1 bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
          <div className="z-10 rounded-xl border bg-primary px-4 py-1">
            <span className="text-sm font-medium text-background">Articles</span>
          </div>
          <div className="h-px flex-1 bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
        </div>
        <div className="flex flex-col items-center justify-center gap-y-2.5 text-center">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Technical Writing
          </h2>
          <p className="max-w-lg text-balance text-sm text-muted-foreground sm:text-base">
            Deep dives into architecture, system design, concurrency, and production
            engineering.
          </p>
        </div>
      </div>

      {/* Full-Viewport Breakout Infinite Marquee Strip */}
      <div className="relative ml-[calc(50%-50vw)] w-screen -mb-14">
        <div className="articles-marquee-mask w-full">
          <div
            ref={scrollContainerRef}
            role="region"
            aria-label="Technical articles horizontal carousel"
            style={{ touchAction: "pan-x pan-y" }}
            onPointerEnter={handleTrackPointerEnter}
            onPointerLeave={handleTrackPointerLeave}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onWheel={handleWheel}
            onScroll={handleScroll}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            onLostPointerCapture={finishPointerDrag}
            onClickCapture={handleClickCapture}
            onDragStart={(e) => e.preventDefault()}
            className={cn(
              "no-scrollbar w-full overflow-x-auto overflow-y-hidden overscroll-x-contain pt-8 pb-14 sm:pt-10 sm:pb-14 select-none",
              isDragging ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            <div className="flex w-max flex-nowrap items-start gap-7">
              {/* Primary Accessible Copy */}
              <div
                ref={firstSetRef}
                className="flex shrink-0 flex-nowrap items-start gap-7"
              >
                {ARTICLES.map((article, index) => (
                  <ArticleMarqueeCard
                    key={article.id}
                    article={article}
                    index={index}
                    isDragging={isDragging}
                    onCardPointerEnter={handleCardPointerEnter}
                  />
                ))}
              </div>

              {/* Seamless Duplicate Copy for Infinite Loop */}
              <div
                ref={secondSetRef}
                aria-hidden="true"
                className="flex shrink-0 flex-nowrap items-start gap-7"
              >
                {ARTICLES.map((article, index) => (
                  <ArticleMarqueeCard
                    key={`${article.id}-duplicate`}
                    article={article}
                    index={index}
                    isDuplicate
                    isDragging={isDragging}
                    onCardPointerEnter={handleCardPointerEnter}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

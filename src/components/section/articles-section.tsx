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
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";

const TOUCH_ONLY_MEDIA_QUERY = "(hover: none) and (pointer: coarse)";
const REDUCED_MOTION_MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

const AUTO_SCROLL_SPEED_PX_PER_SEC = 38;
const MAX_FRAME_DELTA_SEC = 0.05;
const WHEEL_RESUME_DELAY_MS = 1100;
const DRAG_THRESHOLD_PX = 6;

const TOUCH_LINK_STYLE: CSSProperties = {
  WebkitTouchCallout: "none",
  WebkitUserSelect: "none",
  userSelect: "none",
};

function isHoverCapableMouse(e: PointerEvent<HTMLElement>): boolean {
  if (e.pointerType !== "mouse") return false;
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(any-hover: hover)").matches;
}

function normalizeScrollOffset(value: number, setWidth: number): number {
  if (setWidth <= 0) return Math.max(0, value);
  return ((value % setWidth) + setWidth) % setWidth;
}

interface ArticleCardProps {
  article: ArticleItem;
  index: number;
  isDuplicate?: boolean;
  isDragging?: boolean;
  isTouchMode?: boolean;
}

function ArticleCard({
  article,
  index,
  isDuplicate = false,
  isDragging = false,
  isTouchMode = false,
}: ArticleCardProps) {
  const variant = (index % 3) as TornPaperVariant;

  const handleAnchorContextMenu = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (isTouchMode) {
        e.preventDefault();
      }
    },
    [isTouchMode]
  );

  return (
    <article className="w-[290px] sm:w-[320px] shrink-0">
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isDuplicate ? -1 : undefined}
        draggable={false}
        style={isTouchMode ? TOUCH_LINK_STYLE : undefined}
        onContextMenu={isTouchMode ? handleAnchorContextMenu : undefined}
        className={cn(
          "group block w-full select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-sm",
          isTouchMode && "touch-callout-none touch-manipulation",
          isDragging ? "cursor-grabbing" : "cursor-pointer"
        )}
      >
        <TornPaperCard
          variant={variant}
          image={article.image}
          title={article.title}
          floatDelayMs={index * 650}
          isTouchMode={isTouchMode}
        >
          <div className="flex flex-col gap-3.5 sm:gap-4">
            {/* Title & Hover / Long-Press Expandable Description Preview */}
            <div className="flex flex-col">
              <h3 className="text-base sm:text-[17px] font-bold tracking-tight leading-snug text-neutral-900">
                {article.title}
              </h3>

              <div
                className={cn(
                  "grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  "[@media(hover:hover)]:group-hover:mt-2.5 [@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100",
                  "[@media(hover:hover)]:group-focus-visible:mt-2.5 [@media(hover:hover)]:group-focus-visible:grid-rows-[1fr] [@media(hover:hover)]:group-focus-visible:opacity-100",
                  "group-data-[holding=true]:mt-2.5 group-data-[holding=true]:grid-rows-[1fr] group-data-[holding=true]:opacity-100"
                )}
              >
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
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-md border border-neutral-900/15 bg-neutral-900/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-900 transition-colors duration-200",
                  "[@media(hover:hover)]:group-hover:bg-neutral-900 [@media(hover:hover)]:group-hover:text-[#F6F2E9]",
                  "[@media(hover:hover)]:group-focus-visible:bg-neutral-900 [@media(hover:hover)]:group-focus-visible:text-[#F6F2E9]",
                  "group-data-[holding=true]:bg-neutral-900 group-data-[holding=true]:text-[#F6F2E9]"
                )}
              >
                Read article
                <ArrowRight className="size-3 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 group-data-[holding=true]:translate-x-0.5" />
              </span>
            </div>
          </div>
        </TornPaperCard>
      </a>
    </article>
  );
}

function StaticArticlesStrip({
  isTouchOnlyDevice,
}: {
  isTouchOnlyDevice: boolean;
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);
  const dragStateRef = useRef({
    active: false,
    hasDragged: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (isTouchOnlyDevice) return;

    const resetMouseDrag = (e?: globalThis.PointerEvent) => {
      if (e && e.pointerType !== "mouse") return;
      if (dragStateRef.current.active) {
        dragStateRef.current.active = false;
        dragStateRef.current.hasDragged = false;
        setIsDragging(false);
      }
    };

    const handleWindowBlur = () => resetMouseDrag();

    window.addEventListener("pointerup", resetMouseDrag, { passive: true });
    window.addEventListener("pointercancel", resetMouseDrag, { passive: true });
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      window.removeEventListener("pointerup", resetMouseDrag);
      window.removeEventListener("pointercancel", resetMouseDrag);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [isTouchOnlyDevice]);

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (isTouchOnlyDevice) return;
      const el = scrollContainerRef.current;
      if (!el || e.pointerType !== "mouse" || e.button !== 0) return;

      dragStateRef.current = {
        active: true,
        hasDragged: false,
        pointerId: e.pointerId,
        startX: e.clientX,
        startScrollLeft: el.scrollLeft,
      };
      suppressNextClickRef.current = false;
    },
    [isTouchOnlyDevice]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (isTouchOnlyDevice) return;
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

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      el.scrollLeft = Math.min(maxScroll, Math.max(0, drag.startScrollLeft - dx));
    },
    [isTouchOnlyDevice]
  );

  const finishPointerDrag = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (isTouchOnlyDevice || e.pointerType !== "mouse") return;

      const el = scrollContainerRef.current;
      const drag = dragStateRef.current;
      if (!drag.active) return;

      const didDrag = drag.hasDragged;
      drag.active = false;
      drag.hasDragged = false;

      if (didDrag) {
        setIsDragging(false);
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
    [isTouchOnlyDevice]
  );

  const handleClickCapture = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  return (
    <div className="relative ml-[calc(50%-50vw)] w-screen -mb-8">
      <div
        ref={scrollContainerRef}
        role="region"
        aria-label="Technical articles horizontal list"
        style={{
          touchAction: "pan-x pan-y",
          WebkitOverflowScrolling: "touch",
        }}
        onPointerDown={isTouchOnlyDevice ? undefined : handlePointerDown}
        onPointerMove={isTouchOnlyDevice ? undefined : handlePointerMove}
        onPointerUp={isTouchOnlyDevice ? undefined : finishPointerDrag}
        onPointerCancel={isTouchOnlyDevice ? undefined : finishPointerDrag}
        onLostPointerCapture={isTouchOnlyDevice ? undefined : finishPointerDrag}
        onClickCapture={isTouchOnlyDevice ? undefined : handleClickCapture}
        onDragStart={isTouchOnlyDevice ? undefined : (e) => e.preventDefault()}
        className={cn(
          "no-scrollbar flex w-full flex-nowrap items-start gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain px-5 pt-4 pb-10 select-none",
          !isTouchOnlyDevice &&
            (isDragging ? "cursor-grabbing" : "cursor-grab active:cursor-grabbing")
        )}
      >
        {ARTICLES.map((article, index) => (
          <ArticleCard
            key={article.id}
            article={article}
            index={index}
            isDragging={!isTouchOnlyDevice && isDragging}
            isTouchMode={isTouchOnlyDevice}
          />
        ))}
      </div>
    </div>
  );
}

function DesktopArticlesMarquee() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const secondSetRef = useRef<HTMLDivElement | null>(null);

  const singleSetWidthRef = useRef<number>(0);
  const virtualScrollRef = useRef<number>(0);

  const isHoveredRef = useRef<boolean>(false);
  const isFocusedRef = useRef<boolean>(false);
  const isWheelSettlingRef = useRef<boolean>(false);
  const isMouseDownRef = useRef<boolean>(false);

  const wheelResumeTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  const dragStateRef = useRef({
    active: false,
    hasDragged: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });

  const [isDragging, setIsDragging] = useState(false);

  const clearWheelResumeTimer = useCallback(() => {
    if (wheelResumeTimerRef.current !== null) {
      window.clearTimeout(wheelResumeTimerRef.current);
      wheelResumeTimerRef.current = null;
    }
  }, []);

  const syncVirtualFromDom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const setWidth = singleSetWidthRef.current;
    if (setWidth > 0 && (el.scrollLeft >= setWidth || el.scrollLeft < 0)) {
      el.scrollLeft = normalizeScrollOffset(el.scrollLeft, setWidth);
    }
    virtualScrollRef.current = el.scrollLeft;
  }, []);

  const measureSingleSetWidth = useCallback(() => {
    const first = firstSetRef.current;
    if (!first) return;

    const second = secondSetRef.current;
    const offsetDelta = second ? second.offsetLeft - first.offsetLeft : 0;
    const measured =
      offsetDelta > 0
        ? offsetDelta
        : first.offsetWidth > 0
          ? first.offsetWidth
          : first.getBoundingClientRect().width;

    if (measured > 0) {
      singleSetWidthRef.current = measured;
    }
  }, []);

  // Delta-time rAF continuous auto-scroll (desktop hover-capable viewports only)
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    measureSingleSetWidth();
    virtualScrollRef.current = el.scrollLeft;

    const resizeObserver = new ResizeObserver(() => {
      measureSingleSetWidth();
    });
    if (firstSetRef.current) {
      resizeObserver.observe(firstSetRef.current);
    }
    resizeObserver.observe(el);

    let lastTimestamp: number | null = null;

    const handleWindowPointerEnd = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (dragStateRef.current.active || isMouseDownRef.current) {
        dragStateRef.current.active = false;
        dragStateRef.current.hasDragged = false;
        isMouseDownRef.current = false;
        setIsDragging(false);
        syncVirtualFromDom();
      }
    };

    const resetAllTransientStates = () => {
      clearWheelResumeTimer();
      dragStateRef.current.active = false;
      dragStateRef.current.hasDragged = false;
      isMouseDownRef.current = false;
      isWheelSettlingRef.current = false;
      isHoveredRef.current = false;
      lastTimestamp = null;
      setIsDragging(false);
      syncVirtualFromDom();
    };

    const handleVisibilityChange = () => {
      lastTimestamp = null;
      if (document.hidden) {
        resetAllTransientStates();
      } else {
        syncVirtualFromDom();
      }
    };

    window.addEventListener("pointerup", handleWindowPointerEnd, { passive: true });
    window.addEventListener("pointercancel", handleWindowPointerEnd, { passive: true });
    window.addEventListener("blur", resetAllTransientStates);
    window.addEventListener("pageshow", resetAllTransientStates);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let rafId = 0;

    const tick = (timestamp: number) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const rawDeltaSec = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;
      const dtSec = Math.min(Math.max(rawDeltaSec, 0), MAX_FRAME_DELTA_SEC);

      if (singleSetWidthRef.current <= 0) {
        measureSingleSetWidth();
      }

      const isPaused =
        isHoveredRef.current ||
        isFocusedRef.current ||
        isWheelSettlingRef.current ||
        isMouseDownRef.current ||
        document.hidden;

      const setWidth = singleSetWidthRef.current;
      if (!isPaused && setWidth > 0 && el.scrollWidth > el.clientWidth) {
        let nextScroll =
          virtualScrollRef.current + AUTO_SCROLL_SPEED_PX_PER_SEC * dtSec;
        if (nextScroll >= setWidth || nextScroll < 0) {
          nextScroll = normalizeScrollOffset(nextScroll, setWidth);
        }
        virtualScrollRef.current = nextScroll;
        el.scrollLeft = nextScroll;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      clearWheelResumeTimer();
      resizeObserver.disconnect();
      window.removeEventListener("pointerup", handleWindowPointerEnd);
      window.removeEventListener("pointercancel", handleWindowPointerEnd);
      window.removeEventListener("blur", resetAllTransientStates);
      window.removeEventListener("pageshow", resetAllTransientStates);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [clearWheelResumeTimer, measureSingleSetWidth, syncVirtualFromDom]);

  const handleTrackPointerEnter = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && isHoverCapableMouse(e)) {
      isHoveredRef.current = true;
    }
  }, []);

  const handleTrackPointerLeave = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      isHoveredRef.current = false;
    }
  }, []);

  const handleFocus = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) {
      isFocusedRef.current = true;
    }
  }, []);

  const handleBlur = useCallback(
    (e: FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        isFocusedRef.current = false;
        syncVirtualFromDom();
      }
    },
    [syncVirtualFromDom]
  );

  const handleWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      const el = scrollContainerRef.current;
      if (!el) return;

      const horizontalDelta =
        Math.abs(e.deltaX) > 0 ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (horizontalDelta === 0) return;

      isWheelSettlingRef.current = true;

      const setWidth = singleSetWidthRef.current;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (
        horizontalDelta < 0 &&
        setWidth > 0 &&
        el.scrollLeft <= 2 &&
        el.scrollLeft + setWidth <= maxScroll
      ) {
        el.scrollLeft += setWidth;
      }
      virtualScrollRef.current = el.scrollLeft;

      clearWheelResumeTimer();
      wheelResumeTimerRef.current = window.setTimeout(() => {
        wheelResumeTimerRef.current = null;
        isWheelSettlingRef.current = false;
        syncVirtualFromDom();
      }, WHEEL_RESUME_DELAY_MS);
    },
    [clearWheelResumeTimer, syncVirtualFromDom]
  );

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    if (isWheelSettlingRef.current) {
      const setWidth = singleSetWidthRef.current;
      if (setWidth > 0 && el.scrollLeft >= setWidth) {
        el.scrollLeft = normalizeScrollOffset(el.scrollLeft, setWidth);
      }
      virtualScrollRef.current = el.scrollLeft;
      return;
    }

    if (isFocusedRef.current) {
      virtualScrollRef.current = el.scrollLeft;
    }
  }, []);

  const handlePointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const el = scrollContainerRef.current;
    if (!el) return;

    if (e.pointerType !== "mouse" || e.button !== 0) return;

    isMouseDownRef.current = true;
    virtualScrollRef.current = el.scrollLeft;

    dragStateRef.current = {
      active: true,
      hasDragged: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    suppressNextClickRef.current = false;
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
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

    const setWidth = singleSetWidthRef.current;
    const maxScroll = el.scrollWidth - el.clientWidth;
    let nextScrollLeft = drag.startScrollLeft - dx;

    if (setWidth > 0 && maxScroll >= setWidth) {
      while (nextScrollLeft < 0) {
        nextScrollLeft += setWidth;
        drag.startScrollLeft += setWidth;
      }
      while (nextScrollLeft >= setWidth) {
        nextScrollLeft -= setWidth;
        drag.startScrollLeft -= setWidth;
      }
    }

    el.scrollLeft = Math.max(0, nextScrollLeft);
    virtualScrollRef.current = el.scrollLeft;
  }, []);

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

      syncVirtualFromDom();
    },
    [syncVirtualFromDom]
  );

  const handleClickCapture = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  return (
    <div className="relative ml-[calc(50%-50vw)] w-screen -mb-14">
      <div className="articles-marquee-mask w-full">
        <div
          ref={scrollContainerRef}
          role="region"
          aria-label="Technical articles horizontal carousel"
          style={{ touchAction: "pan-x pan-y", scrollBehavior: "auto" }}
          onPointerEnter={handleTrackPointerEnter}
          onPointerLeave={handleTrackPointerLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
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
            "no-scrollbar scroll-auto w-full overflow-x-auto overflow-y-hidden overscroll-x-contain pt-8 pb-14 sm:pt-10 sm:pb-14 select-none",
            isDragging ? "cursor-grabbing" : "cursor-grab active:cursor-grabbing"
          )}
        >
          <div className="flex w-max flex-nowrap items-start">
            {/* Primary Accessible Copy */}
            <div
              ref={firstSetRef}
              className="flex shrink-0 flex-nowrap items-start gap-7 pr-7"
            >
              {ARTICLES.map((article, index) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  index={index}
                  isDragging={isDragging}
                />
              ))}
            </div>

            {/* Seamless Duplicate Copies for Infinite Loop & Headroom */}
            <div
              ref={secondSetRef}
              aria-hidden="true"
              className="flex shrink-0 flex-nowrap items-start gap-7 pr-7"
            >
              {ARTICLES.map((article, index) => (
                <ArticleCard
                  key={`${article.id}-duplicate-1`}
                  article={article}
                  index={index}
                  isDuplicate
                  isDragging={isDragging}
                />
              ))}
            </div>

            <div
              aria-hidden="true"
              className="flex shrink-0 flex-nowrap items-start gap-7 pr-7"
            >
              {ARTICLES.map((article, index) => (
                <ArticleCard
                  key={`${article.id}-duplicate-2`}
                  article={article}
                  index={index}
                  isDuplicate
                  isDragging={isDragging}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function subscribeMediaQuery(
  query: string,
  onStoreChange: () => void
): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia(query);
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", onStoreChange);
    return () => mq.removeEventListener("change", onStoreChange);
  }
  mq.addListener(onStoreChange);
  return () => mq.removeListener(onStoreChange);
}

function getTouchOnlySnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia(TOUCH_ONLY_MEDIA_QUERY).matches;
}

function getTouchOnlyServerSnapshot(): boolean {
  return true;
}

function subscribeTouchOnly(onStoreChange: () => void): () => void {
  return subscribeMediaQuery(TOUCH_ONLY_MEDIA_QUERY, onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_MEDIA_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  return subscribeMediaQuery(REDUCED_MOTION_MEDIA_QUERY, onStoreChange);
}

export default function ArticlesSection() {
  // Detect touch-only mobile/tablet devices strictly by input capability (never viewport width).
  // Server snapshot defaults to static single-list mode so touch devices never mount duplicate
  // cards or start an rAF loop; desktop browsers upgrade synchronously on hydration at any width.
  const isTouchOnlyDevice = useSyncExternalStore(
    subscribeTouchOnly,
    getTouchOnlySnapshot,
    getTouchOnlyServerSnapshot
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const useStaticList = isTouchOnlyDevice || prefersReducedMotion;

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

      {/* Touch-only & Reduced-Motion Static List vs Desktop Infinite Marquee */}
      {useStaticList ? (
        <StaticArticlesStrip isTouchOnlyDevice={isTouchOnlyDevice} />
      ) : (
        <DesktopArticlesMarquee />
      )}
    </div>
  );
}

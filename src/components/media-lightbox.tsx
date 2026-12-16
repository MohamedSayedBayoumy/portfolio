"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

export interface LightboxMedia {
  type: "video" | "image";
  src: string;
  title: string;
}

export interface MediaLightboxProps {
  media: LightboxMedia | null;
  onClose: () => void;
}

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function MediaLightbox({ media, onClose }: MediaLightboxProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted
  );
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!media) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [media, onClose]);

  if (!isMounted || !media) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={media.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[110] inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/25 bg-neutral-900/85 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-neutral-800 hover:border-white/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer touch-manipulation"
      >
        <X className="size-5" aria-hidden="true" />
      </button>

      <div className="pointer-events-none flex max-h-full max-w-full flex-col items-center animate-in zoom-in-95 duration-150 motion-reduce:animate-none">
        {media.type === "video" ? (
          <video
            key={media.src}
            src={media.src}
            controls
            autoPlay
            playsInline
            className="pointer-events-auto max-h-[82vh] max-w-[92vw] w-auto h-auto rounded-xl bg-black shadow-2xl object-contain"
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={media.src}
            src={media.src}
            alt={media.title}
            className="pointer-events-auto max-h-[82vh] max-w-[92vw] w-auto h-auto rounded-xl shadow-2xl object-contain select-none"
          />
        )}
        <p className="pointer-events-auto text-sm text-white/80 mt-3 text-center max-w-[90vw] text-balance">
          {media.title}
        </p>
      </div>
    </div>,
    document.body
  );
}

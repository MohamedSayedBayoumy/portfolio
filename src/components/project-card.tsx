/* eslint-disable @next/next/no-img-element */
"use client";

import type { LightboxMedia } from "@/components/media-lightbox";
import { Badge } from "@/components/ui/badge";
import { cn, withBasePath } from "@/lib/utils";
import { ArrowUpRight, Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

function GooglePlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="#00d2ff" d="M3.6 1.3c-.3.3-.5.8-.5 1.4v18.6c0 .6.2 1.1.5 1.4l.1.1L14.1 12.4v-.2L3.7 1.2z" />
      <path fill="#ffce00" d="M17.6 15.9l-3.5-3.5v-.2l3.5-3.5.1.1 4.1 2.3c1.2.7 1.2 1.800 0 2.500l-4.1 2.300z" />
      <path fill="#f33a4d" d="M17.700 15.800L14.100 12.300 3.600 22.700c.4.400 1 .4 1.700.1l12.400-7z" />
      <path fill="#00e676" d="M17.700 8.800L5.300 1.800c-.7-.4-1.300-.3-1.700.1l10.500 10.400z" />
    </svg>
  );
}

function AppStoreIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="5.500" fill="#1a8cff" />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="1.700"
        strokeLinecap="round"
        d="M12 5.500l-1.800 3.100M12 5.500l5.500 9.500M7 15h10.500M6.500 18.200l1.800-3.100M9 11.200l-2.500 4M15 18.200l-4.500-7.800"
      />
    </svg>
  );
}

function StoreIcon({ type }: { type: string }) {
  const cls = "h-5 w-5";
  if (type === "Google Play") return <GooglePlayIcon className={cls} />;
  if (type === "App Store") return <AppStoreIcon className={cls} />;
  return null;
}

function ProjectMedia({
  title,
  image,
  video,
  fit,
  onPreviewMedia,
  isLightboxOpen = false,
}: {
  title: string;
  image?: string;
  video?: string;
  fit: "cover" | "contain";
  onPreviewMedia?: (media: LightboxMedia) => void;
  isLightboxOpen?: boolean;
}) {
  const [imageError, setImageError] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedForPreviewRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const fitClass = fit === "contain" ? "object-contain" : "object-cover";
  const resolvedImage = image ? withBasePath(image) : "";
  const resolvedVideo = video ? withBasePath(video) : "";
  const showImage = Boolean(resolvedImage) && !imageError;
  const showVideo = Boolean(resolvedVideo) && !videoError;
  const hasPreviewableMedia = Boolean(onPreviewMedia) && (showVideo || showImage);

  useEffect(() => {
    if (!isLightboxOpen && pausedForPreviewRef.current) {
      pausedForPreviewRef.current = false;
      const v = videoRef.current;
      if (v && v.paused) {
        void v.play().catch(() => {});
      }
    }
  }, [isLightboxOpen]);

  const handlePreviewClick = () => {
    if (!onPreviewMedia) return;

    if (showVideo) {
      const v = videoRef.current;
      if (v) {
        if (!v.muted) {
          v.muted = true;
          setIsMuted(true);
        }
        if (!v.paused) {
          pausedForPreviewRef.current = true;
          v.pause();
        }
      }
      onPreviewMedia({ type: "video", src: resolvedVideo, title });
      return;
    }

    if (showImage) {
      onPreviewMedia({ type: "image", src: resolvedImage, title });
    }
  };

  const mediaElements = (
    <>
      {showImage && (
        <img
          src={resolvedImage}
          alt={title}
          className={cn("absolute inset-0 w-full h-full", fitClass)}
          onError={() => setImageError(true)}
        />
      )}
      {showVideo && (
        <video
          ref={videoRef}
          src={resolvedVideo}
          poster={resolvedImage || undefined}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => {
            setVideoReady(true);
            setIsPlaying(true);
          }}
          onPause={() => setIsPlaying(false)}
          onError={() => setVideoError(true)}
          className={cn(
            "absolute inset-0 w-full h-full transition-opacity duration-500",
            fitClass,
            videoReady ? "opacity-100" : "opacity-0"
          )}
        />
      )}
      {hasPreviewableMedia && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 z-20 inline-flex items-center justify-center rounded-full border border-white/20 bg-black/60 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 [@media(hover:hover)]:group-hover/media:opacity-100 group-focus-visible/media:opacity-100"
        >
          <Maximize2 className="size-3.5" />
        </span>
      )}
    </>
  );

  return (
    <div
      className={cn(
        "relative w-full h-60 sm:h-64 overflow-hidden",
        fit === "contain" ? "bg-muted/40" : "bg-muted"
      )}
    >
      {hasPreviewableMedia ? (
        <button
          type="button"
          onClick={handlePreviewClick}
          aria-label={`Preview ${title}`}
          className="group/media relative z-10 block h-full w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {mediaElements}
        </button>
      ) : (
        mediaElements
      )}
      {showVideo && videoReady && (
        <div className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={isPlaying ? "Pause video" : "Play video"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const v = videoRef.current;
              if (!v) return;
              if (v.paused) void v.play();
              else v.pause();
            }}
            className="bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm rounded-full p-1.5 border border-white/20 transition cursor-pointer"
          >
            {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </button>
          <button
            type="button"
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const v = videoRef.current;
              if (!v) return;
              v.muted = !v.muted;
              setIsMuted(v.muted);
            }}
            className="bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm rounded-full p-1.5 border border-white/20 transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}

interface Props {
  title: string;
  href?: string;
  description: string;
  dates: string;
  tags: readonly string[];
  bullets?: readonly string[];
  mediaFit?: "cover" | "contain";
  image?: string;
  video?: string;
  links?: readonly {
    type: string;
    href: string;
  }[];
  className?: string;
  onPreviewMedia?: (media: LightboxMedia) => void;
  isLightboxOpen?: boolean;
}

export function ProjectCard({
  title,
  description,
  dates,
  tags,
  bullets,
  mediaFit = "cover",
  image,
  video,
  links,
  className,
  onPreviewMedia,
  isLightboxOpen = false,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col border border-border rounded-xl overflow-hidden hover:ring-2 hover:ring-muted transition-all duration-200",
        className
      )}
    >
      <div className="relative shrink-0">
        <ProjectMedia
          title={title}
          image={image}
          video={video}
          fit={mediaFit}
          onPreviewMedia={onPreviewMedia}
          isLightboxOpen={isLightboxOpen}
        />
      </div>
      <div className="p-6 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold">{title}</h3>
            {dates && (
              <time className="text-xs text-muted-foreground">{dates}</time>
            )}
          </div>
          {links && links.length > 0 && (
            <div className="flex shrink-0 items-center gap-2">
              {links.map((link) => (
                <Link
                  key={link.type}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.type}
                  title={link.type}
                  className="relative group/store flex size-8 sm:size-9 shrink-0 items-center justify-center rounded-full border border-foreground/25 dark:border-white/40 bg-background/80 overflow-hidden transition-colors hover:border-foreground/60 dark:hover:border-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <StoreIcon type={link.type} />
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/65 backdrop-blur-[1px] opacity-0 transition-opacity duration-200 group-hover/store:opacity-100">
                    <ArrowUpRight className="size-4 text-white" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">{description}</p>
        {bullets && bullets.length > 0 && (
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-auto">
            {tags.map((tag) => (
              <Badge
                key={tag}
                className="text-[11px] font-medium border border-border h-6 w-fit px-2"
                variant="outline"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

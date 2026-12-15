"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ArrowUpRightIcon, CheckIcon, CopyIcon, DownloadIcon, Loader2, MailIcon } from "lucide-react";
import { Icons } from "@/components/icons";
import { useDockContext } from "@/components/magicui/dock";
import { DATA } from "@/data/resume";
import {
  downloadCvFile,
  isIOSDevice,
  isInAppBrowser,
  prefetchIosCvBlobUrl,
} from "@/lib/download-cv";
import { withBasePath } from "@/lib/utils";

const CLOSE_DELAY = 150;
const neutralTile =
  "border border-border/60 dark:border-white/10 bg-muted/40 dark:bg-white/[0.04] text-foreground";
const rowClass =
  "flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-left cursor-pointer transition-colors hover:bg-muted/60 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function RowBody({
  tileClass,
  icon,
  title,
  subtitle,
  action,
}: {
  tileClass: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  action: ReactNode;
}) {
  return (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <span className={`size-10 shrink-0 rounded-xl flex items-center justify-center ${tileClass}`}>
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-tight text-foreground">{title}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{subtitle}</span>
        </span>
      </span>
      {action}
    </>
  );
}

function LinkRow({
  href,
  download,
  onClick,
  busy,
  ...body
}: {
  href: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  busy?: boolean;
  download?: boolean | string;
  tileClass: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <a
      href={href}
      className={rowClass}
      {...(onClick ? { onClick, "aria-busy": !!busy } : {})}
      {...(download ? { download } : { target: "_blank", rel: "noopener noreferrer" })}
    >
      <RowBody
        {...body}
        action={
          busy ? (
            <Loader2 className="size-4 shrink-0 animate-spin text-blue-500 dark:text-blue-400" />
          ) : (
            <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" />
          )
        }
      />
    </a>
  );
}

export function ContactDockPopover() {
  const dock = useDockContext();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerType = useRef<string>("keyboard");

  const clearClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const handleEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearClose();
    setIsOpen(true);
  };
  const handleLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearClose();
    closeTimer.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  useEffect(
    () => () => {
      clearClose();
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  const { contact } = DATA;
  const cvHref = withBasePath(contact.cvUrl);
  const [iosBlobHref, setIosBlobHref] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void prefetchIosCvBlobUrl(cvHref).then((blobUrl) => {
      if (active && blobUrl) {
        setIosBlobHref(blobUrl);
      }
    });
    return () => {
      active = false;
    };
  }, [cvHref]);

  const [isDownloading, setIsDownloading] = useState(false);
  const downloadingRef = useRef(false);
  const dlStartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const startTimedSpinner = useCallback((ms = 1500) => {
    setIsDownloading(true);
    if (dlTimer.current) clearTimeout(dlTimer.current);
    dlTimer.current = setTimeout(() => {
      dlTimer.current = null;
      if (mountedRef.current) {
        setIsDownloading(false);
      }
    }, ms);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const clearDownloadTimers = () => {
      if (dlStartTimer.current) {
        clearTimeout(dlStartTimer.current);
        dlStartTimer.current = null;
      }
      if (dlTimer.current) {
        clearTimeout(dlTimer.current);
        dlTimer.current = null;
      }
    };
    const resetOnPageShow = () => {
      clearDownloadTimers();
      downloadingRef.current = false;
      setIsDownloading(false);
    };
    window.addEventListener("pageshow", resetOnPageShow);
    return () => {
      mountedRef.current = false;
      window.removeEventListener("pageshow", resetOnPageShow);
      clearDownloadTimers();
    };
  }, []);

  const handleCvClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (isInAppBrowser()) {
        e.preventDefault();
        startTimedSpinner(1500);
        window.location.assign(cvHref);
        return;
      }

      if (isIOSDevice()) {
        if (dlStartTimer.current) clearTimeout(dlStartTimer.current);
        dlStartTimer.current = setTimeout(() => {
          dlStartTimer.current = null;
          if (mountedRef.current) startTimedSpinner(1500);
        }, 0);
        return;
      }

      e.preventDefault();
      if (downloadingRef.current || isDownloading) return;
      downloadingRef.current = true;
      setIsDownloading(true);
      void (async () => {
        try {
          await Promise.all([
            downloadCvFile(cvHref),
            new Promise((resolve) => setTimeout(resolve, 900)),
          ]);
        } finally {
          downloadingRef.current = false;
          if (mountedRef.current) {
            setIsDownloading(false);
          }
        }
      })();
    },
    [cvHref, isDownloading, startTimedSpinner],
  );

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(DATA.contact.email);
    } catch {
      return;
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1500);
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative shrink-0"
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onPointerDown={(e) => {
          pointerType.current = e.pointerType;
        }}
        onClick={() => {
          // With a mouse the hover already opened it; keep it open on click.
          if (pointerType.current === "mouse") setIsOpen(true);
          else setIsOpen((o) => !o);
          pointerType.current = "keyboard";
        }}
        className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:bg-foreground/90 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <MailIcon className="size-4" />
        Contact me
      </button>

      {/* pb-3.5 acts as the invisible hover bridge between button and card */}
      <div
        role="dialog"
        aria-label="Contact me"
        aria-hidden={!isOpen}
        inert={!isOpen}
        onMouseEnter={() => dock?.mouseX.set(Infinity)}
        onMouseMove={(e) => e.stopPropagation()}
        className={`absolute bottom-full left-1/2 w-[320px] max-w-[calc(100vw-2rem)] -translate-x-1/2 pb-3.5 sm:w-[340px] origin-bottom transition-[opacity,transform] duration-200 ease-out will-change-transform ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-2 scale-95 opacity-0"
        }`}
      >
        <div className="relative rounded-3xl border border-border bg-popover dark:border-white/80 dark:bg-[#101114] text-left shadow-[0_20px_60px_-15px_rgba(0,0,0,0.45)]">
          <div className="border-b border-border/60 px-5 pb-3.5 pt-5 dark:border-white/10">
            <p className="text-xl font-bold tracking-tight text-foreground">Contact me</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Open to on-site · relocation · remote · hybrid
            </p>
          </div>

          <div className="flex flex-col gap-1 p-2.5">
            <button type="button" onClick={copyEmail} className={rowClass}>
              <RowBody
                tileClass={neutralTile}
                icon={<MailIcon className="size-4" />}
                title="Email"
                subtitle={contact.email}
                action={
                  copied ? (
                    <CheckIcon className="size-4 shrink-0 text-emerald-500" />
                  ) : (
                    <CopyIcon className="size-4 shrink-0 text-muted-foreground" />
                  )
                }
              />
              <span className="sr-only" aria-live="polite">
                {copied ? "Email copied" : ""}
              </span>
            </button>

            <LinkRow
              href={contact.whatsapp}
              tileClass="border border-emerald-500/35 bg-emerald-500/15"
              icon={
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={withBasePath("/whatsapp.png")}
                  alt="WhatsApp"
                  className="size-5 object-contain pointer-events-none select-none"
                />
              }
              title="WhatsApp"
              subtitle={contact.telDisplay}
            />
            <LinkRow
              href={contact.social.LinkedIn.url}
              tileClass={neutralTile}
              icon={<Icons.linkedin className="size-5" />}
              title="LinkedIn"
              subtitle="Connect with me"
            />
            <LinkRow
              href={contact.social.GitHub.url}
              tileClass={neutralTile}
              icon={<Icons.github className="size-5" />}
              title="GitHub"
              subtitle="See my code"
            />
            <LinkRow
              href={iosBlobHref ?? cvHref}
              download="Mohamed_Bayoumy_Flutter_Engineer.pdf"
              onClick={handleCvClick}
              busy={isDownloading}
              tileClass={neutralTile}
              icon={<DownloadIcon className="size-4" />}
              title="Resume"
              subtitle="Download CV"
            />
          </div>

          {/* Seamless pointer notch */}
          <svg
            aria-hidden
            width="26"
            height="8"
            viewBox="0 0 26 8"
            fill="none"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-[7px]"
          >
            <path
              d="M 0 0 L 26 0 L 26 0.75 C 20.5 0.75, 17.5 7.25, 13 7.25 C 8.5 7.25, 5.5 0.75, 0 0.75 Z"
              className="fill-popover dark:fill-[#101114]"
            />
            <path
              d="M 0 0.75 C 5.5 0.75, 8.5 7.25, 13 7.25 C 17.5 7.25, 20.5 0.75, 26 0.75"
              strokeWidth="1.25"
              strokeLinecap="round"
              className="stroke-border dark:stroke-white/80"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

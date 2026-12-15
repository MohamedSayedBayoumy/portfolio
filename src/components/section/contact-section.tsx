"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { CheckIcon, CopyIcon, DownloadIcon, MailIcon, PhoneIcon } from "lucide-react";
import { Icons } from "@/components/icons";
import { DATA } from "@/data/resume";
import {
  downloadCvFile,
  isIOSDevice,
  isInAppBrowser,
  prefetchIosCvBlobUrl,
} from "@/lib/download-cv";
import { withBasePath } from "@/lib/utils";

type Field = "email" | "tel";

const neutralTile =
  "border border-border/60 dark:border-white/10 bg-muted/40 dark:bg-white/[0.04] text-foreground group-hover:bg-muted dark:group-hover:bg-white/10";
const lineBase =
  "h-px flex-1 from-transparent via-neutral-400/40 to-neutral-500/70 dark:via-white/25 dark:to-white/75 dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]";

function CopyButton({
  field,
  value,
  label,
  copied,
  onCopy,
}: {
  field: Field;
  value: string;
  label: string;
  copied: boolean;
  onCopy: (field: Field, value: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onCopy(field, value)}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className="shrink-0 cursor-pointer text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
    >
      {copied ? (
        <CheckIcon className="size-3.5 text-emerald-500" />
      ) : (
        <CopyIcon className="size-3.5" />
      )}
    </button>
  );
}

function Tile({
  href,
  label,
  tileClass,
  external = true,
  download,
  onClick,
  busy,
  children,
}: {
  href: string;
  label: string;
  tileClass: string;
  external?: boolean;
  download?: boolean | string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  busy?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...(download ? { download } : {})}
      {...(onClick ? { onClick, "aria-busy": !!busy } : {})}
      className="group flex flex-col items-center gap-2 focus-visible:outline-none"
    >
      <span
        className={`relative overflow-hidden size-12 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ring ${tileClass}`}
      >
        {busy && (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-[-100%] animate-[spin_1.2s_linear_infinite] will-change-transform"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, transparent 210deg, #2563EB 300deg, #60A5FA 360deg)",
              }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-[1.5px] rounded-[14.5px] bg-neutral-100 dark:bg-[#14161B]"
            />
          </>
        )}
        <span className="relative z-10 flex items-center justify-center">{children}</span>
      </span>
      <span className="text-xs text-muted-foreground transition-colors group-hover:text-foreground">
        {label}
      </span>
    </a>
  );
}

export default function ContactSection() {
  const [copiedField, setCopiedField] = useState<Field | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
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

  const copy = useCallback(async (field: Field, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopiedField(field);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedField(null), 1500);
  }, []);

  const pill =
    "inline-flex max-w-full min-w-0 items-center gap-3 rounded-full border border-border/60 dark:border-white/10 bg-background/70 dark:bg-white/[0.025] pl-2 pr-3.5 py-2";
  const iconBadge =
    "size-8 shrink-0 rounded-full bg-[#24458A] text-white flex items-center justify-center";

  return (
    <div className="relative rounded-3xl border border-border/60 dark:border-white/10 bg-card dark:bg-[#0B0C0F] px-5 sm:px-8 pt-12 pb-10 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
      >
        <div className="absolute inset-0 opacity-50 dark:opacity-40 text-foreground/25 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(36,69,138,0.22),transparent_70%)]" />
      </div>

      <div className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-foreground px-4 py-1 text-xs font-medium text-background sm:text-sm">
        Contact
      </div>

      <div className="relative">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Let&apos;s work together.
        </h2>
        <p className="mt-2.5 text-xs text-muted-foreground sm:text-sm">
          Open to on-site · relocation · remote · hybrid
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <div className={pill}>
            <span className={iconBadge}>
              <MailIcon className="size-4" />
            </span>
            <a
              href={`mailto:${contact.email}`}
              className="min-w-0 truncate text-xs font-semibold hover:underline underline-offset-4 sm:text-sm"
            >
              {contact.email}
            </a>
            <CopyButton
              field="email"
              value={contact.email}
              label="email"
              copied={copiedField === "email"}
              onCopy={copy}
            />
          </div>
          <div className={pill}>
            <span className={iconBadge}>
              <PhoneIcon className="size-4" />
            </span>
            <a
              href={`tel:${contact.tel}`}
              className="min-w-0 truncate text-xs font-semibold hover:underline underline-offset-4 sm:text-sm"
            >
              {contact.telDisplay}
            </a>
            <CopyButton
              field="tel"
              value={contact.tel}
              label="phone number"
              copied={copiedField === "tel"}
              onCopy={copy}
            />
          </div>
        </div>

        <div className="mx-auto my-7 flex w-full max-w-md items-center gap-3">
          <div className={`${lineBase} bg-gradient-to-r`} />
          <span className="text-xs text-muted-foreground">or</span>
          <div className={`${lineBase} bg-gradient-to-l`} />
        </div>

        <div className="flex items-center justify-center gap-4 sm:gap-5">
          <Tile
            href={contact.whatsapp}
            label="WhatsApp"
            tileClass="border border-emerald-500/30 bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 group-hover:bg-emerald-500/25 group-hover:border-emerald-500/50"
          >
            <img
              src={withBasePath("/whatsapp.png")}
              alt="WhatsApp"
              className="size-5 object-contain pointer-events-none select-none"
            />
          </Tile>
          <Tile href={contact.social.LinkedIn.url} label="LinkedIn" tileClass={neutralTile}>
            <Icons.linkedin className="size-5" />
          </Tile>
          <Tile href={contact.social.GitHub.url} label="GitHub" tileClass={neutralTile}>
            <Icons.github className="size-5" />
          </Tile>
          <Tile
            href={iosBlobHref ?? cvHref}
            label="CV"
            tileClass={neutralTile}
            external={false}
            download="Mohamed_Bayoumy_Flutter_Engineer.pdf"
            onClick={handleCvClick}
            busy={isDownloading}
          >
            <DownloadIcon className="size-5" />
          </Tile>
        </div>
      </div>
    </div>
  );
}

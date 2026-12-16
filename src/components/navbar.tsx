"use client";

import { ContactDockPopover } from "@/components/contact-dock-popover";
import { Dock, DockIcon } from "@/components/magicui/dock";
import { ModeToggle } from "@/components/mode-toggle";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

let cancelActiveScroll: (() => void) | null = null;

function isHomePath(pathname: string | null): boolean {
  const rawPath =
    pathname || (typeof window !== "undefined" ? window.location.pathname : "");
  const normalized = rawPath.replace(/\/+$/, "");

  if (normalized === "") return true;
  if (BASE_PATH && normalized === BASE_PATH) return true;
  if (normalized === "/portfolio") return true;
  return false;
}

function smoothScrollTo(targetY: number, durationMs = 550): void {
  if (typeof window === "undefined") return;

  if (cancelActiveScroll) {
    cancelActiveScroll();
    cancelActiveScroll = null;
  }

  const startY = window.scrollY || document.documentElement.scrollTop || 0;
  const maxY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const clampedTargetY = Math.min(Math.max(targetY, 0), maxY);
  const distance = clampedTargetY - startY;

  if (durationMs <= 0 || Math.abs(distance) < 1) {
    window.scrollTo(0, clampedTargetY);
    return;
  }

  let rafId = 0;
  let startTime: number | null = null;
  let active = true;

  const stopOnUserInput = () => {
    cleanup();
  };

  const cleanup = () => {
    if (!active) return;
    active = false;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener("touchstart", stopOnUserInput);
    window.removeEventListener("wheel", stopOnUserInput);
    if (cancelActiveScroll === cleanup) {
      cancelActiveScroll = null;
    }
  };

  cancelActiveScroll = cleanup;

  window.addEventListener("touchstart", stopOnUserInput, {
    passive: true,
    once: true,
  });
  window.addEventListener("wheel", stopOnUserInput, {
    passive: true,
    once: true,
  });

  const step = (timestamp: number) => {
    if (!active) return;
    if (startTime === null) {
      startTime = timestamp;
    }

    const elapsed = timestamp - startTime;
    const t = Math.min(1, Math.max(0, elapsed / durationMs));
    const eased = 1 - Math.pow(1 - t, 3);
    const currentY = startY + distance * eased;

    window.scrollTo(0, currentY);

    if (t < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cleanup();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

function NavTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (
      nextOpen &&
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      setOpen(false);
      return;
    }
    setOpen(nextOpen);
  }, []);

  return (
    <Tooltip open={open} onOpenChange={handleOpenChange}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side="top"
        sideOffset={8}
        className="rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
      >
        <p>{label}</p>
        <TooltipArrow className="fill-primary" />
      </TooltipContent>
    </Tooltip>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = isHomePath(pathname);

  useEffect(() => {
    return () => {
      if (cancelActiveScroll) {
        cancelActiveScroll();
      }
    };
  }, []);

  const handleHomeClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      if (isHomePage) {
        e.preventDefault();
        smoothScrollTo(0);
        if (window.location.hash) {
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
          );
        }
      } else {
        router.push("/");
      }
    },
    [isHomePage, router]
  );

  const handleArticlesClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      if (isHomePage) {
        e.preventDefault();
        const el = document.getElementById("articles");
        if (el) {
          const offset = window.innerWidth < 640 ? 40 : 56;
          const currentScrollY =
            window.scrollY || document.documentElement.scrollTop || 0;
          const targetY =
            el.getBoundingClientRect().top + currentScrollY - offset;
          smoothScrollTo(targetY);
        }
      } else {
        router.push("/#articles");
      }
    },
    [isHomePage, router]
  );

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30">
      <Dock className="z-50 pointer-events-auto relative h-14 p-2 w-fit mx-auto flex gap-2 border bg-card/90 backdrop-blur-3xl shadow-[0_0_10px_3px] shadow-primary/5">
        {DATA.navbar.map((item) => {
          const isHome = item.href === "/";
          const onClick = isHome ? handleHomeClick : handleArticlesClick;
          const dockIcon = (
            <DockIcon className="rounded-3xl cursor-pointer size-full bg-background p-0 text-muted-foreground hover:text-foreground hover:bg-muted backdrop-blur-3xl border border-border transition-colors">
              <item.icon className="size-full rounded-sm overflow-hidden object-contain" />
            </DockIcon>
          );
          return (
            <NavTooltip key={item.href} label={item.label}>
              <button
                type="button"
                aria-label={item.label}
                onClick={onClick}
                className="h-auto w-auto p-0 rounded-full flex items-center justify-center cursor-pointer touch-manipulation"
              >
                {dockIcon}
              </button>
            </NavTooltip>
          );
        })}
        <Separator
          orientation="vertical"
          className="h-2/3 m-auto w-px bg-border"
        />
        <ContactDockPopover />
        <Separator
          orientation="vertical"
          className="h-2/3 m-auto w-px bg-border"
        />
        <NavTooltip label="Theme">
          <ModeToggle className="touch-manipulation">
            <DockIcon className="rounded-3xl cursor-pointer size-full bg-background p-0 text-muted-foreground hover:text-foreground hover:bg-muted backdrop-blur-3xl border border-border transition-colors">
              <SunIcon className="h-full w-full pointer-events-none" />
              <MoonIcon className="hidden h-full w-full pointer-events-none" />
            </DockIcon>
          </ModeToggle>
        </NavTooltip>
      </Dock>
    </div>
  );
}

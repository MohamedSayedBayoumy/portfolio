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
// TODO: Uncomment when Blog section is ready
// import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleHomeClick = () => {
    if (pathname === "/" || pathname === "") {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    } else {
      router.push("/");
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30">
      <Dock className="z-50 pointer-events-auto relative h-14 p-2 w-fit mx-auto flex gap-2 border bg-card/90 backdrop-blur-3xl shadow-[0_0_10px_3px] shadow-primary/5">
        {DATA.navbar.map((item) => {
          const isHome = item.href === "/";
          // TODO: Uncomment when Blog section is ready
          if (!isHome) return null;
          // const isExternal = item.href.startsWith("http");
          const dockIcon = (
            <DockIcon className="rounded-3xl cursor-pointer size-full bg-background p-0 text-muted-foreground hover:text-foreground hover:bg-muted backdrop-blur-3xl border border-border transition-colors">
              <item.icon className="size-full rounded-sm overflow-hidden object-contain" />
            </DockIcon>
          );
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="Home"
                  onClick={handleHomeClick}
                  className="h-auto w-auto p-0 rounded-full flex items-center justify-center cursor-pointer"
                >
                  {dockIcon}
                </button>
                {/* TODO: Uncomment when Blog section is ready */}
                {/* {isHome ? (
                  <button
                    type="button"
                    aria-label="Home"
                    onClick={handleHomeClick}
                    className="h-auto w-auto p-0 rounded-full flex items-center justify-center cursor-pointer"
                  >
                    {dockIcon}
                  </button>
                ) : isExternal ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {dockIcon}
                  </a>
                ) : (
                  <Link href={item.href}>{dockIcon}</Link>
                )} */}
              </TooltipTrigger>
              <TooltipContent
                side="top"
                sideOffset={8}
                className="rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
              >
                <p>{item.label}</p>
                <TooltipArrow className="fill-primary" />
              </TooltipContent>
            </Tooltip>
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
        <Tooltip>
          <TooltipTrigger asChild>
            <ModeToggle>
              <DockIcon className="rounded-3xl cursor-pointer size-full bg-background p-0 text-muted-foreground hover:text-foreground hover:bg-muted backdrop-blur-3xl border border-border transition-colors">
                <SunIcon className="h-full w-full pointer-events-none" />
                <MoonIcon className="hidden h-full w-full pointer-events-none" />
              </DockIcon>
            </ModeToggle>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={8}
            className="rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
          >
            <p>Theme</p>
            <TooltipArrow className="fill-primary" />
          </TooltipContent>
        </Tooltip>
      </Dock>
    </div>
  );
}

"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export const ModeToggle = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof Button>
>(({ className, children, onClick, ...props }, ref) => {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      ref={ref}
      type="button"
      variant="link"
      size="icon"
      className={cn(
        "h-auto w-auto p-0 rounded-full flex items-center justify-center cursor-pointer",
        className
      )}
      onClick={(e) => {
        onClick?.(e);
        setTheme(theme === "dark" ? "light" : "dark");
      }}
      {...props}
    >
      {children ?? (
        <>
          <SunIcon className="h-full w-full pointer-events-none" />
          <MoonIcon className="hidden h-full w-full pointer-events-none" />
        </>
      )}
    </Button>
  );
});
ModeToggle.displayName = "ModeToggle";

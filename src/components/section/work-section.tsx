"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DATA } from "@/data/resume";
import { withBasePath } from "@/lib/utils";

function getCompanyInitials(company: string): string {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const single = words[0] ?? "";
  const internalCaps = single.slice(1).match(/[A-Z]/g);
  if (single && internalCaps && internalCaps.length > 0) {
    return `${single[0].toUpperCase()}${internalCaps[0]}`;
  }
  return single.slice(0, 2).toUpperCase();
}

function LogoImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Avatar className="size-8 md:size-10 border rounded-full overflow-hidden shadow ring-2 ring-border bg-background flex-none">
      <AvatarImage
        src={withBasePath(src) || undefined}
        alt={alt}
        className="h-full w-full object-cover"
      />
      <AvatarFallback className="text-xs font-semibold text-muted-foreground">
        {getCompanyInitials(alt)}
      </AvatarFallback>
    </Avatar>
  );
}

export default function WorkSection() {
  return (
    <div className="w-full grid gap-6">
      {DATA.work.map((work) => {
        const description: readonly string[] =
          typeof work.description === "string"
            ? [work.description]
            : work.description;
        return (
          <div key={work.company} className="w-full grid gap-2">
            <div className="flex items-center gap-x-3 justify-between w-full text-left">
              <div className="flex items-center gap-x-3 flex-1 min-w-0">
                <LogoImage src={work.logoUrl} alt={work.company} />
                <div className="flex-1 min-w-0 gap-0.5 flex flex-col">
                  <div className="font-semibold leading-none flex items-center gap-2">
                    {work.href ? (
                      <a
                        href={work.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {work.company}
                      </a>
                    ) : (
                      work.company
                    )}
                  </div>
                  <div className="font-sans text-sm text-muted-foreground">
                    {work.title}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground text-right flex-none">
                <span>
                  {work.start} - {work.end ?? "Present"}
                </span>
              </div>
            </div>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs sm:text-sm text-muted-foreground leading-relaxed ml-13">
              {description.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

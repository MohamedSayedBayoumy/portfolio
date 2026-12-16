/* eslint-disable @next/next/no-img-element */
import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DATA } from "@/data/resume";
import { withBasePath } from "@/lib/utils";
import Markdown from "react-markdown";
import { AmbientBackground } from "@/components/ambient-background";
import ArticlesSection from "@/components/section/articles-section";
import ContactSection from "@/components/section/contact-section";
import HackathonsSection from "@/components/section/hackathons-section";
import ProjectsSection from "@/components/section/projects-section";
import WorkSection from "@/components/section/work-section";

const BLUR_FADE_DELAY = 0.04;

export default function Page() {
  return (
    <>
    <AmbientBackground />
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <section id="hero">
        <div className="mx-auto w-full max-w-2xl space-y-8">
          <div className="gap-2 gap-y-6 flex flex-col md:flex-row justify-between">
            <div className="gap-2 flex flex-col order-2 md:order-1">
              <style>{`
                @keyframes brush-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
                .brush-reveal { animation: brush-reveal 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both; }
                @media (prefers-reduced-motion: reduce) { .brush-reveal { animation: none; } }
              `}</style>
              <BlurFade delay={BLUR_FADE_DELAY} yOffset={8}>
                <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl lg:text-5xl">
                  {"Hi, I'm "}
                  <span className="relative inline-block">
                    <span className="relative z-10">{DATA.name.split(" ")[0]}</span>
                    <span
                      aria-hidden="true"
                      className="brush-reveal pointer-events-none absolute -left-[3%] bottom-[0.04em] z-0 h-[0.34em] w-[106%] select-none"
                    >
                      <svg
                        viewBox="0 0 240 28"
                        preserveAspectRatio="none"
                        className="h-full w-full overflow-visible text-[#93C5FD] dark:text-[#2563EB]"
                      >
                        <defs>
                          <filter id="brush-rough" x="-5%" y="-30%" width="110%" height="160%">
                            <feTurbulence type="fractalNoise" baseFrequency="0.04 0.9" numOctaves="2" seed="7" result="noise" />
                            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
                          </filter>
                        </defs>
                        <g filter="url(#brush-rough)" fill="currentColor">
                          <path d="M4 15 L10 9 L60 7 L150 5 L225 6 L236 9 L231 13 L238 16 L226 19 L140 22 L60 23 L12 22 L6 20 Z" />
                          <path
                            className="text-[#60A5FA] dark:text-[#3B82F6]"
                            d="M14 12 L90 10 L180 9 L232 11 L224 14 L150 15 L70 16 L16 16 Z"
                            fill="currentColor"
                          />
                          <path d="M0 18 L18 17 L16 19 L2 20 Z M232 8 L240 7 L238 9 L230 10 Z M20 24 L110 24 L200 23 L196 25 L110 26 L24 26 Z" opacity="0.8" />
                        </g>
                        <g className="text-[#60A5FA] dark:text-[#3B82F6]" stroke="currentColor" strokeLinecap="round" fill="none" opacity="0.85">
                          <path d="M8 13 L70 11" strokeWidth="0.8" />
                          <path d="M30 20 L120 19" strokeWidth="0.7" />
                          <path d="M100 8 L200 7" strokeWidth="0.8" />
                          <path d="M150 18 L228 17" strokeWidth="0.7" />
                        </g>
                      </svg>
                    </span>
                  </span>
                </h1>
              </BlurFade>
              <BlurFadeText
                className="text-muted-foreground max-w-[600px] md:text-lg lg:text-xl "
                delay={BLUR_FADE_DELAY}
                text={DATA.description}
              />
            </div>
            <BlurFade delay={BLUR_FADE_DELAY} className="order-1 md:order-2">
              <Avatar className="size-24 md:size-32 border rounded-full shadow-lg ring-4 ring-muted">
                <AvatarImage className="object-cover" alt={DATA.name} src={withBasePath(DATA.avatarUrl)} />
                <AvatarFallback>{DATA.initials}</AvatarFallback>
              </Avatar>
            </BlurFade>
          </div>
        </div>
      </section>
      <section id="about">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 3}>
            <h2 className="text-xl font-bold">About</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 4}>
            <div className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
              <Markdown>
                {DATA.summary}
              </Markdown>
            </div>
          </BlurFade>
        </div>
      </section>
      <section id="work">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 5}>
            <h2 className="text-xl font-bold">Work Experience</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 6}>
            <WorkSection />
          </BlurFade>
        </div>
      </section>
      {/* <section id="skills">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 7}>
            <h2 className="text-xl font-bold">Skills</h2>
          </BlurFade>
          <div className="space-y-4">
            {DATA.skills.map((group, groupIndex) => (
              <BlurFade
                key={group.category}
                delay={BLUR_FADE_DELAY * 8 + groupIndex * 0.05}
              >
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <div
                        key={item}
                        className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center"
                      >
                        <span className="text-foreground text-sm font-medium">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section> */}
      <section id="projects">
        <BlurFade delay={BLUR_FADE_DELAY * 9}>
          <ProjectsSection />
        </BlurFade>
      </section>

      <section id="articles" data-ambient-section="articles" className="scroll-mt-12 sm:scroll-mt-16">
        <BlurFade delay={BLUR_FADE_DELAY * 10}>
          <ArticlesSection />
        </BlurFade>
      </section>

       <section id="contact">
        <BlurFade delay={BLUR_FADE_DELAY * 14}>
          <ContactSection />
        </BlurFade>
      </section>

      <section id="education">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 11}>
            <h2 className="text-xl font-bold">Education</h2>
          </BlurFade>
          <div className="flex flex-col gap-8">
            {DATA.education.map((education, index) => (
              <BlurFade
                key={education.school}
                delay={BLUR_FADE_DELAY * 12 + index * 0.05}
              >
                <div className="flex items-center gap-x-3 justify-between">
                  <div className="flex items-center gap-x-3 flex-1 min-w-0">
                    {education.logoUrl ? (
                      <img
                        src={withBasePath(education.logoUrl)}
                        alt={education.school}
                        className="size-8 md:size-10 p-0 border rounded-full shadow ring-2 ring-border overflow-hidden flex-none object-cover"
                      />
                    ) : (
                      <div className="size-8 md:size-10 p-1 border rounded-full shadow ring-2 ring-border bg-muted flex-none" />
                    )}
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <div className="font-semibold leading-none flex items-center gap-2">
                        {education.school}
                      </div>
                      <div className="font-sans text-sm text-muted-foreground">
                        {education.degree}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground text-right flex-none">
                    <span>
                      {education.start} - {education.end}
                    </span>
                  </div>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
     
    </main>
    </>
  );
}

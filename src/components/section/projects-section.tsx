"use client";

import BlurFade from "@/components/magicui/blur-fade";
import { MediaLightbox, type LightboxMedia } from "@/components/media-lightbox";
import { ProjectCard } from "@/components/project-card";
import { DATA } from "@/data/resume";
import { useCallback, useState } from "react";

const BLUR_FADE_DELAY = 0.04;

// === Projects Section Width Controls (Edit these two values to adjust width) ===
// Current default matches the rest of the page (max-w-2xl 672px - px-6 48px = 624px); increase (e.g. "720px", "780px", "840px") to widen ONLY Projects.
const PROJECTS_MAX_WIDTH = "800px";
// Outer left/right safety padding when the viewport is narrower than PROJECTS_MAX_WIDTH (matches layout px-6 = 1.5rem / 24px).
const PROJECTS_OUTER_PADDING_X = "1.5rem";

export default function ProjectsSection() {
    const [previewMedia, setPreviewMedia] = useState<LightboxMedia | null>(null);

    const handleClosePreview = useCallback(() => {
        setPreviewMedia(null);
    }, []);

    return (
        <section id="projects">
            <div className="flex min-h-0 flex-col gap-y-8">
                <div className="flex flex-col gap-y-4 items-center justify-center">
                    <div className="flex items-center w-full">
                        <div
                            className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent"

                        />
                        <div className="border bg-primary z-10 rounded-xl px-4 py-1">
                            <span className="text-background text-sm font-medium">Projects</span>
                        </div>
                        <div
                            className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent"

                        />
                    </div>
                    <div className="flex flex-col gap-y-3 items-center justify-center">
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Check out my latest work</h2>

                    </div>
                </div>
                <div
                    style={{
                        ["--projects-max-w" as string]: PROJECTS_MAX_WIDTH,
                        ["--projects-px" as string]: PROJECTS_OUTER_PADDING_X,
                    }}
                    className="w-full md:relative md:left-1/2 md:w-[min(calc(100vw-var(--projects-px)*2),var(--projects-max-w))] md:-translate-x-1/2"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start w-full">
                        {[0, 1].map((col) => (
                            <div key={col} className="flex flex-col gap-4">
                                {DATA.projects.map((project, id) =>
                                    id % 2 === col ? (
                                        <BlurFade
                                            key={project.title}
                                            delay={BLUR_FADE_DELAY * 12 + id * 0.05}
                                        >
                                            <ProjectCard
                                                href={project.href}
                                                title={project.title}
                                                description={project.description}
                                                dates={project.dates}
                                                tags={project.technologies}
                                                bullets={project.bullets}
                                                mediaFit={project.mediaFit}
                                                image={project.image}
                                                video={project.video}
                                                links={project.links}
                                                onPreviewMedia={setPreviewMedia}
                                                isLightboxOpen={previewMedia !== null}
                                            />
                                        </BlurFade>
                                    ) : null
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="mt-8 flex items-center gap-3 w-full">
                <div className="h-px flex-1 min-w-6 bg-gradient-to-r from-transparent via-neutral-400/40 to-neutral-500/70 dark:via-white/25 dark:to-white/75 dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]" />
                <p className="text-[11px] text-muted-foreground/85 text-center leading-snug sm:whitespace-nowrap">
                    All apps &amp; media belong to their owners · Shown for my contributions only.
                </p>
                <div className="h-px flex-1 min-w-6 bg-gradient-to-l from-transparent via-neutral-400/40 to-neutral-500/70 dark:via-white/25 dark:to-white/75 dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]" />
            </div>
            <MediaLightbox media={previewMedia} onClose={handleClosePreview} />
        </section>
    );
}



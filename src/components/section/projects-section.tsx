import BlurFade from "@/components/magicui/blur-fade";
import { ProjectCard } from "@/components/project-card";
import { DATA } from "@/data/resume";

const BLUR_FADE_DELAY = 0.04;

export default function ProjectsSection() {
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start max-w-[800px] mx-auto">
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
                                        />
                                    </BlurFade>
                                ) : null
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-8 flex items-center gap-3 w-full">
                <div className="h-px flex-1 min-w-6 bg-gradient-to-r from-transparent via-neutral-400/40 to-neutral-500/70 dark:via-white/25 dark:to-white/75 dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]" />
                <p className="text-[11px] text-muted-foreground/85 text-center leading-snug sm:whitespace-nowrap">
                    All apps &amp; media belong to their owners · Shown for my contributions only.
                </p>
                <div className="h-px flex-1 min-w-6 bg-gradient-to-l from-transparent via-neutral-400/40 to-neutral-500/70 dark:via-white/25 dark:to-white/75 dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]" />
            </div>
        </section>
    );
}



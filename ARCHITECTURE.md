# ARCHITECTURE

## 1. Stack & Commands
- **Framework & Runtime:** `next` `16.1.1` (App Router), `react` `^19.2.3`, `react-dom` `^19.2.3`, `typescript` `^5.9.3` (`strict: true`).
- **Styling & Animation:** `tailwindcss` `^4.1.18`, `@tailwindcss/postcss` `^4.1.18` (CSS-first v4, no `tailwind.config.ts`), `@tailwindcss/typography` `^0.5.19`, `tw-animate-css` `^1.4.0`, `motion` `^12.23.27` (`motion/react`), `next-themes` `^0.4.6`.
- **Content / MDX Engine:** `content-collections` `^0.2.1`, `@content-collections/core` `^0.13.1`, `@content-collections/next` `^0.2.10`, `@content-collections/mdx` `^0.2.2`, `remark-gfm` `^4.0.1`, `shiki` `^3.20.0`, `react-markdown` `^10.1.0`, `zod` `^4.3.5`.
- **Scripts (`package.json`):** `dev` (`next dev`), `build` (`next build`), `start` (`next start`), `lint` (`eslint`), `lint:fix` (`eslint --fix`).
- **Package Manager:** Upstream uses `pnpm` (`pnpm-lock.yaml`), while a newer `package-lock.json` is also present; standardize on one and remove the extra lockfile.

## 2. Core File Map
- `next.config.mjs`: `withContentCollections` wrapper, static export config (`output: 'export'`, `images: { unoptimized: true }`, `trailingSlash`, `basePath`/`assetPrefix`), and removal of unsupported `headers()`.
- `src/data/resume.tsx`: Central `DATA` (`as const`) source for profile, skills, navbar, contact, work, education, projects, and hackathons/deep-dives.
- `src/app/layout.tsx` & `src/app/globals.css`: Root HTML shell, `Geist`/`Geist_Mono` fonts, `ThemeProvider`, top `FlickeringGrid`, `max-w-2xl` container, `Navbar`, and Tailwind v4 OKLCH theme tokens.
- `src/components/theme-provider.tsx` & `src/components/mode-toggle.tsx`: `next-themes` wrapper and Dock theme toggle (`MoonIcon` currently missing `dark:block` / `SunIcon` missing `dark:hidden`).
- `src/app/page.tsx`: Single-column home sections (`#hero`, `#about`, `#work`, `#education`, `#skills`, `#projects`, `#hackathons`, `#contact`).
- `src/components/section/work-section.tsx`: Replaces legacy `ResumeCard`; Radix `Accordion` list rendering `DATA.work`.
- `src/components/section/projects-section.tsx` & `src/components/project-card.tsx`: 2-column grid (`sm:grid-cols-2`) and project card (`w-full h-48 object-cover` media slot, floating link badges, Markdown description, tech tags).
- `src/components/section/hackathons-section.tsx` & `src/components/timeline.tsx`: Replaces legacy `HackathonCard`; vertical connector rail to repurpose into Engineering Deep-Dives & Technical Writing.
- `src/components/section/contact-section.tsx`: Footer CTA card (currently hardcodes `DATA.contact.social.X.url`).
- `src/components/navbar.tsx` & `src/components/magicui/dock.tsx`: Fixed bottom dock reading `DATA.navbar` and `DATA.contact.social` (`navbar: true`).
- `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`, & `src/app/**/opengraph-image.tsx`: Blog index (`searchParams` blocker), MDX post route (`generateStaticParams` present), and 3 Edge `ImageResponse` OG routes.
- `public/` & `src/components/ui/svgs/`: Static images/logos/fonts (`public/me.png`, company/school logos, project banners) and skill SVG icon components.

## 3. Data Contract
- **Profile Fields:** `name: string`, `initials: string`, `url: string`, `location: string`, `locationLink: string`, `description: string`, `summary: string` (Markdown), `avatarUrl: string`.
- **Skills & Navbar:** `skills: Array<{ name: string; icon?: ComponentType<{ className?: string }> }>`, `navbar: Array<{ href: string; icon: LucideIcon; label: string }>`.
- **Contact:** `contact: { email: string; tel: string; social: Record<string, { name: string; url: string; icon: ComponentType<IconProps>; navbar: boolean }> }`.
- **Work & Education:** `work: Array<{ company; href; badges: string[]; location; title; logoUrl; start; end?; description }>`, `education: Array<{ school; href; degree; logoUrl; start; end }>`.
- **Projects:** `projects: Array<{ title; href; dates; active: boolean; description: string; technologies: string[]; links: Array<{ type; href; icon: ReactNode }>; image: string; video: string }>` (`video` overrides `image` when non-empty).
- **Hackathons / Deep-Dives:** `hackathons: Array<{ title; dates; location; description; image; win?; mlh?; icon?; links: Array<{ title; icon: ReactNode; href }> }>`.
- **Local `public/` Asset Paths:** Referenced as root-relative strings (e.g., `"/me.png"`) rendered via raw `<img>`, `<video>`, and Radix `<AvatarImage>` (`next/image` is unused in `src/`), requiring explicit `basePath` prefixing when deployed under a subpath.

## 4. Guardrails
- **Static Export Blockers (`output: 'export'` & `/portfolio` subpath):**
  - `src/app/blog/page.tsx` awaits dynamic `searchParams` (`?page=`), which fails static export; convert pagination to client-side or static rendering.
  - `src/app/opengraph-image.tsx`, `src/app/blog/opengraph-image.tsx`, and `src/app/blog/[slug]/opengraph-image.tsx` use `runtime = "edge"` (and `[slug]/opengraph-image.tsx` lacks `generateStaticParams` / `force-static`), while fetching `new URL(DATA.avatarUrl, DATA.url)` over HTTP.
  - `src/components/navbar.tsx` renders raw `<a href>` instead of `next/link`, and `DATA.summary` uses `(/#...)` Markdown links, bypassing Next.js `basePath` prefixing.
  - Raw `<img>` / `<AvatarImage>` / `<video>` tags do not auto-prefix `basePath`, so all root-relative `public/` paths (`"/..."`) will 404 under `/portfolio` without a `withBasePath()` helper.
  - `next.config.mjs` defines `async headers()` (unsupported in `output: 'export'`), `src/app/blog/[slug]/page.tsx` concatenates `${DATA.url}${image}` on external URLs, and GitHub Pages requires `.nojekyll` + `trailingSlash: true`.
- **UI Discipline:**
  - Preserve the minimalist `max-w-2xl` single-column layout and existing spacing/animation rhythm.
  - Showcase mobile apps using clean landscape mockup banners inside the existing `ProjectCard` media frame (`h-48` / ~16:10) without distorting aspect ratios.
  - Repurpose the Hackathons `Timeline` section into "Engineering Deep-Dives & Technical Writing" and remove duplicate `#projects` / `#hackathons` `<section>` IDs.
- **Scope Rule:**
  - Edit ONLY files explicitly requested in the current task; make zero unrequested refactors or dependency changes.

## 5. Task Tracker
- [ ] (1) Static export & GitHub Pages setup (`next.config.mjs`, subpath helper, blog/OG/navbar export fixes, lockfile cleanup, deploy workflow)
- [ ] (2) Data replacement (`src/data/resume.tsx`, mobile skill SVGs, `public/` avatars/logos/mockup banners)
- [ ] (3) UI tweaks (mobile landscape `ProjectCard` framing, Engineering Deep-Dives `Timeline` section, `ContactSection` & `ModeToggle` polish)
- [ ] (4) Production build check (`next build` static export verification and `/portfolio` subpath asset/link audit)

# AGENTS

Entry point for AI agents working in this repo. `CLAUDE.md` is a symlink to this file, so edit only `AGENTS.md`.

## What this is

A personal portfolio: a minimal homepage now, case studies and an AI assistant later. The goal right now is a clean foundation, not a finished design. Stack and setup are in [README](README.md).

## Commands

```bash
nvm use               # Node 24
pnpm install
pnpm dev              # dev server on :4321
pnpm build            # astro check + build, must pass before you're done
pnpm dlx shadcn@latest add <component>
```

Use pnpm only. Don't add npm or yarn lockfiles.

## Where things go

| Thing | Location |
|---|---|
| Routes | `src/pages/` |
| Page shells | `src/layouts/` |
| shadcn/ui primitives | `src/components/ui/` (kebab-case files, added via the shadcn CLI) |
| Own components | `src/components/` (PascalCase files, `.astro` or `.tsx`) |
| Helpers | `src/lib/` |
| Site metadata | `src/config/site.ts` |
| Homepage content | `src/data/home.ts` (not in components) |
| Design tokens | `src/styles/globals.css` only |
| Case studies | `src/content/case-studies/<slug>/index.mdx`, images in the same folder |
| Content schemas | `src/content.config.ts` |

### Reusable page chunks

Compose pages from these instead of one-off markup:

| Chunk | File | Role |
|---|---|---|
| PageFrame | `PageFrame.astro` | Page width (`landing` 1400 / `reading` 1000) via `--frame-max` — no global rails |
| Block | `Block.astro` | Per-block rails / marks / borders / background; stack these for the notebook |
| SiteHeader | `SiteHeader.astro` | Sticky pill navigation (Block: rails on) |
| Container | `Container.astro` | Centers to `--frame-max` + horizontal pad. `pad="wide"` 80px (default, sections); `pad="narrow"` 24px (menu, bands); `pad={false}` to opt out. |
| Band | `Band.astro` | Narrow full-bleed row; always `py-(--band-py)` (24px) top + bottom (Block) |
| Pill | `Pill.astro` | Status / meta badges |
| Section | `Section.astro` | Tall content Block with header; optional `grid`, `rails`, `marks` |
| HeaderSettings | `HeaderSettings.tsx` | Settings icon next to the name → Sound + Mode icons + close (`client:load`) |
| ServiceTags | `ServiceTags.astro` | White marquee strip of skills under the hero |
| ProjectCard | `ProjectCard.astro` | Work item |
| Quote | `Quote.astro` | Testimonial (`featured` for big centered quote) |
| Marquee | `Marquee.astro` | Scrolling skill strip |
| WorkHistory | `WorkHistory.astro` | Role list card |
| Experience | `Experience.tsx` | 12-col scroll-fill timeline: header 5 / entries 7 (`client:visible`) |
| PricingCard | `PricingCard.astro` | Pricing plan |
| BlogCard | `BlogCard.astro` | Thoughts / writing teaser |
| PillInput | `PillInput.tsx` | Reusable pill input shell (Ask AI look, no agent behavior) |
| ScatterWorks | `ScatterWorks.tsx` | Hero scatter → scroll-settle work cards (`client:load`) |
| ElasticPage | `ElasticPage.tsx` | Top overscroll rubber-bands `#page-elastic` (`client:load`) |
| Languages | `Languages.astro` | Flag · name · level row (static) |
| Contacts | `Contacts.astro` | Contact links (label · link) + ContactForm (mailto: subject + message → email app) + outline icon-button row + Languages + BerlinStatus ("Based in"), inside the dark footer under ContactHeadline |
| BerlinClock | `BerlinClock.tsx` | Live Berlin time (emoji clock + HH:MM), last chip in BerlinStatus |
| SpinningGlobe | `SpinningGlobe.tsx` | Emoji globe 🌏🌍🌎 stepping in a loop (CSS only) |
| NatureSound | `NatureSound.tsx` | Plays the loop picked in the Sound menu (Berlin weather → loop from live weather + season + day/night, mapped in `lib/berlin-weather.ts`; or birds / waterfall / ocean / melody; CC0 loops in `public/sounds/` — verify the license on each sound page), in BaseLayout (`client:idle`) |
| WaveHand | `WaveHand.astro` | 👋🏻 that waves 3× each time it scrolls into view (tiny inline script) |
| ContactHeadline | `ContactHeadline.tsx` | Contact CTA with rotating verb (`client:visible`) |
| BottomBlur | `BottomBlur.astro` | Fixed progressive backdrop blur along the viewport bottom (in BaseLayout, no JS) |
| Handwriting | `Handwriting.tsx` | Text hand-written stroke by stroke by Tegaki (Caveat): Kind words heading + footer name (`client:visible`) |
| FooterWordmark | `FooterWordmark.tsx` | Fit-to-width progressive-blur name (unused, replaced by Handwriting) |
| Button / Card / Popover / Input / Textarea | `components/ui/` | shadcn primitives, pill + soft-shadow styled (Popover: `bg-fill-subdued` + `shadow-card`, options `rounded-md`; Input/Textarea share `fieldClass`: `bg-fill-subdued`, `border-basic`, `rounded-md`) |
| Icons | `lucide-react` | Lucide only — use `*Icon` exports. Brand logos Lucide lacks: Phosphor (`@phosphor-icons/react/ssr`) via `LinkIcon.astro` |

Page layout (notebook):
- One continuous slightly grey page (`bg-fill-subdued`) including the menu. Cards/pills can use white `bg-fill-basic`.
- Each `Block` (via Section / Band / header / footer) owns its own vertical rails at `--frame-max`. Turn rails off on Thoughts + footer only.
- Adjacent blocks with rails on meet flush so the side lines read continuous (no gap, no double stroke).
- Each `Section` / `Band` / header draws a **full-bleed** horizontal rule edge to edge across the viewport.
- Narrow rows (header, social proof, link bars, footer) use `Band` or the same `py-(--band-py)` (24px) — never mix with taller Section padding.
- `Container` is the single source for content width (`--frame-max`) and horizontal padding (`--content-px` 80 wide / `--content-px-narrow` 24). Section/hero/reviews use wide; SiteHeader + Band use narrow. Do not re-apply those pads on children. Do not put the horizontal rules on the Container.
- Experience sticky header uses `top: calc(var(--site-header-height) + var(--sticky-gap-below-menu))` (48px gap under the menu).
- Pass `grid` on a Section for soft graph paper on that block only. Case studies: `<BaseLayout width="reading">`.

For static links styled as buttons, use `buttonVariants()` on an `<a>` (Astro SSR does not reliably merge `Button asChild` onto children). Keep the React `Button` for real `<button>` interactions.

Import with the `@/` alias (`@/components/ui/button`), not long relative paths.

## Rules

### Git
- Never commit or merge Playwright output: `.playwright-mcp/` logs/snapshots and screenshot PNGs in the repo root (both gitignored). Save test screenshots outside the repo (e.g. `/tmp`).

### Scope
- Build only what was asked. No extra pages, features, config or dependencies "for later".
- State assumptions. If something is unclear, ask.
- Don't touch unrelated code or formatting.

### Astro vs React
- Default to `.astro` components. They ship no JavaScript.
- Use React (`.tsx`) only for interactive parts, and hydrate them with the lightest directive that works (`client:visible`, `client:idle`, then `client:load`).
- Keep pages static. Use `export const prerender = false` only for routes that truly need a server (e.g. the future AI chat API).

### Styling
- Use Tailwind utilities backed by tokens (`bg-background`, `text-muted-foreground`). No hardcoded colors, radii or hex values in components.
- New token: add the variable in `:root` and `.dark`, then map it in `@theme inline`. Keep all tokens in `globals.css`.
- Reuse and extend shadcn components through props and variants (`cva`) before creating new ones. If you create a new component, say so and explain why.
- Merge classes with `cn()` from `@/lib/utils`.

### Content
- Case study text lives in MDX, not in components. Images live next to their MDX file and go through Astro's `image()` / `<Image />`, never in `public/`.
- Keep frontmatter in line with the schema in `src/content.config.ts`. Change the schema when you need a new field.
- Content in the repo is the future AI assistant's knowledge base, so keep it plain and well structured.

### TypeScript
- Strict mode. No `any`, no `@ts-ignore`.
- Use `import type` for type-only imports.

### Dependencies
- Use current stable versions that work together. Check peer dependencies and Node engine ranges before adding or upgrading.
- Known constraint: `@astrojs/check` supports TypeScript up to 6, so don't move to TypeScript 7 until it does.

## Before you finish

1. `pnpm build` passes with 0 errors.
2. If you changed UI, check it in `pnpm dev`.
3. Update README or this file if the stack, structure or commands changed.

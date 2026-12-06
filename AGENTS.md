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
| SiteHeader | `SiteHeader.astro` | Floating pill navigation |
| Pill | `Pill.astro` | Status / meta badges |
| Section | `Section.astro` | Vertical rhythm + title row |
| ProjectCard | `ProjectCard.astro` | Work item |
| Quote | `Quote.astro` | Testimonial |
| Marquee | `Marquee.astro` | Scrolling skill strip |
| Faq | `Faq.tsx` | Accordion list (`client:visible`) |
| Button / Card | `components/ui/` | shadcn primitives, pill + soft-shadow styled |

For static links styled as buttons, use `buttonVariants()` on an `<a>` (Astro SSR does not reliably merge `Button asChild` onto children). Keep the React `Button` for real `<button>` interactions.

Import with the `@/` alias (`@/components/ui/button`), not long relative paths.

## Rules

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

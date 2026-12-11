# Portfolio

Personal portfolio and case studies.

## Stack

| Layer | Tool | Why |
|---|---|---|
| Site framework | [Astro 7](https://docs.astro.build) | Pages, layouts, Markdown/MDX content collections, zero JS by default |
| Interactive UI | [React 19](https://react.dev) + TypeScript | Islands for anything interactive (`client:*` directives) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) | Utility classes, design tokens as CSS variables, components we own |
| Content | Astro content collections + MDX | Case studies as files in the repo, images next to them |
| Hosting | [Vercel](https://vercel.com) via `@astrojs/vercel` | Static by default, on-demand routes when needed |

Planned, not built yet: case study pages, animations, and an AI assistant (Vercel AI SDK + AI Elements) that uses the repo content as its knowledge base.

## Getting started

Requires Node 24 (see `.nvmrc`) and pnpm (pinned in `package.json`, enabled through Corepack).

```bash
nvm use
corepack enable pnpm
pnpm install
pnpm dev        # http://localhost:4321
```

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` | Type check (`astro check`) and build to `dist/` and `.vercel/output/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm check` | Type check `.astro`, `.ts` and `.tsx` files |
| `pnpm dlx shadcn@latest add <component>` | Add a shadcn/ui component to `src/components/ui/` |

## Project structure

```
public/                 static files served as-is (favicon, robots.txt)
src/
  components/           React and Astro components
    ui/                 shadcn/ui primitives (generated, then owned by us)
  config/site.ts        site-wide metadata (name, description)
  content/
    case-studies/       one folder per case study: index.mdx + its images
  content.config.ts     content collection schemas
  layouts/              page shells (BaseLayout.astro)
  lib/                  shared helpers (utils.ts → cn())
  pages/                file-based routes
  styles/globals.css    Tailwind entry and all design tokens
astro.config.mjs        integrations, adapter, Vite plugins
components.json         shadcn/ui config
```

## Design tokens

All tokens live in `src/styles/globals.css`:

- `:root` and `.dark` define the raw values (colors, radius) as CSS variables.
- `@theme inline` maps them to Tailwind utilities, so `--primary` becomes `bg-primary`, `text-primary` and so on.

Change a value there and every component follows. Add a new token in both places to get a utility for it.

**Type:** body, nav, and UI use Geist (`@fontsource-variable/geist`). Headings / display (`font-display`, `text-display`, `text-title`) use [Switzer](https://www.fontshare.com/fonts/switzer) Medium (500) self-hosted at `public/fonts/Switzer-Medium.woff2`, with ≈ `-0.03em` tracking. Mono labels use Geist Mono.

## Adding a case study

```
src/content/case-studies/my-project/
  index.mdx
  cover.png
```

```mdx
---
title: My project
summary: One line about it.
date: 2026-12-01
cover: ./cover.png
tags: [research, prototyping]
---

Content goes here. ![Alt text](./screen.png)
```

The schema is in `src/content.config.ts`. Images are optimized at build time. There's no route for case studies yet.

## Deployment

The project builds with the Vercel adapter. Import the repo in Vercel and keep the defaults (framework: Astro). Pages are prerendered; add `export const prerender = false` to a page or API route to render it on demand as a serverless function.

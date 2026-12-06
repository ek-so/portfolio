// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

// Pages are prerendered by default. Opt a route into on-demand rendering
// (e.g. a future AI assistant API route) with `export const prerender = false`.
export default defineConfig({
  output: "static",
  adapter: vercel(),
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()],
  },
});

import type { Plugin } from "vite";

export interface FontPreloadOptions {
  /**
   * Substring patterns to match against bundle filenames.
   * A font file is preloaded when its name contains any of these patterns.
   *
   * @example ["google-sans-flex-latin-wght", "inter-latin-wght"]
   */
  include: string[];

  /**
   * File extensions to match.
   *
   * @default [".woff2"]
   */
  extensions?: string[];

  /**
   * Where to inject the `<link>` tags in the HTML.
   *
   * @default "head-prepend"
   */
  injectTo?: "head" | "head-prepend";
}

const MIME: Record<string, string> = {
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};

/**
 * Vite plugin that injects `<link rel="preload">` tags for matched font files
 * found in the production bundle.
 *
 * Only active during build (no-ops in dev when `ctx.bundle` is absent).
 */
export function fontPreload(options: FontPreloadOptions): Plugin {
  const { include, extensions = [".woff2"], injectTo = "head-prepend" } = options;

  return {
    name: "@geomesh/vite-plugin-font-preload",
    enforce: "post",
    transformIndexHtml(_, ctx) {
      if (!ctx.bundle) return [];

      const fonts = Object.keys(ctx.bundle).filter(
        (file) =>
          extensions.some((ext) => file.endsWith(ext)) &&
          include.some((pattern) => file.includes(pattern)),
      );

      return fonts.map((file) => {
        const ext = extensions.find((e) => file.endsWith(e)) ?? ".woff2";
        return {
          tag: "link" as const,
          attrs: {
            rel: "preload",
            href: `/${file}`,
            as: "font",
            type: MIME[ext] ?? `font/${ext.slice(1)}`,
            crossorigin: "",
          },
          injectTo,
        };
      });
    },
  };
}

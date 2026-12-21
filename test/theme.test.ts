import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import {
  animation,
  borderWidth,
  boxShadow,
  colors,
  container,
  fontFamily,
  translate
} from "@clhbid/ui/tokens";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

// What an app's stylesheet does: Tailwind first, then the package's theme.
const fixture = `@import "tailwindcss"; @import "@clhbid/ui/theme.css";`;

async function loadStylesheet(id: string, base: string) {
  const path =
    id === "tailwindcss"
      ? resolve(
          dirname(require.resolve("tailwindcss/package.json")),
          "index.css"
        )
      : id.startsWith(".")
        ? resolve(base, id)
        : require.resolve(id);
  return { path, base: dirname(path), content: await readFile(path, "utf8") };
}

async function generate(candidates: string[]) {
  const compiler = await compile(fixture, {
    base: import.meta.dirname,
    loadStylesheet
  });
  return compiler.build(candidates);
}

// Today's names in www and LiveAuction, each with the token its theme variable holds.
const themed = [
  ["bg-clhbid-black", "--color-clhbid-black", colors.black.DEFAULT],
  [
    "bg-clhbid-charcoal-light",
    "--color-clhbid-charcoal-light",
    colors.charcoal.light
  ],
  ["bg-clhbid-charcoal", "--color-clhbid-charcoal", colors.charcoal.DEFAULT],
  [
    "bg-clhbid-charcoal-dark",
    "--color-clhbid-charcoal-dark",
    colors.charcoal.dark
  ],
  ["bg-clhbid-gray-light", "--color-clhbid-gray-light", colors.gray.light],
  ["bg-clhbid-gray", "--color-clhbid-gray", colors.gray.DEFAULT],
  ["bg-clhbid-gray-dark", "--color-clhbid-gray-dark", colors.gray.dark],
  [
    "bg-clhbid-silver-light",
    "--color-clhbid-silver-light",
    colors.silver.light
  ],
  ["bg-clhbid-silver", "--color-clhbid-silver", colors.silver.DEFAULT],
  ["bg-clhbid-silver-dark", "--color-clhbid-silver-dark", colors.silver.dark],
  [
    "bg-clhbid-orange-light",
    "--color-clhbid-orange-light",
    colors.orange.light
  ],
  ["text-clhbid-orange", "--color-clhbid-orange", colors.orange.DEFAULT],
  ["bg-clhbid-orange-dark", "--color-clhbid-orange-dark", colors.orange.dark],
  ["text-clhbid-white", "--color-clhbid-white", colors.white.DEFAULT],
  ["max-w-clhbid-full", "--container-clhbid-full", container["clhbid-full"]],
  ["border-12", "--border-width-12", borderWidth["12"]],
  ["border-16", "--border-width-16", borderWidth["16"]],
  ["shadow-button", "--shadow-button", boxShadow.button],
  ["shadow-button-focus", "--shadow-button-focus", boxShadow["button-focus"]],
  ["translate-1px", "--translate-1px", translate["1px"]],
  ["animate-live-ping", "--animate-live-ping", animation["live-ping"]],
  ["animate-live-dot", "--animate-live-dot", animation["live-dot"]],
  ["animate-slide-in", "--animate-slide-in", animation["slide-in"]],
  ["animate-slide-out", "--animate-slide-out", animation["slide-out"]],
  ["font-openSans", "--font-openSans", fontFamily.openSans]
] as const;

const extras = [
  "shape-auto",
  "shape-optimize-speed",
  "shape-crisp-edges",
  "shape-geometric-precision",
  "popover-open:hidden",
  "starting:opacity-0"
];

const baseline = await generate([]);

describe("theme.css", () => {
  it.each([...themed.map(([candidate]) => candidate), ...extras])(
    "generates %s",
    async (candidate) => {
      expect(await generate([candidate])).not.toBe(baseline);
    }
  );

  it.each(Object.keys(animation))("defines the %s keyframes", async (name) => {
    expect(await generate([`animate-${name}`])).toContain(
      `@keyframes ${name} {`
    );
  });

  it.each(themed)("%s reads %s from the tokens", async (_, variable, token) => {
    const { content } = await loadStylesheet(
      "@clhbid/ui/theme.css",
      import.meta.dirname
    );
    const declarations = new Map(
      [...content.matchAll(/^\s*(--[\w-]+): (.+);$/gm)].map(
        ([, name, value]) => [name, value]
      )
    );
    expect(declarations.get(variable)).toBe(token);
  });
});

import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { compile } from "tailwindcss";
import { beforeAll, describe, expect, it } from "vitest";
import * as tokens from "../src/tokens.ts";

const require = createRequire(import.meta.url);
const {
  animation,
  borderWidth,
  boxShadow,
  colors,
  container,
  fontFamily,
  translate,
} = tokens;

const tailwindOnly = `@import "tailwindcss";`;
// What an app's stylesheet does: Tailwind first, then the package's theme.
const withTheme = `${tailwindOnly} @import "@clhbid/ui/theme.css";`;

// Bundlers find Tailwind's stylesheet through its `style` export condition; require has none.
function resolveStylesheet(id: string, base: string) {
  if (id.startsWith(".")) return resolve(base, id);
  return require.resolve(id === "tailwindcss" ? "tailwindcss/index.css" : id);
}

async function loadStylesheet(id: string, base: string) {
  const path = resolveStylesheet(id, base);
  return { path, base: dirname(path), content: await readFile(path, "utf8") };
}

async function generate(candidates: string[], stylesheet = withTheme) {
  const compiler = await compile(stylesheet, {
    base: import.meta.dirname,
    loadStylesheet,
  });
  return compiler.build(candidates);
}

/** The lines a candidate adds to the stylesheet's output. */
async function linesFor(candidate: string, stylesheet = withTheme) {
  const before = new Set((await generate([], stylesheet)).split("\n"));
  const after = (await generate([candidate], stylesheet)).split("\n");
  return after.filter((line) => !before.has(line));
}

// Today's names in www and LiveAuction, each with the token its theme variable holds.
const themed = [
  ["bg-clhbid-black", "--color-clhbid-black", colors.black.DEFAULT],
  [
    "bg-clhbid-charcoal-light",
    "--color-clhbid-charcoal-light",
    colors.charcoal.light,
  ],
  ["bg-clhbid-charcoal", "--color-clhbid-charcoal", colors.charcoal.DEFAULT],
  [
    "bg-clhbid-charcoal-dark",
    "--color-clhbid-charcoal-dark",
    colors.charcoal.dark,
  ],
  ["bg-clhbid-gray-light", "--color-clhbid-gray-light", colors.gray.light],
  ["bg-clhbid-gray", "--color-clhbid-gray", colors.gray.DEFAULT],
  ["bg-clhbid-gray-dark", "--color-clhbid-gray-dark", colors.gray.dark],
  [
    "bg-clhbid-silver-light",
    "--color-clhbid-silver-light",
    colors.silver.light,
  ],
  ["bg-clhbid-silver", "--color-clhbid-silver", colors.silver.DEFAULT],
  ["bg-clhbid-silver-dark", "--color-clhbid-silver-dark", colors.silver.dark],
  [
    "bg-clhbid-orange-light",
    "--color-clhbid-orange-light",
    colors.orange.light,
  ],
  ["text-clhbid-orange", "--color-clhbid-orange", colors.orange.DEFAULT],
  ["bg-clhbid-orange-dark", "--color-clhbid-orange-dark", colors.orange.dark],
  ["text-clhbid-white", "--color-clhbid-white", colors.white.DEFAULT],
  ["text-clhbid-error", "--color-clhbid-error", colors.error.DEFAULT],
  ["bg-clhbid-success", "--color-clhbid-success", colors.success.DEFAULT],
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
  ["font-openSans", "--font-openSans", fontFamily.openSans],
] as const;

const extras = [
  "shape-auto",
  "shape-optimize-speed",
  "shape-crisp-edges",
  "shape-geometric-precision",
  "popover-open:hidden",
];

describe("theme.css", () => {
  const declarations: Record<string, string> = {};
  let themeCss = "";

  beforeAll(async () => {
    themeCss = await readFile(require.resolve("@clhbid/ui/theme.css"), "utf8");
    for (const [, name, value] of themeCss.matchAll(
      /^\s*(--[\w-]+): (.+);$/gm,
    )) {
      declarations[name] = value;
    }
  });

  it.each([...themed.map(([candidate]) => candidate), ...extras])(
    "generates %s from the theme",
    async (candidate) => {
      // Act
      const lines = await linesFor(candidate);

      // Assert: Tailwind alone generates it differently, or not at all
      expect(lines).not.toEqual([]);
      expect(lines).not.toEqual(await linesFor(candidate, tailwindOnly));
    },
  );

  // Built into Tailwind v4, so the theme must not break it rather than define it.
  it("keeps the starting: variant", async () => {
    // Act
    const output = await generate(["starting:opacity-0"]);

    // Assert
    expect(output).toContain("@starting-style");
    expect(themeCss).not.toMatch(/@custom-variant\s+starting\b/);
  });

  it("sets Open Sans as the font", async () => {
    // Act
    const output = await generate(["font-openSans"]);

    // Assert
    expect(output).toContain('"Open Sans"');
  });

  it.each(Object.keys(animation))("defines the %s keyframes", async (name) => {
    // Act
    const output = await generate([`animate-${name}`]);

    // Assert
    expect(output).toContain(`@keyframes ${name} {`);
  });

  it("declares exactly the tokens' values", () => {
    // Assert
    expect(declarations).toEqual(
      Object.fromEntries(
        themed.map(([, variable, token]) => [variable, token]),
      ),
    );
  });
});

describe("the package", () => {
  const pkg = require("../package.json");
  let packed: string[] = [];

  beforeAll(() => {
    // npm 11 prints an array of packages, npm 12 an object keyed by name.
    packed = Object.values<{ files: { path: string }[] }>(
      JSON.parse(
        execFileSync(
          "npm",
          ["pack", "--dry-run", "--json", "--ignore-scripts"],
          {
            encoding: "utf8",
          },
        ),
      ),
    )
      .flatMap(({ files }) => files.map(({ path }) => path))
      .sort();
  });

  it("ships only the build, readme and licence", () => {
    // Assert
    expect(packed).toEqual([
      "LICENSE",
      "README.md",
      "dist/theme.css",
      "dist/tokens.d.ts",
      "dist/tokens.js",
      "package.json",
    ]);
  });

  it("exports theme.css and the typed tokens from the build", () => {
    // Assert
    expect(pkg.exports).toEqual({
      "./theme.css": "./dist/theme.css",
      "./tokens": {
        types: "./dist/tokens.d.ts",
        default: "./dist/tokens.js",
      },
    });
  });

  it("exports the built tokens", async () => {
    // Arrange: a variable keeps typecheck from needing a build
    const specifier = "@clhbid/ui/tokens";

    // Act
    const built = await import(specifier);

    // Assert
    expect({ ...built }).toEqual({ ...tokens });
  });

  it("needs Tailwind 4.1 or later", () => {
    // Assert
    expect(pkg.peerDependencies).toEqual({ tailwindcss: "^4.1" });
  });
});

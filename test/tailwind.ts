import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { compile } from "tailwindcss";

const require = createRequire(import.meta.url);

export const tailwindOnly = `@import "tailwindcss";`;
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

export async function generate(candidates: string[], stylesheet = withTheme) {
  const compiler = await compile(stylesheet, {
    base: import.meta.dirname,
    loadStylesheet,
  });
  return compiler.build(candidates);
}

/** The lines a candidate adds to the stylesheet's output. */
export async function linesFor(candidate: string, stylesheet = withTheme) {
  const before = new Set((await generate([], stylesheet)).split("\n"));
  const after = (await generate([candidate], stylesheet)).split("\n");
  return after.filter((line) => !before.has(line));
}

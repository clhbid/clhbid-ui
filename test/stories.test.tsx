import { composeStories } from "@storybook/react-vite";
import { globSync, readFileSync } from "node:fs";
import { matchesGlob, relative } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import main from "../.storybook/main.ts";
import * as tokens from "../src/tokens.ts";
import * as stories from "../stories/Theme.stories.tsx";
import { linesFor } from "./tailwind.ts";

/** Each value replaced by its path, such as colors.orange.DEFAULT, so a value typed into a story fails. */
function withPaths(group: string, values: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === "string"
        ? `${group}.${key}`
        : withPaths(`${group}.${key}`, value),
    ]),
  );
}

vi.mock("../src/tokens.ts", async (importOriginal) => {
  const original = await importOriginal<typeof tokens>();
  return Object.fromEntries(
    Object.entries(original).map(([group, values]) => [
      group,
      withPaths(group, values),
    ]),
  );
});

function leaves(values: object): string[] {
  return Object.values(values).flatMap((value) =>
    typeof value === "string" ? [value] : leaves(value),
  );
}

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

const extras = [
  ...read("../src/theme.extras.css").matchAll(
    /@(?:utility|custom-variant) ([\w-]+)/g,
  ),
].map(([, name]) => name);

/** Each specimen's caption, with the classes inside its figure. */
function specimensIn(pages: string) {
  return [...pages.matchAll(/<figure[^>]*>(.*?)<\/figure>/gs)].map(
    ([, figure]) => ({
      name: figure.match(/<figcaption[^>]*><code>([^<]+)<\/code>/)?.[1] ?? "",
      classes: [...figure.matchAll(/class="([^"]*)"/g)].flatMap(([, list]) =>
        list.split(" "),
      ),
    }),
  );
}

describe("the theme's reference pages", () => {
  let pages = "";
  let specimens: ReturnType<typeof specimensIn> = [];

  beforeAll(() => {
    pages = Object.values(composeStories(stories))
      .map((Story) => renderToStaticMarkup(<Story />))
      .join("\n");
    specimens = specimensIn(pages);
  });

  it.each(leaves(tokens))("show %s from the tokens", (path) => {
    // Assert
    expect(pages).toContain(`>${path}<`);
  });

  it("render each specimen with the class it names, from Storybook's stylesheet", async () => {
    // Arrange
    const stylesheet = read("../.storybook/preview.css");

    // Act
    const unstyled = [];
    for (const { name, classes } of specimens) {
      if (!classes.includes(name) || !(await linesFor(name, stylesheet)).length)
        unstyled.push(name);
    }

    // Assert
    expect(specimens).not.toEqual([]);
    expect(unstyled).toEqual([]);
  });

  it.each(extras)("show the %s extra", (extra) => {
    // Assert
    expect(
      specimens.filter(
        ({ name }) => name === extra || name.startsWith(`${extra}:`),
      ),
    ).not.toEqual([]);
  });
});

// Storybook builds an empty site, and exits 0, when its globs miss the stories.
it("Storybook loads every story file", () => {
  // Arrange
  const storybookDir = new URL("../.storybook", import.meta.url).pathname;
  const entries = Array.isArray(main.stories) ? main.stories : [];
  const patterns = entries.filter((entry) => typeof entry === "string");

  // Act
  const files = globSync("**/*.stories.tsx", {
    exclude: (name) => name === "node_modules",
  });
  const missed = files.filter(
    (file) =>
      !patterns.some((pattern) =>
        matchesGlob(relative(storybookDir, file), pattern),
      ),
  );

  // Assert
  expect(files).not.toEqual([]);
  expect(missed).toEqual([]);
});

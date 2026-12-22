import { composeStories } from "@storybook/react-vite";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as tokens from "../src/tokens.ts";
import * as stories from "../stories/Theme.stories.tsx";

/** Each token's value replaced by its path, so a value typed into a story can't pass for it. */
function marked(group: string, values: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === "string"
        ? `${group}.${key}`
        : marked(`${group}.${key}`, value),
    ]),
  );
}

vi.mock("../src/tokens.ts", async (importOriginal) => {
  const original = await importOriginal<typeof tokens>();
  return Object.fromEntries(
    Object.entries(original).map(([group, values]) => [
      group,
      marked(group, values),
    ]),
  );
});

function leaves(values: object): string[] {
  return Object.values(values).flatMap((value) =>
    typeof value === "string" ? [value] : leaves(value),
  );
}

describe("the theme's reference pages", () => {
  let pages = "";

  beforeAll(() => {
    pages = Object.values(composeStories(stories))
      .map((Story) => renderToStaticMarkup(<Story />))
      .join("\n");
  });

  // The mock makes each value its path, such as colors.orange.DEFAULT.
  it.each(leaves(tokens))("show %s from the tokens", (path) => {
    // Assert
    expect(pages).toContain(`>${path}<`);
  });
});

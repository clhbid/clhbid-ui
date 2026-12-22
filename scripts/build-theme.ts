// Writes dist/theme.css: an @theme block from src/tokens.ts, then src/theme.extras.css.
import { readFileSync, writeFileSync } from "node:fs";
import {
  animation,
  borderWidth,
  boxShadow,
  colors,
  container,
  fontFamily,
  translate,
} from "../src/tokens.ts";

const brandColors = Object.fromEntries(
  Object.entries(colors).flatMap(([name, shades]) =>
    Object.entries(shades).map(([shade, value]) => [
      shade === "DEFAULT" ? `clhbid-${name}` : `clhbid-${name}-${shade}`,
      value,
    ]),
  ),
);

const namespaces: Record<string, Record<string, string>> = {
  color: brandColors,
  font: fontFamily,
  container,
  "border-width": borderWidth,
  shadow: boxShadow,
  translate,
  animate: animation,
};

const variables = Object.entries(namespaces).flatMap(([namespace, tokens]) =>
  Object.entries(tokens).map(
    ([name, value]) => `  --${namespace}-${name}: ${value};`,
  ),
);

const extras = readFileSync(
  new URL("../src/theme.extras.css", import.meta.url),
  "utf8",
);

writeFileSync(
  new URL("../dist/theme.css", import.meta.url),
  `/* Generated from @clhbid/ui's tokens. Import after "tailwindcss". */\n\n@theme {\n${variables.join("\n")}\n}\n\n${extras}`,
);

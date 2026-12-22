import tailwindcss from "@tailwindcss/vite";
import { defineMain } from "@storybook/react-vite/node";
import { mergeConfig } from "vite";

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.stories.tsx"],
  // Here rather than in a vite.config.ts, which vitest would also load.
  viteFinal: (config) => mergeConfig(config, { plugins: [tailwindcss()] }),
});

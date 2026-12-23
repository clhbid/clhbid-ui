import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import {
  animation,
  borderWidth,
  boxShadow,
  colors,
  container,
  fontFamily,
  translate,
} from "../src/tokens.ts";

// Class names are written out in full so Tailwind finds them; the values come from the tokens.

export default { title: "Theme" } satisfies Meta;

type Story = StoryObj;

function Specimen({
  name,
  value,
  children,
}: {
  name: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <figure className="grid content-start gap-2">
      {children}
      <figcaption className="grid font-mono text-sm">
        <code>{name}</code>
        {value && <code className="text-clhbid-gray">{value}</code>}
      </figcaption>
    </figure>
  );
}

function Specimens({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-6">
      {children}
    </div>
  );
}

const swatches = [
  ["bg-clhbid-black", colors.black.DEFAULT],
  ["bg-clhbid-charcoal-light", colors.charcoal.light],
  ["bg-clhbid-charcoal", colors.charcoal.DEFAULT],
  ["bg-clhbid-charcoal-dark", colors.charcoal.dark],
  ["bg-clhbid-gray-light", colors.gray.light],
  ["bg-clhbid-gray", colors.gray.DEFAULT],
  ["bg-clhbid-gray-dark", colors.gray.dark],
  ["bg-clhbid-silver-light", colors.silver.light],
  ["bg-clhbid-silver", colors.silver.DEFAULT],
  ["bg-clhbid-silver-dark", colors.silver.dark],
  ["bg-clhbid-orange-light", colors.orange.light],
  ["bg-clhbid-orange", colors.orange.DEFAULT],
  ["bg-clhbid-orange-dark", colors.orange.dark],
  ["bg-clhbid-white", colors.white.DEFAULT],
  ["bg-clhbid-error", colors.error.DEFAULT],
  ["bg-clhbid-success", colors.success.DEFAULT],
] as const;

export const Colours: Story = {
  render: () => (
    <Specimens>
      {swatches.map(([className, value]) => (
        <Specimen key={className} name={className} value={value}>
          <div
            className={`h-16 rounded border border-clhbid-silver ${className}`}
          />
        </Specimen>
      ))}
    </Specimens>
  ),
};

export const Typography: Story = {
  render: () => (
    <Specimen name="font-openSans" value={fontFamily.openSans}>
      <div className="font-openSans text-2xl">
        <p>The quick brown fox jumps over the lazy dog.</p>
        <p className="font-semibold">
          Farmland sells by tender and online auction.
        </p>
        <p className="font-bold">0123456789 $ , .</p>
      </div>
    </Specimen>
  ),
};

const shadows = [
  ["shadow-button", boxShadow.button],
  ["shadow-button-focus", boxShadow["button-focus"]],
] as const;

export const Shadows: Story = {
  render: () => (
    <Specimens>
      {shadows.map(([className, value]) => (
        <Specimen key={className} name={className} value={value}>
          <div className={`h-16 rounded bg-clhbid-white ${className}`} />
        </Specimen>
      ))}
    </Specimens>
  ),
};

const borders = [
  ["border-12", borderWidth["12"]],
  ["border-16", borderWidth["16"]],
] as const;

export const Borders: Story = {
  render: () => (
    <Specimens>
      {borders.map(([className, value]) => (
        <Specimen key={className} name={className} value={value}>
          <div className={`h-24 border-clhbid-orange ${className}`} />
        </Specimen>
      ))}
    </Specimens>
  ),
};

export const Container: Story = {
  render: () => (
    <Specimen name="max-w-clhbid-full" value={container["clhbid-full"]}>
      <div className="mx-auto h-16 max-w-clhbid-full bg-clhbid-orange" />
    </Specimen>
  ),
};

export const Translate: Story = {
  render: () => (
    <Specimen name="translate-1px" value={translate["1px"]}>
      <div className="size-16 outline outline-clhbid-silver">
        <div className="size-16 translate-1px bg-clhbid-orange/60" />
      </div>
    </Specimen>
  ),
};

function Replay({ children }: { children: ReactNode }) {
  const [plays, setPlays] = useState(0);
  return (
    <div className="grid justify-items-start gap-2 overflow-hidden">
      <div key={plays} className="w-full">
        {children}
      </div>
      <button
        type="button"
        className="rounded bg-clhbid-orange px-3 py-1 shadow-button focus:shadow-button-focus"
        onClick={() => setPlays(plays + 1)}
      >
        Replay
      </button>
    </div>
  );
}

export const Animations: Story = {
  render: () => (
    <Specimens>
      <Specimen name="animate-live-ping" value={animation["live-ping"]}>
        <span className="relative flex size-6">
          <span className="absolute inline-flex size-full animate-live-ping rounded-full bg-clhbid-orange-light" />
          <span className="relative inline-flex size-6 rounded-full bg-clhbid-orange-dark" />
        </span>
      </Specimen>
      <Specimen name="animate-live-dot" value={animation["live-dot"]}>
        <span className="block size-6 animate-live-dot rounded-full bg-clhbid-gray" />
      </Specimen>
      <Specimen name="animate-slide-in" value={animation["slide-in"]}>
        <Replay>
          <div className="h-16 animate-slide-in bg-clhbid-charcoal" />
        </Replay>
      </Specimen>
      <Specimen name="animate-slide-out" value={animation["slide-out"]}>
        <Replay>
          <div className="h-16 animate-slide-out bg-clhbid-charcoal" />
        </Replay>
      </Specimen>
    </Specimens>
  ),
};

// The shape-* utilities set shape-rendering; their values live in theme.extras.css, not the tokens.
const shapes = [
  "shape-auto",
  "shape-optimize-speed",
  "shape-crisp-edges",
  "shape-geometric-precision",
];

export const Shapes: Story = {
  render: () => (
    <Specimens>
      {shapes.map((className) => (
        <Specimen key={className} name={className}>
          <svg viewBox="0 0 24 24" className={`size-24 ${className}`}>
            <circle cx="12" cy="12" r="9" className="fill-clhbid-orange" />
            <path d="M3 21 21 5" className="stroke-clhbid-charcoal" />
          </svg>
        </Specimen>
      ))}
    </Specimens>
  ),
};

export const PopoverOpen: Story = {
  name: "popover-open variant",
  render: () => (
    <Specimen name="popover-open:animate-slide-in">
      <button
        type="button"
        popoverTarget="popover-open-demo"
        className="justify-self-start rounded bg-clhbid-orange px-3 py-1 shadow-button"
      >
        Open the popover
      </button>
      <div
        id="popover-open-demo"
        popover="auto"
        className="ms-auto me-0 h-full w-64 bg-clhbid-charcoal p-6 text-clhbid-white popover-open:animate-slide-in"
      >
        Slid in by <code>popover-open:animate-slide-in</code>.
      </div>
    </Specimen>
  ),
};

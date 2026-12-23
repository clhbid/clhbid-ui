/** CLHbid's design tokens. The build writes `theme.css` from these, so change them here. */

/** The brand palette. `DEFAULT` is the bare name: `orange.DEFAULT` is `clhbid-orange`. */
export const colors = {
  black: {
    DEFAULT: "#000000",
  },
  charcoal: {
    light: "#52484b",
    DEFAULT: "#231f20",
    dark: "#1c1819",
  },
  gray: {
    light: "#676767",
    DEFAULT: "#424242",
    dark: "#343434",
  },
  silver: {
    light: "#cccccc",
    DEFAULT: "#c0c0c0",
    dark: "#999999",
  },
  orange: {
    light: "#f9c25b",
    DEFAULT: "#f8b332",
    dark: "#e69807",
  },
  white: {
    DEFAULT: "#ffffff",
  },
  error: {
    DEFAULT: "#ef4444",
  },
  success: {
    DEFAULT: "#22c55e",
  },
} as const;

export const fontFamily = {
  openSans: '"Open Sans", sans-serif',
} as const;

/** `max-w-clhbid-full` and the `@clhbid-full` container query */
export const container = {
  "clhbid-full": "1200px",
} as const;

export const borderWidth = {
  "12": "12px",
  "16": "16px",
} as const;

const buttonShadow =
  "0px 1px 5px 0px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 3px 1px -2px rgba(0, 0, 0, 0.12)";

export const boxShadow = {
  button: buttonShadow,
  "button-focus": `${buttonShadow}, 0px 0px 10px 5px rgba(248, 179, 50, 0.5)`,
} as const;

export const translate = {
  "1px": "1px",
} as const;

/** Their keyframes are in `theme.extras.css`. */
export const animation = {
  "live-ping": "live-ping 0.5s cubic-bezier(0, 0, 0.5, 1) infinite alternate",
  "live-dot": "live-dot 0.5s cubic-bezier(0, 0, 0.5, 1) infinite alternate",
  "slide-in": "slide-in 0.3s cubic-bezier(0, 0, 0.3, 1)",
  "slide-out": "slide-out 0.3s cubic-bezier(0, 0, 0.3, 1)",
} as const;

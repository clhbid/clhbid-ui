# @clhbid/ui

CLHbid's shared Tailwind theme and design tokens, for clhbid.com and LiveAuction.

See the theme in the [Storybook](https://clhbid.github.io/clhbid-ui/), which deploys from `main`.

## Usage

```sh
npm install @clhbid/ui tailwindcss@^4.1
```

Import the theme after Tailwind in the app's stylesheet:

```css
@import "tailwindcss";
@import "@clhbid/ui/theme.css";
```

That generates the brand classes: `clhbid-*` colours, `font-openSans`, `max-w-clhbid-full`,
`border-12` and `border-16`, the `button` and `button-focus` shadows, `translate-1px`, the
`live-ping`, `live-dot`, `slide-in` and `slide-out` animations, the `shape-*` utilities and the
`popover-open:` variant.

Read the same values from JavaScript, for example for a `theme-color` meta tag:

```ts
import { colors } from "@clhbid/ui/tokens";

colors.orange.DEFAULT; // "#f8b332"
```

## Development

Use Node 24 and npm.

```sh
npm ci
npm run build      # dist/: tokens.js, tokens.d.ts and theme.css
npm test           # builds, then compiles a fixture stylesheet with Tailwind
npm run typecheck
npm run format
npm run storybook  # builds, then serves the Storybook at http://localhost:6006
npm run build-storybook  # storybook-static/, which CI builds on every pull request
```

`src/tokens.ts` is the source of truth. `scripts/build-theme.ts` writes `dist/theme.css` from it and
appends `src/theme.extras.css`, which holds the keyframes, utilities and variants.

The Storybook's reference pages in `stories/` read their values from the tokens and compile
Tailwind against the built `theme.css`, the way an app does. `test/stories.test.tsx` checks they
show every token and extra, each on a specimen carrying the class it names.

## Publishing setup

`@clhbid/ui` publishes from a GitHub release over npm trusted publishing (OIDC), through the
`npm-publish` environment, which needs a maintainer's approval. Run
[`scripts/setup-npm-publishing.sh`](scripts/setup-npm-publishing.sh) twice: once to publish an
empty `0.0.0` that reserves the name, and again on the day `v0.1.0` is cut, to configure the
trusted publisher.

Set `version` in `package.json` to match the release before publishing it:
[`publish.yml`](.github/workflows/publish.yml) publishes whatever version `package.json` holds.

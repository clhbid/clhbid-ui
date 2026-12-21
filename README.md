# clhbid-ui
CLHbid's shared Tailwind theme and design tokens

## Publishing setup

`@clhbid/ui` publishes from a GitHub release through the `npm-publish` environment, which needs
Mark's approval. Run [`scripts/setup-npm-publishing.sh`](scripts/setup-npm-publishing.sh) twice:
before the first publish it stores a short-lived npm token, and after `0.1.0` it switches npm to
trusted publishing and removes the token.

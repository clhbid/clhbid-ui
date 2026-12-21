# clhbid-ui
CLHbid's shared Tailwind theme and design tokens

## Publishing setup

`@clhbid/ui` publishes from a GitHub release over npm trusted publishing (OIDC), through the
`npm-publish` environment, which needs Mark's approval. Run
[`scripts/setup-npm-publishing.sh`](scripts/setup-npm-publishing.sh) twice: once to publish an
empty `0.0.0` that reserves the name, and again on the day `v0.1.0` is cut, to configure the
trusted publisher.

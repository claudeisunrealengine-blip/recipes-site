# Recipes site

Zero-dependency static build. Stack: plain Node ES modules, one stylesheet (`design/tokens.css`), one deferred script (`search.js`, external so it fits a strict CSP).

- Build: `node sites/recipes/build.mjs` -> `sites/recipes/dist/` (reads `data/recipes/*.json` and, until copied across, `docs/recipes-wave1/*.json`).
- Test: `node --test -- sites/recipes/tests/recipes.test.mjs sites/recipes/tests/contrast.test.mjs`
- Config: `site.config.json`. `baseUrl` is a PLACEHOLDER until the real pages.dev URL exists; change it and rebuild (canonicals, sitemap, robots use it). `signupAction` empty = no sign-up form rendered.
- Deploy: owner/C-3PO step only (dry run first); publish the `dist/` folder.
- Open items: operator name and contact email (placeholders on About/Contact); no recipe images (so no Google recipe rich result yet); nutrition is null so not marked up; affiliate kit and ads are not rendered (State A, no links).

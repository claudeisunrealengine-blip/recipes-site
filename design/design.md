# Recipes site: design system

Files: `tokens.css` (tokens, base, components, print; about 8 KB, link it as the only stylesheet), `contrast-check.mjs` (run `node contrast-check.mjs`; exit 0 = all pairs pass). No web fonts, scripts or external requests are needed by the design.

## Principles
Answer first (recipe title, time, serves, then ingredients), warm paper background, one paprika accent, flat fills, one radius set (4px controls, 8px cards), one subtle shadow. Mobile first at 360px, body 16px / 1.55, measure 68ch, scale ratio about 1.2 to 1.25. Links are always underlined; colour is never the only signal (current nav item = bold + underline bar; error = "Error:" prefix; pressed tag = inverted fill).

## Tokens (see tokens.css)
Colour (light / dark via `prefers-color-scheme`), type (`--fs-s` .875, 1, 1.125, 1.35/1.5, 1.62/1.95, 1.95/2.44, 2.33/3.05 rem; mobile / 48rem+), spacing 4/8 scale `--sp-1..8` (4 to 64px), radius `--r-s` 4, `--r-m` 8, tap `--tap` 44px, focus ring 3px solid `--c-focus`, offset 2px. Fonts: Georgia/serif headings, system-ui body.

## Contrast (WCAG ratios to 1 dp; re-computed 10 Dec 2026 by sites/recipes/tests/contrast.test.mjs, which mirrors contrast-check.mjs: all 30 pairs pass and every figure below matches)
| Pair (light) | Ratio | Need |
|---|---|---|
| text #231F1B on bg #FFFDF8 | 16.1 | 4.5 |
| text on surface #F6EFE4 | 14.3 | 4.5 |
| text on affiliate tint #FFF4D6 | 14.9 | 4.5 |
| muted #5B534B on bg | 7.4 | 4.5 |
| muted on surface | 6.6 | 4.5 |
| muted on ad slot #EFE9DD | 6.2 | 4.5 |
| accent #B03A1A (links) on bg | 6.0 | 4.5 |
| accent on surface | 5.3 | 4.5 |
| accent on affiliate tint | 5.5 | 4.5 |
| white on accent (button) | 6.1 | 4.5 |
| error #B3261E on bg | 6.4 | 4.5 |
| border #8A7F73 on bg / surface (inputs, UI) | 3.9 / 3.4 | 3 |
| focus #1A4FC4 on bg / surface | 7.0 / 6.2 | 3 |

| Pair (dark) | Ratio | Need |
|---|---|---|
| text #F2EBE1 on bg #1A1714 | 15.1 | 4.5 |
| text on surface #25211D | 13.5 | 4.5 |
| muted #B8AD9F on bg / surface | 8.1 / 7.2 | 4.5 |
| accent #F08A62 on bg | 7.2 | 4.5 |
| #1A1714 on accent (button) | 7.2 | 4.5 |
| error #FF8A80 on bg | 7.8 | 4.5 |
| border #7C7166 on bg / surface | 3.8 / 3.4 | 3 |
| focus #8AB4FF on bg | 8.5 | 3 |

No failures; no figure needed correcting. Extra dark pairs from the script: text on affiliate tint 12.4, muted on slot 6.7, accent on surface 6.5, accent on affiliate tint 5.9, focus on surface 7.7 (all pass).

## States
Focus: 3px ring, offset 2px, never removed. Hover: links thicken underline, buttons darken 8%. Error: red border plus "Error:" text via `.field-error` linked with `aria-describedby`, `aria-invalid="true"`. Reduced motion: all animation and transition off. Targets: nav links, buttons, inputs, tags, card links and footer links are at least 44px high; checkbox 24px inside a 44px row.

## Components (class names in tokens.css)
`.site-header .brand .nav` (wraps, no hamburger or script; `aria-current="page"`), `.btn` / `.btn--ghost`, form fields, `.card` in `.grid` (1 / 2 / 3 columns at 0 / 40rem / 64rem), `.tags .tag`, `.meta`, `.note`, `.nutrition` table, `.ad-slot`, `.disclosure`, `.aff-box`, `.signup`, `.site-footer`, `.skip` link.

## Page templates (structure; The Giant builds, Jiraiya supplies copy and one `h1` per page)
All pages: `<html lang="en-GB">`, skip link, `<header class="site-header">`, `<main id="main">`, `<footer class="site-footer">` with links to About, Privacy, Cookies, Contact. Footer states how the site is funded (ads, affiliate links).

1. **Home**: h1 (site promise, one line) + search box (`<form role="search" action="/search/">`) + tag links for the main categories; `.grid` of newest recipes (cards: title link, time, serves, one-line summary); one `.ad-slot--banner` below the first grid; `.signup`.
2. **Recipe**: `h1`; `.meta` (prep, cook, serves, last tested date); summary paragraph (answer first); `Jump to method` link; `.recipe-body`: left `<section class="ingredients">` list, right `<ol class="method">`; `.nutrition` table (labelled "estimate"); tips in `.note`; kit section (below); `.ad-slot--banner` after the method and `.ad-slot--rect` after the tips, never before the ingredients; related recipes `.grid`; `.signup`. Print button `<button class="btn btn--ghost no-print">` needs a script, so use a plain link to the browser's print only if the developer adds one; the print stylesheet works with Ctrl/Cmd+P and hides nav, ads, sign-up and kit.
3. **Search / filter**: h1; `<form>` with search input and `<select>` filters (course, diet, time), each with a visible `<label>`; results `.grid` with a live count in `<p role="status">`; empty state says "No recipes match; clear a filter". Without script the form submits to a static results page, filters are plain links (`.tag`, `aria-pressed` only if script-driven).
4. **About / Privacy / Cookies / Contact**: `.prose` single column, h1, h2 sections, last-updated date. About carries the operator name only once the owner supplies it (placeholder `[operator name: owner to supply]`). Cookies page: say plainly that the site sets none until ads or analytics are approved; if they are, a consent control (equal-weight Accept and Reject buttons, nothing pre-ticked) goes in `.signup`-style box at page top, and ad slots stay empty until consent. Privacy page names the email provider, what is stored and how to unsubscribe.

## Ad slots (reserved space, no layout shift)
Markup: `<aside class="ad-slot ad-slot--banner" data-state="placeholder" aria-label="Advertisement"></aside>`. Heights are fixed with `height` + `contain:layout size`: banner 100px (mobile) / 90px (48rem+), rectangle 280px. The word "Advertisement" is shown above any ad (CSS label); the placeholder text shows only while `data-state="placeholder"`; when an ad network is approved, remove the attribute and insert the network's code. At most one slot per screen of content; none above the title or ingredients; never inside the method steps; no auto-play or sticky overlays. Hidden entirely in print.

## Affiliate placements (Amazon kitchen kit)
Order matters: `.disclosure` first, then `.aff-box`. Disclosure copy once approved: "Some links here are affiliate links. If you buy through them we may earn a commission at no extra cost to you. It does not change what we recommend." Until the programme is approved, render State A: `.aff-item data-state="placeholder"` shows the item name and why it helps, with no button or link (the CSS hides `.btn` in that state) and the disclosure is omitted because there is no link. Once approved: items get `<span class="badge">Affiliate link</span>`, button text "See on Amazon UK" (not "Buy now", no price or stock claims unless freshly checked), link `rel="sponsored nofollow noopener"`. No countdowns, no fake scarcity, no confirm-shaming. Keep to 3 to 5 items per recipe, each with a reason.

## Email sign-up
Heading, one-line promise (what and how often), single email field with visible label, an unticked consent checkbox ("Yes, send me new recipes by email") only if the provider needs it, button "Subscribe", one-line privacy link and "Unsubscribe any time". Decline is simply ignoring the box: no pop-up, no "No thanks, I hate cooking" text. The form action is a placeholder until the owner chooses a provider (third-party request, so owner call).

## Performance and build notes
CSS about 8 KB, under the 15 KB budget. No images are required by the design; any recipe photo needs `width`/`height`, `alt`, `loading="lazy"` (except above the fold) and original or licensed provenance (request from Smeargle with an alt-text spec). Do not copy other sites' layouts or photos.

## Pre-mortem checks
Checked: no inline styles needed; no script; touch targets 44px; no visual change to other sites; ad slots do not shift layout; affiliate state is true (no placeholder links). Not checked: real-browser render and script-verified contrast (no shell): handed to The Giant and EVE.

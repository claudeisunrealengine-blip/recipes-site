// Zero-dependency static build: node sites/recipes/build.mjs  ->  sites/recipes/dist/
// Recipes are read from sites/recipes/data/recipes/*.json, plus docs/recipes-wave1/*.json until copied across.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homePage, recipePage, searchPage, textPage, sitemap, robots, searchJs, roundupPage, roundupIndex, aboutHtml } from './src/render.mjs';
import { pages } from './src/pages.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(readFileSync(join(here, 'site.config.json'), 'utf8'));
const dist = join(here, 'dist');

const readJsonDir = (dir) => (existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))) : []);
const fx = join(here, 'tests/fixtures');
const hasDir = (d) => existsSync(d) && readdirSync(d).some((x) => x.endsWith('.json'));
// Fixture fallback: only while Jiraiya's data is missing, so QA can see every template. Pages are noindex and flagged.
let fixtureUsed = false;
const bySlug = new Map();
for (const dir of [join(here, '../../docs/recipes-wave1'), join(here, 'data/recipes')]) for (const r of readJsonDir(dir)) bySlug.set(r.slug, r); // data/recipes wins over the drafts
if (!hasDir(join(here, 'data/recipes'))) { fixtureUsed = true; for (const r of readJsonDir(join(fx, 'recipes'))) bySlug.set(r.slug, r); }
// Real content: data/ wins; otherwise docs/recipes-content/ (writes to data/ were refused). Fixtures only if neither exists.
const content = join(here, '../../docs/recipes-content');
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const storiesFile = [join(here, 'data/stories.json'), join(content, 'stories.json')].find(existsSync);
if (storiesFile) { const st = readJson(storiesFile); for (const [slug, text] of Object.entries(st)) if (!slug.startsWith('_') && bySlug.has(slug) && typeof text === 'string') bySlug.get(slug).story = text; }
const recipes = [...bySlug.values()].sort((a, b) => a.title.localeCompare(b.title));
let roundups = readJsonDir(join(here, 'data/roundups'));
if (!roundups.length && existsSync(join(content, 'roundups.json'))) roundups = readJson(join(content, 'roundups.json'));
if (!roundups.length) { fixtureUsed = true; roundups = readJsonDir(join(fx, 'roundups')); }
const aboutFile = existsSync(join(here, 'data/about.md')) ? join(here, 'data/about.md') : existsSync(join(content, 'about.md')) ? join(content, 'about.md') : (fixtureUsed = true, join(fx, 'about.md'));
const aboutMd = readFileSync(aboutFile, 'utf8');
if (fixtureUsed) site.noindex = true;

rmSync(dist, { recursive: true, force: true });
const out = (p, s) => { const f = join(dist, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };

const paths = ['/', '/search/'];
out('index.html', homePage(site, recipes));
out('search/index.html', searchPage(site, recipes));
for (const r of recipes) {
  const related = recipes.filter((x) => x.slug !== r.slug && x.diet.some((d) => r.diet.includes(d))).slice(0, 3);
  out(`recipe/${r.slug}/index.html`, recipePage(site, r, related));
  paths.push(`/recipe/${r.slug}/`);
}
out('roundups/index.html', roundupIndex(site, roundups));
paths.push('/roundups/');
for (const ro of roundups) {
  out(`roundups/${ro.slug}/index.html`, roundupPage(site, ro, bySlug));
  paths.push(`/roundups/${ro.slug}/`);
}
for (const [slug, title, html] of pages(site)) {
  out(`${slug}/index.html`, textPage(site, slug, title, slug === 'about' ? aboutHtml(aboutMd) : html));
  paths.push(`/${slug}/`);
}
out('sitemap.xml', sitemap(site, paths));
out('robots.txt', robots(site));
out('search.js', searchJs);
out('tokens.css', readFileSync(join(here, 'design/tokens.css'), 'utf8'));
console.log(`built ${recipes.length} recipes, ${roundups.length} roundups, ${paths.length} pages -> ${dist}`);
if (fixtureUsed) console.log('WARNING: FIXTURE DATA used (data/recipes, data/roundups or data/about.md missing). Pages are noindex. Do not deploy this dist.');

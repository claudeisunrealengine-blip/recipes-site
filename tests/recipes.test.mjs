import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { recipePage, recipeJsonLd, homePage, sitemap, esc, iso } from '../src/render.mjs';

const site = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
const r = JSON.parse(readFileSync(new URL('../../../docs/recipes-wave1/shakshuka.json', import.meta.url), 'utf8'));

test('recipe page has lang, one h1, canonical, JSON-LD, no affiliate links', () => {
  const h = recipePage(site, r, []);
  assert.match(h, /<html lang="en-GB">/);
  assert.equal((h.match(/<h1>/g) || []).length, 1);
  assert.match(h, /rel="canonical" href="https:\/\/recipes\.pages\.dev\/recipe\/shakshuka\/"/);
  assert.match(h, /application\/ld\+json/);
  assert.doesNotMatch(h, /amazon|sponsored|href="#"|<script(?![^>]*(ld\+json|src=))/i);
});
test('JSON-LD matches visible data and invents nothing', () => {
  const o = recipeJsonLd(site, r);
  assert.equal(o.recipeIngredient.length, r.ingredients.length);
  assert.equal(o.totalTime, 'PT35M');
  assert.ok(!('nutrition' in o) && !('aggregateRating' in o) && !('image' in o));
});
test('iso durations', () => { assert.equal(iso(90), 'PT1H30M'); assert.equal(iso(120), 'PT2H'); });
test('escaping', () => { assert.equal(esc('<a "b">&'), '&lt;a &quot;b&quot;&gt;&amp;'); });
test('home page has one ad slot and no empty-link placeholders', () => {
  const h = homePage(site, [r]);
  assert.equal((h.match(/ad-slot--banner/g) || []).length, 1);
  assert.doesNotMatch(h, /href="#"|<form[^>]*action=""/);
});
test('sitemap uses absolute canonical URLs', () => {
  assert.match(sitemap(site, ['/', '/search/']), /<loc>https:\/\/recipes\.pages\.dev\/search\/<\/loc>/);
});
test('all wave 1 drafts have required fields', () => {
  const dir = new URL('../../../docs/recipes-wave1/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const x = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    for (const k of ['slug', 'title', 'intro', 'diet', 'ingredients', 'method', 'servings']) assert.ok(x[k], `${f}: ${k}`);
    assert.equal(f, x.slug + '.json');
  }
});

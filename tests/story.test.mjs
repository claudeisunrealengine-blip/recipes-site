import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recipePage, roundupPage, roundupIndex, aboutHtml, storyBlock } from '../src/render.mjs';

const site = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
const base = { slug: 'x', title: 'X', intro: 'i', diet: ['vegetarian'], cuisine: 'c', servings: 2, ingredients: [{ qty: 1, unit: '', item: 'a' }], method: ['m'] };

test('story renders with byline, escaped, above the recipe card', () => {
  const h = recipePage(site, { ...base, story: 'One <b>x</b> & y.\n\nTwo.' }, []);
  assert.match(h, /by Marnie Hollis/);
  assert.match(h, /One &lt;b&gt;x&lt;\/b&gt; &amp; y\./);
  assert.doesNotMatch(h, /<b>x/);
  assert.ok(h.indexOf('class="story"') < h.indexOf('id="recipe"'));
});
test('recipe without story still renders; no story block', () => {
  const h = recipePage(site, base, []);
  assert.doesNotMatch(h, /class="story"|by Marnie/);
  assert.match(h, /id="recipe"/);
});
test('jump button on every recipe page targets the recipe id, 44px btn, no JS', () => {
  for (const r of [base, { ...base, story: 's' }]) {
    const h = recipePage(site, r, []);
    assert.match(h, /<a class="btn" href="#recipe">Jump to recipe<\/a>/);
    assert.ok(h.indexOf('Jump to recipe') < h.indexOf('id="recipe"'));
  }
  assert.match(readFileSync(new URL('../design/tokens.css', import.meta.url), 'utf8'), /--tap:44px/);
});
test('no review, rating or comment markup anywhere', () => {
  const h = recipePage(site, { ...base, story: 'hello' }, []);
  assert.doesNotMatch(h, /aggregateRating|"Review"|itemprop="review|comment|testimonial/i);
});
test('empty story string renders nothing', () => { assert.equal(storyBlock({ story: '  ' }), ''); });
test('roundup links to own recipes only and skips unknown slugs; index lists it', () => {
  const m = new Map([['x', base]]);
  const ro = { slug: 'r', title: 'R', intro: 'ri', recipes: [{ slug: 'x', note: 'n<' }, { slug: 'gone' }] };
  const h = roundupPage(site, ro, m);
  assert.match(h, /href="\/recipe\/x\/"/);
  assert.doesNotMatch(h, /gone|http:\/\/|https:\/\/(?!recipes\.pages\.dev)/);
  assert.match(h, /n&lt;/);
  assert.match(roundupIndex(site, [ro]), /href="\/roundups\/r\/"/);
});
test('about markdown: headings, paragraphs, escaped', () => {
  assert.equal(aboutHtml('Hi <i>\n\n## Head\n\nBye'), '<p>Hi &lt;i&gt;</p>\n<h2>Head</h2>\n<p>Bye</p>');
});

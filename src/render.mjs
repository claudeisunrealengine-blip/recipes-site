// Pure rendering functions for the recipes site. No I/O, no dependencies.
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON-LD inside <script type="application/ld+json">: stop "</script" and "<!--" breaking out.
export const ldJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

export const mins = (n) => {
  if (!n) return '';
  const h = Math.floor(n / 60), m = n % 60;
  return h ? `${h} hr${m ? ' ' + m + ' min' : ''}` : `${m} min`;
};
export const iso = (n) => (n ? `PT${Math.floor(n / 60) ? Math.floor(n / 60) + 'H' : ''}${n % 60 ? (n % 60) + 'M' : ''}` : undefined);
export const total = (r) => (r.prepMins || 0) + (r.cookMins || 0);
export const ingredientText = (i) => [i.qty, i.unit, i.item].filter((x) => x !== '' && x != null).join(' ');

const NAV = [['/', 'Home'], ['/search/', 'Search'], ['/roundups/', 'Roundups'], ['/about/', 'About']];

export function layout({ site, path, title, description, body, jsonld, current }) {
  const url = site.baseUrl + path;
  const nav = NAV.map(([h, t]) => `<li><a href="${h}"${h === current ? ' aria-current="page"' : ''}>${t}</a></li>`).join('');
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${site.noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${esc(url)}">
<link rel="stylesheet" href="/tokens.css">${jsonld ? `\n<script type="application/ld+json">${ldJson(jsonld)}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap"><a class="brand" href="/">${esc(site.name)}</a><nav aria-label="Main"><ul class="nav">${nav}</ul></nav></div></header>
<main id="main" class="wrap">
${body}
</main>
<footer class="site-footer"><div class="wrap">
<p>${esc(site.funding)}</p>
<p><a href="/about/">About</a> <a href="/privacy/">Privacy</a> <a href="/cookies/">Cookies</a> <a href="/contact/">Contact</a></p>
</div></footer>
</body>
</html>
`;
}

const adSlot = (kind) => `<aside class="ad-slot ad-slot--${kind}" data-state="placeholder" aria-label="Advertisement"></aside>`;

export const card = (r) => `<li class="card" data-title="${esc(r.title.toLowerCase())}" data-diet="${esc(r.diet.join(' '))}" data-mins="${total(r)}" data-text="${esc((r.title + ' ' + r.cuisine + ' ' + r.ingredients.map((i) => i.item).join(' ')).toLowerCase())}">
<h3><a href="/recipe/${esc(r.slug)}/">${esc(r.title)}</a></h3>
<ul class="meta"><li>${mins(total(r))}</li><li>Serves ${esc(r.servings)}</li></ul>
<p>${esc(r.intro)}</p></li>`;

export const grid = (rs) => `<ul class="grid">\n${rs.map(card).join('\n')}\n</ul>`;

const signup = (site) => site.signupAction
  ? `<section class="signup"><h2>New recipes by email</h2><p>One email when we add new recipes. Unsubscribe any time. <a href="/privacy/">Privacy</a></p>
<form method="post" action="${esc(site.signupAction)}"><div><label for="su-email">Email address</label><input id="su-email" type="email" name="email" autocomplete="email" required></div><button class="btn" type="submit">Subscribe</button></form></section>`
  : ''; // no provider chosen yet: render nothing rather than a dead form

export function homePage(site, recipes) {
  const diets = [...new Set(recipes.flatMap((r) => r.diet))].sort();
  const body = `<h1>${esc(site.promise)}</h1>
<form role="search" action="/search/" method="get"><label for="q">Search recipes</label><input id="q" type="search" name="q"><p><button class="btn" type="submit">Search</button></p></form>
<ul class="tags">${diets.map((d) => `<li><a class="tag" href="/search/?diet=${encodeURIComponent(d)}">${esc(d)}</a></li>`).join('')}</ul>
<h2>All recipes</h2>
${grid(recipes.slice(0, 6))}
${adSlot('banner')}
${grid(recipes.slice(6))}
${signup(site)}`;
  return layout({ site, path: '/', title: `${site.name}: simple original recipes`, description: site.description, body, current: '/' });
}

export function recipeJsonLd(site, r) {
  const o = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.intro,
    author: { '@type': 'Organization', name: site.name },
    prepTime: iso(r.prepMins), cookTime: iso(r.cookMins), totalTime: iso(total(r)),
    recipeYield: `${r.servings} servings`, recipeCuisine: r.cuisine,
    recipeIngredient: r.ingredients.map(ingredientText),
    recipeInstructions: r.method.map((text) => ({ '@type': 'HowToStep', text })),
  };
  if (r.image) o.image = [site.baseUrl + r.image];
  // Nutrition, ratings and prices are only emitted when real data exists; never invented.
  if (r.nutrition && r.nutrition.calories) o.nutrition = { '@type': 'NutritionInformation', ...r.nutrition };
  return o;
}

// Plain-text story: paragraphs split on blank lines, every one escaped. No markup, no ratings.
export const storyBlock = (r) => {
  const paras = String(r.story ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (!paras.length) return '';
  return `<section class="story" aria-label="Story"><p class="byline">by ${esc(r.byline || 'Marnie Hollis')}</p>${paras.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`;
};

export function recipePage(site, r, related) {
  const body = `<h1>${esc(r.title)}</h1>
<ul class="meta"><li>Prep: ${mins(r.prepMins)}</li><li>Cook: ${mins(r.cookMins)}</li><li>Serves ${esc(r.servings)}</li><li>${esc(r.diet.join(', '))}</li></ul>
<p class="jump"><a class="btn" href="#recipe">Jump to recipe</a></p>
<p>${esc(r.intro)}</p>
${storyBlock(r)}
<div class="recipe-body" id="recipe">
<section class="ingredients"><h2>Ingredients</h2><ul>${r.ingredients.map((i) => `<li>${esc(ingredientText(i))}</li>`).join('')}</ul></section>
<section><h2 id="method">Method</h2><ol class="method">${r.method.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>
</div>
${r.tips ? `<div class="note"><h2>Tips</h2><p>${esc(r.tips)}</p></div>` : ''}
${related.length ? `<h2>More recipes</h2>${grid(related)}` : ''}
${signup(site)}`;
  return layout({ site, path: `/recipe/${r.slug}/`, title: `${r.title} | ${site.name}`, description: r.intro, body, jsonld: recipeJsonLd(site, r) });
}

// Roundup shape: { slug, title, description, intro, recipes: [{ slug, note? }] }. Links only to our own recipes.
export function roundupPage(site, ro, bySlug) {
  const items = (ro.recipes || []).map((x) => ({ x, r: bySlug.get(x.slug) })).filter((i) => i.r);
  const body = `<h1>${esc(ro.title)}</h1>
<p>${esc(ro.intro)}</p>
<ol class="roundup">${items.map(({ x, r }) => `<li><h2><a href="/recipe/${esc(r.slug)}/">${esc(r.title)}</a></h2><p>${esc(x.note || r.intro)}</p></li>`).join('')}</ol>`;
  return layout({ site, path: `/roundups/${ro.slug}/`, title: `${ro.title} | ${site.name}`, description: ro.description || ro.intro, body });
}
export function roundupIndex(site, roundups) {
  const body = `<h1>Recipe roundups</h1>
<ul class="grid">${roundups.map((ro) => `<li class="card"><h3><a href="/roundups/${esc(ro.slug)}/">${esc(ro.title)}</a></h3><p>${esc(ro.description || ro.intro)}</p></li>`).join('')}</ul>`;
  return layout({ site, path: '/roundups/', title: `Recipe roundups | ${site.name}`, description: `Collections of recipes from ${site.name}.`, body });
}
// about.md: blank-line separated paragraphs; a line starting "## " is a heading. All text escaped.
export function aboutHtml(md) {
  return String(md).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)
    .map((b) => {
      if (b.startsWith('## ')) return `<h2>${esc(b.slice(3))}</h2>`;
      const out = [];
      let para = [];
      let items = [];
      const flushP = () => { if (para.length) out.push(`<p>${esc(para.join(' '))}</p>`); para = []; };
      const flushL = () => { if (items.length) out.push(`<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`); items = []; };
      for (const line of b.split('\n').map((l) => l.trim()).filter(Boolean)) {
        if (line.startsWith('- ')) { flushP(); items.push(line.slice(2)); } else { flushL(); para.push(line); }
      }
      flushP(); flushL();
      return out.join('\n');
    }).join('\n');
}

export function searchPage(site, recipes) {
  const diets = [...new Set(recipes.flatMap((r) => r.diet))].sort();
  const body = `<h1>Search recipes</h1>
<form id="filters" role="search" action="/search/" method="get">
<div><label for="q">Search</label><input id="q" type="search" name="q"></div>
<div><label for="diet">Diet</label><select id="diet" name="diet"><option value="">Any</option>${diets.map((d) => `<option>${esc(d)}</option>`).join('')}</select></div>
<div><label for="time">Total time</label><select id="time" name="time"><option value="">Any</option><option value="30">30 minutes or less</option><option value="60">1 hour or less</option></select></div>
<p><button class="btn" type="submit">Search</button></p>
</form>
<p role="status" id="count">${recipes.length} recipes</p>
<p id="empty" hidden>No recipes match; clear a filter.</p>
<div id="results">${grid(recipes)}</div>
<script src="/search.js" defer></script>`;
  return layout({ site, path: '/search/', title: `Search recipes | ${site.name}`, description: `Search every recipe on ${site.name} by ingredient, diet and time.`, body, current: '/search/' });
}

export function textPage(site, slug, title, html) {
  const body = `<div class="prose"><h1>${esc(title)}</h1>\n${html}\n<p class="hint">Last updated: ${esc(site.updated)}</p></div>`;
  return layout({ site, path: `/${slug}/`, title: `${title} | ${site.name}`, description: `${title} for ${site.name}.`, body, current: slug === 'about' ? '/about/' : undefined });
}

export const sitemap = (site, paths) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${esc(site.baseUrl + p)}</loc></url>`).join('\n')}\n</urlset>\n`;
export const robots = (site) => `User-agent: *\nAllow: /\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`;

// Client-side filter. Served as an external file so it works under a strict CSP.
export const searchJs = `(function(){
var f=document.getElementById('filters');if(!f)return;
var cards=[].slice.call(document.querySelectorAll('#results .card'));
var p=new URLSearchParams(location.search);
['q','diet','time'].forEach(function(k){if(f.elements[k]&&p.get(k))f.elements[k].value=p.get(k)});
function run(){
 var q=f.elements.q.value.trim().toLowerCase(),d=f.elements.diet.value,t=+f.elements.time.value||0,n=0;
 cards.forEach(function(c){
  var ok=(!q||c.dataset.text.indexOf(q)>-1)&&(!d||(' '+c.dataset.diet+' ').indexOf(' '+d+' ')>-1)&&(!t||+c.dataset.mins<=t);
  c.hidden=!ok;if(ok)n++});
 document.getElementById('count').textContent=n+(n===1?' recipe':' recipes');
 document.getElementById('empty').hidden=n>0}
f.addEventListener('input',run);
f.addEventListener('submit',function(e){e.preventDefault();run()});
run()})();
`;

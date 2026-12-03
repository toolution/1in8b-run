import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { languages } from '../src/locales.mjs';
import { copy as journeyCopy } from '../src/journey-copy.mjs';
import { yearlyCopy, yearlyHelp, yearlyPrivacy } from '../src/yearly-copy.mjs';

const copy = Object.fromEntries(Object.entries(journeyCopy).map(([lang, value]) => [lang, {
 ...value, ...yearlyCopy[lang],
 pages: {
  ...value.pages,
  help: { ...value.pages.help, sections: [...value.pages.help.sections, yearlyHelp[lang]] },
  privacy: { ...value.pages.privacy, sections: [...value.pages.privacy.sections, yearlyPrivacy[lang]] }
 }
}]));

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
await rm(dist, { recursive: true, force: true });
await mkdir(new URL('assets/', dist), { recursive: true });
const assets = {};
for (const name of ['restart-copy.mjs', 'locales.mjs', 'events.mjs', 'restart-data.mjs', 'restart-events.mjs', 'engine.mjs', 'restart-engine.mjs', 'journey-data.mjs', 'journey-engine.mjs', 'journey-copy.mjs', 'yearly-copy.mjs', 'yearly-playback.mjs', 'app.mjs', 'style.css']) {
 let body = await readFile(new URL('src/' + name, root), 'utf8');
 for (const [original, hashed] of Object.entries(assets)) body = body.replaceAll('./' + original, './' + hashed);
 const hash = createHash('sha256').update(body).digest('hex').slice(0, 12);
 const dot = name.lastIndexOf('.');
 const hashed = name.slice(0, dot) + '.' + hash + name.slice(dot);
 assets[name] = hashed;
 await writeFile(new URL('assets/' + hashed, dist), body);
}
await copyFile(new URL('public/assets/mark.svg', root), new URL('assets/mark.svg', dist));
await copyFile(new URL('THIRD_PARTY_NOTICES.md', root), new URL('reference-license.txt', dist));
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mark = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 26V19C9 13 23 16 23 7M9 19V7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="9" cy="6" r="3" fill="currentColor"/><circle cx="23" cy="6" r="3" fill="currentColor"/><circle cx="9" cy="26" r="3" fill="currentColor"/></svg>';
function scene() {
 return `<svg class="life-map" viewBox="0 0 510 550" role="img" aria-label="">
 <defs><pattern id="dot" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#ccd9cf"/></pattern></defs>
 <rect x="15" y="10" width="480" height="530" rx="40" fill="url(#dot)"/>
 <path d="M82 486C82 392 390 483 390 365S132 335 132 240S360 213 360 120S271 67 271 35" fill="none" stroke="#dee8df" stroke-width="25" stroke-linecap="round"/>
 <path d="M82 486C82 392 390 483 390 365S132 335 132 240S360 213 360 120S271 67 271 35" fill="none" stroke="#60876c" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/>
 <path d="M132 240C132 190 64 209 64 158M390 365C455 365 456 432 456 447M360 120C418 120 426 69 444 69" fill="none" stroke="#c4bddf" stroke-width="2" stroke-dasharray="5 7"/>
 <circle cx="82" cy="486" r="12" fill="#315846"/><circle cx="82" cy="486" r="4" fill="white"/>
 <circle cx="132" cy="240" r="10" fill="#fafaff" stroke="#315846" stroke-width="4"/><circle cx="390" cy="365" r="10" fill="#fafaff" stroke="#315846" stroke-width="4"/>
 <circle cx="360" cy="120" r="10" fill="#fafaff" stroke="#315846" stroke-width="4"/><circle cx="271" cy="35" r="7" fill="#e4b575"/>
 <g transform="translate(52 100)"><rect x="0" y="20" width="30" height="30" rx="3" fill="#f2dda9"/><path d="M-5 22L15 4L35 22" fill="#a592d1"/><rect x="12" y="32" width="8" height="18" rx="2" fill="#fffdf7"/></g>
 <g transform="translate(420 30)"><path d="M25 37V9M25 25C6 26 6 9 6 9S24 9 25 25M25 17C42 17 43 2 43 2S25 1 25 17" fill="#9cc7b0" stroke="#508c75" stroke-width="2"/><path d="M10 37H40L35 55H15Z" fill="#e4b575"/></g>
 <g transform="translate(426 450)"><path d="M0 15Q15 9 30 16V46Q15 39 0 44ZM30 16Q45 9 60 15V44Q45 39 30 46Z" fill="#fff" stroke="#9d8cc7" stroke-width="2"/><path d="M30 16V46" stroke="#9d8cc7" stroke-width="2"/></g>
 </svg>`;
}
function header(lang, page) {
 const c = copy[lang];
 return `<a class="skip-link" href="#main">${c.skip}</a><header class="site-header"><a class="brand" href="/${lang}/">${mark}<span>1 in 8 Billion</span></a><nav aria-label="${c.nav.help}"><a class="help-link" href="/${lang}/help/">${c.nav.help}</a><details class="language-menu"><summary aria-label="${c.language}: ${languages[lang]}"><span aria-hidden="true">◎</span> ${languages[lang]} <span class="chevron" aria-hidden="true">⌄</span></summary><div>${Object.entries(languages).map(([code, label]) => `<a href="/${code}/${page ? page + '/' : ''}" lang="${copy[code].locale}" ${code === lang ? 'aria-current="true"' : ''}>${label}</a>`).join('')}</div></details></nav></header>`;
}
function footer(lang) {
 const c = copy[lang];
 return `<footer class="site-footer"><div><a class="footer-brand" href="/${lang}/">1 in 8 Billion</a><p>${c.footer}</p></div><nav aria-label="${c.nav.about}">${Object.entries(c.nav).map(([path, label]) => `<a href="/${lang}/${path}/">${label}</a>`).join('')}<a href="https://github.com/toolution/1in8b-run/issues" target="_blank" rel="noopener noreferrer">${c.contact}</a></nav></footer>`;
}
function landing(lang) {
 const c = copy[lang];
 return `<section class="hero"><div class="hero-copy"><p class="edition"><span></span>${c.edition}</p><h1>${c.heading}</h1><p class="intro">${c.intro}</p><div class="hero-actions"><button class="button primary" data-action="begin">${c.begin}<span aria-hidden="true">↗</span></button></div><p class="save-note" id="save-note">${c.timeNote}</p><button class="collection-link" data-action="collection"><span data-shelf-count>${c.collection}</span></button></div><div class="hero-visual" aria-hidden="true">${scene()}<div class="sample-card"><p class="sample-label">18 <span> / ${c.sampleNote}</span></p><h2>${c.sampleTitle}</h2><p>${c.sampleBody}</p><div class="sample-options">${c.sampleChoices.map((s,i)=>`<div><span>${String.fromCharCode(65+i)}</span>${s}</div>`).join('')}</div><p class="sample-end">${c.sample}</p></div><span class="future-stamp">78</span></div></section><section class="daily-invitation"><div class="daily-calendar" aria-hidden="true"><span>☀</span><small data-daily-date></small></div><div class="daily-copy"><p class="daily-label">${c.dailyLabel}</p><h2>${c.dailyTitle}</h2><p>${c.dailyIntro}</p><small data-daily-status>${c.dailyNote}</small></div><button class="button secondary" data-action="daily">${c.dailyButton}</button></section><section class="how-intro"><div><h2>${c.guideTitle}</h2><p>${c.guide}</p></div><ul>${c.guideDetails.map((s,i)=>`<li><span aria-hidden="true">${['⌁','✧','⌂'][i]}</span>${s}</li>`).join('')}</ul></section><p class="fiction-note">${c.fiction}</p>`;
}
function pageContent(lang, page) {
 const c = copy[lang], p = c.pages[page];
 return `<article class="document"><a class="back-link" href="/${lang}/">‹ ${c.back}</a><h1>${p.title}</h1><p class="updated">${c.updated}</p>${p.sections.map(([title, body]) => `<section><h2>${title}</h2><p>${escape(body)}</p></section>`).join('')}${page === 'about' ? `<section><h2>${c.referencesTitle}</h2><p>${c.referencesBody}</p><p><a href="https://github.com/VickScarlet/remake" target="_blank" rel="noopener noreferrer">${c.referenceLink}</a> · <a href="/reference-license.txt">${c.noticeLink}</a></p></section>` : ''}<a class="support-link" href="https://github.com/toolution/1in8b-run/issues" rel="noopener noreferrer" target="_blank">${c.contact} ↗</a></article>`;
}
const urls = [];
for (const lang of Object.keys(languages)) {
 for (const page of ['', 'about', 'help', 'privacy', 'terms']) {
  const c = copy[lang], path = `/${lang}/${page ? page + '/' : ''}`, canonical = 'https://1in8b.run' + path;
  const title = page ? c.pages[page].title + ' | 1 in 8 Billion' : c.title;
  const description = page ? c.pages[page].sections[0][1] : c.description;
  const schema = page ? { '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical, inLanguage: c.locale } : { '@context': 'https://schema.org', '@type': 'VideoGame', name: '1 in 8 Billion', description: c.description, url: canonical, inLanguage: c.locale, gamePlatform: 'Web browser', applicationCategory: 'Game', playMode: 'SinglePlayer', genre: 'Life choices', isAccessibleForFree: true, author: { '@type': 'Person', name: 'git-sanbu', url: 'https://github.com/git-sanbu' } };
  const html = `<!doctype html><html lang="${c.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#315846"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="robots" content="index,follow"><link rel="canonical" href="${canonical}">${Object.keys(languages).map(code => `<link rel="alternate" hreflang="${copy[code].locale}" href="https://1in8b.run/${code}/${page ? page + '/' : ''}">`).join('')}<link rel="alternate" hreflang="x-default" href="https://1in8b.run/en/${page ? page + '/' : ''}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="1 in 8 Billion"><link rel="icon" type="image/svg+xml" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/${assets['style.css']}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script><script type="module" src="/assets/${assets['app.mjs']}"></script></head><body data-lang="${lang}" data-page="${page || 'game'}">${header(lang, page)}<main id="main" tabindex="-1">${page ? pageContent(lang, page) : landing(lang)}</main>${footer(lang)}<div id="announcer" class="sr-only" role="status" aria-live="polite"></div><dialog id="restart-dialog" aria-labelledby="restart-title" aria-describedby="restart-description"><form method="dialog"><h2 id="restart-title">${c.restartTitle}</h2><p id="restart-description">${c.restartBody}</p><div class="dialog-actions"><button class="button secondary" value="cancel" autofocus>${c.cancel}</button><button class="button primary" value="confirm">${c.confirm}</button></div></form></dialog><noscript><p class="noscript">JavaScript is required to play. 游戏需要启用 JavaScript。 게임을 하려면 JavaScript를 켜 주세요.</p></noscript></body></html>`;
  const dir = new URL(path.slice(1), dist);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('index.html', dir), html);
  urls.push(canonical);
 }
}
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>\n`);
await writeFile(new URL('llms.txt', dist), '# 1 in 8 Billion\n\nAn independently operated, fictional life choices game maintained by git-sanbu at https://1in8b.run. Draft three talents, allocate twenty points, and make twelve choices from age 18 to 78, with forty-eight intervening annual events. Six personal wishes, branching stories, twelve endings, a UTC daily beginning and a local shelf of twenty finished stories support replay. Download a story, a postcard, or a save backup. One optional carried talent supports regular drafts; daily drafts are fixed. Scores are fictional game mechanics, not demographic statistics.\n\n- [Game](https://1in8b.run/en/)\n- [About and operator](https://1in8b.run/en/about/)\n- [How to play](https://1in8b.run/en/help/)\n- [Privacy](https://1in8b.run/en/privacy/)\n- [Terms](https://1in8b.run/en/terms/)\n- [Reference notice](https://1in8b.run/reference-license.txt)\n');
console.log(`Built ${urls.length} original HTML pages and ${Object.keys(assets).length + 1} assets. No legacy files included.`);

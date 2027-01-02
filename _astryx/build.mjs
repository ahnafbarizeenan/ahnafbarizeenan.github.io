/* Renders the Astryx parts of ../index.html ahead of time, and writes ../astryx.css with only the rules they use.
   The page then needs no React. Run after changing a data-ax element: cd _astryx && npm install && npm run build
     <a data-ax="primary" href="...">Label</a>     -> Astryx Button (primary or secondary; <button> works too)
     <div data-ax="facts"><dl>...<dt>/<dd>...</div> -> Astryx MetadataList
   Colours and sizes come from the site's own tokens: see "Astryx" in ../styles.css. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button, MetadataList, MetadataListItem } from '@astryxdesign/core';

const page = new URL('../index.html', import.meta.url);
const text = s => s.replace(/<[^>]+>/g, '').trim().replace(/&amp;/g, '&');
let count = 0;

function button(_, tag, attrs, inner) {
  count++;
  const variant = /data-ax="(\w+)"/.exec(attrs)[1];
  const out = renderToStaticMarkup(h(Button, { label: text(inner), variant, size: 'lg', ...(tag === 'a' ? { href: '#' } : {}) }));
  const cls = /^<\w+[^>]*? class="([^"]+)"/.exec(out)[1];
  const label = out.slice(out.indexOf('>') + 1, out.lastIndexOf('</')).replace(/<span role="status".*?<\/span>/, ''); // loading message, never used by a link
  return `<${tag}${attrs.replace(/ class="[^"]*"/, '')} class="${cls}">${label}</${tag}>`;
}

function facts(_, open, inner) {
  count++;
  const items = [...inner.matchAll(/<dt[^>]*>(.*?)<\/dt>\s*<dd[^>]*>(.*?)<\/dd>/gs)];
  const out = renderToStaticMarkup(h(MetadataList, { label: { position: 'start', width: '6rem' } }, items.map((m, i) =>
    h(MetadataListItem, { key: i, label: m[1] }, h('i', { dangerouslySetInnerHTML: { __html: m[2].trim() } })))));
  const list = out.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '').replace(/ id="[^"]*"/, '').replace(/<\/?i>/g, '');
  return `${open}\n          ${list.replaceAll('<dt', '\n            <dt')}\n        </div>`;
}

let html = readFileSync(page, 'utf8')
  .replace(/<(a|button)([^>]* data-ax="(?:primary|secondary)"[^>]*)>(.*?)<\/\1>/gs, button)
  .replace(/(<div[^>]* data-ax="facts"[^>]*>)(.*?)<\/div>/gs, facts);
writeFileSync(page, html);

// Keep a rule only if the page uses its class
const used = new Set([...html.matchAll(/class="([^"]*astryx[^"]*|x[^"]*)"/g)].flatMap(m => m[1].split(/\s+/)));
const css = readFileSync(createRequire(import.meta.url).resolve('@astryxdesign/core/astryx.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
function blocks(src) {
  const out = []; let depth = 0, start = 0;
  for (let i = 0; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && !--depth) { out.push(src.slice(start, i + 1).trim()); start = i + 1; }
    else if (src[i] === ';' && !depth) { out.push(src.slice(start, i + 1).trim()); start = i + 1; }
  }
  return out;
}
const keyframes = new Map(), properties = new Map();
function keep(block) {
  const at = block.indexOf('{'), head = block.slice(0, at).trim(), body = block.slice(at + 1, -1);
  if (head.startsWith('@layer')) return blocks(body).map(keep).filter(Boolean).join('\n');
  if (head.startsWith('@keyframes')) { keyframes.set(head.split(/\s+/)[1], block); return ''; }
  if (head.startsWith('@property')) { properties.set(head.split(/\s+/)[1], block); return ''; }
  if (head.startsWith('@')) { const inner = blocks(body).map(keep).filter(Boolean).join(''); return inner && `${head}{${inner}}`; }
  const names = [...head.matchAll(/\.([\w-]+)/g)].map(m => m[1]);
  return names.length && names.every(n => used.has(n)) ? block : '';
}
let rules = blocks(css).map(b => b.endsWith(';') ? '' : keep(b)).filter(Boolean).join('\n');
const extra = [...properties, ...keyframes].filter(([name]) => rules.includes(name)).map(([, block]) => block);
writeFileSync(new URL('../astryx.css', import.meta.url), `/* Astryx ${'0.7.37'} (MIT, Meta), only the rules this page uses. Made by _astryx/build.mjs; don't edit. */\n${extra.join('\n')}\n${rules}\n`);
const vars = new Set([...rules.matchAll(/var\((--(?!x-)[\w-]+)/g)].map(m => m[1]));
console.log(count, 'parts,', rules.length, 'bytes of CSS. Tokens:', [...vars].sort().join(' '));

// Astryx ships one stylesheet for every component. Keep only the rules the
// built scripts can use.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {PurgeCSS} from 'purgecss';

const file = '../astryx/' + readdirSync('../astryx').find(name => name.endsWith('.css'));
const before = readFileSync(file, 'utf8');
const [{css}] = await new PurgeCSS().purge({
  content: ['../astryx/*.js'],
  css: [{raw: before}],
  // Astryx puts its own class names together at run time
  safelist: {standard: ['ax', 'html', ':root', /^astryx-/, /search-cancel/]},
  defaultExtractor: text => text.match(/[\w-]+/g) || [],
});
writeFileSync(file, css);
console.log(`css ${before.length} -> ${css.length} bytes`);

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const required = [
  'dist/zh/index.html',
  'dist/en/index.html',
  'dist/zh/research/index.html',
  'dist/en/research/index.html',
  'dist/zh/people/index.html',
  'dist/en/people/index.html',
  'dist/zh/publications/index.html',
  'dist/en/publications/index.html',
  'dist/zh/projects/index.html',
  'dist/en/projects/index.html',
  'dist/zh/news/index.html',
  'dist/en/news/index.html',
  'dist/zh/guide/index.html',
  'dist/en/guide/index.html',
];

const missing = required.filter((file) => !existsSync(file));
if (missing.length) throw new Error(`Missing generated routes:\n${missing.join('\n')}`);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const htmlFiles = walk('dist').filter((file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const [lang, ...route] = relative('dist', file).split(sep);
  if (lang === 'zh' || lang === 'en') {
    const other = lang === 'zh' ? 'en' : 'zh';
    const counterpart = join('dist', other, ...route);
    if (!existsSync(counterpart)) throw new Error(`Missing translation for ${file}`);
    const languageLink = html.match(/<a\b[^>]*\bhreflang="[^"]+"[^>]*>/)?.[0];
    const translatedPath = [other, ...route].join('/').replace(/index\.html$/, '');
    const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '');
    if (!languageLink?.includes(`href="${base}/${translatedPath}"`) || !languageLink.includes(`hreflang="${other}"`)) {
      throw new Error(`Missing or incorrect language switch in ${file}`);
    }
    if (!/<button\b[^>]*\bdata-theme-toggle\b/.test(html)) throw new Error(`Missing theme switch in ${file}`);
  }
  if (/target="_blank"(?![^>]*rel="noopener noreferrer")/.test(html)) {
    throw new Error(`Unsafe external link in ${file}`);
  }
  if (/(?:href|src)="\/geobrain-lab(?:\/|")/.test(html)) {
    throw new Error(`Legacy GitHub Pages base path found in ${file}`);
  }
  if (!html.includes(new URL('/', process.env.SITE_URL ?? 'https://hitgeo.top').href)) {
    throw new Error(`Custom domain metadata missing in ${file}`);
  }
}

console.log(`Validated ${htmlFiles.length} static HTML pages.`);

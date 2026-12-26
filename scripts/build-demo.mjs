import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, unlinkSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const url = 'https://geobrain-lab-demo.mossy-ox-7319.chatgpt.site';
execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
  stdio: 'inherit', env: { ...process.env, SITE_URL: url, BASE_PATH: '/' }
});
// Omit the production domain from the preview artifact only.
unlinkSync('dist/CNAME');
writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
// The preview proxy can temporarily fail on one path in an otherwise healthy release.
// Use the same bytes from this build, requested only on an image error, once.
const files = readdirSync('dist', { recursive: true });
const fallbackDir = 'preview-images';
for (const name of files) {
  if (!/\.(webp|jpe?g|png)$/i.test(name)) continue;
  const destination = join('dist', fallbackDir, name);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join('dist', name), destination);
}
const previewHead = `<head><meta name="robots" content="noindex,nofollow">
<script>
document.addEventListener('error', (event) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const path = image.getAttribute('src');
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/${fallbackDir}/')) return;
  image.src = '/${fallbackDir}' + path;
}, true);
</script>`;

for (const name of files) {
  if (!name.endsWith('.html')) continue;
  const path = join('dist', name);
  const html = readFileSync(path, 'utf8');
  if (!html.includes('<head>')) throw new Error('Missing head in ' + name);
  writeFileSync(path, html.replace('<head>', previewHead));
}

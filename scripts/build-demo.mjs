import { execFileSync } from 'node:child_process';
import { unlinkSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const url = 'https://geobrain-lab-demo.mossy-ox-7319.chatgpt.site';
execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
  stdio: 'inherit', env: { ...process.env, SITE_URL: url, BASE_PATH: '/' }
});
// Omit the production domain from the preview artifact only.
unlinkSync('dist/CNAME');
writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
for (const name of readdirSync('dist', { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const path = join('dist', name);
  const html = readFileSync(path, 'utf8');
  if (!html.includes('<head>')) throw new Error('Missing head in ' + name);
  writeFileSync(path, html.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">'));
}

import { readdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const input = process.argv[2];
if (process.argv.length !== 3 || !/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(input)) {
  throw new Error('Usage: node scripts/set-site-url.mjs https://real-domain');
}
const next = new URL(input).origin;
const home = await readFile(new URL('index.html', root), 'utf8');
const previous = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin;

async function htmlFiles(directory) {
  const entries = await readdir(new URL(directory, root), { withFileTypes: true });
  return entries.filter(entry => entry.isFile() && entry.name.endsWith('.html'))
    .map(entry => directory + entry.name);
}

const files = [...await htmlFiles(''), ...await htmlFiles('services/')]
  .filter(file => file !== 'index.html');
// Update the source of the current origin last so an interrupted run can be retried.
for (const file of [...files, 'robots.txt', 'sitemap.xml', 'README.md', 'index.html']) {
  const url = new URL(file, root);
  const original = await readFile(url, 'utf8');
  const updated = original.replaceAll(previous + '/', next + '/');
  if (updated !== original) await writeFile(url, updated);
}
console.log('Site origin: ' + next);

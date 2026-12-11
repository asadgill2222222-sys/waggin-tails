import http from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
async function htmlPages(directory = '') {
  const entries = await readdir(path.join(root, directory), {withFileTypes:true});
  return entries.filter(entry => entry.isFile() && entry.name.endsWith('.html'))
    .map(entry => path.posix.join(directory, entry.name)).sort();
}

const topLevel = (await htmlPages()).filter(page => page !== '404.html');
let services = [];
try {
  services = await htmlPages('services');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
// The empty route tests the public directory entry independently of index.html.
export const pages = [...(topLevel.includes('index.html') ? [''] : []), ...topLevel, ...services];
export const artifactName = route => route ? route.replace(/\.html$/, '').replaceAll('/', '-') : 'root';
export const executablePath = '/usr/bin/google-chrome';
const excluded = new Set(['v1', 'v2', 'tools', 'presentation', 'inspiration', '.git', 'images/src']);
const mime = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',avif:'image/avif',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png',json:'application/json',jpg:'image/jpeg'};

export async function serve() {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const file = path.resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
      const relative = path.relative(root, file);
      if (!/^(?:(?:services\/)?[\w-]+\.html|site\.(?:css|js)|favicon\.svg|fonts\/[\w-]+\.woff2|images\/[\w-]+\.(?:webp|jpg|json))$/.test(relative) || relative.startsWith('..') || relative.split(path.sep).some(part => excluded.has(part) || /^v\d+-backup$/.test(part))) {
        throw Error('Outside published site');
      }
      const info = await stat(file);
      if (!info.isFile()) throw Error('Expected a file');
      const data = req.method === 'HEAD' ? undefined : await readFile(file);
      res.writeHead(200, {'content-type':mime[path.extname(file).slice(1)] || 'application/octet-stream', 'content-length':info.size});
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  return {server, origin:'http://127.0.0.1:' + server.address().port};
}
export const mobile = width => ({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {origin} = await serve();
  console.log(origin);
}

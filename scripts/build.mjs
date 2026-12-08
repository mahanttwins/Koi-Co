import { menu } from '../public/menu-data.js';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.js': 'text/javascript; charset=utf-8'
};
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const foodMarkup = menu.map(([category, dishes], index) => [
  `<section class="food-group" data-menu-section="${index}"><h2>${escape(category)}</h2><ul>`,
  ...dishes.map(([name, price]) => `<li><span>${escape(name)}</span><span>₹${price.toFixed(2)}</span></li>`),
  '</ul></section>'
].join('')).join('');
const assets = {};
for (const file of (await readdir('public')).sort()) {
  const type = types[extname(file)];
  if (!type) continue;
  if (file === 'menu-data.js') continue;
  const source = await readFile(`public/${file}`);
  const contents = file === 'menu.html' ? Buffer.from(source.toString().replace('<!-- FOOD_MENU -->', foodMarkup)) : source;
  const binary = type.startsWith('image/');
  assets[`/${file}`] = {
    type,
    binary,
    etag: `"${createHash('sha256').update(contents).digest('hex')}"`,
    body: contents.toString(binary ? 'base64' : 'utf8')
  };
}
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
const worker = await readFile('worker.js', 'utf8');
await writeFile('dist/server/index.js', worker.replace(
  "import { assets } from './assets.js';",
  () => `const assets = ${JSON.stringify(assets)};`
));

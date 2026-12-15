import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';

const publicDir = resolve('public');
const bookDir = 'src/content/books';
const green = '#10261f';
const ogDir = resolve(publicDir, 'og');
await mkdir(ogDir, { recursive: true });

function coverFile(cover) {
  if (cover === 'okna' || cover === 'sad') return resolve('src/art', cover + '.svg');
  if (typeof cover !== 'string' || !cover.startsWith('/')) throw new Error('Укажите путь к обложке от папки public');
  const filename = resolve(publicDir, '.' + cover);
  if (!filename.startsWith(publicDir + sep)) throw new Error('Обложка должна лежать в папке public');
  return filename;
}

async function rasterCover(filename) {
  return sharp(filename, { density: 192 }).resize(328, 492, { fit: 'contain', background: green }).png().toBuffer();
}

async function card(filename, covers) {
  const composite = covers.map((input, index) => ({
    input, top: 69, left: Math.round((1200 - (covers.length * 328 + (covers.length - 1) * 44)) / 2) + index * 372,
  }));
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: green } })
    .composite(composite).png().toFile(resolve(ogDir, filename));
}

const catalogCovers = [];
for (const folder of await readdir(bookDir, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const source = await readFile(resolve(bookDir, folder.name, 'index.md'), 'utf8');
  const frontmatter = source.match(/^(?:\uFEFF)?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error(`В ${folder.name}/index.md отсутствует блок с данными книги`);
  const { cover, order } = parse(frontmatter[1]);
  const image = await rasterCover(coverFile(cover));
  catalogCovers.push({ order, image });
  await card(folder.name + '.png', [image]);
}
const featuredCovers = catalogCovers.sort((a, b) => a.order - b.order).slice(0, 2).map(({ image }) => image);
if (featuredCovers.length > 0) {
  await card('home.png', featuredCovers);
} else {
  await card('home.png', await Promise.all(['okna', 'sad'].map((cover) => rasterCover(coverFile(cover)))));
}

const favicon = resolve(publicDir, 'favicon.svg');
await sharp(favicon).resize(180, 180).png().toFile(resolve(publicDir, 'apple-touch-icon.png'));
const smallIcon = await sharp(favicon).resize(32, 32).png().toBuffer();
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader[6] = 32;
icoHeader[7] = 32;
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(smallIcon.length, 14);
icoHeader.writeUInt32LE(22, 18);
await writeFile(resolve(publicDir, 'favicon.ico'), Buffer.concat([icoHeader, smallIcon]));

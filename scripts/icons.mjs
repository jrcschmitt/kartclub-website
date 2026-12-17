/**
 * Gera os ícones do site a partir de assets-src/site-icon.png (o ícone do app, 817×817,
 * com os cantos arredondados transparentes). Rode de novo ao trocar o ícone:
 *
 *   node scripts/icons.mjs
 *
 * - public/favicon.ico: 16, 32 e 48 px, para a aba e para quem pede /favicon.ico direto.
 * - public/icon-192.png e public/icon-512.png: o manifest (Android, "Adicionar à tela").
 * - public/apple-touch-icon.png: 180 px, sem transparência — o iOS pinta de preto o que
 *   for transparente e arredonda os cantos sozinho, então o fundo do ícone vai até a borda.
 */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const SOURCE = 'assets-src/site-icon.png';
/** O fundo do ícone, medido na imagem. */
const BACKGROUND = '#121215';

const png = (size, options = {}) => {
  let image = sharp(SOURCE).resize(size, size, { kernel: 'lanczos3' });
  if (options.flatten) image = image.flatten({ background: BACKGROUND });
  return image.png({ compressionLevel: 9 }).toBuffer();
};

/** Um .ico com PNGs dentro (aceito por todos os navegadores atuais). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map(i => i.data)]);
}

const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(
  icoSizes.map(async size => ({ size, data: await png(size) })),
);
writeFileSync('public/favicon.ico', ico(icoImages));
writeFileSync('public/icon-192.png', await png(192));
writeFileSync('public/icon-512.png', await png(512));
writeFileSync('public/apple-touch-icon.png', await png(180, { flatten: true }));

console.log(
  'public/favicon.ico, icon-192.png, icon-512.png, apple-touch-icon.png',
);

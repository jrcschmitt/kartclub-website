/**
 * Gera a imagem de prévia dos links (public/og-image.png, 1200×630): a foto da pista à
 * direita, dissolvendo no preto, a logo e a chamada. Rode de novo ao mudar a logo ou o texto:
 *
 *   node scripts/og-image.mjs
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;

const photo = await sharp('src/assets/images/onboarding-races.jpg')
  .resize(720, HEIGHT, { fit: 'cover' })
  .toBuffer();

// A logo do app (135×18), ampliada.
const logo = readFileSync('public/logo.svg', 'utf8')
  .replace('width="135"', 'width="405"')
  .replace('height="18"', 'height="54"');

const overlay = `
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0.38" stop-color="#000" stop-opacity="1"/>
      <stop offset="0.75" stop-color="#000" stop-opacity="0.2"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#fade)"/>
  <rect x="80" y="392" width="72" height="4" fill="#DD4027"/>
  <text x="80" y="290" font-family="Helvetica Neue, Helvetica, Arial" font-weight="700" font-size="54" fill="#FFFFFF">Crie ou participe de</text>
  <text x="80" y="356" font-family="Helvetica Neue, Helvetica, Arial" font-weight="700" font-size="54" fill="#FFFFFF">uma rede de pilotos.</text>
  <text x="80" y="456" font-family="Helvetica Neue, Helvetica, Arial" font-size="28" fill="#C8C8C8">Organize corridas de kart com a sua turma.</text>
</svg>`;

await sharp({
  create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#000' },
})
  .composite([
    { input: photo, left: WIDTH - 720, top: 0 },
    { input: Buffer.from(overlay), left: 0, top: 0 },
    { input: Buffer.from(logo), left: 80, top: 140 },
  ])
  .png()
  .toFile('public/og-image.png');

console.log('public/og-image.png');

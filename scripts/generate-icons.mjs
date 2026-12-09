import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'public/icons');

/**
 * Emblème vectoriel du phasme feuille pour les icônes PWA.
 * - `maskable` conserve le motif dans la zone de sécurité centrale (80 %) sur fond plein #304D3C.
 * - `apple` utilise un fond beige naturel #F4EFE4 (iOS ajoute son propre masque).
 */
function buildIconSvg({ size, variant }) {
  const isMaskable = variant === 'maskable';
  const isApple = variant === 'apple';
  const bg = isApple ? '#F4EFE4' : '#304D3C';
  const bodyFill = isApple ? '#304D3C' : '#A8B5A2';
  const wingFill = isApple ? '#51735B' : '#7B9377';
  const stroke = isApple ? '#FAF7F0' : '#F4EFE4';
  const eyeFill = isApple ? '#FAF7F0' : '#304D3C';
  const scale = isMaskable ? 0.68 : 0.86;
  const radius = isMaskable || isApple ? 0 : Math.round(size * 0.22);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="${radius}" fill="${bg}" />
  ${
    !isMaskable
      ? `<rect x="8" y="8" width="112" height="112" rx="${Math.max(0, radius - 6)}" fill="none" stroke="${
          isApple ? '#A8B5A2' : '#A8B5A2'
        }" stroke-width="2" stroke-opacity="0.7" />`
      : ''
  }
  <g transform="translate(64 67) scale(${scale})">
    <g fill="${bodyFill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M -4 -31 L -20 -40 Q -25 -32 -15 -26 L -4 -26 Z" />
      <path d="M 4 -31 L 20 -40 Q 25 -32 15 -26 L 4 -26 Z" />
      <path d="M -18 -38 L -28 -47 M 18 -38 L 28 -47" fill="none" stroke-linecap="round" />
      <path d="M -8 -16 L -28 -22 Q -33 -12 -22 -7 L -8 -10 Z" />
      <path d="M 8 -16 L 28 -22 Q 33 -12 22 -7 L 8 -10 Z" />
      <path d="M -27 -17 L -36 -10 M 27 -17 L 36 -10" fill="none" stroke-linecap="round" />
      <path d="M -12 2 L -33 10 Q -36 22 -24 25 L -12 12 Z" />
      <path d="M 12 2 L 33 10 Q 36 22 24 25 L 12 12 Z" />
      <path d="M -31 18 L -38 30 M 31 18 L 38 30" fill="none" stroke-linecap="round" />
    </g>
    <path d="M 0 -14 C 19 -14 29 0 27 18 C 25 32 14 40 0 44 C -14 40 -25 32 -27 18 C -29 0 -19 -14 0 -14 Z" fill="${bodyFill}" stroke="${stroke}" stroke-width="2" />
    <path d="M 0 -15 C 12 -15 19 -3 17 12 C 13 18 6 22 0 22 C -6 22 -13 18 -17 12 C -19 -3 -12 -15 0 -15 Z" fill="${wingFill}" stroke="${stroke}" stroke-width="1.4" />
    <g stroke="${stroke}" stroke-linecap="round" opacity="0.88">
      <line x1="0" y1="-15" x2="0" y2="41" stroke-width="1.8" />
      <path d="M 0 -4 Q 10 -1 16 6 M 0 6 Q 12 10 20 18 M 0 17 Q 10 22 15 30" fill="none" stroke-width="1.2" />
      <path d="M 0 -4 Q -10 -1 -16 6 M 0 6 Q -12 10 -20 18 M 0 17 Q -10 22 -15 30" fill="none" stroke-width="1.2" />
    </g>
    <path d="M -6 -15 L -4 -29 L 4 -29 L 6 -15 Z" fill="${bodyFill}" stroke="${stroke}" stroke-width="1.6" />
    <ellipse cx="0" cy="-34" rx="5.2" ry="5.6" fill="${bodyFill}" stroke="${stroke}" stroke-width="1.6" />
    <circle cx="-3.8" cy="-35.5" r="1.3" fill="${eyeFill}" />
    <circle cx="3.8" cy="-35.5" r="1.3" fill="${eyeFill}" />
    <path d="M -2.2 -39.2 Q -5 -46 -8 -48 M 2.2 -39.2 Q 5 -46 8 -48" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" />
    <circle cx="0" cy="-21" r="1.7" fill="#E8CACB" />
  </g>
</svg>`;
}

await mkdir(outDir, { recursive: true });

const targets = [
  { file: 'icon-192.png', size: 192, variant: 'standard' },
  { file: 'icon-512.png', size: 512, variant: 'standard' },
  { file: 'icon-maskable-512.png', size: 512, variant: 'maskable' },
  { file: 'apple-touch-icon.png', size: 180, variant: 'apple' },
];

for (const t of targets) {
  const svg = Buffer.from(buildIconSvg(t));
  const png = await sharp(svg, { density: 300 }).resize(t.size, t.size).png().toBuffer();
  await writeFile(resolve(outDir, t.file), png);
  console.log(`Icône générée : public/icons/${t.file} (${t.size}x${t.size})`);
}

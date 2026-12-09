import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'docs/screenshots/jalon-6a');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const VIEWPORTS = [
  {
    name: '01-jeux-hub-12-jeux-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux',
  },
  {
    name: '02-g7-qui-suis-je-pc-1920x1080.png',
    width: 1920,
    height: 1080,
    path: '/#/jeux/g7-qui-suis-je',
    revealRiddleClue: true,
  },
  {
    name: '03-g8-bon-repas-mode-classe-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g8-bon-repas',
    classMode: true,
  },
  {
    name: '04-g9-differences-tablette-paysage-1020x768.png',
    width: 1020,
    height: 768,
    path: '/#/jeux/g9-differences',
  },
  {
    name: '05-g10-vrai-faux-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g10-vrai-faux',
    answerTrueFalse: true,
  },
  {
    name: '06-g11-intrus-tablette-portrait-800x1024.png',
    width: 800,
    height: 1024,
    path: '/#/jeux/g11-intrus',
  },
  {
    name: '07-g12-laboratoire-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    magnifierInspect: true,
  },
  {
    name: '08-g12-laboratoire-smartphone-360x800.png',
    width: 360,
    height: 800,
    path: '/#/jeux/g12-laboratoire',
    magnifierInspect: true,
  },
];

await mkdir(outDir, { recursive: true });

const previewServer = await preview({
  root: rootDir,
  preview: {
    host: '127.0.0.1',
    port: PORT,
    strictPort: true,
  },
});

let browser;
const issues = [];

try {
  browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.width < 768 ? 2 : 1,
    });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    const externalUrls = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(BASE_URL) && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalUrls.push(url);
      }
    });

    await page.goto(`${BASE_URL}${vp.path}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    if (vp.classMode) {
      await page.getByRole('button', { name: /Activer le mode Classe TNI/i }).click();
      await page.waitForFunction(() => document.documentElement.dataset.classMode === 'true');
    }

    if (vp.revealRiddleClue) {
      const moreBtn = page.getByRole('button', { name: /Afficher un indice en plus/i });
      if ((await moreBtn.count()) > 0) {
        await moreBtn.click();
      }
    }

    if (vp.answerTrueFalse) {
      await page.getByRole('button', { name: /✓ Vrai/i }).click();
    }

    if (vp.magnifierInspect) {
      await page.getByRole('button', { name: '4×' }).click();
      await page.getByRole('button', { name: /^2\. / }).first().click();
    }

    // Attend que toutes les images visibles soient complètement décodées
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? img.decode?.().catch(() => undefined)
            : new Promise((resolveImg) => {
                img.addEventListener('load', resolveImg, { once: true });
                img.addEventListener('error', resolveImg, { once: true });
              }),
        ),
      );
    });

    const overflow = await page.evaluate(() => {
      const el = document.documentElement;
      return {
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        overflow: el.scrollWidth > el.clientWidth,
      };
    });

    await page.screenshot({ path: resolve(outDir, vp.name), fullPage: true });
    console.log(
      `${vp.name} (${vp.width}x${vp.height}) -> scrollWidth=${overflow.scrollWidth}/${overflow.clientWidth}, overflow=${overflow.overflow}, errors=${consoleErrors.length + pageErrors.length}, external=${externalUrls.length}`,
    );

    if (overflow.overflow || consoleErrors.length > 0 || pageErrors.length > 0 || externalUrls.length > 0) {
      issues.push({
        viewport: vp.name,
        overflow,
        consoleErrors,
        pageErrors,
        externalUrls,
      });
    }

    await context.close();
  }
} finally {
  if (browser) await browser.close();
  previewServer.httpServer.close();
}

if (issues.length > 0) {
  console.error('Des problèmes ont été détectés:', JSON.stringify(issues, null, 2));
  process.exit(1);
}
console.log('Toutes les captures Jalon 6A (8 écrans) ont réussi sans erreur ni débordement.');

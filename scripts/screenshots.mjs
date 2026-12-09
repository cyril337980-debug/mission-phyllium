import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'docs/screenshots/jalon-6b');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const VIEWPORTS = [
  {
    name: '01-labo-3d-dorsal-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelId: 'phyllium-femelle',
    angleButton: 'Dessus',
    expectedAngle: 'dorsal',
  },
  {
    name: '02-labo-3d-trois-quarts-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelId: 'phyllium-femelle',
    angleButton: 'Trois-quarts',
    expectedAngle: 'trois-quarts',
  },
  {
    name: '03-labo-3d-profil-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelId: 'phyllium-femelle',
    angleButton: 'Profil',
    expectedAngle: 'profil',
    selectSpotRegex: /Finesse foliaire de profil/i,
  },
  {
    name: '04-labo-3d-male-tablette-paysage-1020x768.png',
    width: 1020,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelButton: 'Mâle adulte',
    modelId: 'phyllium-male',
    angleButton: 'Trois-quarts',
    expectedAngle: 'trois-quarts',
  },
  {
    name: '05-labo-3d-jeune-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelButton: 'Jeune (nymphe)',
    modelId: 'phyllium-jeune',
    angleButton: 'Trois-quarts',
    expectedAngle: 'trois-quarts',
  },
  {
    name: '06-labo-3d-oeuf-tablette-portrait-800x1024.png',
    width: 800,
    height: 1024,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelButton: 'Œuf',
    modelId: 'phyllium-oeuf',
    angleButton: 'Trois-quarts',
    expectedAngle: 'trois-quarts',
  },
  {
    name: '07-labo-3d-smartphone-360x800.png',
    width: 360,
    height: 800,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelId: 'phyllium-femelle',
    angleButton: 'Trois-quarts',
    expectedAngle: 'trois-quarts',
  },
  {
    name: '08-labo-3d-mode-classe-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    waitWebGL: true,
    modelId: 'phyllium-femelle',
    angleButton: 'Trois-quarts',
    expectedAngle: 'trois-quarts',
    classMode: true,
  },
  {
    name: '09-labo-loupe-2d-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux/g12-laboratoire',
    switchTo2D: true,
  },
  {
    name: '10-jeux-hub-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/jeux',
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
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
    ],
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

    if (vp.waitWebGL) {
      const fallbackCount = await page.locator('[data-viewer-mode="fallback-2d"]').count();
      if (fallbackCount > 0) {
        throw new Error(`${vp.name} : la visionneuse 3D est tombée en repli 2D (WebGL inactif).`);
      }

      await page.waitForSelector('[data-viewer-mode="webgl"][data-viewer-ready="true"]', {
        timeout: 15000,
      });

      if (vp.modelButton) {
        await page.getByRole('button', { name: vp.modelButton, exact: true }).click();
        await page.waitForSelector(
          `[data-viewer-mode="webgl"][data-viewer-model="${vp.modelId}"][data-viewer-ready="true"]`,
          { timeout: 15000 },
        );
      }

      if (vp.angleButton) {
        await page.getByRole('button', { name: vp.angleButton, exact: true }).click();
        if (vp.expectedAngle) {
          await page.waitForSelector(
            `[data-viewer-mode="webgl"][data-viewer-angle="${vp.expectedAngle}"]`,
            { timeout: 5000 },
          );
        }
      }

      if (vp.selectSpotRegex) {
        await page.getByRole('button', { name: vp.selectSpotRegex }).first().click();
      }

      // Laisse l'animation de caméra (~420 ms) + 2 frames WebGL se stabiliser complètement
      await page.waitForTimeout(700);
      await page.evaluate(
        () =>
          new Promise((resolveRaf) =>
            requestAnimationFrame(() => requestAnimationFrame(resolveRaf)),
          ),
      );
    }

    if (vp.switchTo2D) {
      await page.getByRole('button', { name: /Loupe photo 2D/i }).click();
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
console.log('Toutes les captures Jalon 6B (10 écrans, WebGL 3D multi-angles inclus) ont réussi sans erreur ni débordement.');

import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'docs/screenshots/jalon-7b');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const VIEWPORTS = [
  {
    name: '01-terrarium-3d-ensemble-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    cameraButton: 'Vue d’ensemble',
    expectedCamera: 'overview',
  },
  {
    name: '02-terrarium-3d-branche-camouflage-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    cameraButton: 'Branche & camouflage',
    expectedCamera: 'branch',
  },
  {
    name: '03-terrarium-3d-revelation-brume-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    toggleReveal: true,
    triggerMist: true,
  },
  {
    name: '04-terrarium-3d-defi-soigneur-tablette-1020x768.png',
    width: 1020,
    height: 768,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    challengeMode: true,
    toggleReveal: true,
  },
  {
    name: '05-terrarium-3d-oeufs-substrat-tablette-800x1024.png',
    width: 800,
    height: 1024,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    cameraButton: 'Substrat & œufs',
    expectedCamera: 'oeuf',
    lifecycleButton: '1. Ponte',
  },
  {
    name: '06-terrarium-3d-smartphone-360x800.png',
    width: 360,
    height: 800,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
  },
  {
    name: '07-terrarium-3d-mode-classe-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    classMode: true,
    toggleReveal: true,
  },
  {
    name: '08-jeux-hub-pc-1366x768.png',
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

    if (vp.waitTerrariumWebGL) {
      const fallbackCount = await page.locator('[data-terrarium-mode="fallback-2d"]').count();
      if (fallbackCount > 0) {
        throw new Error(`${vp.name} : le terrarium 3D est tombé en repli 2D (WebGL inactif).`);
      }

      await page.waitForSelector('[data-terrarium-mode="webgl"][data-terrarium-ready="true"]', {
        timeout: 20000,
      });

      if (vp.challengeMode) {
        await page.getByRole('button', { name: /Défi camouflage & Soigneur/i }).click();
      }

      if (vp.cameraButton) {
        await page.getByRole('button', { name: vp.cameraButton, exact: true }).click();
        if (vp.expectedCamera) {
          await page.waitForSelector(
            `[data-terrarium-mode="webgl"][data-terrarium-camera="${vp.expectedCamera}"]`,
            { timeout: 5000 },
          );
        }
      }

      if (vp.lifecycleButton) {
        await page.getByRole('button', { name: vp.lifecycleButton, exact: true }).click();
      }

      if (vp.toggleReveal) {
        await page.getByRole('button', { name: /Mode Camouflage \/ Révélation/i }).click();
        await page.waitForSelector('[data-terrarium-mode="webgl"][data-terrarium-reveal="true"]', {
          timeout: 5000,
        });
      }

      if (vp.triggerMist) {
        await page.getByRole('button', { name: /Brumiser les feuilles/i }).click();
      }

      // Laisse la caméra (~480 ms) + particules de brumisation se stabiliser
      await page.waitForTimeout(750);
      await page.evaluate(
        () =>
          new Promise((resolveRaf) =>
            requestAnimationFrame(() => requestAnimationFrame(resolveRaf)),
          ),
      );
    }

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

    await page.screenshot({ path: resolve(outDir, vp.name), fullPage: true, timeout: 60000 });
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
console.log('Toutes les captures Jalon 7 (8 écrans, Terrarium 3D multi-angles & mode révélation inclus) ont réussi sans erreur ni débordement.');

import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'docs/screenshots/jalon-8');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const SEEDED_STATE = JSON.stringify({
  version: 1,
  state: {
    level: 2,
    settings: {
      ambientSound: false,
      soundEffects: true,
      voiceEnabled: true,
      autoRead: true,
      autoReadCustomized: false,
      reducedMotion: false,
      classMode: false,
      voiceUri: null,
    },
    progress: {
      completedMissions: ['m1-camouflage', 'm3-anatomie', 'm4-cycle-vie'],
      discoveries: ['disc-camouflage-feuille', 'disc-anatomie-phasme', 'disc-cycle-et-mue'],
      labObservations: [
        '3d:phyllium-femelle:tete',
        '3d:phyllium-femelle:thorax',
        '3d:phyllium-femelle:abdomen',
      ],
      badges: [
        'badge-observateur-phyllies',
        'badge-soigneur-vivarium',
        'badge-expert-camouflage',
        'badge-maitre-cycle-vie',
        'badge-naturaliste-accompli',
      ],
      gamesPlayed: {
        'terrarium-3d': 1,
        'g1-cherche-trouve': 1,
        'g10-vrai-faux': 1,
      },
      childFirstName: 'Camille',
    },
  },
});

const VIEWPORTS = [
  {
    name: '01-terrarium-3d-corrige-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/terrarium',
    waitTerrariumWebGL: true,
    cameraButton: 'Vue d’ensemble',
    expectedCamera: 'overview',
  },
  {
    name: '02-carnet-naturaliste-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/carnet',
    seedProgress: true,
  },
  {
    name: '03-badges-carnet-mobile-360x800.png',
    width: 360,
    height: 800,
    path: '/#/carnet',
    seedProgress: true,
  },
  {
    name: '04-diplome-a4-pc-1366x768.png',
    width: 1366,
    height: 768,
    path: '/#/carnet/diplome',
    seedProgress: true,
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

    if (vp.seedProgress) {
      await page.addInitScript((serialized) => {
        window.localStorage.setItem('mission-phyllium:state', serialized);
      }, SEEDED_STATE);
    }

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

    if (vp.waitTerrariumWebGL) {
      const fallbackCount = await page.locator('[data-terrarium-mode="fallback-2d"]').count();
      if (fallbackCount > 0) {
        throw new Error(`${vp.name} : le terrarium 3D est tombé en repli 2D (WebGL inactif).`);
      }

      await page.waitForSelector('[data-terrarium-mode="webgl"][data-terrarium-ready="true"]', {
        timeout: 20000,
      });

      if (vp.cameraButton) {
        await page.getByRole('button', { name: vp.cameraButton, exact: true }).click();
        if (vp.expectedCamera) {
          await page.waitForSelector(
            `[data-terrarium-mode="webgl"][data-terrarium-camera="${vp.expectedCamera}"]`,
            { timeout: 5000 },
          );
        }
      }

      await page.waitForTimeout(700);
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
console.log('Toutes les captures Jalon 8 (4 écrans ciblés : Terrarium corrigé, Carnet, Badges, Diplôme A4) ont réussi sans erreur ni débordement.');

import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(rootDir, 'dist');
const TEAM_ID = 'team_n5l2b5JaR5IPjWuNCMWstfdB';
const PROJECT_NAME = 'mission-phyllium';

const dynamicVercelEnvKey = Object.keys(process.env).find((key) =>
  key.startsWith('vcp_'),
);
const token =
  process.env.VERCEL_TOKEN ||
  (dynamicVercelEnvKey ? process.env[dynamicVercelEnvKey] : undefined);

if (!token) {
  console.error('Jeton Vercel introuvable dans les variables d’environnement.');
  process.exit(1);
}

async function vercelApi(path, init = {}) {
  const sep = path.includes('?') ? '&' : '?';
  const url = `https://api.vercel.com${path}${sep}teamId=${TEAM_ID}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

async function walkFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

// 1. S'assure que le projet existe et qu'aucun verrou SSO ne bloque la prévisualisation publique
let projectCheck = await vercelApi(`/v9/projects/${PROJECT_NAME}`);
if (projectCheck.status === 404) {
  const created = await vercelApi('/v10/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: PROJECT_NAME, framework: null }),
  });
  if (!created.ok) {
    console.error('Création projet Vercel échouée:', created.status, created.json);
    process.exit(1);
  }
  projectCheck = created;
} else if (!projectCheck.ok) {
  console.error('Lecture projet Vercel échouée:', projectCheck.status, projectCheck.json);
  process.exit(1);
}

if (projectCheck.json?.ssoProtection) {
  const patched = await vercelApi(`/v9/projects/${PROJECT_NAME}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ssoProtection: null }),
  });
  if (!patched.ok) {
    console.warn('Avertissement : ssoProtection non modifié:', patched.status);
  }
}

// 2. Prépare et envoie tous les fichiers de dist/
const filePaths = await walkFiles(distDir);
if (filePaths.length === 0) {
  console.error('dist/ est vide : lancez `npm run build` avant de déployer.');
  process.exit(1);
}

const manifestFiles = [];
for (const absPath of filePaths) {
  const data = await readFile(absPath);
  const sha = createHash('sha1').update(data).digest('hex');
  const rel = relative(distDir, absPath).split('\\').join('/');
  manifestFiles.push({ file: rel, sha, size: data.length, data });
}

const UPLOAD_CONCURRENCY = 12;

async function uploadOneWithRetry(item) {
  let lastStatus = 0;
  let lastBody = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const uploadRes = await fetch(`https://api.vercel.com/v2/files?teamId=${TEAM_ID}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/octet-stream',
          'x-vercel-digest': item.sha,
          'Content-Length': String(item.size),
        },
        body: item.data,
      });
      if (uploadRes.ok || uploadRes.status === 409) {
        return;
      }
      lastStatus = uploadRes.status;
      lastBody = await uploadRes.text();
    } catch (err) {
      lastStatus = 0;
      lastBody = err instanceof Error ? err.message : String(err);
    }
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  console.error(`Échec envoi ${item.file}:`, lastStatus, lastBody);
  process.exit(1);
}

const manifestBySha = new Map(manifestFiles.map((item) => [item.sha, item]));

async function createDeployment() {
  return vercelApi('/v13/deployments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: PROJECT_NAME,
      project: PROJECT_NAME,
      target: 'production',
      files: manifestFiles.map(({ file, sha, size }) => ({ file, sha, size })),
      projectSettings: {
        framework: null,
        buildCommand: null,
        outputDirectory: null,
      },
    }),
  });
}

// 3. Tente de créer le déploiement d'abord : Vercel renvoie uniquement les `missing_files` à envoyer
let deployRes = await createDeployment();
if (!deployRes.ok && deployRes.json?.error?.code === 'missing_files') {
  const missingShas = Array.isArray(deployRes.json.error.missing)
    ? deployRes.json.error.missing
    : [];
  const toUpload = missingShas
    .map((sha) => manifestBySha.get(sha))
    .filter(Boolean);
  console.log(
    `Envoi incrémental Vercel : ${toUpload.length} nouveaux fichiers sur ${manifestFiles.length} (${manifestFiles.length - toUpload.length} déjà en cache).`,
  );

  let cursor = 0;
  const workers = Array.from({ length: Math.min(UPLOAD_CONCURRENCY, toUpload.length) }, async () => {
    while (cursor < toUpload.length) {
      const currentIndex = cursor;
      cursor += 1;
      await uploadOneWithRetry(toUpload[currentIndex]);
    }
  });
  await Promise.all(workers);

  deployRes = await createDeployment();
}

if (!deployRes.ok) {
  console.error('Création déploiement Vercel échouée:', deployRes.status, deployRes.json);
  process.exit(1);
}

const deploymentId = deployRes.json.id;
let readyState = deployRes.json.readyState;
let deployData = deployRes.json;

const deadline = Date.now() + 90000;
while (readyState !== 'READY' && Date.now() < deadline) {
  if (readyState === 'ERROR' || readyState === 'CANCELED') {
    console.error('Déploiement en erreur:', readyState, deployData?.errorMessage || '');
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 1500));
  const poll = await vercelApi(`/v13/deployments/${deploymentId}`);
  if (poll.ok) {
    deployData = poll.json;
    readyState = deployData.readyState;
  }
}

if (readyState !== 'READY') {
  console.error('Délai dépassé en attente de READY. État:', readyState);
  process.exit(1);
}

const publicHost = deployData.alias?.[0] ?? deployData.url;
const publicUrl = `https://${publicHost}`;
console.log(`Déploiement READY : ${publicUrl}`);

// 4. Vérification HTTP anonyme de l'URL publique, du manifeste et du Service Worker
// (l'alias `.vercel.app` peut prendre 1 à 4 secondes après READY pour se propager).
for (const checkPath of ['/', '/manifest.webmanifest', '/sw.js']) {
  let ok = false;
  let lastStatus = 0;
  let body = '';
  for (let attempt = 0; attempt < 10; attempt++) {
    const res = await fetch(`${publicUrl}${checkPath}`);
    lastStatus = res.status;
    body = await res.text();
    if (res.ok) {
      ok = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (!ok) {
    console.error(`Vérification HTTP échouée sur ${publicUrl}${checkPath} : ${lastStatus}`);
    process.exit(1);
  }
  if (checkPath === '/' && !body.includes('Mission Phyllium')) {
    console.error('La page racine ne contient pas Mission Phyllium (possible mur de connexion).');
    process.exit(1);
  }
  console.log(`GET ${checkPath} -> ${lastStatus} (${body.length} octets)`);
}

import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { createServer } from 'vite';

const execFileAsync = promisify(execFile);

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'public/media/audio');
const cachePath = resolve(rootDir, 'scripts/.audio-cache.json');
const batchScriptPath = resolve(rootDir, 'scripts/edge-tts-batch.py');
const manifestTmpPath = '/tmp/mission-phyllium-audio-batch.json';

/** Voix française naturelle unique sur l'ensemble de l'application (aucune bascule hétérogène). */
const SINGLE_VOICE = 'fr-FR-VivienneMultilingualNeural';
const SPEECH_RATE = '-4%';
const MP3_MIN_BYTES = 800;
const FORCE = process.argv.includes('--force');

async function detectLame() {
  try {
    await execFileAsync('lame', ['--version'], { timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

async function isValidMp3(filePath) {
  try {
    const info = await stat(filePath);
    if (info.size < MP3_MIN_BYTES) return false;
    const head = (await readFile(filePath)).subarray(0, 3);
    const hasId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
    const hasSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
    return hasId3 || hasSync;
  } catch {
    return false;
  }
}

async function loadCache() {
  try {
    return JSON.parse(await readFile(cachePath, 'utf-8'));
  } catch {
    return {};
  }
}

async function saveCache(cache) {
  await writeFile(cachePath, JSON.stringify(cache, null, 2) + '\n', 'utf-8');
}

async function loadSpeechCatalogFromSrc() {
  const vite = await createServer({
    root: rootDir,
    configFile: false,
    logLevel: 'silent',
    resolve: {
      alias: {
        '@': resolve(rootDir, 'src'),
      },
    },
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const mod = await vite.ssrLoadModule('/src/content/speechCatalog.ts');
    return mod.ALL_SPEECH_CLIPS;
  } finally {
    await vite.close();
  }
}

async function runBatchPython(items, useLame, onDoneItem) {
  await writeFile(
    manifestTmpPath,
    JSON.stringify({
      voice: SINGLE_VOICE,
      rate: SPEECH_RATE,
      useLame,
      concurrency: 6,
      items,
    }),
    'utf-8',
  );

  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn('python3', [batchScriptPath, manifestTmpPath], {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const rl = readline.createInterface({ input: child.stdout });
    const stderrChunks = [];

    rl.on('line', (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      try {
        const msg = JSON.parse(trimmed);
        if (msg.ok && msg.file) {
          onDoneItem(msg.file);
        }
      } catch {
        console.log(trimmed);
      }
    });

    child.stderr.on('data', (chunk) => {
      stderrChunks.push(chunk.toString());
    });

    child.on('error', rejectPromise);
    child.on('close', (code) => {
      rl.close();
      if (code === 0) {
        resolvePromise();
      } else {
        const errOut = stderrChunks.join('').trim();
        rejectPromise(new Error(`edge-tts-batch.py terminé avec le code ${code}: ${errOut}`));
      }
    });
  });
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const hasLame = await detectLame();
  const audioProfile = hasLame ? 'mono-24khz-32k' : 'raw-48k';

  const clips = await loadSpeechCatalogFromSrc();
  if (!Array.isArray(clips) || clips.length === 0) {
    throw new Error('ALL_SPEECH_CLIPS est vide.');
  }

  const cache = await loadCache();
  const referencedFiles = new Set(clips.map((c) => c.file));

  // Nettoyer uniquement les anciens fichiers clip-*.mp3 devenus orphelins (jamais les fichiers nommés)
  const existingFiles = await readdir(outDir);
  for (const name of existingFiles) {
    if (/^clip-[0-9a-f]+\.mp3$/.test(name) && !referencedFiles.has(name)) {
      await rm(resolve(outDir, name), { force: true });
    }
  }
  for (const cachedName of Object.keys(cache)) {
    if (!referencedFiles.has(cachedName)) {
      delete cache[cachedName];
    }
  }

  const todo = [];
  const hashByFile = new Map();
  let skipped = 0;

  for (const clip of clips) {
    const hash = createHash('sha256')
      .update(`${SINGLE_VOICE}|${SPEECH_RATE}|${audioProfile}|${clip.normalizedText}`)
      .digest('hex')
      .slice(0, 16);
    hashByFile.set(clip.file, hash);

    const outPath = resolve(outDir, clip.file);
    const cachedOk = !FORCE && cache[clip.file] === hash && (await isValidMp3(outPath));
    if (cachedOk) {
      skipped += 1;
    } else {
      todo.push({ file: clip.file, text: clip.text, outPath });
    }
  }

  let generated = 0;
  let dirtyCount = 0;
  let flushChain = Promise.resolve();

  if (todo.length > 0) {
    console.log(
      `Génération de ${todo.length} clips MP3 (${skipped} déjà à jour) [${SINGLE_VOICE}, ${audioProfile}]...`,
    );
    try {
      await runBatchPython(todo, hasLame, (fileName) => {
        const h = hashByFile.get(fileName);
        if (h) cache[fileName] = h;
        generated += 1;
        dirtyCount += 1;
        if (generated <= 10 || generated % 50 === 0 || generated === todo.length) {
          console.log(`[${generated}/${todo.length}] + ${fileName}`);
        }
        if (dirtyCount >= 25) {
          dirtyCount = 0;
          const snapshot = { ...cache };
          flushChain = flushChain.then(() => saveCache(snapshot));
        }
      });
    } finally {
      await flushChain;
      await saveCache(cache);
      await rm(manifestTmpPath, { force: true }).catch(() => undefined);
    }
  }

  let totalBytes = 0;
  for (const clip of clips) {
    const info = await stat(resolve(outDir, clip.file));
    totalBytes += info.size;
  }

  console.log(
    `Audio terminé : ${clips.length} fichiers (${generated} générés, ${skipped} déjà à jour), total ${(totalBytes / 1024).toFixed(1)} Ko [${SINGLE_VOICE}, ${audioProfile}].`,
  );
}

main().catch((err) => {
  console.error('Échec génération audio :', err);
  process.exit(1);
});

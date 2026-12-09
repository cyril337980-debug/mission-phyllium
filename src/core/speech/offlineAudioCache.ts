import { ALL_SPEECH_CLIPS } from '@/content/speechCatalog';

export const OFFLINE_AUDIO_CACHE_NAME = 'mission-phyllium-audio-clips-v1';

export interface OfflineAudioProgress {
  done: number;
  total: number;
}

export function isCacheApiAvailable(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

/**
 * Télécharge en lots légers tous les clips `clip-*.mp3` dans le cache dédié Workbox
 * (`mission-phyllium-audio-clips-v1`) afin d'assurer une utilisation 100 % hors-ligne
 * sans Wi-Fi en salle de classe.
 */
export async function prefetchAllAudioClips(
  onProgress?: (progress: OfflineAudioProgress) => void,
): Promise<OfflineAudioProgress> {
  if (!isCacheApiAvailable()) {
    return { done: 0, total: 0 };
  }

  const clipFiles = ALL_SPEECH_CLIPS.filter((c) => /^clip-[0-9a-f]+\.mp3$/i.test(c.file)).map(
    (c) => c.file,
  );
  const total = clipFiles.length;
  if (total === 0) {
    onProgress?.({ done: 0, total: 0 });
    return { done: 0, total: 0 };
  }

  const cache = await window.caches.open(OFFLINE_AUDIO_CACHE_NAME);
  const missingUrls: string[] = [];
  let done = 0;

  for (const file of clipFiles) {
    const url = new URL(`./media/audio/${file}`, window.location.href).href;
    const hit = await cache.match(url);
    if (hit) {
      done += 1;
    } else {
      missingUrls.push(url);
    }
  }

  onProgress?.({ done, total });

  const BATCH_SIZE = 8;
  for (let i = 0; i < missingUrls.length; i += BATCH_SIZE) {
    const batch = missingUrls.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const response = await fetch(url);
          if (response.ok) {
            await cache.put(url, response.clone());
          }
        } catch {
          // Réessayera automatiquement à la prochaine demande ou écoute
        } finally {
          done += 1;
        }
      }),
    );
    onProgress?.({ done, total });
  }

  return { done, total };
}

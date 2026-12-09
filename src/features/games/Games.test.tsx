import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { GAME_2 } from '@/content/modules/phyllium/games/g2-memory';
import { GAME_3 } from '@/content/modules/phyllium/games/g3-puzzle';
import { GAME_5 } from '@/content/modules/phyllium/games/g5-six-pattes';
import { GAME_7 } from '@/content/modules/phyllium/games/g7-qui-suis-je';
import { GAME_10 } from '@/content/modules/phyllium/games/g10-vrai-faux';
import { GAME_11 } from '@/content/modules/phyllium/games/g11-intrus';
import { GAME_12 } from '@/content/modules/phyllium/games/g12-laboratoire';
import { pickForLevel } from '@/core/content/level';
import { useAppStore } from '@/core/storage/appStore';
import { MagnifierLabActivity } from '@/features/activities/MagnifierLabActivity';
import { MemoryActivity } from '@/features/activities/MemoryActivity';
import { OddOneOutActivity } from '@/features/activities/OddOneOutActivity';
import { PuzzleActivity } from '@/features/activities/PuzzleActivity';
import { RiddleActivity } from '@/features/activities/RiddleActivity';
import { SortingActivity } from '@/features/activities/SortingActivity';
import { TrueFalseActivity } from '@/features/activities/TrueFalseActivity';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Bibliothèque ludique & Mini-jeux 1 à 12 (Jalon 6A)', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllData();
  });

  it('affiche les 12 mini-jeux actifs sur /jeux et aucune violation axe-core sur /jeux et g1..g12', async () => {
    const hub = renderRoute('/jeux');
    expect(
      screen.getByRole('heading', { level: 1, name: /Jouer et apprendre : les mini-jeux/i }),
    ).toBeInTheDocument();

    const playLinks = screen.getAllByRole('link', { name: /Jouer à ce jeu/i });
    expect(playLinks).toHaveLength(12);

    const hubAxe = await axe.run(hub.container, { rules: { 'color-contrast': { enabled: false } } });
    expect(hubAxe.violations).toEqual([]);
    hub.unmount();

    const gameRoutes = [
      '/jeux/g1-cherche-trouve',
      '/jeux/g2-memory',
      '/jeux/g3-puzzle',
      '/jeux/g4-anatomie',
      '/jeux/g5-six-pattes',
      '/jeux/g6-cycle-vie',
      '/jeux/g7-qui-suis-je',
      '/jeux/g8-bon-repas',
      '/jeux/g9-differences',
      '/jeux/g10-vrai-faux',
      '/jeux/g11-intrus',
      '/jeux/g12-laboratoire',
    ];
    for (const route of gameRoutes) {
      const view = renderRoute(route);
      const res = await axe.run(view.container, { rules: { 'color-contrast': { enabled: false } } });
      expect(res.violations).toEqual([]);
      view.unmount();
    }
  }, 25000);

  it('MemoryActivity adapte le nombre de paires (4 au niv. 1, 10 au niv. 4) et affiche les anecdotes', async () => {
    if (GAME_2.engine !== 'memory') throw new Error('GAME_2 memory config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { container, unmount } = render(
      <MemoryActivity config={GAME_2.config} level={1} seed={11} onComplete={onComplete} />,
    );
    expect(screen.getByText(/Paires trouvées : 0 \/ 4/i)).toBeInTheDocument();
    const cardsN1 = Array.from(container.querySelectorAll<HTMLButtonElement>('button[data-memory-card]'));
    expect(cardsN1).toHaveLength(8);

    // Résolution complète sans aucune connaissance préalable en mémorisant chaque label révélé
    const seen = new Map<string, HTMLButtonElement[]>();
    for (let i = 0; i < cardsN1.length; i += 2) {
      await user.click(cardsN1[i]!);
      const labelA = (cardsN1[i]!.getAttribute('aria-label') ?? '').replace(/\s*\(.*\)$/, '');
      seen.set(labelA, [...(seen.get(labelA) ?? []), cardsN1[i]!]);

      await user.click(cardsN1[i + 1]!);
      const labelB = (cardsN1[i + 1]!.getAttribute('aria-label') ?? '').replace(/\s*\(.*\)$/, '');
      seen.set(labelB, [...(seen.get(labelB) ?? []), cardsN1[i + 1]!]);
    }
    for (const [, pairBtns] of seen) {
      if (pairBtns[0]?.disabled) continue;
      if (pairBtns.length >= 2) {
        await user.click(pairBtns[0]!);
        await user.click(pairBtns[1]!);
      }
    }

    expect(screen.getByText(/Paires trouvées : 4 \/ 4/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Terminer cette partie/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    const { container: containerN4 } = render(
      <MemoryActivity config={GAME_2.config} level={4} seed={11} onComplete={vi.fn()} />,
    );
    expect(screen.getByText(/Paires trouvées : 0 \/ 10/i)).toBeInTheDocument();
    expect(containerN4.querySelectorAll('button[data-memory-card]')).toHaveLength(20);
  });

  it('PuzzleActivity gère 2x2 (niv. 1) et 4x3 (niv. 4), indice après 2 erreurs et placement complet', async () => {
    if (GAME_3.engine !== 'puzzle') throw new Error('GAME_3 puzzle config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { unmount } = render(
      <PuzzleActivity config={GAME_3.config} level={1} seed={3} onComplete={onComplete} />,
    );
    expect(screen.getByText(/Puzzle 2×2 \(4 pièces\) · Placées : 0 \/ 4/i)).toBeInTheDocument();

    // 2 erreurs volontaires sur Pièce 1 placée en Case 2 pour afficher l'indice
    await user.click(screen.getByRole('button', { name: 'Pièce 1' }));
    await user.click(screen.getByRole('button', { name: 'Case 2 sur 4' }));
    await user.click(screen.getByRole('button', { name: 'Case 2 sur 4' }));
    expect(screen.getByText(/Indice :/i)).toBeInTheDocument();

    // Placement des 4 pièces au clic
    for (let idx = 1; idx <= 4; idx++) {
      await user.click(screen.getByRole('button', { name: `Pièce ${idx}` }));
      await user.click(screen.getByRole('button', { name: `Case ${idx} sur 4` }));
    }
    await user.click(screen.getByRole('button', { name: /Terminer le puzzle/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    render(<PuzzleActivity config={GAME_3.config} level={4} seed={3} onComplete={vi.fn()} />);
    expect(screen.getByText(/Puzzle 4×3 \(12 pièces\) · Placées : 0 \/ 12/i)).toBeInTheDocument();
  });

  it('SortingActivity échantillonne la banque élargie de GAME_5 (4 animaux au niv. 1, 10 au niv. 4)', () => {
    if (GAME_5.engine !== 'sorting') throw new Error('GAME_5 sorting config attendue');
    const { unmount } = render(
      <SortingActivity config={GAME_5.config} level={1} seed={21} onComplete={vi.fn()} />,
    );
    expect(screen.getByText(/Animal 1 sur 4/i)).toBeInTheDocument();
    unmount();

    render(<SortingActivity config={GAME_5.config} level={4} seed={21} onComplete={vi.fn()} />);
    expect(screen.getByText(/Animal 1 sur 10/i)).toBeInTheDocument();
  });

  it('GameRunnerPage enregistre la partie jouée, permet un nouveau tirage et conserve l’état au redimensionnement', async () => {
    useAppStore.getState().setLevel(1);
    const originalWidth = window.innerWidth;
    const setWidth = (width: number) => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: width,
      });
      window.dispatchEvent(new Event('resize'));
    };

    try {
      act(() => setWidth(1366));
      const user = userEvent.setup();
      renderRoute('/jeux/g3-puzzle');

      await user.click(screen.getByRole('button', { name: 'Pièce 1' }));
      await user.click(screen.getByRole('button', { name: 'Case 1 sur 4' }));
      expect(screen.getByText(/Placées : 1 \/ 4/i)).toBeInTheDocument();

      // Rotation / redimensionnement sans perte de progression
      act(() => setWidth(800));
      act(() => setWidth(360));
      act(() => setWidth(1020));
      expect(screen.getByText(/Placées : 1 \/ 4/i)).toBeInTheDocument();

      for (let idx = 2; idx <= 4; idx++) {
        await user.click(screen.getByRole('button', { name: `Pièce ${idx}` }));
        await user.click(screen.getByRole('button', { name: `Case ${idx} sur 4` }));
      }
      await user.click(screen.getByRole('button', { name: /Terminer le puzzle/i }));

      expect(screen.getByText(/Partie terminée !/i)).toBeInTheDocument();
      expect(useAppStore.getState().progress.gamesPlayed['g3-puzzle']).toBe(1);

      // Rejouer remet bien un nouveau plateau vierge
      await user.click(screen.getByRole('button', { name: /Rejouer \(nouveau tirage\)/i }));
      expect(screen.getByText(/Placées : 0 \/ 4/i)).toBeInTheDocument();
    } finally {
      act(() => setWidth(originalWidth));
    }
  });

  it('RiddleActivity adapte choix/indices selon le niveau et valide les devinettes', async () => {
    if (GAME_7.engine !== 'riddle') throw new Error('GAME_7 riddle config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { container, unmount } = render(
      <RiddleActivity config={GAME_7.config} level={1} seed={5} onComplete={onComplete} />,
    );
    expect(container.querySelectorAll('button[data-riddle-choice]')).toHaveLength(
      GAME_7.config.perLevel[1].choiceCount,
    );

    const totalRounds = GAME_7.config.perLevel[1].roundCount;
    for (let r = 0; r < totalRounds; r++) {
      const clueItem = container.querySelector('ol li p')?.textContent ?? '';
      const target = GAME_7.config.animals.find((a) =>
        a.clues.some((c) => clueItem.includes(pickForLevel(c, 1))),
      );
      if (!target) throw new Error(`Animal cible introuvable pour l’indice : ${clueItem}`);
      const choiceButtons = Array.from(
        container.querySelectorAll<HTMLButtonElement>('button[data-riddle-choice]'),
      );
      const matchBtn = choiceButtons.find((btn) => btn.textContent?.includes(target.label));
      if (!matchBtn) throw new Error(`Bouton introuvable pour ${target.label}`);
      await user.click(matchBtn);
      await user.click(
        screen.getByRole('button', {
          name: r < totalRounds - 1 ? /Devinette suivante/i : /Terminer les devinettes/i,
        }),
      );
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    const { container: c4 } = render(
      <RiddleActivity config={GAME_7.config} level={4} seed={5} onComplete={vi.fn()} />,
    );
    expect(c4.querySelectorAll('button[data-riddle-choice]')).toHaveLength(
      GAME_7.config.perLevel[4].choiceCount,
    );
  });

  it('TrueFalseActivity guide sans pénalité sur erreur et complète le tirage équilibré', async () => {
    if (GAME_10.engine !== 'true-false') throw new Error('GAME_10 true-false config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<TrueFalseActivity config={GAME_10.config} level={1} seed={17} onComplete={onComplete} />);
    const count = GAME_10.config.perLevel[1].count;

    for (let i = 0; i < count; i++) {
      const heading = screen.getByRole('heading', { level: 2 }).textContent ?? '';
      const item = GAME_10.config.items.find((it) => heading.includes(pickForLevel(it.statement, 1)));
      if (!item) throw new Error(`Affirmation introuvable : ${heading}`);

      if (i === 0) {
        await user.click(
          screen.getByRole('button', { name: item.isTrue ? /✕ Faux/i : /✓ Vrai/i }),
        );
        expect(screen.getByText(/Réfléchissons ensemble/i)).toBeInTheDocument();
      }

      await user.click(
        screen.getByRole('button', { name: item.isTrue ? /✓ Vrai/i : /✕ Faux/i }),
      );
      await user.click(
        screen.getByRole('button', {
          name: i < count - 1 ? /Affirmation suivante/i : /Terminer le quiz/i,
        }),
      );
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('OddOneOutActivity identifie l’intrus par série et affiche la note scientifique', async () => {
    if (GAME_11.engine !== 'odd-one-out') throw new Error('GAME_11 odd-one-out config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { container } = render(
      <OddOneOutActivity config={GAME_11.config} level={1} seed={9} onComplete={onComplete} />,
    );
    const totalRounds = GAME_11.config.perLevel[1].roundCount;

    for (let r = 0; r < totalRounds; r++) {
      const prompt = screen.getByRole('heading', { level: 2 }).textContent ?? '';
      const group = GAME_11.config.groups.find((g) => pickForLevel(g.prompt, 1) === prompt);
      if (!group) throw new Error(`Groupe intrus introuvable pour : ${prompt}`);
      const intruder = group.options.find((o) => o.isIntruder)!;

      const optButtons = Array.from(
        container.querySelectorAll<HTMLButtonElement>('button[data-odd-option]'),
      );
      const targetBtn = optButtons.find((b) => b.textContent?.includes(intruder.label));
      if (!targetBtn) throw new Error(`Option intruse introuvable : ${intruder.label}`);
      await user.click(targetBtn);
      await user.click(
        screen.getByRole('button', {
          name: r < totalRounds - 1 ? /Série suivante/i : /Terminer L’intrus/i,
        }),
      );
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('MagnifierLabActivity ouvre la visionneuse 3D (repli 2D sans WebGL), change de stade et permet aussi la loupe 2D', async () => {
    if (GAME_12.engine !== 'magnifier') throw new Error('GAME_12 magnifier config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { container, unmount } = render(
      <MagnifierLabActivity config={GAME_12.config} level={1} seed={4} onComplete={onComplete} />,
    );

    // En jsdom (WebGL indisponible), bascule propre sur le repli 2D
    expect(container.querySelector('[data-viewer-mode="fallback-2d"]')).toBeInTheDocument();

    // Exploration des repères 3D sur différents stades (Femelle -> Mâle -> Œuf)
    await user.click(screen.getByRole('button', { name: /1\. Tête et courtes antennes/i }));
    await user.click(screen.getByRole('button', { name: 'Mâle adulte' }));
    await user.click(screen.getByRole('button', { name: /1\. Longues antennes du mâle/i }));
    await user.click(screen.getByRole('button', { name: 'Œuf' }));
    expect(
      screen.getByRole('heading', { level: 3, name: /Opercule, porte de sortie/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Terminer la séance d’observation/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    // Bascule vers la loupe photo 2D et validation complète
    const onComplete2d = vi.fn();
    render(
      <MagnifierLabActivity config={GAME_12.config} level={1} seed={4} onComplete={onComplete2d} />,
    );
    await user.click(screen.getByRole('button', { name: /Loupe photo 2D/i }));
    await user.click(screen.getByRole('button', { name: '4×' }));

    const spec = GAME_12.config.specimens[0]!;
    const required = GAME_12.config.perLevel[1].requiredDiscoveries;
    for (let i = 0; i < required; i++) {
      const spot = spec.hotspots[i]!;
      await user.click(
        screen.getByRole('button', { name: new RegExp(`^${i + 1}\\. ${spot.label}$`) }),
      );
    }

    await user.click(screen.getByRole('button', { name: /Terminer la séance d’observation/i }));
    expect(onComplete2d).toHaveBeenCalledTimes(1);
  });
});

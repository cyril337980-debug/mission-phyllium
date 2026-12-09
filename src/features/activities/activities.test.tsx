import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MISSION_1 } from '@/content/modules/phyllium/missions/m1';
import { MISSION_2 } from '@/content/modules/phyllium/missions/m2';
import { MISSION_3 } from '@/content/modules/phyllium/missions/m3';
import { MISSION_4 } from '@/content/modules/phyllium/missions/m4';
import { MISSION_5 } from '@/content/modules/phyllium/missions/m5';
import { MISSION_6 } from '@/content/modules/phyllium/missions/m6';
import { MISSION_7 } from '@/content/modules/phyllium/missions/m7';
import { MISSION_8 } from '@/content/modules/phyllium/missions/m8';
import { CamouflageExplorer } from './CamouflageExplorer';
import { ChoiceActivity } from './ChoiceActivity';
import { CompareActivity } from './CompareActivity';
import { DragToTargetActivity } from './DragToTargetActivity';
import { HiddenObjectActivity } from './HiddenObjectActivity';
import { ScenarioActivity } from './ScenarioActivity';
import { SequenceActivity } from './SequenceActivity';
import { SexComparisonExplorer } from './SexComparisonExplorer';
import { SortingActivity } from './SortingActivity';

describe('Moteurs d’activités (Jalon 3 & Jalon 4)', () => {
  it('HiddenObjectActivity adapte le nombre de scènes/phasmes et termine proprement', async () => {
    if (MISSION_1.engine !== 'hidden-object') throw new Error('M1 config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { unmount } = render(
      <HiddenObjectActivity config={MISSION_1.config} level={1} seed={12} onComplete={onComplete} />,
    );

    // Niveau 1 : 2 scènes × 1 phasme
    expect(screen.getByText(/Scène 1 sur 2/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Phasme feuille camouflé/i }));
    await user.click(screen.getByRole('button', { name: /Scène suivante/i }));
    await user.click(screen.getByRole('button', { name: /Phasme feuille camouflé/i }));
    await user.click(screen.getByRole('button', { name: /Valider ma découverte/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    // Niveau 4 : 3 scènes × 3 phasmes
    render(
      <HiddenObjectActivity config={MISSION_1.config} level={4} seed={12} onComplete={vi.fn()} />,
    );
    expect(screen.getByText(/Scène 1 sur 3/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Phasme feuille camouflé/i })).toHaveLength(3);
  });

  it('SortingActivity adapte les indices et trie les animaux avec réessai illimité', async () => {
    if (MISSION_2.engine !== 'sorting') throw new Error('M2 config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    // Niveau 1 : 3 animaux avec indices visibles
    render(
      <SortingActivity config={MISSION_2.config} level={1} seed={5} onComplete={onComplete} />,
    );
    expect(screen.getByText(/Animal 1 sur 3/i)).toBeInTheDocument();

    for (let i = 0; i < 3; i++) {
      const heading = screen.getByRole('heading', { level: 2 }).textContent ?? '';
      const isInsect = !/escargot/i.test(heading);
      if (i === 0) {
        // 2 erreurs volontaires pour vérifier l'apparition de l'indice doux
        const wrongBtn = screen.getByRole('button', {
          name: isInsect ? /Ce n'est pas un insecte/i : /C'est un insecte/i,
        });
        await user.click(wrongBtn);
        await user.click(wrongBtn);
        expect(screen.getByText(/Indice :/i)).toBeInTheDocument();
      }
      const rightBtn = screen.getByRole('button', {
        name: isInsect ? /C'est un insecte/i : /Ce n'est pas un insecte/i,
      });
      await user.click(rightBtn);
      const nextName = i < 2 ? /Animal suivant/i : /Terminer le tri/i;
      await user.click(screen.getByRole('button', { name: nextName }));
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('DragToTargetActivity adapte le nombre de parties entre Niveau 1 (3) et Niveau 4 (7)', async () => {
    if (MISSION_3.engine !== 'anatomy') throw new Error('M3 config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { unmount } = render(
      <DragToTargetActivity config={MISSION_3.config} level={1} seed={3} onComplete={onComplete} />,
    );

    expect(screen.getByText(/Placés : 0 \/ 3/i)).toBeInTheDocument();
    for (const partId of MISSION_3.config.perLevel[1].partIds) {
      const part = MISSION_3.config.parts.find((p) => p.id === partId)!;
      await user.click(screen.getByRole('button', { name: part.label }));
      await user.click(
        screen.getByRole('button', { name: new RegExp(`Zone cible : ${part.shortHint}`, 'i') }),
      );
    }
    await user.click(screen.getByRole('button', { name: /Valider mon schéma/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    render(
      <DragToTargetActivity config={MISSION_3.config} level={4} seed={3} onComplete={vi.fn()} />,
    );
    expect(screen.getByText(/Placés : 0 \/ 7/i)).toBeInTheDocument();
  });

  it('SequenceActivity gère le Niveau 1 (3 étapes) et la question sur la mue au Niveau 4', async () => {
    if (MISSION_4.engine !== 'life-cycle') throw new Error('M4 config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(
      <SequenceActivity config={MISSION_4.config} level={4} seed={9} onComplete={onComplete} />,
    );

    const stageIds = MISSION_4.config.perLevel[4].stageIds;
    expect(stageIds).toHaveLength(5);

    for (let idx = 0; idx < stageIds.length; idx++) {
      const stage = MISSION_4.config.stages.find((s) => s.id === stageIds[idx])!;
      const label = stage.title.replace(/^\d+\.\s*/, '');
      await user.click(screen.getByRole('button', { name: label }));
      await user.click(screen.getByRole('button', { name: `Placer la carte choisie en étape ${idx + 1}` }));
    }

    await user.click(screen.getByRole('button', { name: /Vérifier mon ordre/i }));
    // Au niveau 4, la question sur l'exosquelette apparaît avant validation finale
    expect(screen.getByText(/Question de jeune entomologiste/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /squelette externe \(exosquelette\)/i }));
    await user.click(screen.getByRole('button', { name: /Valider mon cycle de vie/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('ChoiceActivity (Mission 5) adapte les manches/options, affiche un indice après 2 erreurs et précise l’espèce', async () => {
    if (MISSION_5.engine !== 'choice') throw new Error('M5 config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { unmount } = render(
      <ChoiceActivity config={MISSION_5.config} level={1} seed={7} onComplete={onComplete} />,
    );
    expect(screen.getByText(/Observation 1 sur 2/i)).toBeInTheDocument();

    // 2 clics sur le mauvais choix pour tester l'indice doux
    const wrongBtn = screen.getByRole('button', { name: /Des galets/i });
    await user.click(wrongBtn);
    await user.click(wrongBtn);
    expect(screen.getByText(/Indice :/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Feuilles de ronce/i }));
    expect(screen.getByText(/À retenir :/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Étape suivante/i }));

    await user.click(screen.getByRole('button', { name: /Feuilles de chêne/i }));
    await user.click(screen.getByRole('button', { name: /Terminer l’observation/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    // Niveau 4 : 4 manches et 4 options à la première manche
    const { container } = render(
      <ChoiceActivity config={MISSION_5.config} level={4} seed={7} onComplete={vi.fn()} />,
    );
    expect(screen.getByText(/Observation 1 sur 4/i)).toBeInTheDocument();
    expect(container.querySelectorAll('button[data-choice-btn="true"]')).toHaveLength(4);
  });

  it('CamouflageExplorer & ChoiceActivity (Mission 6) simulent le vent et superposent le phasme camouflé', async () => {
    if (MISSION_6.engine !== 'choice' || !MISSION_6.config.explorer) {
      throw new Error('M6 config attendue');
    }
    const user = userEvent.setup();
    const onStartGame = vi.fn();

    const { unmount } = render(
      <CamouflageExplorer config={MISSION_6.config.explorer} level={3} onStartGame={onStartGame} />,
    );
    expect(screen.getByText(/1\/4 observés/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Simuler un coup de vent/i }));
    expect(screen.getByRole('button', { name: /Arrêter la brise/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Imiter le vent dans les feuilles/i }));
    expect(screen.getByText(/2\/4 observés/i)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Tester les cachettes/i })[0]!);
    expect(onStartGame).toHaveBeenCalledTimes(1);
    unmount();

    const onComplete = vi.fn();
    render(<ChoiceActivity config={MISSION_6.config} level={1} seed={4} onComplete={onComplete} />);
    await user.click(screen.getByRole('button', { name: /Rameau de ronce vert/i }));
    await user.click(screen.getByRole('button', { name: /Étape suivante/i }));
    await user.click(screen.getByRole('button', { name: /Feuilles de chêne vertes/i }));
    await user.click(screen.getByRole('button', { name: /Terminer l’observation/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('SexComparisonExplorer & CompareActivity (Mission 7) comparent mâle et femelle selon le niveau', async () => {
    if (MISSION_7.engine !== 'compare') throw new Error('M7 config attendue');
    const user = userEvent.setup();
    const onStartGame = vi.fn();

    const { unmount } = render(
      <SexComparisonExplorer config={MISSION_7.config} level={4} onStartGame={onStartGame} />,
    );
    expect(screen.getByText(/1\/4 critères vus/i)).toBeInTheDocument();
    expect(screen.getByText(/varie fortement selon les espèces/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Les antennes/i }));
    expect(screen.getByText(/2\/4 critères vus/i)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Jouer aux différences/i })[0]!);
    expect(onStartGame).toHaveBeenCalledTimes(1);
    unmount();

    const onComplete = vi.fn();
    render(<CompareActivity config={MISSION_7.config} level={1} onComplete={onComplete} />);
    expect(screen.getByText(/Défi d’observation 1 sur 3/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /La femelle/i }));
    await user.click(screen.getByRole('button', { name: /Question suivante/i }));
    await user.click(screen.getByRole('button', { name: /Le mâle/i }));
    await user.click(screen.getByRole('button', { name: /Question suivante/i }));
    await user.click(screen.getByRole('button', { name: /Le mâle/i }));
    await user.click(screen.getByRole('button', { name: /Valider mes observations/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('ScenarioActivity (Mission 8) adapte les situations (3 au niv. 1, 6 au niv. 4 incluant non-relâcher)', async () => {
    if (MISSION_8.engine !== 'scenario') throw new Error('M8 config attendue');
    const user = userEvent.setup();
    const onComplete = vi.fn();

    const { unmount } = render(
      <ScenarioActivity config={MISSION_8.config} level={1} seed={2} onComplete={onComplete} />,
    );
    expect(screen.getByText(/Situation 1 sur 3/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /observe avec les yeux/i }));
    expect(screen.getByText(/Geste de protecteur/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Situation suivante/i }));

    await user.click(screen.getByRole('button', { name: /autorisation à l’adulte/i }));
    await user.click(screen.getByRole('button', { name: /Situation suivante/i }));

    await user.click(screen.getByRole('button', { name: /remettre doucement dehors/i }));
    await user.click(screen.getByRole('button', { name: /Terminer les situations/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    render(<ScenarioActivity config={MISSION_8.config} level={4} seed={2} onComplete={vi.fn()} />);
    expect(screen.getByText(/Situation 1 sur 6/i)).toBeInTheDocument();
  });
});

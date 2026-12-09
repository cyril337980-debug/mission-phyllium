import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { useAppStore } from '@/core/storage/appStore';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Parcours Missions 1 à 8', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllData();
  });

  it('permet de lancer et terminer la Mission 2 au niveau 1 et enregistre la découverte dans le carnet', async () => {
    useAppStore.getState().setLevel(1);
    const user = userEvent.setup();
    renderRoute('/missions');

    expect(
      screen.getByRole('heading', { level: 1, name: /Commencer l'aventure : les missions/i }),
    ).toBeInTheDocument();

    const missionLinks = screen.getAllByRole('link', { name: /Commencer cette mission/i });
    expect(missionLinks).toHaveLength(8);
    await user.click(missionLinks[1]!); // Mission 2

    expect(
      screen.getByRole('heading', { level: 1, name: /Est-ce vraiment un insecte \?/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Commencer l'observation/i }));

    for (let i = 0; i < 3; i++) {
      const animalName = screen.getByRole('heading', { level: 2 }).textContent ?? '';
      const isInsect = !/escargot/i.test(animalName);
      await user.click(
        screen.getByRole('button', {
          name: isInsect ? /C'est un insecte/i : /Ce n'est pas un insecte/i,
        }),
      );
      await user.click(
        screen.getByRole('button', { name: i < 2 ? /Animal suivant/i : /Terminer le tri/i }),
      );
    }

    expect(screen.getByText(/Mission 2 accomplie !/i)).toBeInTheDocument();
    expect(useAppStore.getState().progress.completedMissions).toContain('m2-insecte');
    expect(useAppStore.getState().progress.discoveries).toContain('disc-regle-six-pattes');

    // Vérifie que Mon carnet de naturaliste affiche la découverte enregistrée
    await user.click(screen.getAllByRole('link', { name: /Mon carnet de naturaliste/i })[0]!);
    expect(screen.getByText(/La règle des 6 pattes/i)).toBeInTheDocument();
  });

  it('permet d’accomplir la Mission 5 (alimentation) et d’enregistrer sa découverte dans le carnet', async () => {
    useAppStore.getState().setLevel(1);
    const user = userEvent.setup();
    renderRoute('/missions/m5-alimentation');

    expect(
      screen.getByRole('heading', { level: 1, name: /Que mange le phasme \?/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Mission 5 \/ 8/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Commencer l'observation/i }));
    await user.click(screen.getByRole('button', { name: /Feuilles de ronce/i }));
    await user.click(screen.getByRole('button', { name: /Étape suivante/i }));
    await user.click(screen.getByRole('button', { name: /Feuilles de chêne/i }));
    await user.click(screen.getByRole('button', { name: /Terminer l’observation/i }));

    expect(screen.getByText(/Mission 5 accomplie !/i)).toBeInTheDocument();
    expect(useAppStore.getState().progress.completedMissions).toContain('m5-alimentation');
    expect(useAppStore.getState().progress.discoveries).toContain('disc-regime-herbivore');

    await user.click(screen.getAllByRole('link', { name: /Mon carnet de naturaliste/i })[0]!);
    expect(screen.getByText(/Un insecte herbivore/i)).toBeInTheDocument();
  });

  it('conserve l’état de la mission lors d’un changement de format desktop ↔ tablette ↔ smartphone', async () => {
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
      const first = renderRoute('/missions/m3-anatomie');

      await user.click(screen.getByRole('button', { name: /Commencer l'observation/i }));
      await user.click(screen.getByRole('button', { name: /Reconstruire le phasme/i }));
      expect(screen.getByText(/Jeu de reconstruction/i)).toBeInTheDocument();

      act(() => setWidth(800));
      act(() => setWidth(360));
      act(() => setWidth(1366));

      expect(screen.getByText(/Jeu de reconstruction/i)).toBeInTheDocument();
      first.unmount();

      // Vérifie également la conservation d'état sur Mission 7 (explorateur + jeu comparatif)
      renderRoute('/missions/m7-male-femelle');
      await user.click(screen.getByRole('button', { name: /Commencer l'observation/i }));
      await user.click(screen.getAllByRole('button', { name: /Jouer aux différences/i })[0]!);
      expect(screen.getByText(/Défi d’observation 1 sur/i)).toBeInTheDocument();

      act(() => setWidth(800));
      act(() => setWidth(360));
      act(() => setWidth(1020));

      expect(screen.getByText(/Défi d’observation 1 sur/i)).toBeInTheDocument();
    } finally {
      act(() => setWidth(originalWidth));
    }
  });

  it('ne présente aucune violation axe-core sur le hub et sur chacune des 8 missions', async () => {
    const paths = [
      '/missions',
      '/missions/m1-camouflage',
      '/missions/m2-insecte',
      '/missions/m3-anatomie',
      '/missions/m4-cycle-vie',
      '/missions/m5-alimentation',
      '/missions/m6-camouflage',
      '/missions/m7-male-femelle',
      '/missions/m8-protection',
    ];

    for (const p of paths) {
      const view = renderRoute(p);
      const results = await axe.run(view.container, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(results.violations).toEqual([]);
      view.unmount();
    }
  }, 15000);
});

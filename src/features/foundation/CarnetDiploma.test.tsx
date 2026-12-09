import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { evaluateUnlockedBadges } from '@/core/progress/badges';
import { useAppStore } from '@/core/storage/appStore';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Jalon 8 : Carnet de naturaliste, Badges et Diplôme A4', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllData();
  });

  it('évalue correctement le déblocage des 5 badges pédagogiques', () => {
    const empty = useAppStore.getState().progress;
    expect(evaluateUnlockedBadges(empty)).toEqual([]);

    useAppStore.getState().recordLabObservation('3d:phyllium-femelle:tete');
    useAppStore.getState().recordLabObservation('3d:phyllium-femelle:thorax');
    useAppStore.getState().recordLabObservation('3d:phyllium-femelle:abdomen');
    expect(useAppStore.getState().progress.badges).toContain('badge-observateur-phyllies');

    useAppStore.getState().recordGamePlayed('terrarium-3d');
    expect(useAppStore.getState().progress.badges).toContain('badge-soigneur-vivarium');

    useAppStore.getState().completeMission('m1-camouflage', ['disc-camouflage-feuille']);
    expect(useAppStore.getState().progress.badges).toContain('badge-expert-camouflage');

    useAppStore.getState().completeMission('m4-cycle-vie', ['disc-cycle-et-mue']);
    expect(useAppStore.getState().progress.badges).toEqual([
      'badge-observateur-phyllies',
      'badge-soigneur-vivarium',
      'badge-expert-camouflage',
      'badge-maitre-cycle-vie',
      'badge-naturaliste-accompli',
    ]);
  });

  it('centralise la progression sur /carnet, persiste le prénom et reste accessible (axe-core)', async () => {
    const user = userEvent.setup();
    useAppStore.getState().recordLabObservation('3d:phyllium-femelle:tete');
    useAppStore.getState().recordGamePlayed('terrarium-3d');
    useAppStore.getState().recordGamePlayed('g10-vrai-faux');

    const { container } = renderAt('/carnet');

    expect(
      screen.getByRole('heading', { level: 1, name: /Mon carnet de naturaliste/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Laboratoire 3D/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Terrarium 3D vivant/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Observateur de phyllies/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Soigneur du vivarium/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Maître du cycle de vie/i).length).toBeGreaterThan(0);

    const input = screen.getByLabelText(/Prénom de l'explorateur ou de l'exploratrice/i);
    await user.type(input, 'Camille');
    expect(useAppStore.getState().progress.childFirstName).toBe('Camille');

    expect(
      (await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })).violations,
    ).toEqual([]);
  });

  it('affiche le diplôme A4 nominatif avec cachet, badges et bouton Imprimer', async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    useAppStore.getState().setChildFirstName('Léo');
    useAppStore.getState().recordGamePlayed('terrarium-3d');

    const { container } = renderAt('/carnet/diplome');

    expect(
      screen.getByRole('heading', { level: 2, name: /Diplôme d’Apprenti Naturaliste/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('diploma-recipient')).toHaveTextContent('Léo');
    expect(
      screen.getByRole('img', { name: /Cachet Mission Phyllium — Apprenti Naturaliste/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByTestId('print-diploma-button'));
    expect(printSpy).toHaveBeenCalledTimes(1);

    expect(
      (await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })).violations,
    ).toEqual([]);

    printSpy.mockRestore();
  });
});

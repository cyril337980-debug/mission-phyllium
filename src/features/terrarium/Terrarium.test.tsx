import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { useAppStore } from '@/core/storage/appStore';

describe('Terrarium 3D vivant (Jalon 7)', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllData();
  });

  it('ouvre le Terrarium depuis /jeux, affiche le repli 2D interactif sans WebGL et respecte axe-core', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={['/jeux']}>
        <App />
      </MemoryRouter>,
    );

    const terrariumLink = screen.getByRole('link', { name: /Ouvrir le Terrarium 3D/i });
    await user.click(terrariumLink);

    expect(
      await screen.findByRole('heading', { name: /Terrarium 3D vivant/i }),
    ).toBeInTheDocument();

    // En jsdom (sans WebGL), le repli photo 2D interactif s'affiche proprement
    expect(container.querySelector('[data-terrarium-mode="fallback-2d"]')).not.toBeNull();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it('permet de basculer le Mode Camouflage / Révélation, soigner le terrarium et suivre le cycle du vivant', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={['/terrarium']}>
        <App />
      </MemoryRouter>,
    );

    // 1. Mode Camouflage par défaut -> bascule en Mode Révélation
    const revealBtn = screen.getByRole('button', { name: /Mode Camouflage \/ Révélation/i });
    expect(revealBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(revealBtn);
    expect(
      screen.getByRole('button', { name: /Mode Révélation actif/i }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-terrarium-reveal="true"]')).not.toBeNull();

    // 2. Brumisation et renouvellement des rameaux de ronce
    await user.click(screen.getByRole('button', { name: /Brumiser les feuilles/i }));
    expect(screen.getByText(/Idéale/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Remplacer par des rameaux frais/i }));
    expect(screen.getByText(/100 % · Frais/i)).toBeInTheDocument();
    expect(screen.getByText(/Équilibre parfait/i)).toBeInTheDocument();

    // 3. Cycle du vivant (Ponte -> Éclosion -> Mues)
    await user.click(screen.getByRole('button', { name: '1. Ponte' }));
    expect(screen.getByRole('button', { name: '1. Ponte' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: '2. Éclosion' }));
    expect(screen.getByRole('heading', { name: /Œufs sur le substrat/i })).toBeInTheDocument();
  });

  it('valide le mode Défi camouflage & Soigneur sans aucune mécanique punitive', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/terrarium']}>
        <App />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /Défi camouflage & Soigneur/i }));
    expect(screen.getByText(/0 \/ 4 stades repérés/i)).toBeInTheDocument();

    // Repérer les 4 stades cachés dans le repli 2D interactif
    await user.click(screen.getByRole('button', { name: 'Observer Femelle adulte' }));
    await user.click(screen.getByRole('button', { name: 'Observer Mâle adulte' }));
    await user.click(screen.getByRole('button', { name: 'Observer Jeune phasme (nymphe)' }));
    await user.click(screen.getByRole('button', { name: 'Observer Œufs sur le substrat' }));

    expect(screen.getByText(/4 \/ 4 stades repérés/i)).toBeInTheDocument();

    // Équilibrer humidité + feuillage frais
    await user.click(screen.getByRole('button', { name: /Brumiser les feuilles/i }));
    await user.click(screen.getByRole('button', { name: /Remplacer par des rameaux frais/i }));

    expect(await screen.findByText(/Défi camouflage & Soigneur réussi/i)).toBeInTheDocument();
    expect(useAppStore.getState().progress.gamesPlayed['terrarium-3d']).toBe(1);
  });
});

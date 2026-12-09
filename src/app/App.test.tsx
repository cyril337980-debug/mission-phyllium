import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { speechService, type SpeechSynthesisLike } from '@/core/speech/speechService';
import { useAppStore } from '@/core/storage/appStore';
import { lockAdultSession } from '@/features/educators/adultSession';
import { App } from './App';

const WORD_TO_DIGIT: Record<string, number> = {
  un: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
};

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App (Correctif audio + Jalon 2)', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllData();
    lockAdultSession();
  });

  it('affiche la scène camouflée, célèbre la découverte avec Mimo et adapte les niveaux', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Mission Phyllium – Sauras-tu découvrir les secrets du phasme feuille \?/i,
      }),
    ).toBeInTheDocument();

    // Repérer le phasme feuille camouflé sur la scène
    await user.click(screen.getByRole('button', { name: /Phasme feuille camouflé/i }));
    expect(screen.getByText(/Phasme feuille repéré !/i)).toBeInTheDocument();
    expect(screen.getByText(/six pattes posées sur le rameau/i)).toBeInTheDocument();

    // Passage au niveau 1
    const level1Buttons = screen.getAllByRole('button', { name: /Petit observateur/i });
    await user.click(level1Buttons[0]!);
    expect(document.documentElement.dataset.level).toBe('1');
    expect(screen.getByText(/Bravo ! Tu as l’œil ouvert/i)).toBeInTheDocument();
  });

  it('permet de choisir et tester une voix française dans les réglages', async () => {
    const mockSynth: SpeechSynthesisLike = {
      getVoices: () =>
        [
          {
            name: 'Microsoft Denise Online (Natural)',
            lang: 'fr-FR',
            localService: false,
            voiceURI: 'denise-uri',
            default: false,
          },
          {
            name: 'Google français',
            lang: 'fr-FR',
            localService: false,
            voiceURI: 'google-fr-uri',
            default: false,
          },
        ] as SpeechSynthesisVoice[],
      speak: () => undefined,
      cancel: () => undefined,
    };
    speechService._setBackendForTest(mockSynth);

    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: /Ouvrir les réglages/i }));
    const select = screen.getByLabelText(/Voix de secours d’urgence sur cet appareil/i);
    await user.selectOptions(select, 'google-fr-uri');
    expect(useAppStore.getState().settings.voiceUri).toBe('google-fr-uri');

    await user.click(screen.getByRole('button', { name: /Tester cette voix/i }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    speechService._setBackendForTest(null);
  });

  it('protège /adultes par le verrouillage parental puis affiche les planches de référence', async () => {
    const user = userEvent.setup();
    renderApp('/adultes');

    expect(
      screen.getByRole('heading', { level: 1, name: /Espace enseignants et parents/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Planches naturalistes de référence/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Passer directement à la vérification écrite/i }));
    const wordsLine = screen.getByText(
      /^(un|deux|trois|quatre|cinq|six|sept|huit|neuf)( · (un|deux|trois|quatre|cinq|six|sept|huit|neuf)){2}$/i,
    );
    const words = wordsLine.textContent?.split(' · ') ?? [];
    expect(words).toHaveLength(3);

    for (const w of words) {
      const digit = WORD_TO_DIGIT[w.trim().toLowerCase()];
      await user.click(screen.getByRole('button', { name: `Chiffre ${digit}` }));
    }

    expect(
      screen.getByRole('heading', { level: 1, name: /Repères scientifiques, Mode Classe et atelier/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Planches naturalistes de référence/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Crédits photographiques et licences/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Source & licence/i }).length).toBeGreaterThanOrEqual(41);

    // Reverrouillage
    await user.click(screen.getByRole('button', { name: /Reverrouiller cet espace/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Mission Phyllium/i }),
    ).toBeInTheDocument();
  });

  it('ne présente aucune violation d’accessibilité axe-core (accueil, verrouillage et espace adultes)', async () => {
    const home = renderApp('/');
    expect(
      (await axe.run(home.container, { rules: { 'color-contrast': { enabled: false } } })).violations,
    ).toEqual([]);
    home.unmount();

    const locked = renderApp('/adultes');
    expect(
      (await axe.run(locked.container, { rules: { 'color-contrast': { enabled: false } } })).violations,
    ).toEqual([]);
    locked.unmount();

    const user = userEvent.setup();
    const adults = renderApp('/adultes');
    await user.click(screen.getByRole('button', { name: /Passer directement à la vérification écrite/i }));
    const wordsLine = screen.getByText(
      /^(un|deux|trois|quatre|cinq|six|sept|huit|neuf)( · (un|deux|trois|quatre|cinq|six|sept|huit|neuf)){2}$/i,
    );
    for (const w of (wordsLine.textContent ?? '').split(' · ')) {
      await user.click(screen.getByRole('button', { name: `Chiffre ${WORD_TO_DIGIT[w.trim().toLowerCase()]}` }));
    }
    expect(
      (await axe.run(adults.container, { rules: { 'color-contrast': { enabled: false } } })).violations,
    ).toEqual([]);
  });
});

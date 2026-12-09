import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ParentalGate } from './ParentalGate';

describe('ParentalGate', () => {
  it('bloque l’accès tant que la consigne écrite à 3 chiffres n’est pas réussie', async () => {
    const user = userEvent.setup();
    const onUnlock = vi.fn();

    render(
      <MemoryRouter>
        <ParentalGate onUnlock={onUnlock} challengeOverride={[7, 2, 9]} />
      </MemoryRouter>,
    );

    // Temps 1 : passage vers l'étape écrite
    await user.click(screen.getByRole('button', { name: /Passer directement à la vérification écrite/i }));

    expect(screen.getByText(/sept · deux · neuf/i)).toBeInTheDocument();

    // Erreur volontaire sur le premier chiffre -> alerte calme et aucun déverrouillage
    await user.click(screen.getByRole('button', { name: 'Chiffre 4' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onUnlock).not.toHaveBeenCalled();

    // Bonne séquence complète
    await user.click(screen.getByRole('button', { name: 'Chiffre 7' }));
    await user.click(screen.getByRole('button', { name: 'Chiffre 2' }));
    expect(onUnlock).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Chiffre 9' }));
    expect(onUnlock).toHaveBeenCalledTimes(1);
  });
});

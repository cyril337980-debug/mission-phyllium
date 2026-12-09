import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/content/mediaRegistry', async () => {
  const actual = await vi.importActual<typeof import('@/content/mediaRegistry')>(
    '@/content/mediaRegistry',
  );
  return {
    MEDIA_REGISTRY: {
      ...actual.MEDIA_REGISTRY,
      'rameau-botanique': {
        ...actual.MEDIA_REGISTRY['rameau-botanique'],
        photo: 'photo-introuvable-test.jpg',
      },
      'rameau-chene': {
        ...actual.MEDIA_REGISTRY['rameau-chene'],
        photo: null,
      },
    },
  };
});

import { MediaFrame } from './MediaFrame';

describe('MediaFrame', () => {
  it('affiche directement l’illustration de repli quand photo vaut null', () => {
    const { container } = render(<MediaFrame mediaId="rameau-chene" />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('affiche le portrait photographique macro de Mimo quand photo est renseigné', () => {
    const { container } = render(<MediaFrame mediaId="mimo-mascotte" />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('./media/photos/mimo-portrait.webp');
    expect(screen.getByText(/Drägüs/i)).toBeInTheDocument();
  });

  it('affiche la photographie locale optimisée et son crédit quand photo est renseigné', () => {
    const { container } = render(<MediaFrame mediaId="phyllium-reference" />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('./media/photos/phyllium-femelle.webp');
    expect(screen.getByText(/CC BY-SA 4.0/i)).toBeInTheDocument();
  });

  it('bascule automatiquement sur l’illustration SVG si une photo échoue à charger', () => {
    const { container } = render(<MediaFrame mediaId="rameau-botanique" />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('./media/photos/photo-introuvable-test.jpg');

    if (img) {
      fireEvent.error(img);
    }

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });
});

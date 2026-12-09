import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : éclosion d'un jeune phasme hors de son œuf.
 * L'opercule supérieur de la capsule s'est soulevé pour laisser sortir le jeune insecte.
 */
export const PhylliumHatching: IllustrationComponent = ({
  title = 'Éclosion : un tout jeune phasme feuille sort de la capsule de l’œuf par l’opercule ouvert',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      <path d="M 66 248 Q 180 236 294 248" fill="none" stroke="#C2B59F" strokeWidth="3" strokeLinecap="round" />

      {/* Capsule de l'œuf avec opercule soulevé */}
      <g transform="translate(152 194) rotate(-14)">
        <path
          d="M -20 -26 C -24 2 -24 34 -16 54 C -9 64 9 64 16 54 C 24 34 24 2 20 -26 Z"
          fill="#89735D"
          stroke="#4A3B2D"
          strokeWidth="2"
        />
        <ellipse cx="0" cy="-26" rx="20" ry="6" fill="#4A3B2D" />
        {/* Opercule basculé sur le côté */}
        <g transform="translate(-22 -30) rotate(-48)">
          <path d="M -16 0 C -14 -14 -6 -22 0 -24 C 6 -22 14 -14 16 0 Z" fill="#B7A089" stroke="#4A3B2D" strokeWidth="1.8" />
        </g>
      </g>

      {/* Tout jeune phasme nouveau-né émergeant vers la lumière */}
      <g transform="translate(184 126) rotate(24)">
        <g stroke="#304D3C" strokeWidth="1.8" strokeLinecap="round" fill="none">
          <path d="M -5 -24 L -24 -36 L -38 -42" />
          <path d="M 5 -24 L 24 -36 L 38 -42" />
          <path d="M -6 -6 L -30 -8 L -42 4" />
          <path d="M 6 -6 L 30 -8 L 42 4" />
          <path d="M -6 14 L -26 28 L -30 48" />
          <path d="M 6 14 L 26 28 L 30 48" />
        </g>
        <path d="M 0 -2 C 10 -2 14 14 11 32 C 8 46 3 52 0 54 C -3 52 -8 46 -11 32 C -14 14 -10 -2 0 -2 Z" fill="#A4866A" stroke="#304D3C" strokeWidth="1.8" />
        <path d="M -5 -2 L -4 -26 L 4 -26 L 5 -2 Z" fill="#9A8F6B" stroke="#304D3C" strokeWidth="1.6" />
        <ellipse cx="0" cy="-34" rx="6.5" ry="7" fill="#9BB685" stroke="#304D3C" strokeWidth="1.6" />
        <circle cx="-4.5" cy="-36" r="1.7" fill="#304D3C" />
        <circle cx="4.5" cy="-36" r="1.7" fill="#304D3C" />
        <path d="M -2.5 -40 Q -5 -48 -8 -50 M 2.5 -40 Q 5 -48 8 -50" fill="none" stroke="#304D3C" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Éclosion · Sortie du jeune phasme par l’opercule
      </text>
    </svg>
  );
};

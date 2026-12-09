import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : escargot (embranchement des Mollusca, NON insecte).
 * Anatomie : corps mou sans patte, coquille spiralée, tentacules sensoriels.
 */
export const AnimalSnail: IllustrationComponent = ({
  title = 'Escargot naturaliste : coquille spiralée, corps mou et aucune patte',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      {/* Sol végétal */}
      <path d="M 42 224 Q 180 216 318 224" fill="none" stroke="#A8B5A2" strokeWidth="4" strokeLinecap="round" />

      <g transform="translate(178 186)">
        {/* Pied musculeux (0 patte) */}
        <path
          d="M -92 34 C -66 28 -30 22 18 18 C 52 14 78 0 92 -12 C 102 -10 106 4 98 16 C 84 32 48 38 -20 38 C -60 38 -82 37 -92 34 Z"
          fill="#D5C7B2"
          stroke="#5E4C3B"
          strokeWidth="2"
        />
        {/* 2 grands et 2 petits tentacules (organes des mollusques, pas des antennes articulées) */}
        <path d="M 90 -10 Q 106 -36 112 -46" fill="none" stroke="#5E4C3B" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 80 -8 Q 92 -34 94 -44" fill="none" stroke="#5E4C3B" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="112" cy="-47" r="3" fill="#304D3C" />
        <circle cx="94" cy="-45" r="2.8" fill="#304D3C" />
        <path d="M 97 2 L 110 0 M 95 7 L 106 9" fill="none" stroke="#5E4C3B" strokeWidth="1.6" strokeLinecap="round" />

        {/* Coquille spiralée */}
        <circle cx="-12" cy="-26" r="56" fill="#B59B7E" stroke="#5E4C3B" strokeWidth="2.2" />
        <path
          d="M -12 -26 m -12 0 a 12 12 0 1 0 24 0 a 18 18 0 1 0 -36 0 a 26 26 0 1 0 52 0 a 36 36 0 1 0 -68 -8"
          fill="none"
          stroke="#5E4C3B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Escargot · 0 patte, corps mou à coquille (mollusque)
      </text>
    </svg>
  );
};

import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : araignée de jardin (classe des Arachnida, NON insecte).
 * Anatomie rigoureuse : 2 parties (céphalothorax + abdomen), 8 pattes attachées au céphalothorax, 0 antenne.
 */
export const AnimalSpider: IllustrationComponent = ({
  title = 'Araignée naturaliste : 8 pattes, 2 parties du corps et aucune antenne',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      {/* Fil de soie discret */}
      <line x1="180" y1="22" x2="180" y2="292" stroke="#C8CEBE" strokeWidth="1.2" strokeDasharray="4 4" />

      <g transform="translate(180 158)">
        {/* 8 pattes attachées au céphalothorax (4 paires bien distinctes) */}
        <g stroke="#5E4C3B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Paire 1 */}
          <path d="M -12 -32 L -46 -68 L -54 -102" />
          <path d="M 12 -32 L 46 -68 L 54 -102" />
          {/* Paire 2 */}
          <path d="M -15 -22 L -62 -36 L -84 -60" />
          <path d="M 15 -22 L 62 -36 L 84 -60" />
          {/* Paire 3 */}
          <path d="M -15 -10 L -66 2 L -90 28" />
          <path d="M 15 -10 L 66 2 L 90 28" />
          {/* Paire 4 */}
          <path d="M -12 0 L -48 44 L -56 88" />
          <path d="M 12 0 L 48 44 L 56 88" />
        </g>

        {/* Abdomen (partie 2) */}
        <ellipse cx="0" cy="36" rx="30" ry="38" fill="#B59B7C" stroke="#5E4C3B" strokeWidth="2" />
        {/* Motif dorsal doux d'épeire */}
        <path
          d="M 0 12 L 10 26 L 0 40 L -10 26 Z M -14 34 L 14 34"
          fill="#FAF7F0"
          fillOpacity="0.65"
          stroke="#5E4C3B"
          strokeWidth="1.2"
        />

        {/* Céphalothorax (partie 1 : tête et thorax fusionnés, 0 antenne) */}
        <ellipse cx="0" cy="-20" rx="16" ry="20" fill="#89735D" stroke="#4A3B2D" strokeWidth="2" />
        {/* Petits yeux simples frontaux */}
        <circle cx="-5" cy="-35" r="1.8" fill="#FAF7F0" />
        <circle cx="5" cy="-35" r="1.8" fill="#FAF7F0" />
        <circle cx="-9.5" cy="-32" r="1.3" fill="#FAF7F0" />
        <circle cx="9.5" cy="-32" r="1.3" fill="#FAF7F0" />
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Araignée · 8 pattes, 2 parties du corps, 0 antenne
      </text>
    </svg>
  );
};

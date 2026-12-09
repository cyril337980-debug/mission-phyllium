import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : mille-pattes / iule (sous-embranchement des Myriapoda, NON insecte).
 * Anatomie : long corps composé de nombreux segments portant chacun de petites pattes (bien plus que 6).
 */
export const AnimalMillipede: IllustrationComponent = ({
  title = 'Mille-pattes naturaliste : long corps segmenté portant de très nombreuses pattes',
  ...props
}) => {
  const segments = Array.from({ length: 14 }, (_, i) => i);

  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      <path d="M 46 218 Q 180 212 314 218" fill="none" stroke="#A8B5A2" strokeWidth="3.5" strokeLinecap="round" />

      <g transform="translate(56 176)">
        {segments.map((idx) => {
          const x = idx * 17;
          const arcY = Math.sin((idx / 13) * Math.PI) * -14;
          return (
            <g key={idx} transform={`translate(${x} ${arcY})`}>
              {/* Nombreuses paires de pattes tout le long du corps */}
              <path
                d="M -3 10 L -6 26 M 3 10 L 7 26"
                stroke="#4A3B2D"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <ellipse
                cx="0"
                cy="0"
                rx="10"
                ry="12"
                fill={idx % 2 === 0 ? '#89735D' : '#735F4B'}
                stroke="#4A3B2D"
                strokeWidth="1.6"
              />
            </g>
          );
        })}

        {/* Tête + 2 courtes antennes */}
        <g transform="translate(238 0)">
          <circle cx="0" cy="0" r="12" fill="#6F5B48" stroke="#4A3B2D" strokeWidth="1.8" />
          <circle cx="4" cy="-3" r="2" fill="#FAF7F0" />
          <path
            d="M 10 -4 Q 20 -14 26 -14 M 10 3 Q 20 8 25 12"
            fill="none"
            stroke="#4A3B2D"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Mille-pattes · Très nombreuses pattes sur de nombreux anneaux
      </text>
    </svg>
  );
};

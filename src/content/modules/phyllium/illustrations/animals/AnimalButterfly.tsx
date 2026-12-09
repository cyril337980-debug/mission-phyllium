import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : papillon (ordre des Lepidoptera, classe des Insecta).
 * Anatomie : tête, 2 antennes en massue, thorax portant 6 pattes et 4 ailes, abdomen.
 */
export const AnimalButterfly: IllustrationComponent = ({
  title = 'Papillon naturaliste : 6 pattes, 2 antennes et corps en 3 parties',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      <g transform="translate(180 154)">
        {/* Ailes postérieures */}
        <path
          d="M -8 6 C -52 12 -86 48 -72 86 C -52 104 -18 88 -6 46 Z"
          fill="#E8CACB"
          stroke="#5E4C3B"
          strokeWidth="1.7"
        />
        <path
          d="M 8 6 C 52 12 86 48 72 86 C 52 104 18 88 6 46 Z"
          fill="#E8CACB"
          stroke="#5E4C3B"
          strokeWidth="1.7"
        />
        {/* Ailes antérieures */}
        <path
          d="M -6 -22 C -54 -76 -116 -64 -116 -16 C -114 24 -64 34 -8 10 Z"
          fill="#F4EFE4"
          stroke="#304D3C"
          strokeWidth="1.8"
        />
        <path
          d="M 6 -22 C 54 -76 116 -64 116 -16 C 114 24 64 34 8 10 Z"
          fill="#F4EFE4"
          stroke="#304D3C"
          strokeWidth="1.8"
        />
        {/* Nervures et taches naturelles des ailes */}
        <g stroke="#89735D" strokeWidth="1.2" fill="none" opacity="0.75">
          <path d="M -12 -14 C -54 -44 -86 -40 -106 -22 M -14 -4 C -56 -12 -88 0 -104 10" />
          <path d="M 12 -14 C 54 -44 86 -40 106 -22 M 14 -4 C 56 -12 88 0 104 10" />
        </g>
        <circle cx="-78" cy="-24" r="10" fill="#A8B5A2" stroke="#304D3C" strokeWidth="1.3" />
        <circle cx="78" cy="-24" r="10" fill="#A8B5A2" stroke="#304D3C" strokeWidth="1.3" />

        {/* 6 pattes bien visibles attachées au thorax */}
        <g stroke="#304D3C" strokeWidth="1.8" strokeLinecap="round" fill="none">
          <path d="M -6 -26 L -28 -44 L -36 -58" />
          <path d="M 6 -26 L 28 -44 L 36 -58" />
          <path d="M -8 -10 L -32 -14 L -44 -2" />
          <path d="M 8 -10 L 32 -14 L 44 -2" />
          <path d="M -7 6 L -26 24 L -32 42" />
          <path d="M 7 6 L 26 24 L 32 42" />
        </g>

        {/* Corps en 3 parties : tête, thorax, abdomen */}
        <path d="M 0 10 C 7 10 8 44 5 74 C 3 82 -3 82 -5 74 C -8 44 -7 10 0 10 Z" fill="#5E4C3B" stroke="#304D3C" strokeWidth="1.5" />
        <ellipse cx="0" cy="-12" rx="8.5" ry="20" fill="#304D3C" />
        <circle cx="0" cy="-38" r="7.5" fill="#304D3C" />
        <circle cx="-5.5" cy="-40" r="2.2" fill="#FAF7F0" />
        <circle cx="5.5" cy="-40" r="2.2" fill="#FAF7F0" />

        {/* 2 antennes en massue */}
        <g stroke="#304D3C" strokeWidth="1.7" fill="none" strokeLinecap="round">
          <path d="M -3 -44 C -10 -68 -20 -82 -29 -88" />
          <path d="M 3 -44 C 10 -68 20 -82 29 -88" />
        </g>
        <circle cx="-30" cy="-89" r="3" fill="#304D3C" />
        <circle cx="30" cy="-89" r="3" fill="#304D3C" />
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Papillon · 6 pattes, 2 antennes, tête + thorax + abdomen
      </text>
    </svg>
  );
};

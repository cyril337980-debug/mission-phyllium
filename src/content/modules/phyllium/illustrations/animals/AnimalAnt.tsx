import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : fourmi (classe des Insecta).
 * Anatomie : tête + 2 antennes coudées, thorax portant 6 pattes, abdomen (gastre).
 */
export const AnimalAnt: IllustrationComponent = ({
  title = 'Fourmi naturaliste : 6 pattes, 2 antennes coudées et 3 parties du corps',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      <g transform="translate(180 156)">
        {/* 6 pattes articulées partant du thorax */}
        <g stroke="#5E4C3B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M -8 -26 L -38 -48 L -54 -84" />
          <path d="M 8 -26 L 38 -48 L 54 -84" />
          <path d="M -10 -6 L -48 -14 L -70 8" />
          <path d="M 10 -6 L 48 -14 L 70 8" />
          <path d="M -9 14 L -46 36 L -60 80" />
          <path d="M 9 14 L 46 36 L 60 80" />
        </g>

        {/* Abdomen (gastre) + pétiole */}
        <ellipse cx="0" cy="60" rx="24" ry="32" fill="#89735D" stroke="#4A3B2D" strokeWidth="2" />
        <path d="M -20 50 Q 0 56 20 50 M -22 66 Q 0 72 22 66" fill="none" stroke="#5E4C3B" strokeWidth="1.4" />
        <circle cx="0" cy="24" r="5" fill="#7B634E" stroke="#4A3B2D" strokeWidth="1.5" />

        {/* Thorax */}
        <ellipse cx="0" cy="-6" rx="12" ry="24" fill="#9D836A" stroke="#4A3B2D" strokeWidth="2" />

        {/* Tête + 2 antennes coudées */}
        <ellipse cx="0" cy="-48" rx="16" ry="17" fill="#89735D" stroke="#4A3B2D" strokeWidth="2" />
        <circle cx="-9" cy="-50" r="2.6" fill="#304D3C" />
        <circle cx="9" cy="-50" r="2.6" fill="#304D3C" />
        <path d="M -4 -64 L -8 -74 M 4 -64 L 8 -74" stroke="#4A3B2D" strokeWidth="2" strokeLinecap="round" />
        <g stroke="#4A3B2D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M -7 -62 L -26 -82 L -20 -106" />
          <path d="M 7 -62 L 26 -82 L 20 -106" />
        </g>
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Fourmi · 6 pattes, 2 antennes, tête + thorax + abdomen
      </text>
    </svg>
  );
};

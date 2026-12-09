import type { IllustrationComponent } from '@/core/content/types';

/**
 * Rameau botanique simple en illustration vectorielle pour habiller les encarts du carnet.
 */
export const BotanicalSprig: IllustrationComponent = ({
  title = 'Rameau végétal stylisé pour carnet naturaliste',
  ...props
}) => {
  return (
    <svg
      viewBox="0 0 240 140"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{title}</title>
      <path
        d="M 24 114 Q 98 86 212 36"
        fill="none"
        stroke="#89735D"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Feuilles botaniques */}
      <g fill="#A8B5A2" stroke="#304D3C" strokeWidth="1.5">
        <path d="M 64 98 C 48 76 54 46 78 38 C 90 60 86 84 64 98 Z" fillOpacity="0.65" />
        <path d="M 118 76 C 110 50 124 24 150 22 C 154 46 142 68 118 76 Z" fillOpacity="0.8" />
        <path d="M 164 56 C 174 34 198 22 222 28 C 210 50 188 60 164 56 Z" fillOpacity="0.7" />
        <path d="M 134 70 C 158 76 178 92 184 114 C 158 108 140 92 134 70 Z" fillOpacity="0.55" />
      </g>
      <g stroke="#FAF7F0" strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
        <line x1="65" y1="95" x2="76" y2="44" />
        <line x1="119" y1="73" x2="146" y2="27" />
        <line x1="167" y1="54" x2="215" y2="31" />
        <line x1="138" y1="73" x2="179" y2="109" />
      </g>
    </svg>
  );
};

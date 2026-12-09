import type { IllustrationComponent } from '@/core/content/types';

/**
 * Cadre botanique minimaliste utilisé uniquement en repli de secours
 * si une photographie naturaliste ne peut pas être affichée.
 */
export const NaturalPlateFallback: IllustrationComponent = ({
  title = 'Planche naturaliste de repli',
  ...props
}) => {
  return (
    <svg
      viewBox="0 0 360 320"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{title}</title>
      <rect width="360" height="320" rx="18" fill="#F4EFE4" />
      <rect
        x="18"
        y="18"
        width="324"
        height="284"
        rx="12"
        fill="#FAF7F0"
        stroke="#A8B5A2"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <path
        d="M 105 224 Q 165 182 246 102"
        fill="none"
        stroke="#89735D"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g fill="#A8B5A2" stroke="#304D3C" strokeWidth="1.8">
        <path d="M 140 198 C 118 164 128 122 162 112 C 178 144 170 178 140 198 Z" fillOpacity="0.65" />
        <path d="M 190 156 C 194 118 224 92 260 98 C 254 134 226 156 190 156 Z" fillOpacity="0.78" />
        <path d="M 176 170 C 212 174 238 198 242 232 C 206 226 184 202 176 170 Z" fillOpacity="0.58" />
      </g>
      <g stroke="#FAF7F0" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
        <line x1="141" y1="194" x2="159" y2="120" />
        <line x1="194" y1="152" x2="251" y2="103" />
        <line x1="181" y1="175" x2="234" y2="225" />
      </g>
    </svg>
  );
};

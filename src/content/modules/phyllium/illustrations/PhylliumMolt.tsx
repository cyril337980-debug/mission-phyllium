import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : mue d'un phasme feuille.
 * À gauche : l'ancien exosquelette vide (exuvie) resté suspendu au rameau.
 * À droite : le phasme fraîchement sorti, plus grand et prêt à durcir son nouveau squelette externe.
 */
export const PhylliumMolt: IllustrationComponent = ({
  title = 'Mue du phasme feuille : ancien exosquelette vide suspendu au rameau à côté du phasme grandi',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      {/* Rameau horizontal en haut */}
      <path d="M 42 74 Q 180 62 318 76" fill="none" stroke="#89735D" strokeWidth="6.5" strokeLinecap="round" />

      {/* Ancienne peau vide (exuvie) translucide suspendue tête en bas */}
      <g transform="translate(114 148) scale(0.7) rotate(180)" opacity="0.72">
        <g stroke="#89735D" strokeWidth="1.8" fill="none" strokeLinecap="round">
          <path d="M -5 -48 L -28 -68 L -42 -96" />
          <path d="M 5 -48 L 28 -68 L 42 -96" />
          <path d="M -8 -24 L -38 -32 L -56 -22" />
          <path d="M 8 -24 L 38 -32 L 56 -22" />
          <path d="M -10 -4 L -36 16 L -48 44" />
          <path d="M 10 -4 L 36 16 L 48 44" />
        </g>
        <path
          d="M 0 -10 C 20 -10 34 8 32 34 C 30 56 16 74 0 78 C -16 74 -30 56 -32 34 C -34 8 -20 -10 0 -10 Z"
          fill="#E5DCCB"
          stroke="#89735D"
          strokeWidth="1.8"
          strokeDasharray="4 2"
        />
        <path d="M -7 -10 L -5 -48 L 5 -48 L 7 -10 Z" fill="#EDE5D6" stroke="#89735D" strokeWidth="1.6" strokeDasharray="3 2" />
        <ellipse cx="0" cy="-56" rx="7" ry="7.5" fill="#EDE5D6" stroke="#89735D" strokeWidth="1.6" />
      </g>

      {/* Flèche douce d'évolution */}
      <path d="M 164 150 L 194 150 m -8 -6 l 8 6 l -8 6" fill="none" stroke="#89735D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Phasme grandi juste sorti de son exuvie */}
      <g transform="translate(248 156) scale(0.82)">
        <g stroke="#304D3C" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M -6 -52 L -28 -68 Q -40 -58 -30 -44 L -6 -46 Z" fill="#9BB988" />
          <path d="M 6 -52 L 28 -68 Q 40 -58 30 -44 L 6 -46 Z" fill="#9BB988" />
          <path d="M -10 -28 L -42 -36 Q -52 -24 -38 -14 L -10 -20 Z" fill="#95B582" />
          <path d="M 10 -28 L 42 -36 Q 52 -24 38 -14 L 10 -20 Z" fill="#95B582" />
          <path d="M -12 -6 L -46 6 Q -52 22 -36 28 L -12 10 Z" fill="#8EAD7B" />
          <path d="M 12 -6 L 46 6 Q 52 22 36 28 L 12 10 Z" fill="#8EAD7B" />
        </g>
        <path
          d="M 0 -14 C 24 -14 42 6 40 36 C 38 64 20 82 0 88 C -20 82 -38 64 -40 36 C -42 6 -24 -14 0 -14 Z"
          fill="#97BA82"
          stroke="#304D3C"
          strokeWidth="2"
        />
        <g stroke="#E3EEDB" strokeWidth="1.3" fill="none">
          <line x1="0" y1="-12" x2="0" y2="83" />
          <path d="M 0 12 Q 16 16 28 26 M 0 34 Q 18 40 28 52 M 0 56 Q 13 62 18 72" />
          <path d="M 0 12 Q -16 16 -28 26 M 0 34 Q -18 40 -28 52 M 0 56 Q -13 62 -18 72" />
        </g>
        <path d="M -8 -14 L -6 -52 L 6 -52 L 8 -14 Z" fill="#8FB17B" stroke="#304D3C" strokeWidth="1.8" />
        <ellipse cx="0" cy="-60" rx="8" ry="8.5" fill="#9EC189" stroke="#304D3C" strokeWidth="1.8" />
        <circle cx="-5.8" cy="-62" r="2" fill="#304D3C" />
        <circle cx="5.8" cy="-62" r="2" fill="#304D3C" />
        <path d="M -3 -68 Q -6 -76 -10 -79 M 3 -68 Q 6 -76 10 -79" fill="none" stroke="#304D3C" strokeWidth="1.7" strokeLinecap="round" />
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Mue · L’exuvie vide reste sur la branche, le phasme grandit
      </text>
    </svg>
  );
};

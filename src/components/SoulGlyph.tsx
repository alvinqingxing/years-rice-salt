import type { SoulId } from '../data/types';
import { SOULS } from '../data/atlasData';

interface SoulGlyphProps {
  soulId: SoulId;
  size?: number;
  withLetter?: boolean;
  filled?: boolean;
  className?: string;
}

/**
 * Geometric marker distinguishing each recurring soul lineage by shape as well as mineral-ink hue.
 * Core jati: B = circle, K = diamond, I = square, P = triangle.
 * Extended jati: S = hexagon, Z = pentagon.
 */
export function SoulGlyph({
  soulId,
  size = 16,
  withLetter = false,
  filled = true,
  className = '',
}: SoulGlyphProps) {
  const soul = SOULS[soulId];
  const fill = filled ? soul.color : 'transparent';
  const stroke = soul.color;

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {soul.shape === 'circle' && (
          <circle cx="12" cy="12" r="9" fill={fill} stroke={stroke} strokeWidth="2" />
        )}
        {soul.shape === 'diamond' && (
          <polygon
            points="12,2.2 21.8,12 12,21.8 2.2,12"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        )}
        {soul.shape === 'square' && (
          <rect
            x="4"
            y="4"
            width="16"
            height="16"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        )}
        {soul.shape === 'triangle' && (
          <polygon
            points="12,3 21.5,19.5 2.5,19.5"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        )}
        {soul.shape === 'hexagon' && (
          <polygon
            points="12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        )}
        {soul.shape === 'pentagon' && (
          <polygon
            points="12,2.4 21.2,9.2 17.7,20.2 6.3,20.2 2.8,9.2"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        )}
        {withLetter && (
          <text
            x="12"
            y={soul.shape === 'triangle' ? 16.8 : 15.6}
            textAnchor="middle"
            fill={filled ? 'var(--color-glyph-text)' : soul.color}
            fontSize="10.2"
            fontWeight="600"
            fontFamily="var(--font-mono)"
          >
            {soul.letter}
          </text>
        )}
      </svg>
    </span>
  );
}

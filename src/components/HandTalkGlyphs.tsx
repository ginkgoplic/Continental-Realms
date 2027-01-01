import React from 'react';

export type HandTalkNation = 'kainai' | 'siksika' | 'piikani' | 'stoney';

interface HandTalkGlyphProps {
  nation: HandTalkNation;
  /** Rendered height in SVG user units */
  height: number;
  x?: number;
  y?: number;
  fillColor?: string;
  haloColor?: string;
  haloWidth?: number;
  opacity?: number;
}

export const HAND_TALK_VIEW_BOX_HEIGHT = 136;
export const HAND_TALK_HEAD_CENTER_Y = 38;
export const HAND_TALK_HEAD_RADIUS = 18;
/** Top edge of the circle head in glyph user units (used to align with capital letter top) */
export const HAND_TALK_HEAD_TOP_Y = HAND_TALK_HEAD_CENTER_Y - HAND_TALK_HEAD_RADIUS;

const GLYPH_CONFIG: Record<
  HandTalkNation,
  { width: number; vbX: number }
> = {
  kainai: { width: 68, vbX: 16 },
  siksika: { width: 82, vbX: 2 },
  piikani: { width: 82, vbX: 14 },
  stoney: { width: 66, vbX: 17 },
};

const NATION_LABELS: Record<HandTalkNation, string> = {
  kainai: 'Kainai Hand Talk sign',
  siksika: 'Siksika Hand Talk sign',
  piikani: 'Piikáni Hand Talk sign',
  stoney: 'Stoney Nakoda Hand Talk sign',
};

function GlyphShapes({
  nation,
  stroke,
  strokeWidth,
}: {
  nation: HandTalkNation;
  stroke: string;
  strokeWidth: number;
}) {
  const isStoney = nation === 'stoney';
  const headBottomY = HAND_TALK_HEAD_CENTER_Y + HAND_TALK_HEAD_RADIUS;
  const neckBottomY = isStoney ? 86 : 71;
  const triangleTopY = neckBottomY;
  const triangleBottomY = isStoney ? 131 : 122;

  return (
    <g
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Head circle */}
      <circle cx={50} cy={HAND_TALK_HEAD_CENTER_Y} r={HAND_TALK_HEAD_RADIUS} />
      {/* Neck stem (extra length for Stoney so throat slash is clearly distinct) */}
      <line x1={50} y1={headBottomY} x2={50} y2={neckBottomY} />
      {/* Inverted triangle body */}
      <polygon points={`24,${triangleTopY} 76,${triangleTopY} 50,${triangleBottomY}`} />

      {nation === 'kainai' && (
        /* Horizontal line through middle of circle head */
        <line x1={21} y1={HAND_TALK_HEAD_CENTER_Y} x2={79} y2={HAND_TALK_HEAD_CENTER_Y} />
      )}

      {nation === 'siksika' && (
        /* Three-bar '卅' mark positioned above upper-left of circle head */
        <g>
          <line x1={6} y1={13} x2={32} y2={13} />
          <line x1={12} y1={5} x2={12} y2={21} />
          <line x1={19} y1={5} x2={19} y2={21} />
          <line x1={26} y1={5} x2={26} y2={21} />
        </g>
      )}

      {nation === 'piikani' && (
        /* Two vertically intersecting circles positioned above upper-right of circle head */
        <g>
          <circle cx={81} cy={12} r={9} />
          <circle cx={81} cy={24} r={9} />
        </g>
      )}

      {nation === 'stoney' && (
        /* Prominent horizontal slash across the elongated neck line between circle and triangle */
        <line x1={29} y1={(headBottomY + neckBottomY) * 0.5} x2={71} y2={(headBottomY + neckBottomY) * 0.5} />
      )}
    </g>
  );
}

/**
 * Crisp inline SVG Hand Talk native script symbol for SVG map labels
 * (Kainai, Siksika, Piikáni, and Stoney Nakoda).
 */
export const HandTalkSvgGlyph: React.FC<HandTalkGlyphProps> = ({
  nation,
  height,
  x = 0,
  y = 0,
  fillColor = '#1A1816',
  haloColor = '#FAF8F4',
  haloWidth = 14,
  opacity = 0.95,
}) => {
  const cfg = GLYPH_CONFIG[nation];
  const scale = height / HAND_TALK_VIEW_BOX_HEIGHT;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale}) translate(${-cfg.vbX}, 0)`}
      opacity={opacity}
      data-hand-talk={nation}
    >
      <GlyphShapes nation={nation} stroke={haloColor} strokeWidth={haloWidth} />
      <GlyphShapes nation={nation} stroke={fillColor} strokeWidth={6.8} />
    </g>
  );
};

export function getHandTalkGlyphWidth(nation: HandTalkNation, height: number): number {
  const cfg = GLYPH_CONFIG[nation];
  return (cfg.width / HAND_TALK_VIEW_BOX_HEIGHT) * height;
}

/**
 * Inline HTML SVG Hand Talk glyph for hoverboxes, popup cards, and article headers.
 * Uses currentColor by default so it matches the surrounding title/script ink seamlessly.
 */
export const HandTalkInlineGlyph: React.FC<{
  nation: HandTalkNation;
  height?: number;
  className?: string;
  strokeWidth?: number;
}> = ({ nation, height = 22, className = '', strokeWidth = 8.2 }) => {
  const cfg = GLYPH_CONFIG[nation];
  const width = (cfg.width / HAND_TALK_VIEW_BOX_HEIGHT) * height;
  return (
    <svg
      viewBox={`${cfg.vbX} 0 ${cfg.width} ${HAND_TALK_VIEW_BOX_HEIGHT}`}
      width={width}
      height={height}
      role="img"
      aria-label={NATION_LABELS[nation]}
      data-hand-talk={nation}
      className={`inline-block shrink-0 align-middle ${className}`}
      style={{ overflow: 'visible' }}
    >
      <GlyphShapes nation={nation} stroke="currentColor" strokeWidth={strokeWidth} />
    </svg>
  );
};

export const HandTalkInlineRow: React.FC<{
  nations: HandTalkNation[];
  height?: number;
  className?: string;
  gapClassName?: string;
  strokeWidth?: number;
}> = ({ nations, height = 22, className = '', gapClassName = 'gap-1.5', strokeWidth = 8.2 }) => (
  <span className={`inline-flex items-center shrink-0 ${gapClassName} ${className}`}>
    {nations.map((n) => (
      <HandTalkInlineGlyph key={n} nation={n} height={height} strokeWidth={strokeWidth} />
    ))}
  </span>
);

/**
 * Returns the Hand Talk pictogram(s) for a country or sub-unit.
 * Note: Stoney cut-throat glyph is used for Stoney Nakoda (fc-16) only,
 * never with Očhéthi Šakówiŋ / Oyate (fc-13).
 */
export function getHandTalkNationsForEntity(
  countryId?: string,
  subName?: string
): HandTalkNation[] | null {
  if (!countryId) return null;
  if (countryId === 'fc-16') return ['stoney'];
  if (countryId === 'fc-14') {
    if (!subName) return ['siksika', 'kainai', 'piikani'];
    if (/siksika/i.test(subName)) return ['siksika'];
    if (/kainai|blood/i.test(subName)) return ['kainai'];
    if (/piik|peigan|pikuni/i.test(subName)) return ['piikani'];
    return ['siksika', 'kainai', 'piikani'];
  }
  return null;
}

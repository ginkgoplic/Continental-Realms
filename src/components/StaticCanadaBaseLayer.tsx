import northAmericaContext from '../data/northAmericaContextGeo.json';
import modernBorders from '../data/modernBordersGeo.json';
import provincesData from '../data/provincesGeo.json';
import type { BaseMapMode } from '../types';

interface StaticCanadaBaseLayerProps {
  baseMode: BaseMapMode;
  idPrefix: string;
  showNorthAmericaBlur?: boolean;
  showModernLabels?: boolean;
  showBordersOnTop?: boolean;
  canadaSilhouetteOpacity?: number;
}

const naShapes = northAmericaContext as { name: string; d: string; cx: number; cy: number }[];
const borderLines = modernBorders.borderLines as { id: string; d: string }[];
const usStateLines =
  ((modernBorders as { usStateLines?: { id: string; d: string }[] }).usStateLines) ?? [];
const greenlandData = (
  modernBorders as { greenland?: { name: string; d: string; pos: number[] } }
).greenland;
const borderLabels = modernBorders.labels as { code: string; name: string; pos: [number, number] }[];
const graticules = modernBorders.graticules as string[];
const canadaBasePolys = (provincesData.provinces as { id: string; d: string }[]);

export function StaticCanadaDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      {/* Ocean radial & linear gradients */}
      <linearGradient id={`${idPrefix}-ocean-terrain`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#B4C9D6" />
        <stop offset="48%" stopColor="#C4D6E1" />
        <stop offset="100%" stopColor="#AEC4D2" />
      </linearGradient>

      <linearGradient id={`${idPrefix}-ocean-borders`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#C6D6E0" />
        <stop offset="100%" stopColor="#B8CBD7" />
      </linearGradient>

      {/* Hypsometric natural terrain shading across Canada */}
      <linearGradient id={`${idPrefix}-terrain-fill`} x1="12%" y1="20%" x2="92%" y2="75%">
        <stop offset="0%" stopColor="#8E9B84" />
        <stop offset="18%" stopColor="#B1A98F" />
        <stop offset="36%" stopColor="#C8C4A6" />
        <stop offset="56%" stopColor="#A9B79B" />
        <stop offset="78%" stopColor="#97A88E" />
        <stop offset="100%" stopColor="#A5B09E" />
      </linearGradient>

      {/* Subtle topographic contour pattern */}
      <pattern
        id={`${idPrefix}-topo-pattern`}
        width="36"
        height="36"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(14)"
      >
        <path
          d="M0 12 Q9 7 18 12 T36 12 M0 26 Q9 21 18 26 T36 26"
          fill="none"
          stroke="#5A6351"
          strokeWidth="0.45"
          strokeOpacity="0.22"
        />
      </pattern>

      {/* Subtle crosshatch for unceded or treaty zones */}
      <pattern
        id={`${idPrefix}-hatch-wampum`}
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(35)"
      >
        <line x1="0" y1="0" x2="0" y2="10" stroke="#4B2E6B" strokeWidth="1.2" strokeOpacity="0.32" />
      </pattern>

      {/* Gently soften surrounding North America so Canada stays crisp while the continent remains clearly visible */}
      <filter id={`${idPrefix}-na-blur`} x="-8%" y="-8%" width="116%" height="116%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>

      {/* Calibrated edge-blur filters — always paired with canada-land-clip so coastlines remain exact */}
      <filter id={`${idPrefix}-blur-soft`} x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="2.6" />
      </filter>
      <filter id={`${idPrefix}-blur-light`} x="-18%" y="-18%" width="136%" height="136%">
        <feGaussianBlur stdDeviation="3.4" />
      </filter>
      <filter id={`${idPrefix}-blur-medium`} x="-22%" y="-22%" width="144%" height="144%">
        <feGaussianBlur stdDeviation="5.2" />
      </filter>
      <filter id={`${idPrefix}-blur-heavy`} x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="8.8" />
      </filter>
      <filter id={`${idPrefix}-blur-wide`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="8.8" />
      </filter>

      {/* Strict Canada landmass clip so fuzziness only blurs over land, never across coastlines */}
      <clipPath id={`${idPrefix}-canada-land-clip`}>
        {canadaBasePolys.map((p) => (
          <path key={`clip-${p.id}`} d={p.d} />
        ))}
      </clipPath>

      {/* Combined North America landmass clip so transboundary countries aren't cut off at the 49th parallel while ocean coastlines stay exact */}
      <clipPath id={`${idPrefix}-na-land-clip`}>
        {canadaBasePolys.map((p) => (
          <path key={`naclip-ca-${p.id}`} d={p.d} />
        ))}
        {naShapes.map((s, i) => (
          <path key={`naclip-na-${i}`} d={s.d} />
        ))}
      </clipPath>

      {/* Soft elevation shadow for Canada focal landmass */}
      <filter id={`${idPrefix}-land-shadow`} x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="#1A1816" floodOpacity="0.14" />
      </filter>

      {/* Vignette to focus eye gently onto Canada */}
      <radialGradient id={`${idPrefix}-vignette`} cx="50%" cy="48%" r="58%">
        <stop offset="58%" stopColor="#FAF8F4" stopOpacity="0" />
        <stop offset="100%" stopColor="#1A242B" stopOpacity="0.14" />
      </radialGradient>
    </defs>
  );
}

export function StaticCanadaUnderlay({
  baseMode,
  idPrefix,
  showNorthAmericaBlur = true,
  canadaSilhouetteOpacity = 1,
}: StaticCanadaBaseLayerProps) {
  return (
    <g aria-hidden="true">
      {/* Ocean canvas */}
      <rect
        x="-600"
        y="-500"
        width="2600"
        height="2200"
        fill={
          baseMode === 'terrain'
            ? `url(#${idPrefix}-ocean-terrain)`
            : `url(#${idPrefix}-ocean-borders)`
        }
      />

      {/* Subtle atlas graticule curves */}
      <g fill="none" stroke="#475569" strokeOpacity={baseMode === 'terrain' ? 0.22 : 0.19} strokeWidth="0.7">
        {graticules.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {/* Kalaallit Nunaat (Greenland) landmass — clearly visible in the North Atlantic */}
      {greenlandData && (
        <path
          d={greenlandData.d}
          fill={baseMode === 'terrain' ? '#D4D9CF' : '#E4DFD5'}
          stroke={baseMode === 'terrain' ? '#95A190' : '#AEA696'}
          strokeWidth="0.8"
          strokeLinejoin="round"
          opacity={0.92}
        />
      )}

      {/* Rest of Turtle Island (USA, Mexico) — smooth uniform continental landmass; individual Indigenous countries appear ONLY when hovered */}
      <g opacity={showNorthAmericaBlur ? 0.84 : 0.72}>
        {naShapes.map((s, i) => (
          <path
            key={i}
            d={s.d}
            fill={baseMode === 'terrain' ? '#D2D7CC' : '#E5E0D6'}
            stroke={baseMode === 'terrain' ? '#D2D7CC' : '#E5E0D6'}
            strokeWidth="0.4"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Canada landmass base in sharp focus */}
      <g filter={`url(#${idPrefix}-land-shadow)`} opacity={canadaSilhouetteOpacity}>
        {canadaBasePolys.map((p) => (
          <path
            key={p.id}
            d={p.d}
            fill={baseMode === 'terrain' ? `url(#${idPrefix}-terrain-fill)` : '#F6F3EC'}
            stroke={baseMode === 'terrain' ? '#7E8C75' : '#C8C0B2'}
            strokeWidth="0.55"
          />
        ))}
        {baseMode === 'terrain' &&
          canadaBasePolys.map((p) => (
            <path
              key={`${p.id}-topo`}
              d={p.d}
              fill={`url(#${idPrefix}-topo-pattern)`}
              stroke="none"
            />
          ))}
      </g>

      {/* Mountain ridge / relief highlights when in Terrain mode */}
      {baseMode === 'terrain' && (
        <g opacity="0.24" fill="none" stroke="#3D4635" strokeLinecap="round">
          {/* Cordillera & Rocky Mountains spine */}
          <path d="M230,270 Q265,360 315,470 T410,605" strokeWidth="14" filter={`url(#${idPrefix}-blur-wide)`} />
          <path d="M250,310 Q285,390 340,490 T430,615" strokeWidth="5" strokeDasharray="8 6" />
          {/* Coast Mountains */}
          <path d="M200,330 Q220,420 265,530 T320,620" strokeWidth="10" filter={`url(#${idPrefix}-blur-wide)`} />
          {/* Torngat & Laurentian relief */}
          <path d="M905,340 Q940,410 960,480" strokeWidth="7" filter={`url(#${idPrefix}-blur-medium)`} />
          <path d="M760,570 Q840,565 925,535" strokeWidth="6" filter={`url(#${idPrefix}-blur-medium)`} />
          {/* Baffin Arctic spine */}
          <path d="M750,80 Q825,180 875,275" strokeWidth="9" filter={`url(#${idPrefix}-blur-wide)`} />
        </g>
      )}
    </g>
  );
}

export function ModernBordersOverlay({
  visible,
  showLabels = true,
  strokeColor = '#3A3530',
  strokeOpacity = 0.65,
}: {
  visible: boolean;
  showLabels?: boolean;
  strokeColor?: string;
  strokeOpacity?: number;
}) {
  if (!visible) return null;
  return (
    <g pointerEvents="none" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      {/* US State borders */}
      {usStateLines.map((u) => (
        <path
          key={u.id}
          d={u.d}
          fill="none"
          stroke={strokeColor}
          strokeWidth="0.8"
          strokeOpacity={strokeOpacity * 0.52}
          strokeDasharray="3.5 3"
        />
      ))}
      {/* Greenland modern border */}
      {greenlandData && (
        <g>
          <path
            d={greenlandData.d}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.0"
            strokeOpacity={strokeOpacity * 0.55}
          />
          {showLabels && (
            <text
              x={greenlandData.pos[0]}
              y={greenlandData.pos[1]}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-mono font-semibold"
              fontSize="10"
              letterSpacing="0.08em"
              fill="#3A3530"
              fillOpacity="0.52"
            >
              GREENLAND
            </text>
          )}
        </g>
      )}
      {/* Canadian internal province & territory borders */}
      {borderLines.map((b) => (
        <path
          key={b.id}
          d={b.d}
          fill="none"
          stroke={strokeColor}
          strokeWidth={b.id.startsWith('us') ? 1.4 : 1.1}
          strokeOpacity={strokeOpacity}
          strokeDasharray={b.id.startsWith('us') ? undefined : '5 3.5'}
        />
      ))}
      {showLabels &&
        borderLabels.map((lbl) => (
          <g key={lbl.code} transform={`translate(${lbl.pos[0]}, ${lbl.pos[1]})`}>
            <text
              textAnchor="middle"
              dominantBaseline="central"
              className="font-mono font-semibold"
              fontSize="11"
              letterSpacing="0.08em"
              fill="#1A1816"
              fillOpacity="0.65"
              stroke="#FAF8F4"
              strokeWidth="2.8"
              paintOrder="stroke"
            >
              {lbl.code}
            </text>
          </g>
        ))}
    </g>
  );
}

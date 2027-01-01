import { useMemo } from 'react';
import provincesData from '../data/provincesGeo.json';
import modernBordersData from '../data/modernBordersGeo.json';
import { FIRST_COUNTRIES } from '../data/countriesMetadata';
import {
  ModernBordersOverlay,
  StaticCanadaDefs,
  StaticCanadaUnderlay,
} from './StaticCanadaBaseLayer';
import type { BaseMapMode, ProvinceConfigId } from '../types';

export interface ProvinceUnit {
  id: string;
  name: string;
  color: string | null;
  d: string;
  cx: number;
  cy: number;
  area: number;
  bbox: [number, number, number, number];
}

interface ModernProvinceRaw {
  id: string;
  code: string;
  name: string;
  type: string;
  capital: string;
  population: string;
  d: string;
  cx: number;
  cy: number;
}

const ALL_PROVINCES = provincesData.provinces as ProvinceUnit[];
const ALL_REGION_STATES = provincesData.regionStates as ProvinceUnit[];
const MODERN_PROVINCES: (ProvinceUnit & { code: string; metaLabel: string })[] = (
  (modernBordersData as { modernProvinces?: ModernProvinceRaw[] }).modernProvinces ?? []
).map((mp) => ({
  id: mp.id,
  code: mp.code,
  name: `${mp.name} (${mp.type} · ${mp.capital}, pop. ${mp.population})`,
  metaLabel: mp.name,
  color: null,
  d: mp.d,
  cx: mp.cx,
  cy: mp.cy,
  area: 1000,
  bbox: [mp.cx - 40, mp.cy - 40, 80, 80],
}));

const MODERN_PALETTE: Record<string, string> = {
  BC: '#B8C4B4',
  AB: '#D8CDB8',
  SK: '#DFD5B8',
  MB: '#C5CEBC',
  ON: '#D3C5B8',
  QC: '#C4CBD6',
  NB: '#D8C2B8',
  NS: '#C0CDD1',
  PE: '#D6B8B4',
  NL: '#C6C2D4',
  YT: '#CBD1BF',
  NT: '#C2CED1',
  NU: '#C9C4D6',
};

const TREATY_PALETTE = [
  '#4B2E6B',
  '#2D5A43',
  '#2C536A',
  '#8C3B2B',
  '#7E6028',
  '#5D3E63',
  '#3A6B5C',
  '#6B3548',
  '#3B5B78',
  '#6E5E35',
  '#4E6B3A',
  '#2F6364',
];

const REGION_STATE_COLORS: Record<number, string> = {
  0: '#A61C1C', // Ontario
  1: '#244736', // Boreal Cascadia
  2: '#9A6B22', // Masketow
  3: '#2C536A', // Québec
  4: '#6B3548', // Wabanaki
  5: '#4B2E6B', // Borea
};

interface ProvinceMapSvgProps {
  configId: ProvinceConfigId;
  idPrefix: string;
  baseMode?: BaseMapMode;
  showFirstCountriesDotted?: boolean;
  hoveredUnitId?: string | null;
  selectedUnitId?: string | null;
  onHoverUnit?: (unit: ProvinceUnit | null) => void;
  onSelectUnit?: (unit: ProvinceUnit) => void;
  className?: string;
  compact?: boolean;
}

function isNunavik(name: string) {
  return name.toLowerCase().includes('nunavik');
}
function isInuitRegion(name: string) {
  const l = name.toLowerCase();
  return (
    l.includes('inuit nunangat') ||
    l.includes('nunavut') ||
    l.includes('nunavik') ||
    l.includes('nunakput') ||
    l.includes('nunatsiavut')
  );
}
function isHaida(name: string) {
  return name.toLowerCase().includes('gwaiiland');
}
function isEeyou(name: string) {
  return name.toLowerCase().includes('eeyou istchee');
}

export function getDisplayTitle(rawName: string): string {
  // Clean bilingual / CJK decorations softly while preserving Indigenous names
  return rawName.replace(/\s+/g, ' ').trim();
}

export function ProvinceMapSvg({
  configId,
  idPrefix,
  baseMode = 'borders',
  showFirstCountriesDotted = false,
  hoveredUnitId = null,
  selectedUnitId = null,
  onHoverUnit,
  onSelectUnit,
  className = 'w-full h-auto block',
  compact = false,
}: ProvinceMapSvgProps) {
  const interactive = Boolean(onHoverUnit || onSelectUnit);

  const styledUnits = useMemo(() => {
    if (configId === 'region-states') {
      return ALL_REGION_STATES.map((u, i) => ({
        unit: u,
        fill: REGION_STATE_COLORS[i % 6] || '#4B2E6B',
        fillOpacity: 0.72,
        stroke: '#FAF8F4',
        strokeWidth: 1.8,
        dash: undefined as string | undefined,
        role: 'Region-State',
      }));
    }

    return ALL_PROVINCES.map((u, i) => {
      const n = u.name;
      if (configId === 'treaty-56') {
        const highlightInuit = isInuitRegion(n);
        const highlightHaida = isHaida(n);
        return {
          unit: u,
          fill: highlightHaida
            ? '#A61C1C'
            : highlightInuit
            ? '#3B285C'
            : TREATY_PALETTE[i % TREATY_PALETTE.length],
          fillOpacity: highlightHaida ? 0.9 : highlightInuit ? 0.72 : 0.66,
          stroke: '#FAF8F4',
          strokeWidth: 0.9,
          dash: undefined,
          role: highlightInuit ? 'Inuit Nunangat' : highlightHaida ? 'Island Territory' : 'Treaty Province',
        };
      }

      if (configId === 'inuit-nunangat') {
        if (isInuitRegion(n)) {
          return {
            unit: u,
            fill: '#4B2E6B',
            fillOpacity: 0.82,
            stroke: '#4B2E6B',
            strokeWidth: 0.6,
            dash: undefined,
            role: 'United Inuit Nunangat',
          };
        }
        return {
          unit: u,
          fill: '#DDD6C9',
          fillOpacity: 0.55,
          stroke: '#DDD6C9',
          strokeWidth: 0.2,
          dash: undefined,
          role: 'Southern Province / Territory',
        };
      }

      if (configId === 'haida-dotted-nunavik') {
        if (isHaida(n)) {
          return {
            unit: u,
            fill: '#A61C1C',
            fillOpacity: 0.92,
            stroke: '#FAF8F4',
            strokeWidth: 1.5,
            dash: undefined,
            role: 'Haida Gwaii Territory',
          };
        }
        if (isNunavik(n)) {
          return {
            unit: u,
            fill: '#4B2E6B',
            fillOpacity: 0.28,
            stroke: '#4B2E6B',
            strokeWidth: 2.3,
            dash: '6 4',
            role: 'Dotted Autonomous Zone (Northern Québec)',
          };
        }
        if (isEeyou(n)) {
          return {
            unit: u,
            fill: '#244736',
            fillOpacity: 0.28,
            stroke: '#244736',
            strokeWidth: 1.8,
            dash: '4 3',
            role: 'Treaty Autonomous Zone (Eeyou Istchee)',
          };
        }
        return {
          unit: u,
          fill: '#E7E1D6',
          fillOpacity: 0.5,
          stroke: '#E7E1D6',
          strokeWidth: 0.15,
          dash: undefined,
          role: 'Modern Province / Territory',
        };
      }

      if (configId === 'independent-nunavik') {
        if (isNunavik(n)) {
          return {
            unit: u,
            fill: '#4B2E6B',
            fillOpacity: 0.88,
            stroke: '#FAF8F4',
            strokeWidth: 2.0,
            dash: undefined,
            role: 'Independent Nunavik Territory',
          };
        }
        if (isInuitRegion(n)) {
          return {
            unit: u,
            fill: '#2C536A',
            fillOpacity: 0.55,
            stroke: '#FAF8F4',
            strokeWidth: 1.2,
            dash: undefined,
            role: 'Sister Inuit Jurisdiction',
          };
        }
        if (isEeyou(n)) {
          return {
            unit: u,
            fill: '#244736',
            fillOpacity: 0.72,
            stroke: '#FAF8F4',
            strokeWidth: 1.4,
            dash: undefined,
            role: 'Autonomous Eeyou Istchee',
          };
        }
        if (isHaida(n)) {
          return {
            unit: u,
            fill: '#A61C1C',
            fillOpacity: 0.86,
            stroke: '#FAF8F4',
            strokeWidth: 1.4,
            dash: undefined,
            role: 'Haida Gwaii Partner',
          };
        }
        return {
          unit: u,
          fill: '#E5DFD3',
          fillOpacity: 0.45,
          stroke: '#E5DFD3',
          strokeWidth: 0.15,
          dash: undefined,
          role: 'Province / Territory',
        };
      }

      // modern baseline
      return {
        unit: u,
        fill: '#EAE4D8',
        fillOpacity: 0.52,
        stroke: '#EAE4D8',
        strokeWidth: 0.15,
        dash: undefined,
        role: 'Modern Baseline',
      };
    });
  }, [configId]);

  const showModernBorders =
    configId === 'modern' ||
    configId === 'inuit-nunangat' ||
    configId === 'haida-dotted-nunavik' ||
    configId === 'independent-nunavik';

  return (
    <svg
      viewBox="70 -135 1185 985"
      className={className}
      role="img"
      aria-label={`Static map of Canada showing ${configId} provincial configuration`}
    >
      <StaticCanadaDefs idPrefix={idPrefix} />
      <StaticCanadaUnderlay baseMode={baseMode} idPrefix={idPrefix} showNorthAmericaBlur />

      {/* Province / variant polygons */}
      {configId === 'modern' && MODERN_PROVINCES.length > 0 ? (
        <g clipPath={`url(#${idPrefix}-canada-land-clip)`}>
          {MODERN_PROVINCES.map((mp) => {
            const isSelected = selectedUnitId === mp.id;
            const isHovered = hoveredUnitId === mp.id;
            const fill = MODERN_PALETTE[mp.code] ?? '#E4DDD0';
            return (
              <path
                key={mp.id}
                d={mp.d}
                fill={isSelected ? '#4B2E6B' : isHovered ? '#7A5E99' : fill}
                fillOpacity={isSelected ? 0.86 : isHovered ? 0.74 : 0.72}
                stroke={isSelected || isHovered ? '#1A1816' : '#FAF8F4'}
                strokeWidth={isSelected ? 2.2 : isHovered ? 1.6 : 1.0}
                className={interactive ? 'cursor-pointer transition-colors duration-150' : ''}
                onMouseEnter={interactive ? () => onHoverUnit?.(mp) : undefined}
                onMouseLeave={interactive ? () => onHoverUnit?.(null) : undefined}
                onClick={interactive ? () => onSelectUnit?.(mp) : undefined}
              >
                <title>{mp.metaLabel}</title>
              </path>
            );
          })}
        </g>
      ) : (
        <g>
          {styledUnits.map(({ unit, fill, fillOpacity, stroke, strokeWidth, dash }) => {
            const isSelected = selectedUnitId === unit.id;
            const isHovered = hoveredUnitId === unit.id;
            const isSpecial =
              configId === 'treaty-56' ||
              configId === 'region-states' ||
              (configId === 'inuit-nunangat' && isInuitRegion(unit.name)) ||
              (configId === 'haida-dotted-nunavik' &&
                (isHaida(unit.name) || isNunavik(unit.name) || isEeyou(unit.name))) ||
              (configId === 'independent-nunavik' &&
                (isInuitRegion(unit.name) || isEeyou(unit.name) || isHaida(unit.name)));

            return (
              <path
                key={unit.id}
                d={unit.d}
                fill={fill}
                fillOpacity={
                  isSelected ? 0.96 : isHovered ? Math.min(0.95, fillOpacity + 0.18) : fillOpacity
                }
                stroke={isSelected || isHovered ? '#1A1816' : stroke}
                strokeWidth={isSelected ? 2.2 : isHovered ? 1.8 : strokeWidth}
                strokeDasharray={dash}
                className={interactive && isSpecial ? 'cursor-pointer transition-opacity duration-150' : ''}
                onMouseEnter={interactive && isSpecial ? () => onHoverUnit?.(unit) : undefined}
                onMouseLeave={interactive && isSpecial ? () => onHoverUnit?.(null) : undefined}
                onClick={interactive && isSpecial ? () => onSelectUnit?.(unit) : undefined}
              />
            );
          })}
        </g>
      )}

      {/* Modern internal borders where appropriate */}
      <ModernBordersOverlay
        visible={showModernBorders}
        showLabels={!compact && configId === 'modern'}
        strokeColor="#2A2622"
        strokeOpacity={configId === 'modern' ? 0.78 : 0.48}
      />

      {/* Callout labels for key featured jurisdictions */}
      {!compact && configId === 'inuit-nunangat' && (
        <g pointerEvents="none" className="font-display">
          <text
            x="640"
            y="245"
            textAnchor="middle"
            fontSize="24"
            fontWeight="600"
            fill="#FAF8F4"
            stroke="#321C4A"
            strokeWidth="4"
            paintOrder="stroke"
          >
            Inuit Nunangat
          </text>
          <text
            x="640"
            y="270"
            textAnchor="middle"
            fontSize="12"
            className="font-sans"
            fill="#FAF8F4"
            stroke="#321C4A"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            Nunakput · Nunavut · Nunavik · Nunatsiavut
          </text>
        </g>
      )}

      {!compact && configId === 'haida-dotted-nunavik' && (
        <g pointerEvents="none">
          {/* Haida Gwaii pointer */}
          <line x1="210" y1="490" x2="145" y2="515" stroke="#A61C1C" strokeWidth="1.6" />
          <circle cx="210" cy="490" r="3.5" fill="#A61C1C" />
          <text x="140" y="512" textAnchor="end" fontSize="13" fontWeight="600" fill="#7F1515">
            Haida Gwaii
          </text>
          <text x="140" y="527" textAnchor="end" fontSize="10" fill="#524B43">
            (Territory)
          </text>

          {/* Nunavik dotted zone label */}
          <text
            x="845"
            y="415"
            textAnchor="middle"
            fontSize="14"
            fontWeight="600"
            fill="#321C4A"
            stroke="#FAF8F4"
            strokeWidth="3"
            paintOrder="stroke"
          >
            Nunavik
          </text>
          <text
            x="845"
            y="431"
            textAnchor="middle"
            fontSize="10"
            fill="#4B2E6B"
            stroke="#FAF8F4"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            Autonomous zone (dotted)
          </text>

          {/* Eeyou Istchee label */}
          <text
            x="815"
            y="505"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill="#244736"
            stroke="#FAF8F4"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            Eeyou Istchee
          </text>
        </g>
      )}

      {!compact && configId === 'independent-nunavik' && (
        <g pointerEvents="none">
          <text
            x="845"
            y="415"
            textAnchor="middle"
            fontSize="15"
            fontWeight="600"
            fill="#FAF8F4"
            stroke="#321C4A"
            strokeWidth="3.5"
            paintOrder="stroke"
          >
            Nunavik
          </text>
          <text
            x="845"
            y="432"
            textAnchor="middle"
            fontSize="10"
            fill="#FAF8F4"
            stroke="#321C4A"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            Standalone Territory
          </text>
          <text
            x="815"
            y="505"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill="#FAF8F4"
            stroke="#244736"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            Eeyou Istchee
          </text>
        </g>
      )}

      {!compact && configId === 'region-states' && (
        <g pointerEvents="none">
          {ALL_REGION_STATES.map((rs) => {
            const label = rs.name
              .replace(/[\u1400-\u167F\u4E00-\u9FFF]+/g, '')
              .split('|')[0]
              .trim();
            return (
              <text
                key={rs.id}
                x={rs.cx}
                y={rs.cy}
                textAnchor="middle"
                fontSize="15"
                fontWeight="600"
                className="font-display"
                fill="#FAF8F4"
                stroke="#1A1816"
                strokeWidth="3.5"
                paintOrder="stroke"
              >
                {label}
              </text>
            );
          })}
        </g>
      )}

      {/* Optional First Countries dotted-line coexistence overlay (used on Politics page!) */}
      {showFirstCountriesDotted && (
        <g pointerEvents="none" aria-label="First Countries dotted boundary overlay">
          {FIRST_COUNTRIES.map((c) => (
            <path
              key={c.id}
              d={c.d}
              fill="none"
              stroke="#321C4A"
              strokeWidth="1.35"
              strokeDasharray="3.2 3"
              strokeOpacity="0.82"
            />
          ))}
        </g>
      )}

      {/* Subtle framing vignette */}
      <rect
        x="70"
        y="-135"
        width="1185"
        height="985"
        fill={`url(#${idPrefix}-vignette)`}
        pointerEvents="none"
      />
    </svg>
  );
}

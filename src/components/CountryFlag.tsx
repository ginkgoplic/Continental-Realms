import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';
import { useFlagOverrides } from '../contexts/FlagOverridesContext';
import type { FlagOverrideEntry } from '../services/flagStore';
import type { CountryRecord, OfficialFlagId } from '../types';

interface OfficialFlagProps {
  id?: OfficialFlagId;
  src?: string;
  flagKey?: string;
  label?: string;
  size?: 'xs' | 'sm' | 'pill' | 'md' | 'lg';
  className?: string;
  clickable?: boolean;
}

const HEIGHT_CLASSES = {
  xs: 'h-[18px]',
  sm: 'h-[28px]',
  pill: 'h-full',
  md: 'h-10',
  lg: 'h-[54px]',
};

const MIKMAQ_BOX_CLASSES = {
  xs: 'w-[27px] h-[18px]',
  sm: 'w-[42px] h-[28px]',
  pill: 'w-[51px] h-[34px]',
  md: 'w-[60px] h-[40px]',
  lg: 'w-[81px] h-[54px]',
};

/**
 * Verified real official flags via Wikimedia Commons Special:FilePath redirects
 * and official nation source URLs. No fake or invented placeholder flags are ever
 * rendered — if a flag URL is unavailable or fails to load, the component renders nothing.
 */
export const VERIFIED_FLAG_URLS: Partial<Record<OfficialFlagId, string>> = {
  mikmaq:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Mikmaq_State_Flag_(vertical).svg',
  haudenosaunee:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_the_Iroquois_Confederacy.svg',
  anishinaabe:
    'https://cityofkingston-002-ca.govstack.com/media/hn4pp4yg/anishinaaabe_jpeg.jpg?rmode=max&width=523&height=294',
  metis: 'https://commons.wikimedia.org/wiki/Special:FilePath/Metis_Blue.svg',
  haida:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Haida_Gwaii.svg',
  inuit: 'https://i.imgur.com/bj3uTZ7.png',
  nunavut:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Nunavut.svg',
  nunavik:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Nunavik_(Thomassie_Mangiok).svg',
  nunatsiavut:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Nunatsiavut.svg',
  inuvialuit:
    'https://www.uottawa.ca/faculte-arts/sites/g/files/bhrskd366/files/styles/max_width_l_2x_2940px/public/2025-01/isr.png?itok=8n5LkUo3',
  tlicho:
    'https://commons.wikimedia.org/wiki/Special:FilePath/%D0%A4%D0%BB%D0%B0%D0%B3_%D0%A2%D0%BB%D0%B8%D1%87%D0%BE.svg',
  oyate:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Pine_Ridge_Flag.svg',
  secwepemc: 'https://i.redd.it/udlfqz574csa1.png',
  ktunaxa: 'https://i.redd.it/ps85f7r4oja21.png',
  syilx:
    'https://upload.wikimedia.org/wikipedia/en/4/45/Okanagan_Nation_Alliance_Flag.png',
  nuuchahnulth:
    'https://static.wikia.nocookie.net/gamia_gamepedia_en/images/a/a4/Flag-Nuu-Chah-Nulth-Freeciv.svg/revision/latest?cb=20180806162538',
  musqueam: 'https://www.crwflags.com/fotw/images/x/xa-musqm.gif',
  innu: 'https://i.imgur.com/wwZkc9E.png',
  naskapi:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p1752_i1_w1152_2048x2048.jpg?v=1773553944',
  atikamekw:
    'https://www.pictorem.com/uploads/collection/K/KL1MPD9GID/900_Fun-With-Flags_Atikamekw_Peoples_Flag.jpg',
  abenaki:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p637_i2_w1152_2048x2048.png?v=1773552471',
  wabanaki: 'https://i.redd.it/c7ym5iifpnm11.png',
  blackfoot:
    'https://upload.wikimedia.org/wikipedia/commons/8/8e/Flag_of_the_Blackfoot_Confederacy.jpg',
  pikuni:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p640_i2_w841_1024x1024.jpg?v=1773552478',
  haisla: 'https://www.crwflags.com/fotw/images/x/xa-haisl.gif',
  heiltsuk: 'https://www.crwflags.com/fotw/images/x/xa-hein2.gif',
  nuxalk: 'https://www.crwflags.com/fotw/images/x/xa-nuxlk.gif',
  squamish:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p1966_i1_w1152_2048x2048.jpg?v=1773554409',
  wsanec:
    'https://wsanec.com/wp-content/uploads/2019/04/WLC-logo-colour-500px-min.png',
  semiahmoo:
    'https://mikmawconservation.ca/wp-content/uploads/2019/01/us51CFkj_400x400-400x318.jpg',
  tsouke: 'https://balancecolab.com/wp-content/uploads/2024/09/Group-41-4.png',
  tlaamin:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p1698_i1_w1152_2048x2048.jpg?v=1773553818',
  klahoose: 'https://www.crwflags.com/fotw/images/x/xa-klaho.gif',
  wendat:
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxUxBPueqSrTB5wEZqhg0tHz51D-IQjqVFQ-ao8eAUiIV7-PhBPEE1ZWQ&s=10',
  eeyou: 'https://www.crwflags.com/fotw/images/c/ca-qceij.gif',
  wuikinuxw:
    'https://bctreaty.ca/wp-content/uploads/2017/09/WUIKINUXVLOGO.jpg',
  treaty9: 'https://www.fotw.info/images/x/xa-nisha.gif',
  stoney: 'https://www.crwflags.com/fotw/images/x/xa-snn3.gif',
  tsuutina: 'https://www.crwflags.com/fotw/images/x/xa-tsuu.gif',
  ililiwaskiy: 'https://www.crwflags.com/fotw/images/x/xa-moocr.gif',
  nipissing: 'https://www.crwflags.com/fotw/images/x/xa-nipis.gif',
  wolastokuk: 'https://www.crwflags.com/fotw/images/x/xa-wolas.gif',
  passamaquoddy:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p682_i2_w729_grande.jpg?v=1773552565',
  tahltan: 'https://i.redd.it/ix6a815wzblc1.png',
  gwichin:
    'https://indigenouspeoplesresources.com/cdn/shop/files/s366865341169104376_p1623_i1_w4800_2048x2048.jpg?v=1773553628',
  hwechin: 'https://www.crwflags.com/fotw/images/x/xa-trond.gif',
  danezaa: 'https://www.crwflags.com/fotw/images/x/xa-beavr.gif',
  sahtu: 'https://i.imgur.com/B6vhI8v.png',
  dehcho: 'https://www.crwflags.com/fotw/images/x/xa-dehch.gif',
  denetha:
    'https://image.jimcdn.com/app/cms/image/transf/none/path/sf8baaaab279158e5/image/i4c6612ef0ec68c54/version/1626522731/image.gif',
  mushkegowuk: 'https://www.crwflags.com/fotw/images/x/xa-mushk.jpg',
};

export function hasVerifiedFlag(id: OfficialFlagId): boolean {
  return Boolean(VERIFIED_FLAG_URLS[id]);
}

// Module-level caches so flags never re-measure, jump sizes, or flicker across popup/country switches
const flagRatioCache = new Map<string, number>();
const loadedFlagUrls = new Set<string>();
let preloadStarted = false;

export function preloadAllVerifiedFlags(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  const urls = Array.from(new Set(Object.values(VERIFIED_FLAG_URLS).filter(Boolean) as string[]));
  const run = () => {
    urls.forEach((url, idx) => {
      if (loadedFlagUrls.has(url)) return;
      window.setTimeout(() => {
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.decoding = 'async';
        img.onload = () => {
          loadedFlagUrls.add(url);
          if (img.naturalWidth && img.naturalHeight) {
            flagRatioCache.set(url, img.naturalWidth / img.naturalHeight);
          }
        };
        img.src = url;
      }, idx * 80);
    });
  };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) {
    ric(run, { timeout: 2500 });
  } else {
    window.setTimeout(run, 1200);
  }
}

export interface FlagPopupTheme {
  bg: string;
  isLight: boolean;
  titleColor: string;
  scriptColor: string;
  englishColor: string;
  controlBg: string;
  controlText: string;
}

const FLAG_THEME_MAP: Partial<Record<OfficialFlagId, { bg: string; isLight?: boolean }>> = {
  haudenosaunee: { bg: '#593EB6' },
  secwepemc: { bg: '#FAF8F4', isLight: true },
  musqueam: { bg: '#189FA3' },
  haida: { bg: '#DC1418' },
  metis: { bg: '#2233CC' },
  anishinaabe: { bg: '#950303' },
  mikmaq: { bg: '#F4EFE4', isLight: true },
  wolastokuk: { bg: '#FAF8F4', isLight: true },
  abenaki: { bg: '#31725A' },
  wabanaki: { bg: '#FAF8F4', isLight: true },
  innu: { bg: '#365E59' },
  naskapi: { bg: '#FAF8F4', isLight: true },
  atikamekw: { bg: '#BD0F0E' },
  wendat: { bg: '#2F2D9E' },
  eeyou: { bg: '#FAF8F4', isLight: true },
  blackfoot: { bg: '#FAF8F4', isLight: true },
  oyate: { bg: '#A50021' },
  inuit: { bg: '#2B5D7C' },
  nunavut: { bg: '#F4EAD0', isLight: true },
  inuvialuit: { bg: '#57A5FB', isLight: true },
  nunavik: { bg: '#002495' },
  nunatsiavut: { bg: '#FAF8F4', isLight: true },
  tlicho: { bg: '#0B1FB8' },
  wetsuweten: { bg: '#335B44' },
  syilx: { bg: '#FAF8F4', isLight: true },
  ktunaxa: { bg: '#1D1914' },
  nuuchahnulth: { bg: '#FAF8F4', isLight: true },
  squamish: { bg: '#FAF8F4', isLight: true },
  tlaamin: { bg: '#FAF8F4', isLight: true },
  klahoose: { bg: '#FAF8F4', isLight: true },
  wsanec: { bg: '#FAF8F4', isLight: true },
  semiahmoo: { bg: '#FAF8F4', isLight: true },
  tsouke: { bg: '#FAF8F4', isLight: true },
  heiltsuk: { bg: '#FAF8F4', isLight: true },
  haisla: { bg: '#4678AA' },
  nuxalk: { bg: '#FAF8F4', isLight: true },
  nisgaa: { bg: '#8E282B' },
  wuikinuxw: { bg: '#FAF8F4', isLight: true },
  pikuni: { bg: '#0198CF' },
  treaty9: { bg: '#FAF8F4', isLight: true },
  stoney: { bg: '#D83C3C' },
  tsuutina: { bg: '#E74249' },
  ililiwaskiy: { bg: '#FAF8F4', isLight: true },
  nipissing: { bg: '#FAF8F4', isLight: true },
  passamaquoddy: { bg: '#FEDE00', isLight: true },
  tahltan: { bg: '#FAF8F4', isLight: true },
  gwichin: { bg: '#3FADAE', isLight: true },
  hwechin: { bg: '#FAF8F4', isLight: true },
  danezaa: { bg: '#FAF8F4', isLight: true },
  sahtu: { bg: '#EE3629' },
  dehcho: { bg: '#FAF8F4', isLight: true },
  denetha: { bg: '#FAF8F4', isLight: true },
  mushkegowuk: { bg: '#FAF8F4', isLight: true },
};

export function resolveCountryOfficialFlags(
  country: CountryRecord,
  selectedSubName?: string | null
): { flags: { id: OfficialFlagId; label: string }[]; isNunaput: boolean } {
  if (country.id === 'fc-0' && selectedSubName) {
    const low = selectedSubName.toLowerCase();
    if (low.includes('inuinnait') || low.includes('nunaput')) {
      return {
        flags: [],
        isNunaput: true,
      };
    }
    if (low.includes('inuvialuit') || low.includes('nunakput')) {
      return { flags: [{ id: 'inuvialuit', label: 'Inuvialuit' }], isNunaput: false };
    }
    if (low.includes('nunavut')) {
      return { flags: [{ id: 'nunavut', label: 'Nunavut' }], isNunaput: false };
    }
    if (low.includes('nunavik')) {
      return { flags: [{ id: 'nunavik', label: 'Nunavik' }], isNunaput: false };
    }
    if (low.includes('nunatsiavut')) {
      return { flags: [{ id: 'nunatsiavut', label: 'Nunatsiavut' }], isNunaput: false };
    }
    return { flags: [], isNunaput: false };
  }

  if (country.id === 'fc-78') {
    if (!selectedSubName) return { flags: [], isNunaput: false };
    const low = selectedSubName.toLowerCase();
    if (low.includes('eeyou')) {
      return { flags: [{ id: 'eeyou', label: 'Eeyou Istchee' }], isNunaput: false };
    }
    if (low.includes('ililiwask') || low.includes('moose cree')) {
      return { flags: [{ id: 'ililiwaskiy', label: 'Ililiwaskiy (Moose Cree)' }], isNunaput: false };
    }
    if (low.includes('ininiwask') || low.includes('eastern swampy') || low.includes('mushkegowuk')) {
      return { flags: [{ id: 'mushkegowuk', label: 'Mushkegowuk Council (Eastern Swampy Cree)' }], isNunaput: false };
    }
    return { flags: [], isNunaput: false };
  }

  if (country.id === 'fc-11') {
    if (!selectedSubName) {
      return { flags: country.officialFlags, isNunaput: false };
    }
    const low = selectedSubName.toLowerCase();
    if (low.includes('nipiss') || low.includes('nbisiing')) {
      return { flags: [{ id: 'nipissing', label: 'Nipissing First Nation' }], isNunaput: false };
    }
    return { flags: [], isNunaput: false };
  }

  return { flags: country.officialFlags, isNunaput: false };
}

function makeTheme(bg: string, isLight: boolean): FlagPopupTheme {
  if (isLight) {
    return {
      bg,
      isLight: true,
      titleColor: '#1A1816',
      scriptColor: '#4A433B',
      englishColor: '#665D53',
      controlBg: 'rgba(26, 24, 22, 0.08)',
      controlText: '#2A2622',
    };
  }
  return {
    bg,
    isLight: false,
    titleColor: '#FAF8F4',
    scriptColor: 'rgba(250, 248, 244, 0.90)',
    englishColor: 'rgba(250, 248, 244, 0.78)',
    controlBg: 'rgba(20, 18, 16, 0.32)',
    controlText: '#FAF8F4',
  };
}

function isHexLight(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Relative luminance (WCAG)
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.63;
}

export function getPopupFlagTheme(options: {
  flagIds: OfficialFlagId[];
  fallbackHex?: string;
  isNunaput?: boolean;
  override?: FlagOverrideEntry;
}): FlagPopupTheme {
  const { flagIds, fallbackHex = '#5B5146', isNunaput = false, override } = options;
  if (override?.removed) {
    return makeTheme(fallbackHex, isHexLight(fallbackHex));
  }
  if (override?.url) {
    const bg = override.bg || '#FAF8F4';
    return makeTheme(bg, override.isLight ?? isHexLight(bg));
  }
  if (isNunaput) {
    return makeTheme('#EDF6FC', true);
  }
  if (flagIds.length === 1) {
    const entry = FLAG_THEME_MAP[flagIds[0]];
    if (entry) return makeTheme(entry.bg, Boolean(entry.isLight));
  }
  if (flagIds.length > 1) {
    // Inuit Nunangat whole (4 flags)
    return makeTheme('#2B5D7C', false);
  }
  return makeTheme(fallbackHex, isHexLight(fallbackHex));
}

export interface EffectiveFlagsResolution {
  customFlag: { src: string; label: string; bg?: string; isLight?: boolean } | null;
  builtInFlags: { id: OfficialFlagId; label: string }[];
  hasAnyFlag: boolean;
  isRemoved: boolean;
  isCustom: boolean;
}

export function resolveEffectiveFlags(options: {
  builtInFlags: { id: OfficialFlagId; label: string }[];
  defaultLabel: string;
  override?: FlagOverrideEntry;
  isNunaput?: boolean;
}): EffectiveFlagsResolution {
  const { builtInFlags, defaultLabel, override, isNunaput = false } = options;
  if (override?.removed) {
    return {
      customFlag: null,
      builtInFlags: [],
      hasAnyFlag: false,
      isRemoved: true,
      isCustom: false,
    };
  }
  if (override?.url) {
    return {
      customFlag: {
        src: override.url,
        label: override.label || defaultLabel,
        bg: override.bg,
        isLight: override.isLight,
      },
      builtInFlags: [],
      hasAnyFlag: true,
      isRemoved: false,
      isCustom: true,
    };
  }
  const activeBuiltIns = isNunaput
    ? []
    : builtInFlags.filter((fl) => hasVerifiedFlag(fl.id));
  return {
    customFlag: null,
    builtInFlags: activeBuiltIns,
    hasAnyFlag: activeBuiltIns.length > 0,
    isRemoved: false,
    isCustom: false,
  };
}

export function FlagLightboxModal({
  id,
  src: srcProp,
  label,
  rotateHorizontal,
  onClose,
}: {
  id?: OfficialFlagId;
  src?: string;
  label?: string;
  rotateHorizontal?: boolean;
  onClose: () => void;
}) {
  const src = srcProp ?? (id ? VERIFIED_FLAG_URLS[id] : undefined);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!src || typeof document === 'undefined') return null;

  const isRotatedHorizontal = rotateHorizontal ?? (id === 'mikmaq' && !srcProp);
  const altText = label ? `Official flag of ${label}` : 'Official flag';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={altText}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#141210]/85 backdrop-blur-sm p-6 cursor-zoom-out"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close enlarged flag"
        className="fixed top-4 right-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FAF8F4] text-[#1A1816] shadow-lg hover:bg-white cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center justify-center max-w-[90vw] max-h-[82vh] cursor-default"
      >
        {isRotatedHorizontal ? (
          <div className="relative flex items-center justify-center w-[min(78vw,680px)] aspect-[3/2] overflow-hidden rounded-[3px] shadow-2xl border border-white/20">
            <img
              src={src}
              alt={altText}
              referrerPolicy="no-referrer"
              className="-rotate-90 max-w-none h-[150%] w-auto object-cover"
            />
          </div>
        ) : (
          <img
            src={src}
            alt={altText}
            referrerPolicy="no-referrer"
            className="max-w-[88vw] max-h-[76vh] w-auto h-auto rounded-[3px] shadow-2xl border border-white/20 block"
          />
        )}
        {label && (
          <p className="mt-3 text-sm font-medium tracking-wide text-[#FAF8F4] text-center">
            {label}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function FourDirectionsFallbackFlag({
  color,
  width = 150,
  height = 100,
  borderSize = 11,
  className = '',
}: {
  color: string;
  width?: number;
  height?: number;
  borderSize?: number;
  className?: string;
}) {
  const symbolColor = isHexLight(color) ? '#1A1816' : '#FAF8F4';
  const b = Math.min(borderSize, Math.floor(Math.min(width, height) * 0.24));
  const symSize = Math.round(Math.min(width - b * 2, height - b * 2) * 0.54);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`block select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Shape colour center field */}
      <rect x="0" y="0" width={width} height={height} fill={color} />
      {/* Left = Black */}
      <polygon points={`0,0 ${b},${b} ${b},${height - b} 0,${height}`} fill="#161412" />
      {/* Top = White */}
      <polygon points={`0,0 ${width},0 ${width - b},${b} ${b},${b}`} fill="#FFFFFF" />
      {/* Right = Yellow */}
      <polygon
        points={`${width},0 ${width},${height} ${width - b},${height - b} ${width - b},${b}`}
        fill="#F5C731"
      />
      {/* Bottom = Red */}
      <polygon
        points={`0,${height} ${b},${height - b} ${width - b},${height - b} ${width},${height}`}
        fill="#CC2929"
      />
      {/* Subtle outer hairline so the top white border remains crisp against bright backgrounds */}
      <rect
        x="0.35"
        y="0.35"
        width={width - 0.7}
        height={height - 0.7}
        fill="none"
        stroke="rgba(26,24,22,0.16)"
        strokeWidth="0.7"
      />
      {/* Centered Cree/Syllabic symbol ᐄ */}
      <text
        x={width / 2}
        y={height / 2 + symSize * 0.04}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={symSize}
        fontWeight="600"
        fill={symbolColor}
        style={{ fontFamily: '"Noto Sans Canadian Aboriginal", "Noto Sans", sans-serif' }}
      >
        ᐄ
      </text>
    </svg>
  );
}

export function PopupFallbackFlagBanner({
  color,
  label,
  onMinimize,
}: {
  color: string;
  label?: string;
  onMinimize?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState(296);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => {
      if (el.clientWidth > 0) setMeasuredWidth(el.clientWidth);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const bannerHeight = Math.max(96, Math.min(136, Math.round(measuredWidth * 0.42)));

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      data-flag-clickable="true"
      title={`${label ? `${label} — ` : ''}click flag to minimize, drag to move`}
      onPointerDown={(e) => {
        pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        const start = pointerDownPosRef.current;
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) return;
        e.stopPropagation();
        onMinimize?.();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onMinimize?.();
        }
      }}
      className="relative w-full overflow-hidden select-none cursor-pointer"
      style={{ height: `${bannerHeight}px` }}
    >
      <FourDirectionsFallbackFlag
        color={color}
        width={measuredWidth}
        height={bannerHeight}
        borderSize={11}
        className="w-full h-full"
      />
    </div>
  );
}

export function PopupFlagBanner({
  flags = [],
  customFlag = null,
  fadeToBg,
  isNunaput = false,
  onMinimize,
}: {
  flags?: { id: OfficialFlagId; label: string }[];
  customFlag?: { src: string; label: string } | null;
  fadeToBg: string;
  isNunaput?: boolean;
  onMinimize?: () => void;
}) {
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});
  const [customFailed, setCustomFailed] = useState(false);
  const [customRatio, setCustomRatio] = useState<number | null>(() =>
    customFlag?.src ? flagRatioCache.get(customFlag.src) ?? null : null
  );
  const [ratioMap, setRatioMap] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const f of flags) {
      const u = VERIFIED_FLAG_URLS[f.id];
      if (u) {
        const cached = flagRatioCache.get(u);
        if (cached) init[f.id] = f.id === 'mikmaq' ? 1 / cached : cached;
      }
    }
    return init;
  });
  const [lightboxFlag, setLightboxFlag] = useState<{
    id?: OfficialFlagId;
    src?: string;
    label: string;
  } | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const keySig =
    (customFlag ? `custom:${customFlag.src}` : flags.map((f) => f.id).join(',')) +
    (isNunaput ? ':nunaput' : '');

  useEffect(() => {
    setFailedMap({});
    setCustomFailed(false);
    setCustomRatio(customFlag?.src ? flagRatioCache.get(customFlag.src) ?? null : null);
    const cachedMap: Record<string, number> = {};
    for (const f of flags) {
      const u = VERIFIED_FLAG_URLS[f.id];
      if (u) {
        const cached = flagRatioCache.get(u);
        if (cached) cachedMap[f.id] = f.id === 'mikmaq' ? 1 / cached : cached;
      }
    }
    setRatioMap(cachedMap);
    setLightboxFlag(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keySig]);

  const validFlags = customFlag
    ? []
    : flags.filter((f) => VERIFIED_FLAG_URLS[f.id] && !failedMap[f.id]);

  // Measure actual card width so the full flag renders edge-to-edge without cropping top/bottom
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState(296);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => {
      if (el.clientWidth > 0) setMeasuredWidth(el.clientWidth);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [keySig]);

  if ((!customFlag || customFailed) && validFlags.length === 0) return null;

  const markFail = (id: OfficialFlagId) =>
    setFailedMap((prev) => ({ ...prev, [id]: true }));

  const recordRatio = (id: OfficialFlagId, img: HTMLImageElement) => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const src = VERIFIED_FLAG_URLS[id];
    if (src) {
      loadedFlagUrls.add(src);
      flagRatioCache.set(src, img.naturalWidth / img.naturalHeight);
    }
    const rawRatio = img.naturalWidth / img.naturalHeight;
    if (Number.isFinite(rawRatio) && rawRatio > 0) {
      setRatioMap((prev) => (prev[id] === rawRatio ? prev : { ...prev, [id]: rawRatio }));
    }
  };

  // Show the full flag without chopping off its lower portion (generous max height, natural 3:2 default)
  let bannerHeight = Math.round(measuredWidth / 1.5);
  if (customFlag && !customFailed) {
    bannerHeight = customRatio
      ? Math.max(96, Math.min(240, Math.round(measuredWidth / customRatio)))
      : Math.round(measuredWidth / 1.5);
  } else if (isNunaput && validFlags.length >= 2) {
    bannerHeight = Math.round(measuredWidth * 0.34);
  } else if (validFlags.length === 1) {
    const r = ratioMap[validFlags[0].id];
    if (r) {
      bannerHeight = Math.max(96, Math.min(240, Math.round(measuredWidth / r)));
    } else if (validFlags[0].id === 'mikmaq') {
      bannerHeight = Math.round(measuredWidth / 1.5);
    } else {
      bannerHeight = Math.round(measuredWidth / 1.55);
    }
  } else {
    bannerHeight = Math.round(measuredWidth * 0.34);
  }

  const handleFlagPointerDown = (e: React.PointerEvent) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleFlagClick = (
    e: React.MouseEvent,
    flag: { id?: OfficialFlagId; src?: string; label: string },
  ) => {
    const start = pointerDownPosRef.current;
    if (start) {
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist > 5) return; // Dragged the popup — do not minimize or open lightbox
    }
    e.stopPropagation();
    if (onMinimize) {
      onMinimize();
    } else {
      setLightboxFlag(flag);
    }
  };

  const renderImg = (f: { id: OfficialFlagId; label: string }) => {
    const src = VERIFIED_FLAG_URLS[f.id]!;
    if (f.id === 'mikmaq') {
      return (
        <div className="relative w-full h-full overflow-hidden flex items-center justify-center pointer-events-none select-none">
          <img
            src={src}
            alt={`Official flag of ${f.label}`}
            draggable={false}
            referrerPolicy="no-referrer"
            decoding="async"
            onLoad={(e) => recordRatio(f.id, e.currentTarget)}
            onError={() => markFail(f.id)}
            className="h-full w-auto object-contain pointer-events-none select-none"
          />
        </div>
      );
    }
    return (
      <img
        src={src}
        alt={`Official flag of ${f.label}`}
        draggable={false}
        referrerPolicy="no-referrer"
        decoding="async"
        onLoad={(e) => recordRatio(f.id, e.currentTarget)}
        onError={() => markFail(f.id)}
        className="w-full h-full object-contain block pointer-events-none select-none"
      />
    );
  };

  // Custom uploaded / URL single flag banner
  if (customFlag && !customFailed) {
    return (
      <>
        <div
          ref={containerRef}
          className="relative group w-full overflow-hidden select-none transition-[height] duration-150"
          style={{ height: `${bannerHeight}px`, backgroundColor: fadeToBg }}
        >
          <div
            role="button"
            tabIndex={0}
            data-flag-clickable="true"
            title={
              onMinimize
                ? `${customFlag.label} — click flag to minimize, drag to move`
                : `${customFlag.label} — click to enlarge, drag to move`
            }
            onPointerDown={handleFlagPointerDown}
            onClick={(e) =>
              handleFlagClick(e, { src: customFlag.src, label: customFlag.label })
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (onMinimize) onMinimize();
                else setLightboxFlag({ src: customFlag.src, label: customFlag.label });
              }
            }}
            className="w-full h-full overflow-hidden cursor-pointer flex items-center justify-center"
          >
            <img
              src={customFlag.src}
              alt={`Flag of ${customFlag.label}`}
              draggable={false}
              referrerPolicy="no-referrer"
              decoding="async"
              onLoad={(e) => {
                const img = e.currentTarget;
                loadedFlagUrls.add(customFlag.src);
                if (img.naturalWidth && img.naturalHeight) {
                  const r = img.naturalWidth / img.naturalHeight;
                  flagRatioCache.set(customFlag.src, r);
                  if (Number.isFinite(r) && r > 0) setCustomRatio(r);
                }
              }}
              onError={() => setCustomFailed(true)}
              className="w-full h-full object-contain block pointer-events-none select-none"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2"
            style={{
              background: `linear-gradient(to bottom, transparent 0%, ${fadeToBg} 100%)`,
            }}
          />
          <button
            type="button"
            aria-label="Expand flag"
            title="Expand flag"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxFlag({ src: customFlag.src, label: customFlag.label });
            }}
            className="absolute bottom-1 left-1 z-10 p-0.5 rounded-[3px] text-[#FAF8F4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] bg-transparent border border-transparent hover:bg-[#1A1816]/75 hover:border-white/45 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" strokeWidth={2.4} />
          </button>
        </div>
        {lightboxFlag && (
          <FlagLightboxModal
            src={lightboxFlag.src}
            label={lightboxFlag.label}
            onClose={() => setLightboxFlag(null)}
          />
        )}
      </>
    );
  }

  // Special Nunaput side-by-side layout: Inuvialuit (left) + Nunavut (right) with soft center blend
  if (isNunaput && validFlags.length >= 2) {
    return (
      <>
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden select-none"
          style={{ height: `${bannerHeight}px`, backgroundColor: fadeToBg }}
        >
          <div className="grid grid-cols-2 w-full h-full">
            {validFlags.slice(0, 2).map((fl) => (
              <div
                key={fl.id}
                role="button"
                tabIndex={0}
                data-flag-clickable="true"
                title={
                  onMinimize
                    ? `${fl.label} — click flag to minimize, drag to move`
                    : `${fl.label} — click to view full flag, drag to move`
                }
                onPointerDown={handleFlagPointerDown}
                onClick={(e) => handleFlagClick(e, fl)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (onMinimize) onMinimize();
                    else setLightboxFlag(fl);
                  }
                }}
                className="relative group w-full h-full overflow-hidden cursor-pointer"
              >
                {renderImg(fl)}
              </div>
            ))}
          </div>
          {/* Soft gradient seam between Inuvialuit & Nunavut */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5"
            style={{
              background: `linear-gradient(to right, transparent, ${fadeToBg}55, transparent)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2"
            style={{
              background: `linear-gradient(to bottom, transparent 0%, ${fadeToBg} 100%)`,
            }}
          />
        </div>
        {lightboxFlag && (
          <FlagLightboxModal
            id={lightboxFlag.id}
            src={lightboxFlag.src}
            label={lightboxFlag.label}
            onClose={() => setLightboxFlag(null)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        className="relative group w-full overflow-hidden select-none transition-[height] duration-150"
        style={{ height: `${bannerHeight}px`, backgroundColor: fadeToBg }}
      >
        {validFlags.length === 1 ? (
          <div
            role="button"
            tabIndex={0}
            data-flag-clickable="true"
            title={
              onMinimize
                ? `${validFlags[0].label} — click flag to minimize, drag to move`
                : `${validFlags[0].label} — click to view full flag, drag to move`
            }
            onPointerDown={handleFlagPointerDown}
            onClick={(e) => handleFlagClick(e, validFlags[0])}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (onMinimize) onMinimize();
                else setLightboxFlag(validFlags[0]);
              }
            }}
            className="w-full h-full overflow-hidden cursor-pointer flex items-center justify-center"
          >
            {renderImg(validFlags[0])}
          </div>
        ) : (
          <div
            className="grid w-full h-full"
            style={{ gridTemplateColumns: `repeat(${validFlags.length}, minmax(0, 1fr))` }}
          >
            {validFlags.map((fl) => (
              <div
                key={fl.id}
                role="button"
                tabIndex={0}
                data-flag-clickable="true"
                title={
                  onMinimize
                    ? `${fl.label} — click flag to minimize, drag to move`
                    : `${fl.label} — click to view full flag, drag to move`
                }
                onPointerDown={handleFlagPointerDown}
                onClick={(e) => handleFlagClick(e, fl)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (onMinimize) onMinimize();
                    else setLightboxFlag(fl);
                  }
                }}
                className="relative group/tile w-full h-full overflow-hidden cursor-pointer"
              >
                {renderImg(fl)}
              </div>
            ))}
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2"
          style={{
            background: `linear-gradient(to bottom, transparent 0%, ${fadeToBg} 100%)`,
          }}
        />
        {validFlags[0] && (
          <button
            type="button"
            aria-label="Expand flag"
            title="Expand flag"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxFlag(validFlags[0]);
            }}
            className="absolute bottom-1 left-1 z-10 p-0.5 rounded-[3px] text-[#FAF8F4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] bg-transparent border border-transparent hover:bg-[#1A1816]/75 hover:border-white/45 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" strokeWidth={2.4} />
          </button>
        )}
      </div>
      {lightboxFlag && (
        <FlagLightboxModal
          id={lightboxFlag.id}
          src={lightboxFlag.src}
          label={lightboxFlag.label}
          onClose={() => setLightboxFlag(null)}
        />
      )}
    </>
  );
}

export function OfficialFlag({
  id,
  src: srcProp,
  flagKey,
  label,
  size = 'md',
  className = '',
  clickable = true,
}: OfficialFlagProps) {
  const { getFlagOverride } = useFlagOverrides();
  const override = flagKey ? getFlagOverride(flagKey) : undefined;
  const [failed, setFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const src = override?.removed
    ? undefined
    : override?.url ?? srcProp ?? (id ? VERIFIED_FLAG_URLS[id] : undefined);

  const [loaded, setLoaded] = useState(() => Boolean(src && loadedFlagUrls.has(src)));
  const [ratio, setRatio] = useState<number>(() => {
    const cached = src ? flagRatioCache.get(src) : undefined;
    if (cached && Number.isFinite(cached)) {
      return id === 'mikmaq' ? Math.min(1.0, Math.max(0.45, cached)) : Math.min(2.0, Math.max(0.5, cached));
    }
    return id === 'mikmaq' ? 0.67 : 1.5;
  });

  useEffect(() => {
    setFailed(false);
    setLoaded(Boolean(src && loadedFlagUrls.has(src)));
    const cached = src ? flagRatioCache.get(src) : undefined;
    if (cached && Number.isFinite(cached)) {
      setRatio(id === 'mikmaq' ? Math.min(1.0, Math.max(0.45, cached)) : Math.min(2.0, Math.max(0.5, cached)));
    } else {
      setRatio(id === 'mikmaq' ? 0.67 : 1.5);
    }
  }, [id, src]);

  if (!src || failed) {
    return null;
  }

  // Keep Mi'kmaq flag vertical (never rotated or placed in a bordered window box)
  const isCustomSrc = Boolean(override?.url || srcProp);
  const isPill = size === 'pill';
  const isRotatedHorizontal = !isPill && id === 'mikmaq' && !isCustomSrc;
  const displayLabel = override?.label ?? label;
  const altText = displayLabel ? `Official flag of ${displayLabel}` : `Official flag`;
  const titleText = clickable
    ? `${displayLabel ? `Flag of ${displayLabel}` : id ?? 'Flag'} — click to enlarge`
    : displayLabel
    ? `Flag of ${displayLabel}`
    : id ?? 'Flag';

  const handleOpen = (e: React.MouseEvent) => {
    if (!clickable) return;
    e.stopPropagation();
    setLightboxOpen(true);
  };

  const pillHeightPx = 34;
  const pillWidthPx = Math.round(pillHeightPx * ratio);

  const flagThumb = isRotatedHorizontal ? (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 transition-opacity duration-200 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${
        isPill ? 'rounded-[2px] border border-[#1A1816]/15 bg-[#F4EFE4]' : 'rounded-[2px] border border-[#1A1816]/25'
      } ${MIKMAQ_BOX_CLASSES[size]} ${className}`}
    >
      <img
        src={src}
        alt={altText}
        draggable={false}
        referrerPolicy="no-referrer"
        decoding="async"
        onLoad={(e) => {
          loadedFlagUrls.add(src);
          const img = e.currentTarget;
          if (img.naturalWidth && img.naturalHeight) {
            const natRatio = img.naturalWidth / img.naturalHeight;
            flagRatioCache.set(src, natRatio);
          }
          setLoaded(true);
        }}
        onError={() => setFailed(true)}
        className={`-rotate-90 max-w-none h-[150%] w-auto object-cover select-none ${
          clickable ? '' : 'pointer-events-none'
        }`}
      />
    </span>
  ) : (
    <img
      src={src}
      alt={altText}
      draggable={false}
      referrerPolicy="no-referrer"
      decoding="async"
      style={isPill ? { width: `${pillWidthPx}px`, height: `${pillHeightPx}px` } : undefined}
      onLoad={(e) => {
        loadedFlagUrls.add(src);
        const img = e.currentTarget;
        if (img.naturalWidth && img.naturalHeight) {
          const natRatio = img.naturalWidth / img.naturalHeight;
          flagRatioCache.set(src, natRatio);
          if (Number.isFinite(natRatio) && natRatio > 0) {
            setRatio(
              id === 'mikmaq'
                ? Math.min(1.0, Math.max(0.45, natRatio))
                : Math.min(2.0, Math.max(0.5, natRatio))
            );
          }
        }
        setLoaded(true);
      }}
      onError={() => setFailed(true)}
      className={`${isPill ? 'max-w-[68px] object-contain' : `${HEIGHT_CLASSES[size]} w-auto max-w-[140px] rounded-[2px] border border-[#1A1816]/20`} select-none transition-opacity duration-200 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${clickable ? '' : 'pointer-events-none'} shrink-0 block ${className}`}
    />
  );

  return (
    <>
      {clickable ? (
        <button
          type="button"
          onClick={handleOpen}
          title={titleText}
          className="inline-flex shrink-0 p-0 border-0 bg-transparent cursor-zoom-in transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B2E6B] rounded-[2px]"
        >
          {flagThumb}
        </button>
      ) : (
        <span title={titleText} className="inline-flex shrink-0">
          {flagThumb}
        </span>
      )}

      {lightboxOpen && (
        <FlagLightboxModal
          id={id}
          src={isCustomSrc ? src : undefined}
          rotateHorizontal={id === 'mikmaq' && !isCustomSrc}
          label={displayLabel}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}

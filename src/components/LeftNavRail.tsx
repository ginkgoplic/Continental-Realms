import { Globe2, Layers } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { UI_STRINGS } from '../i18n/ui';
import type { PageId } from '../types';

interface LeftNavRailProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const SHOW_COUNTRIES_LAYER = false;

const ALL_NAV_ITEMS: { id: PageId; label: string; icon: typeof Globe2 }[] = [
  { id: 'provinces', label: 'Realms', icon: Layers },
  { id: 'countries', label: 'Countries', icon: Globe2 },
];

const NAV_ITEMS = SHOW_COUNTRIES_LAYER
  ? ALL_NAV_ITEMS
  : ALL_NAV_ITEMS.filter((item) => item.id !== 'countries');

/**
 * Floating editorial title banner atop the map.
 */
export function AtlasTitleBanner({ onHome }: { onHome: () => void }) {
  const { lang } = useLanguage();
  const ui = UI_STRINGS[lang];
  return (
    <div className="pointer-events-none fixed top-3 left-1/2 -translate-x-1/2 z-40 px-3 max-w-[calc(100vw-8rem)]">
      <button
        type="button"
        onClick={onHome}
        className="pointer-events-auto group flex items-center bg-[#FAF8F4]/92 hover:bg-[#FAF8F4] backdrop-blur-md border border-[#B8AD9D] rounded-[3px] px-3 sm:px-4 py-2 shadow-md transition-colors cursor-pointer"
      >
        <span className="flex items-start gap-1">
          <span className="flex h-[18px] sm:h-[22px] items-center" aria-hidden="true">
            <span className="h-[1.5px] w-4 sm:w-6 bg-[#A61C1C]" />
          </span>
          <span className="flex flex-col items-center gap-0.5">
            <span className="font-display text-lg sm:text-[22px] font-bold tracking-tight text-[#1A1816] leading-none whitespace-nowrap">
              Orbis Terrarvm
            </span>
            <span className="font-display text-[13px] sm:text-[15px] italic text-[#524B43] leading-tight whitespace-nowrap">
              {ui.bannerSubtitle}
            </span>
          </span>
          <span className="flex h-[18px] sm:h-[22px] items-center" aria-hidden="true">
            <span className="h-[1.5px] w-4 sm:w-6 bg-[#A61C1C]" />
          </span>
        </span>
      </button>
    </div>
  );
}

/**
 * Vertical left navigation bar (hidden when only the primary Realms view is active).
 */
export function LeftNavRail({ activePage, onNavigate }: LeftNavRailProps) {
  const { lang } = useLanguage();
  const ui = UI_STRINGS[lang];
  if (NAV_ITEMS.length <= 1) return null;

  const localizedLabel = (id: PageId) => (id === 'provinces' ? ui.navRealms : ui.navCountries);

  return (
    <>
      {/* Desktop Left Vertical Rail */}
      <nav
        aria-label={ui.navAriaLabel}
        className="hidden md:flex flex-col fixed left-3 top-1/2 -translate-y-1/2 z-40 bg-[#FAF8F4]/94 backdrop-blur-md border border-[#C2B7A6] rounded shadow-md p-1.5 gap-1"
      >
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={`group flex flex-col items-center justify-center w-[74px] py-2.5 px-1 rounded-[3px] transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1A1816] text-[#FAF8F4] shadow-xs'
                  : 'text-[#3F3A34] hover:bg-[#ECE5D9] hover:text-[#1A1816]'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-1 transition-colors ${
                  active ? 'text-[#E8C547]' : 'text-[#6A6158] group-hover:text-[#1A1816]'
                }`}
                aria-hidden="true"
              />
              <span className="text-[10.5px] font-medium leading-none tracking-tight whitespace-nowrap">
                {localizedLabel(id)}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Compact Bottom Bar */}
      <nav
        aria-label={ui.navAriaLabel}
        className="md:hidden fixed bottom-2 left-2 right-2 z-40 grid grid-cols-2 bg-[#FAF8F4]/96 backdrop-blur-md border border-[#C2B7A6] rounded shadow-lg p-1 gap-0.5"
      >
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 rounded-[2px] cursor-pointer ${
                active ? 'bg-[#1A1816] text-[#FAF8F4]' : 'text-[#4A433C]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 mb-0.5" aria-hidden="true" />
              <span className="text-[9.5px] font-medium leading-none truncate">{localizedLabel(id)}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

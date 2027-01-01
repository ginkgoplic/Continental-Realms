import { useEffect, useMemo, useRef, useState } from 'react';
import { AtlasTitleBanner, LeftNavRail } from './components/LeftNavRail';
import {
  UnifiedAtlasMap,
  type MacroConfederacyKey,
  type SelectedSubUnit,
} from './components/UnifiedAtlasMap';
import type { TreatyRecord } from './components/EqualEarthAtlasMap';
import type { ProvinceMapViewId } from './data/defaultIndexData';
import { useAuth } from './contexts/AuthContext';
import { ensureInitialFirestoreSeed } from './services/articleStore';
import {
  EMPTY_SAVED_COLORS_STATE,
  loadSavedCountryColors,
  saveCountryColorToFirestore,
  type SavedCountryColorsState,
} from './services/colorStore';
import type { LabelMode, PageId } from './types';
import type { ReserveRecord } from './data/reservesMetadata';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('provinces');
  const [lastBaseLayer, setLastBaseLayer] = useState<'countries' | 'provinces'>('provinces');

  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedMacro, setSelectedMacro] = useState<MacroConfederacyKey | null>(null);
  const [selectedSub, setSelectedSub] = useState<SelectedSubUnit | null>(null);
  const [selectedCapitalId, setSelectedCapitalId] = useState<string | null>(null);

  const [treatyViewActive, setTreatyViewActive] = useState(false);
  const [selectedTreaty, setSelectedTreaty] = useState<TreatyRecord | null>(null);
  const [, setAllTreaties] = useState<TreatyRecord[]>([]);

  const [reservesActive, setReservesActive] = useState(false);
  const [selectedReserve, setSelectedReserve] = useState<ReserveRecord | null>(null);

  const [labelMode, setLabelMode] = useState<LabelMode>('all');

  const { isOwner } = useAuth();
  const [savedColorsState, setSavedColorsState] = useState<SavedCountryColorsState>(
    EMPTY_SAVED_COLORS_STATE
  );
  const [previewColorOverride, setPreviewColorOverride] = useState<{
    key: string;
    hex: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadSavedCountryColors().then((loaded) => {
      if (!cancelled) {
        setSavedColorsState(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isOwner) {
      void ensureInitialFirestoreSeed();
    }
  }, [isOwner]);

  const effectiveColorOverrides = useMemo(() => {
    if (!previewColorOverride) return savedColorsState.colors;
    return {
      ...savedColorsState.colors,
      [previewColorOverride.key]: previewColorOverride.hex,
    };
  }, [savedColorsState.colors, previewColorOverride]);

  const handlePreviewCountryColor = (colorKey: string, hex: string | null) => {
    setPreviewColorOverride(hex ? { key: colorKey, hex } : null);
  };

  const handleSaveCountryColor = async (params: {
    colorKey: string;
    articleKey?: string | null;
    hex: string;
    builtInColor: string;
  }) => {
    const nextState = await saveCountryColorToFirestore({
      ...params,
      currentState: savedColorsState,
    });
    setSavedColorsState(nextState);
    setPreviewColorOverride(null);
  };

  const handleSelectCountry = (id: string | null) => {
    setSelectedCountryId(id);
    if (id) {
      setSelectedCapitalId(null);
      setSelectedTreaty(null);
      setSelectedReserve(null);
    }
  };

  const handleSelectMacro = (macro: MacroConfederacyKey | null) => {
    setSelectedMacro(macro);
    if (macro) {
      setSelectedCapitalId(null);
      setSelectedTreaty(null);
      setSelectedReserve(null);
    }
  };

  const handleSelectSub = (sub: SelectedSubUnit | null) => {
    setSelectedSub(sub);
    if (sub) {
      setSelectedCapitalId(null);
      setSelectedTreaty(null);
      setSelectedReserve(null);
    }
  };

  const handleSelectCapital = (capId: string | null) => {
    setSelectedCapitalId(capId);
    if (capId) {
      setSelectedCountryId(null);
      setSelectedMacro(null);
      setSelectedSub(null);
      setSelectedTreaty(null);
      setSelectedReserve(null);
    }
  };

  const handleSelectTreaty = (treaty: TreatyRecord | null) => {
    setSelectedTreaty(treaty);
    if (treaty) {
      setTreatyViewActive(true);
      setSelectedCountryId(null);
      setSelectedMacro(null);
      setSelectedSub(null);
      setSelectedCapitalId(null);
      setSelectedReserve(null);
    }
  };

  const handleSelectReserve = (reserve: ReserveRecord | null) => {
    setSelectedReserve(reserve);
    if (reserve) {
      setSelectedCapitalId(null);
      setSelectedTreaty(null);
    }
  };

  const [provinceView, setProvinceView] = useState<ProvinceMapViewId>('present');
  const [treatyStep, setTreatyStep] = useState<number>(0);

  const navigate = (page: PageId) => {
    setActivePage(page);
    setLastBaseLayer(page);
  };

  const noopRef = useRef<() => void>(() => {});

  return (
    <div className="h-screen w-screen overflow-hidden relative bg-[#ADC0CD] text-[#1A1816]">
      <AtlasTitleBanner onHome={() => navigate('provinces')} />
      <LeftNavRail activePage={activePage} onNavigate={navigate} />

      <main className="h-full w-full">
        <UnifiedAtlasMap
          activePage={activePage}
          lastBaseLayer={lastBaseLayer}
          selectedCountryId={selectedCountryId}
          onSelectCountry={handleSelectCountry}
          selectedMacro={selectedMacro}
          onSelectMacro={handleSelectMacro}
          selectedSub={selectedSub}
          onSelectSub={handleSelectSub}
          selectedCapitalId={selectedCapitalId}
          onSelectCapital={handleSelectCapital}
          treatyViewActive={treatyViewActive}
          onChangeTreatyView={(next) => {
            setTreatyViewActive(next);
            if (!next) setSelectedTreaty(null);
          }}
          selectedTreaty={selectedTreaty}
          onSelectTreaty={handleSelectTreaty}
          onTreatiesLoaded={setAllTreaties}
          reservesActive={reservesActive}
          onChangeReservesActive={(next) => {
            setReservesActive(next);
            if (!next) setSelectedReserve(null);
          }}
          selectedReserve={selectedReserve}
          onSelectReserve={handleSelectReserve}
          provinceView={provinceView}
          onChangeProvinceView={setProvinceView}
          treatyStep={treatyStep}
          onChangeTreatyStep={setTreatyStep}
          labelMode={labelMode}
          onChangeLabelMode={setLabelMode}
          savedColorsState={savedColorsState}
          colorOverrides={effectiveColorOverrides}
          onPreviewColor={handlePreviewCountryColor}
          onSaveCountryColor={handleSaveCountryColor}
          onScrollToContent={noopRef.current}
        />
      </main>
    </div>
  );
}

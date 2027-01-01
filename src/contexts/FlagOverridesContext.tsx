import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  EMPTY_SAVED_FLAGS_STATE,
  loadSavedCountryFlags,
  saveCountryFlagOverride,
  type FlagOverrideEntry,
  type SavedCountryFlagsState,
} from '../services/flagStore';

interface FlagOverridesContextValue {
  flagsState: SavedCountryFlagsState;
  loaded: boolean;
  getFlagOverride: (flagKey: string) => FlagOverrideEntry | undefined;
  saveFlagOverride: (flagKey: string, entry: FlagOverrideEntry | null) => Promise<void>;
}

const DEFAULT_VALUE: FlagOverridesContextValue = {
  flagsState: EMPTY_SAVED_FLAGS_STATE,
  loaded: false,
  getFlagOverride: () => undefined,
  saveFlagOverride: async () => {
    throw new Error('FlagOverridesProvider is not mounted.');
  },
};

const FlagOverridesContext = createContext<FlagOverridesContextValue>(DEFAULT_VALUE);

export function FlagOverridesProvider({ children }: { children: ReactNode }) {
  const [flagsState, setFlagsState] = useState<SavedCountryFlagsState>(EMPTY_SAVED_FLAGS_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadSavedCountryFlags().then((loadedState) => {
      if (!cancelled) {
        setFlagsState(loadedState);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const getFlagOverride = useCallback(
    (flagKey: string) => flagsState.flags[flagKey],
    [flagsState.flags]
  );

  const saveFlagOverride = useCallback(
    async (flagKey: string, entry: FlagOverrideEntry | null) => {
      const next = await saveCountryFlagOverride({
        flagKey,
        entry,
        currentState: flagsState,
      });
      setFlagsState(next);
    },
    [flagsState]
  );

  const value = useMemo<FlagOverridesContextValue>(
    () => ({
      flagsState,
      loaded,
      getFlagOverride,
      saveFlagOverride,
    }),
    [flagsState, loaded, getFlagOverride, saveFlagOverride]
  );

  return (
    <FlagOverridesContext.Provider value={value}>
      {children}
    </FlagOverridesContext.Provider>
  );
}

export function useFlagOverrides(): FlagOverridesContextValue {
  return useContext(FlagOverridesContext);
}

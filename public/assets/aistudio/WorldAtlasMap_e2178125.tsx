import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  geoDistance,
  geoGraticule10,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature, mesh } from "topojson-client";
import worldData from "world-atlas/countries-50m.json";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Globe,
  Image as ImageIcon,
  Layers,
  Map as MapIcon,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Shapes,
  X,
} from "lucide-react";
import {
  ALL_ARCHETYPES,
  MAP_GRID_ARCHETYPES,
  MythicalBeing,
  PhenotypeContinent,
  PhenotypeDisplayMode,
  PhenotypeSex,
  PrimaryArchetype,
  SizeClass,
} from "../types/mythic";
import { getCultureColor } from "../lib/cultureColors";
import {
  EDAPHOS_CATALOG,
  ENABLE_PHENOTYPES,
  getEdaphosColor,
  getEdaphosDisplayName,
  getPhenotypeImageForSex,
  PHENOTYPE_CONTINENT_COLORS,
  PHENOTYPE_CONTINENT_ORDER,
} from "../lib/phenotypeLoader";
import { getTypeColor } from "../lib/typeColors";
import { CardHand } from "./CardHand";
import { ArchetypeSilhouetteShapes, CreatureIcon } from "./CreatureIcon";
import {
  MobileMorphotypeTableLegend,
  MorphotypeLegendModal,
} from "./MorphotypeLegendModal";
import {
  formatBeingLocation,
  getBeingDisplayParts,
  getBeingImageStyle,
  needsWhiteImageBg,
} from "./PlayingCard";
import tableWoodImg from "../assets/images/cartographer_wood_table_1796024634899.jpg";

function beingHasStory(b: MythicalBeing): boolean {
  return Boolean(
    (b.storiesList && b.storiesList.length > 0) ||
      (b.stories && b.stories.trim().length > 0)
  );
}

/**
 * Interleaves items so entries with stories (or primary phenotypes) tend to appear
 * preferentially (~2-3:1 ratio) without excluding entries without stories.
 */
function buildPrioritizedPreviewList(
  items: MythicalBeing[],
  isPhenotype: boolean
): MythicalBeing[] {
  const high: MythicalBeing[] = [];
  const rest: MythicalBeing[] = [];
  for (const item of items) {
    if (isPhenotype ? item.phenotypeTier === "primary" : beingHasStory(item)) {
      high.push(item);
    } else {
      rest.push(item);
    }
  }
  if (high.length === 0) return rest;
  if (rest.length === 0) return high;
  const out: MythicalBeing[] = [];
  let hi = 0;
  let ri = 0;
  while (hi < high.length || ri < rest.length) {
    // 2 prioritized items, then 1 regular item — gentle prioritization, not exclusive
    if (hi < high.length) out.push(high[hi++]);
    if (hi < high.length) out.push(high[hi++]);
    if (ri < rest.length) out.push(rest[ri++]);
  }
  return out;
}

const HEAD_OVALOID_RADIUS = "50% 50% 46% 46% / 43% 43% 57% 57%";

export interface SavedDeck {
  id: string;
  name: string;
  cultures: string[];
  types: PrimaryArchetype[];
  query: string;
  beingIds?: string[];
}

interface WorldAtlasMapProps {
  beings: MythicalBeing[];
  phenotypes?: MythicalBeing[];
  showMorphotypes?: boolean;
  onToggleShowMorphotypes?: () => void;
  showPhenotypes?: boolean;
  onToggleShowPhenotypes?: () => void;
  showEctypes?: boolean;
  onToggleShowEctypes?: () => void;
  phenotypeSex?: PhenotypeSex;
  onChangePhenotypeSex?: (sex: PhenotypeSex) => void;
  phenotypeDisplayMode?: PhenotypeDisplayMode;
  onChangePhenotypeDisplayMode?: (
    updater:
      | PhenotypeDisplayMode
      | ((prev: PhenotypeDisplayMode) => PhenotypeDisplayMode)
  ) => void;
  allCultures: string[];
  atlasHandBeings: MythicalBeing[];
  highlightedHandIds?: string[];
  activeImageIndices?: Record<string, number>;
  selectedTypes: PrimaryArchetype[];
  selectedCultures: string[];
  excludedBeingIds: string[];
  savedDecks: SavedDeck[];
  activeDeckIds: string[];
  focusRequest: { being: MythicalBeing; nonce: number } | null;
  onToggleType: (arch: PrimaryArchetype) => void;
  onSetSelectedTypes: (types: PrimaryArchetype[]) => void;
  onSelectAllTypes: () => void;
  onClearAllTypes: () => void;
  onToggleCulture: (culture: string) => void;
  onToggleBeing: (being: MythicalBeing) => void;
  onSelectAllCultures: () => void;
  onClearAllCultures: () => void;
  onToggleDeckId: (deckId: string) => void;
  onResetAllFilters: () => void;
  onSelectBeing: (being: MythicalBeing) => void;
  onToggleHighlightHandCard?: (being: MythicalBeing) => void;
  onRemoveHandBeing: (being: MythicalBeing) => void;
  onReorderHand?: (nextBeings: MythicalBeing[]) => void;
  onClearHand: () => void;
  onSetBeingImageIndex?: (beingId: string, idx: number) => void;
  onOpenInCompendium: (being: MythicalBeing) => void;
  onExpandToPage: (being: MythicalBeing) => void;
  onSelectTrait?: (trait: string) => void;
  onSelectTypeFromHand?: (arch: PrimaryArchetype) => void;
  onSelectCultureFromHand?: (culture: string) => void;
  onSelectSizeFromHand?: (size: Exclude<SizeClass, "unspecified">) => void;
}

type MapMode = "globe" | "flat";

const WIDTH = 1200;
const HEIGHT = 660;
const BASE_GLOBE_RADIUS = 308;
const GLOBE_MIN_ZOOM = 0.85;
const FLAT_MIN_ZOOM = 1;
const MAX_ZOOM = 96;
const INITIAL_ROTATION: [number, number, number] = [-16, -20, 0];
const GOLDEN_ANGLE = 2.399963229728653;

const TOPOLOGY = worldData as any;
const COUNTRIES_GEO = mesh(
  TOPOLOGY,
  TOPOLOGY.objects.countries,
  (a: any, b: any) => a !== b
) as any;
const LAND_GEO = feature(TOPOLOGY, TOPOLOGY.objects.land) as any;
const ANTARCTICA_GEO = feature(TOPOLOGY, {
  type: "GeometryCollection",
  geometries: (TOPOLOGY.objects.countries.geometries || []).filter(
    (g: any) => String(g.id) === "010"
  ),
} as any) as any;
const GRATICULE_GEO = geoGraticule10();
const EQUATOR_GEO: GeoJSON.LineString = {
  type: "LineString",
  coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, 0]),
};

const ATLAS_TOP_TICKS = Array.from({ length: 22 }, (_, i) => ({
  x: 52 + i * (1096 / 22),
  w: 1096 / 22,
  dark: i % 2 === 0,
}));
const ATLAS_SIDE_TICKS = Array.from({ length: 12 }, (_, i) => ({
  y: 40 + i * (580 / 12),
  h: 580 / 12,
  dark: i % 2 === 0,
}));

interface StarPoint {
  x: number;
  y: number;
  r: number;
  opacity: number;
  fill: string;
}

function createStarfield(count: number): StarPoint[] {
  const stars: StarPoint[] = [];
  const tints = ["#FFFFFF", "#F8FAFC", "#D8E8FF", "#FFEBD2", "#E6F0FF"];
  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const x = rand() * WIDTH;
    const y = rand() * HEIGHT;
    const mag = rand();
    const r = mag > 0.94 ? 1.3 : mag > 0.72 ? 0.9 : 0.55;
    const opacity = mag > 0.9 ? 0.92 : 0.28 + rand() * 0.52;
    const fill = tints[Math.floor(rand() * tints.length)];
    stars.push({ x, y, r, opacity, fill });
  }
  return stars;
}

const STARFIELD = createStarfield(280);

function isHexLight(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.52;
}

interface CultureRegionCluster {
  key: string;
  culture: string;
  color: string;
  lng: number;
  lat: number;
  beings: MythicalBeing[];
  isPhenotypeCluster?: boolean;
}

function getPinAccentColor(b: MythicalBeing): string {
  return b.entryKind === "phenotype"
    ? getEdaphosColor(b.phenotypeEdaphosNo)
    : getCultureColor(b.culture);
}

type ProjectedMapEntity =
  | {
      kind: "pin";
      being: MythicalBeing;
      x: number;
      y: number;
      radius: number;
      color: string;
    }
  | {
      kind: "cluster";
      cluster: CultureRegionCluster;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "collapse";
      cluster: CultureRegionCluster;
      x: number;
      y: number;
      radius: number;
    };

export function matchesCheckedFilters(
  being: MythicalBeing,
  selectedCultures: string[],
  allCulturesCount: number,
  selectedTypes: PrimaryArchetype[],
  query = "",
  excludedBeingIds: string[] = []
): boolean {
  if (selectedTypes.length === 0 || selectedCultures.length === 0) {
    return false;
  }

  if (excludedBeingIds.length > 0 && excludedBeingIds.includes(being.id)) {
    return false;
  }

  if (selectedTypes.length < ALL_ARCHETYPES.length) {
    const typeMatch =
      selectedTypes.includes(being.primaryArchetype) ||
      being.secondaryArchetypes.some((s) =>
        selectedTypes.some((t) => t.toLowerCase() === s.toLowerCase())
      );
    if (!typeMatch) return false;
  }

  if (selectedCultures.length < allCulturesCount) {
    const cultureKey = being.culture || "Universal";
    if (!selectedCultures.includes(cultureKey)) return false;
  }

  const q = query.trim().toLowerCase();
  if (q) {
    const haystack = [
      being.name,
      being.nameNative || "",
      being.nameFancy || "",
      being.nameScript || "",
      being.altNames || "",
      being.primaryArchetype,
      being.secondaryArchetypes.join(" "),
      being.summary,
      being.morphology,
      being.traits.join(" "),
      being.culture,
      being.homeland || "",
      being.locationName,
      being.locationScript || "",
      being.originCountry,
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  return true;
}

export const WorldAtlasMap: React.FC<WorldAtlasMapProps> = ({
  beings,
  phenotypes = [],
  showMorphotypes = true,
  onToggleShowMorphotypes,
  showPhenotypes = false,
  onToggleShowPhenotypes,
  showEctypes = false,
  onToggleShowEctypes,
  phenotypeSex = "male",
  onChangePhenotypeSex,
  phenotypeDisplayMode,
  onChangePhenotypeDisplayMode,
  allCultures,
  atlasHandBeings,
  highlightedHandIds = [],
  activeImageIndices,
  selectedTypes,
  selectedCultures,
  excludedBeingIds,
  savedDecks,
  activeDeckIds,
  focusRequest,
  onToggleType: _onToggleType,
  onSetSelectedTypes,
  onSelectAllTypes,
  onClearAllTypes,
  onToggleCulture,
  onToggleBeing,
  onSelectAllCultures,
  onClearAllCultures,
  onToggleDeckId,
  onResetAllFilters,
  onSelectBeing,
  onToggleHighlightHandCard,
  onRemoveHandBeing,
  onReorderHand,
  onClearHand,
  onSetBeingImageIndex,
  onOpenInCompendium,
  onExpandToPage,
  onSelectTrait,
  onSelectTypeFromHand,
  onSelectCultureFromHand,
  onSelectSizeFromHand,
}) => {
  // Default to flat map on both desktop and mobile so mobile shows the wide map
  // with the expanded Morphotypes parchment legend "on the table" below it.
  const [mapMode, setMapMode] = useState<MapMode>("flat");
  const [legendModalOpen, setLegendModalOpen] = useState(false);
  const [excludedPhenotypeIds, setExcludedPhenotypeIds] = useState<string[]>([]);
  const [expandedPhenoContinents, setExpandedPhenoContinents] = useState<
    Record<string, boolean>
  >({});
  const [expandedPhenoEdaphoi, setExpandedPhenoEdaphoi] = useState<
    Record<number, boolean>
  >({});
  const [hoveredPhenoSex, setHoveredPhenoSex] = useState<{
    beingId: string;
    sex: PhenotypeSex;
  } | null>(null);
  const [mobileLegendManualOpen, setMobileLegendManualOpen] = useState<
    boolean | null
  >(null);
  const activePhenoMode: PhenotypeDisplayMode = useMemo(
    () =>
      phenotypeDisplayMode ?? {
        showMale: phenotypeSex !== "female",
        showFemale: phenotypeSex === "female",
        overlapOrder: "none",
      },
    [phenotypeDisplayMode, phenotypeSex]
  );
  const updatePhenoMode = (
    updater: (prev: PhenotypeDisplayMode) => PhenotypeDisplayMode
  ) => {
    if (onChangePhenotypeDisplayMode) {
      onChangePhenotypeDisplayMode(updater);
    } else if (onChangePhenotypeSex) {
      const next = updater(activePhenoMode);
      onChangePhenotypeSex(next.showFemale && !next.showMale ? "female" : "male");
    }
  };
  const excludedPhenoSet = useMemo(
    () => new Set(excludedPhenotypeIds),
    [excludedPhenotypeIds]
  );
  const countsByType = useMemo(() => {
    const map: Partial<Record<PrimaryArchetype, number>> = {};
    for (const b of beings) {
      map[b.primaryArchetype] = (map[b.primaryArchetype] ?? 0) + 1;
    }
    return map;
  }, [beings]);
  const phenotypeTree = useMemo(() => {
    if (!ENABLE_PHENOTYPES || phenotypes.length === 0) return [];
    const byEdaphosNo = new Map<number, MythicalBeing[]>();
    for (const p of phenotypes) {
      const no = p.phenotypeEdaphosNo ?? 0;
      const arr = byEdaphosNo.get(no);
      if (arr) arr.push(p);
      else byEdaphosNo.set(no, [p]);
    }
    return PHENOTYPE_CONTINENT_ORDER.map((continent: PhenotypeContinent) => {
      const edaphoi = EDAPHOS_CATALOG.filter((e) => e.continent === continent)
        .map((meta) => {
          const items = byEdaphosNo.get(meta.no) ?? [];
          if (items.length === 0) return null;
          const byParent = new Map<string, MythicalBeing[]>();
          for (const p of items) {
            const parentKey =
              p.phenotypeTier === "primary"
                ? p.name
                : p.phenotypeMainParent || "Other";
            const arr = byParent.get(parentKey);
            if (arr) arr.push(p);
            else byParent.set(parentKey, [p]);
          }
          const parents = Array.from(byParent.entries())
            .map(([parentName, members]) => ({
              parentName,
              members: [...members].sort((a, b) => {
                const ta = a.phenotypeTier === "primary" ? 0 : 1;
                const tb = b.phenotypeTier === "primary" ? 0 : 1;
                return ta - tb || a.name.localeCompare(b.name);
              }),
              hasPrimary: members.some((m) => m.phenotypeTier === "primary"),
            }))
            .sort(
              (a, b) =>
                Number(b.hasPrimary) - Number(a.hasPrimary) ||
                a.parentName.localeCompare(b.parentName)
            );
          return {
            meta,
            items,
            parents,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      const allItems = edaphoi.flatMap((e) => e.items);
      return {
        continent,
        color: PHENOTYPE_CONTINENT_COLORS[continent],
        edaphoi,
        items: allItems,
      };
    }).filter((c) => c.items.length > 0);
  }, [phenotypes]);
  const [rotation, setRotation] =
    useState<[number, number, number]>(INITIAL_ROTATION);
  const [flatTranslate, setFlatTranslate] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [zoom, setZoom] = useState(1);

  const [expandedOrder, setExpandedOrder] = useState<string[]>([]);
  const expandedZoomRef = useRef<Record<string, number>>({});
  // Types panel starts minimized
  const [typesMinimized, setTypesMinimized] = useState(true);
  const [showPinImages, setShowPinImages] = useState(true);
  const [highlightedTypes, setHighlightedTypes] = useState<PrimaryArchetype[]>(
    []
  );
  const [viewCycleEpoch, setViewCycleEpoch] = useState(0);
  const prevViewSigRef = useRef<string>("");

  const [hoveredBeing, setHoveredBeing] = useState<MythicalBeing | null>(null);
  const [locatedBeingId, setLocatedBeingId] = useState<string | null>(null);
  const [hoveredCluster, setHoveredCluster] =
    useState<CultureRegionCluster | null>(null);
  const [hoveredCollapse, setHoveredCollapse] =
    useState<CultureRegionCluster | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [openMenu, setOpenMenu] = useState<
    "cultures" | "decks" | "phenotypes" | null
  >(null);
  const [cultureSearchQuery, setCultureSearchQuery] = useState("");
  const [expandedCultureRows, setExpandedCultureRows] = useState<
    Record<string, boolean>
  >({});

  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const pendingRotRef = useRef<[number, number, number] | null>(null);
  const pendingFlatRef = useRef<{ x: number; y: number } | null>(null);

  const rotationRef = useRef<[number, number, number]>(INITIAL_ROTATION);
  const flatTranslateRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const zoomRef = useRef<number>(1);
  rotationRef.current = rotation;
  flatTranslateRef.current = flatTranslate;
  zoomRef.current = zoom;

  const dragRef = useRef<{
    dragging: boolean;
    startClientX: number;
    startClientY: number;
    movedPx: number;
    origRot: [number, number, number];
    origFlat: { x: number; y: number };
  }>({
    dragging: false,
    startClientX: 0,
    startClientY: 0,
    movedPx: 0,
    origRot: INITIAL_ROTATION,
    origFlat: { x: 0, y: 0 },
  });

  // Advance co-located cluster preview only when user changes filters, highlights, zoom bucket, or open clusters (never auto-cycling on a timer)
  const viewCycleSignature = [
    highlightedTypes.join(","),
    selectedTypes.length,
    selectedCultures.length,
    excludedBeingIds.length,
    activeDeckIds.join(","),
    Math.round(zoom * 2.5),
    expandedOrder.join(","),
  ].join("|");

  useEffect(() => {
    if (!prevViewSigRef.current) {
      prevViewSigRef.current = viewCycleSignature;
      return;
    }
    if (prevViewSigRef.current !== viewCycleSignature) {
      prevViewSigRef.current = viewCycleSignature;
      setViewCycleEpoch((n) => (n + 1) % 10000);
    }
  }, [viewCycleSignature]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        filterBarRef.current &&
        !filterBarRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  // Flat Projection (Natural Earth) framed inside the printed parchment atlas plate with generous top header headroom & bottom edge clearance
  const flatBase = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [
        [80, 108],
        [WIDTH - 80, HEIGHT - 64],
      ],
      { type: "Sphere" }
    );
    const pathGen = geoPath(proj);
    return {
      projection: proj,
      spherePath: pathGen({ type: "Sphere" }) || "",
      graticulePath: pathGen(GRATICULE_GEO) || "",
      equatorPath: pathGen(EQUATOR_GEO) || "",
      landPath: pathGen(LAND_GEO) || "",
      antarcticaPath: pathGen(ANTARCTICA_GEO) || "",
      countriesPath: pathGen(COUNTRIES_GEO) || "",
    };
  }, []);

  // Globe Projection (Orthographic)
  const globeRadius = BASE_GLOBE_RADIUS * zoom;
  const globeData = useMemo(() => {
    if (mapMode !== "globe") return null;
    const proj = geoOrthographic()
      .translate([WIDTH / 2, HEIGHT / 2])
      .scale(globeRadius)
      .rotate(rotation)
      .clipAngle(90);

    const pathGen = geoPath(proj);
    return {
      projection: proj,
      spherePath: pathGen({ type: "Sphere" }) || "",
      graticulePath: pathGen(GRATICULE_GEO) || "",
      equatorPath: pathGen(EQUATOR_GEO) || "",
      landPath: pathGen(LAND_GEO) || "",
      antarcticaPath: pathGen(ANTARCTICA_GEO) || "",
      countriesPath: pathGen(COUNTRIES_GEO) || "",
    };
  }, [mapMode, rotation, globeRadius]);

  const activeDecks = useMemo(
    () => savedDecks.filter((d) => activeDeckIds.includes(d.id)),
    [savedDecks, activeDeckIds]
  );

  const isTypeSubsetFiltered = useMemo(() => {
    if (activeDecks.length > 0) {
      return activeDecks.some(
        (d) => d.types.length > 0 && d.types.length < ALL_ARCHETYPES.length
      );
    }
    return (
      selectedTypes.length > 0 && selectedTypes.length < ALL_ARCHETYPES.length
    );
  }, [activeDecks, selectedTypes]);

  const isSecondaryOnlyMatch = (b: MythicalBeing): boolean => {
    if (b.entryKind === "phenotype") return false;
    if (!isTypeSubsetFiltered) return false;
    if (activeDecks.length > 0) {
      return !activeDecks.some((d) => d.types.includes(b.primaryArchetype));
    }
    return !selectedTypes.includes(b.primaryArchetype);
  };

  const filteredBeings = useMemo(() => {
    const base = showEctypes
      ? beings
      : beings.filter((b) => b.taxonStatus !== "ectype");
    if (activeDecks.length === 0) {
      return base.filter((b) =>
        matchesCheckedFilters(
          b,
          selectedCultures,
          allCultures.length,
          selectedTypes,
          "",
          excludedBeingIds
        )
      );
    }

    return base.filter((b) =>
      activeDecks.some((deck) =>
        deck.beingIds && deck.beingIds.length > 0
          ? deck.beingIds.includes(b.id)
          : matchesCheckedFilters(
              b,
              deck.cultures,
              allCultures.length,
              deck.types,
              deck.query
            )
      )
    );
  }, [
    beings,
    showEctypes,
    selectedCultures,
    allCultures.length,
    selectedTypes,
    excludedBeingIds,
    activeDecks,
  ]);

  const { archetypesCount, ectypesCount } = useMemo(() => {
    let arch = 0;
    let ect = 0;
    for (const b of beings) {
      if (b.taxonStatus === "ectype") ect++;
      else arch++;
    }
    return { archetypesCount: arch, ectypesCount: ect };
  }, [beings]);

  const beingsByCulture = useMemo(() => {
    const map = new Map<string, MythicalBeing[]>();
    for (const b of beings) {
      const key = b.culture || "Universal";
      const list = map.get(key);
      if (list) list.push(b);
      else map.set(key, [b]);
    }
    for (const list of map.values()) {
      list.sort((a, b) =>
        getBeingDisplayParts(a).primary.localeCompare(
          getBeingDisplayParts(b).primary
        )
      );
    }
    return map;
  }, [beings]);

  // Group filtered beings into intuitive regional culture clusters using geodesic proximity
  const cultureClusters = useMemo(() => {
    const byCulture = new Map<string, MythicalBeing[]>();
    if (showMorphotypes) {
      for (const b of filteredBeings) {
        if (b.latitude === null || b.longitude === null) continue;
        const culture = b.culture || "Universal";
        const arr = byCulture.get(culture);
        if (arr) {
          arr.push(b);
        } else {
          byCulture.set(culture, [b]);
        }
      }
    }

    const computeSphericalCentroid = (
      items: MythicalBeing[]
    ): [number, number] => {
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (const item of items) {
        const latR = (item.latitude! * Math.PI) / 180;
        const lngR = (item.longitude! * Math.PI) / 180;
        sx += Math.cos(latR) * Math.cos(lngR);
        sy += Math.cos(latR) * Math.sin(lngR);
        sz += Math.sin(latR);
      }
      const n = items.length || 1;
      sx /= n;
      sy /= n;
      sz /= n;
      const hyp = Math.hypot(sx, sy);
      if (hyp < 1e-6 && Math.abs(sz) < 1e-6) {
        return [items[0].longitude!, items[0].latitude!];
      }
      return [
        (Math.atan2(sy, sx) * 180) / Math.PI,
        (Math.atan2(sz, hyp) * 180) / Math.PI,
      ];
    };

    const MERGE_RAD = 0.003; // ~19 km: groups co-located same-culture pins without gluing distinct cities
    const clusters: CultureRegionCluster[] = [];

    for (const [culture, rawItems] of byCulture.entries()) {
      const items = [...rawItems].sort((a, b) => a.id.localeCompare(b.id));
      const groups: Array<{
        items: MythicalBeing[];
        lng: number;
        lat: number;
      }> = [];

      for (const b of items) {
        let bestIdx = -1;
        let bestDist = Infinity;
        for (let i = 0; i < groups.length; i++) {
          const d = geoDistance(
            [b.longitude!, b.latitude!],
            [groups[i].lng, groups[i].lat]
          );
          if (d <= MERGE_RAD && d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        if (bestIdx >= 0) {
          const g = groups[bestIdx];
          g.items.push(b);
          const [nlng, nlat] = computeSphericalCentroid(g.items);
          g.lng = nlng;
          g.lat = nlat;
        } else {
          groups.push({ items: [b], lng: b.longitude!, lat: b.latitude! });
        }
      }

      // Single agglomerative centroid merge pass so close sub-groups never split across seams
      let merged = true;
      while (merged && groups.length > 1) {
        merged = false;
        let bestPair: [number, number] | null = null;
        let bestDist = Infinity;
        for (let i = 0; i < groups.length; i++) {
          for (let j = i + 1; j < groups.length; j++) {
            const d = geoDistance(
              [groups[i].lng, groups[i].lat],
              [groups[j].lng, groups[j].lat]
            );
            if (d <= MERGE_RAD && d < bestDist) {
              bestDist = d;
              bestPair = [i, j];
            }
          }
        }
        if (bestPair) {
          const [i, j] = bestPair;
          const combined = [
            ...groups[i].items,
            ...groups[j].items,
          ].sort((a, b) => a.id.localeCompare(b.id));
          const [nlng, nlat] = computeSphericalCentroid(combined);
          groups[i] = { items: combined, lng: nlng, lat: nlat };
          groups.splice(j, 1);
          merged = true;
        }
      }

      for (const g of groups) {
        clusters.push({
          key: `${culture}__${g.items[0].id}`,
          culture,
          color: getCultureColor(g.items[0].culture),
          lng: g.lng,
          lat: g.lat,
          beings: g.items,
        });
      }
    }

    if (ENABLE_PHENOTYPES && showPhenotypes && phenotypes.length > 0) {
      // Emit each visible phenotype at its true coordinates so zooming/panning never
      // drops phenotypes when a regional centroid scrolls off-screen.
      // Smooth parent- & subcontinent-aware clustering is applied in screen space below.
      for (const p of phenotypes) {
        if (p.latitude === null || p.longitude === null) continue;
        if (excludedPhenoSet.has(p.id)) continue;
        const no = p.phenotypeEdaphosNo ?? 0;
        clusters.push({
          key: `pheno:${p.id}`,
          culture: p.phenotypeMainParent || p.phenotypeEdaphos || p.name,
          color: getEdaphosColor(no),
          lng: p.longitude,
          lat: p.latitude,
          beings: [p],
          isPhenotypeCluster: true,
        });
      }
    }

    return clusters;
  }, [
    filteredBeings,
    showMorphotypes,
    showPhenotypes,
    phenotypes,
    excludedPhenoSet,
  ]);

  const cultureClustersRef = useRef(cultureClusters);
  cultureClustersRef.current = cultureClusters;

  const photoZoomGrowth =
    zoom <= 1.25
      ? 1
      : 1 +
        Math.min(
          1.65,
          Math.pow(Math.max(0, Math.log2(zoom / 1.25)), 1.22) * 0.28
        );
  const focusPhotoGrowth = 1 + (photoZoomGrowth - 1) * 0.7;
  const defaultPinScale = 1.42 * photoZoomGrowth;
  const defaultIconScale = 1.42;
  const highlightedPhotoScale = 1.66 * photoZoomGrowth;
  const highlightedIconScale = 1.66;
  const selectedPhotoScale = 1.92 * focusPhotoGrowth;
  const selectedIconScale = 1.92;
  const hoveredPhotoScale = 2.2 * focusPhotoGrowth;
  const hoveredIconScale = 2.2;
  // Number circles stay noticeably smaller and quieter than individual icons
  const clusterScale = 0.8 + Math.min(0.45, (photoZoomGrowth - 1) * 0.3);
  const collapseScale = 0.82 + Math.min(0.4, (photoZoomGrowth - 1) * 0.28);

  const isHighlightMode = highlightedTypes.length > 0;
  const matchesHighlightedType = (b: MythicalBeing): boolean => {
    if (highlightedTypes.length === 0) return false;
    return (
      highlightedTypes.includes(b.primaryArchetype) ||
      b.secondaryArchetypes.some((s) =>
        highlightedTypes.some((t) => t.toLowerCase() === s.toLowerCase())
      )
    );
  };

  // Project visible clusters, collapse handles, and pins with zoom-adaptive grouping & space-aware degrouping
  const projectedEntities = useMemo(() => {
    const entities: ProjectedMapEntity[] = [];
    const pinVisualRadius = showPinImages
      ? 13.5 + (photoZoomGrowth - 1) * 16.5
      : 12.2;
    const clusterVisualRadius = 9 * clusterScale;
    const collapseVisualRadius = 8.5 * collapseScale;

    const getFanRadius = (n: number) =>
      n <= 6
        ? pinVisualRadius * (1.28 + 0.14 * n) + pinVisualRadius
        : pinVisualRadius * (1.15 + 0.96 * Math.sqrt(n)) + pinVisualRadius;

    const projectLonLat = (lng: number, lat: number): [number, number] | null => {
      if (mapMode === "globe" && globeData) {
        const centerLonLat: [number, number] = [-rotation[0], -rotation[1]];
        if (geoDistance([lng, lat], centerLonLat) > Math.PI / 2 - 0.03) {
          return null;
        }
        return globeData.projection([lng, lat]);
      }
      const pt = flatBase.projection([lng, lat]);
      if (!pt) return null;
      return [pt[0] * zoom + flatTranslate.x, pt[1] * zoom + flatTranslate.y];
    };

    interface BeingPt {
      being: MythicalBeing;
      x: number;
      y: number;
    }

    interface ScreenNode {
      x: number;
      y: number;
      beings: MythicalBeing[];
      pts: Array<{ x: number; y: number }>;
      beingPts: BeingPt[];
      baseCluster?: CultureRegionCluster;
      baseClusterKeys: string[];
      isHighlightedBucket: boolean;
    }

    const screenNodes: ScreenNode[] = [];

    for (const cluster of cultureClusters) {
      if (isHighlightMode) {
        const highlightedInCluster = cluster.beings.filter(matchesHighlightedType);
        const nonHighlightedInCluster = cluster.beings.filter(
          (b) => !matchesHighlightedType(b)
        );

        // Emit highlighted beings individually so close creatures step out of number groupings onto the map
        for (const b of highlightedInCluster) {
          const pt = projectLonLat(b.longitude!, b.latitude!);
          if (pt) {
            screenNodes.push({
              x: pt[0],
              y: pt[1],
              beings: [b],
              pts: [{ x: pt[0], y: pt[1] }],
              beingPts: [{ being: b, x: pt[0], y: pt[1] }],
              baseCluster: undefined,
              baseClusterKeys: [],
              isHighlightedBucket: true,
            });
          }
        }

        if (nonHighlightedInCluster.length === 1) {
          const b = nonHighlightedInCluster[0];
          const pt = projectLonLat(b.longitude!, b.latitude!);
          if (pt) {
            screenNodes.push({
              x: pt[0],
              y: pt[1],
              beings: [b],
              pts: [{ x: pt[0], y: pt[1] }],
              beingPts: [{ being: b, x: pt[0], y: pt[1] }],
              baseCluster: undefined,
              baseClusterKeys: [],
              isHighlightedBucket: false,
            });
          }
        } else if (nonHighlightedInCluster.length > 1) {
          const beingPts: BeingPt[] = [];
          for (const b of nonHighlightedInCluster) {
            const bPt = projectLonLat(b.longitude!, b.latitude!);
            if (bPt) {
              beingPts.push({ being: b, x: bPt[0], y: bPt[1] });
            }
          }
          if (beingPts.length > 0) {
            const avgX =
              beingPts.reduce((s, p) => s + p.x, 0) / beingPts.length;
            const avgY =
              beingPts.reduce((s, p) => s + p.y, 0) / beingPts.length;
            screenNodes.push({
              x: avgX,
              y: avgY,
              beings: nonHighlightedInCluster,
              pts: [{ x: avgX, y: avgY }],
              beingPts,
              baseCluster: undefined,
              baseClusterKeys: [cluster.key],
              isHighlightedBucket: false,
            });
          }
        }
        continue;
      }

      if (cluster.beings.length === 1) {
        const b = cluster.beings[0];
        const pt = projectLonLat(b.longitude!, b.latitude!);
        if (pt) {
          screenNodes.push({
            x: pt[0],
            y: pt[1],
            beings: [b],
            pts: [{ x: pt[0], y: pt[1] }],
            beingPts: [{ being: b, x: pt[0], y: pt[1] }],
            baseCluster: cluster,
            baseClusterKeys: [],
            isHighlightedBucket: false,
          });
        }
        continue;
      }

      const centerPt = projectLonLat(cluster.lng, cluster.lat);
      if (!centerPt) continue;
      const [cx, cy] = centerPt;

      const beingPts: BeingPt[] = [];
      for (const b of cluster.beings) {
        const bPt = projectLonLat(b.longitude!, b.latitude!);
        if (bPt) {
          beingPts.push({ being: b, x: bPt[0], y: bPt[1] });
        }
      }
      if (beingPts.length === 0) continue;

      screenNodes.push({
        x: cx,
        y: cy,
        beings: cluster.beings,
        pts: [{ x: cx, y: cy }],
        beingPts,
        baseCluster: cluster,
        baseClusterKeys: [cluster.key],
        isHighlightedBucket: false,
      });
    }

    // Step 1: Zoom-adaptive bounded screen-space grouping with natural, gradual zoom reveal.
    // Highlighted beings stay separated unless practically overlapping at identical coordinates.
    const baseMergePx = mapMode === "globe" ? 30 : 26;
    const baseSpreadPx = mapMode === "globe" ? 24 : 20;
    const zoomFade = Math.max(0, zoom - 1.35);
    const mergePx =
      zoom < 1
        ? baseMergePx + (1 - zoom) * 14
        : Math.max(13, baseMergePx - zoomFade * 3.6);
    const maxSpreadPx =
      zoom < 1
        ? baseSpreadPx + (1 - zoom) * 10
        : Math.max(11, baseSpreadPx - zoomFade * 2.9);
    const mergePxHighlight = Math.max(3, 5 - zoomFade * 1.1);
    const maxSpreadPxHighlight = Math.max(3, 4.5 - zoomFade * 0.9);

    // Monotonically shrinking phenotype screen-space clustering radius:
    // zoomed out clusters cleanly by parent/subcontinent; zooming in expands smoothly without vanishing.
    const phenoBaseMergePx = mapMode === "globe" ? 50 : 44;
    const phenoMergePx =
      zoom < 1
        ? phenoBaseMergePx + (1 - zoom) * 18
        : zoom >= 4.4
        ? 0
        : Math.max(0, phenoBaseMergePx * Math.pow(Math.max(0, 1 - (zoom - 1) / 3.4), 1.15));
    const phenoMaxSpreadPx = phenoMergePx * 1.15;

    const getPhenoParent = (item: MythicalBeing) =>
      item.phenotypeTier === "primary"
        ? item.name
        : item.phenotypeMainParent || "";

    let screenMerged = true;
    while (screenMerged && screenNodes.length > 1) {
      screenMerged = false;
      let bestPair:
        | {
            i: number;
            j: number;
            nx: number;
            ny: number;
            dist: number;
          }
        | null = null;
      for (let i = 0; i < screenNodes.length; i++) {
        for (let j = i + 1; j < screenNodes.length; j++) {
          const a = screenNodes[i];
          const b = screenNodes[j];
          if (a.isHighlightedBucket !== b.isHighlightedBucket) continue;
          const aIsPheno =
            a.baseCluster?.isPhenotypeCluster ||
            a.beings[0]?.entryKind === "phenotype";
          const bIsPheno =
            b.baseCluster?.isPhenotypeCluster ||
            b.beings[0]?.entryKind === "phenotype";
          if (aIsPheno !== bIsPheno) continue;

          if (aIsPheno && bIsPheno) {
            if (phenoMergePx <= 2) continue;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (
              Math.abs(dx) >= phenoMergePx * 1.35 ||
              Math.abs(dy) >= phenoMergePx * 1.35
            ) {
              continue;
            }
            const rawDist = Math.hypot(dx, dy);
            const aLead = a.beings[0];
            const bLead = b.beings[0];
            const sameParent =
              Boolean(getPhenoParent(aLead)) &&
              getPhenoParent(aLead) === getPhenoParent(bLead);
            const sameEdaphos =
              aLead.phenotypeEdaphosNo !== undefined &&
              aLead.phenotypeEdaphosNo === bLead.phenotypeEdaphosNo;
            const affinity = sameParent ? 0.62 : sameEdaphos ? 0.82 : 1.25;
            const effectiveDist = rawDist * affinity;
            if (effectiveDist >= phenoMergePx) continue;
            if (bestPair && effectiveDist >= bestPair.dist) continue;
            const totalW = a.beings.length + b.beings.length;
            const nx =
              (a.x * a.beings.length + b.x * b.beings.length) / totalW;
            const ny =
              (a.y * a.beings.length + b.y * b.beings.length) / totalW;
            const spreadLimit = sameParent
              ? phenoMaxSpreadPx * 1.25
              : phenoMaxSpreadPx;
            const withinBounds =
              a.pts.every(
                (p) => Math.hypot(p.x - nx, p.y - ny) <= spreadLimit
              ) &&
              b.pts.every(
                (p) => Math.hypot(p.x - nx, p.y - ny) <= spreadLimit
              );
            if (withinBounds) {
              bestPair = { i, j, nx, ny, dist: effectiveDist };
            }
            continue;
          }

          const activeMerge = a.isHighlightedBucket
            ? mergePxHighlight
            : mergePx;
          const activeSpread = a.isHighlightedBucket
            ? maxSpreadPxHighlight
            : maxSpreadPx;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) >= activeMerge || Math.abs(dy) >= activeMerge)
            continue;
          const dist = Math.hypot(dx, dy);
          if (dist >= activeMerge) continue;
          if (bestPair && dist >= bestPair.dist) continue;
          const totalW = a.beings.length + b.beings.length;
          const nx = (a.x * a.beings.length + b.x * b.beings.length) / totalW;
          const ny = (a.y * a.beings.length + b.y * b.beings.length) / totalW;
          const withinBounds =
            a.pts.every(
              (p) => Math.hypot(p.x - nx, p.y - ny) <= activeSpread
            ) &&
            b.pts.every(
              (p) => Math.hypot(p.x - nx, p.y - ny) <= activeSpread
            );
          if (withinBounds) {
            bestPair = { i, j, nx, ny, dist };
          }
        }
      }
      if (bestPair) {
        const { i, j, nx, ny } = bestPair;
        const a = screenNodes[i];
        const b = screenNodes[j];
        screenNodes[i] = {
          x: nx,
          y: ny,
          beings: [...a.beings, ...b.beings],
          pts: [...a.pts, ...b.pts],
          beingPts: [...a.beingPts, ...b.beingPts],
          baseClusterKeys: [...a.baseClusterKeys, ...b.baseClusterKeys],
          isHighlightedBucket: a.isHighlightedBucket,
        };
        screenNodes.splice(j, 1);
        screenMerged = true;
      }
    }

    // Step 2: Partition into single pins and multi-being cluster candidates (including co-located cross-culture groups)
    interface MultiMeta {
      key: string;
      manualKeys: string[];
      cluster: CultureRegionCluster;
      cx: number;
      cy: number;
      fanRadius: number;
      actualSpread: number;
      beingPts: BeingPt[];
    }

    const singlePins: Array<{ being: MythicalBeing; x: number; y: number; color: string }> = [];
    const multiMetas: MultiMeta[] = [];
    const metaByManualKey = new Map<string, MultiMeta>();

    for (const node of screenNodes) {
      if (node.beings.length === 1) {
        const b = node.beings[0];
        singlePins.push({
          being: b,
          x: node.x,
          y: node.y,
          color: getPinAccentColor(b),
        });
        continue;
      }

      const isPhenoNode = node.beings[0]?.entryKind === "phenotype";
      const sortedBeings = [...node.beings].sort((a, b) => {
        if (isPhenoNode) {
          const ta = a.phenotypeTier === "primary" ? 0 : 1;
          const tb = b.phenotypeTier === "primary" ? 0 : 1;
          if (ta !== tb) return ta - tb;
        }
        return a.id.localeCompare(b.id);
      });
      const isSingleSiteCluster = node.pts.length === 1 && node.baseCluster;
      const key = isSingleSiteCluster
        ? node.baseCluster!.key
        : isPhenoNode
        ? `pheno_scr__${sortedBeings[0].id}`
        : `scr__${sortedBeings[0].id}`;

      let cluster: CultureRegionCluster;
      if (isSingleSiteCluster && node.baseCluster) {
        cluster = node.baseCluster;
      } else if (isPhenoNode) {
        const parentSet = new Set(
          sortedBeings.map(getPhenoParent).filter(Boolean)
        );
        const edaphosCounts = new Map<number, number>();
        for (const b of sortedBeings) {
          const eno = b.phenotypeEdaphosNo ?? 0;
          edaphosCounts.set(eno, (edaphosCounts.get(eno) ?? 0) + 1);
        }
        const domEdaphosNo = Array.from(edaphosCounts.entries()).sort(
          (a, b) => b[1] - a[1] || a[0] - b[0]
        )[0][0];
        const lead =
          sortedBeings.find((b) => (b.phenotypeEdaphosNo ?? 0) === domEdaphosNo) ??
          sortedBeings[0];
        const label =
          parentSet.size === 1
            ? Array.from(parentSet)[0]
            : [lead.phenotypeEdaphos || lead.culture, lead.phenotypeEdaphosScript]
                .filter(Boolean)
                .join(" ") || `Region ${domEdaphosNo}`;
        cluster = {
          key,
          culture: label,
          color: getEdaphosColor(domEdaphosNo),
          lng: lead.longitude ?? 0,
          lat: lead.latitude ?? 0,
          beings: sortedBeings,
          isPhenotypeCluster: true,
        };
      } else {
        const counts = new Map<string, number>();
        for (const b of sortedBeings) {
          const c = b.culture || "Universal";
          counts.set(c, (counts.get(c) ?? 0) + 1);
        }
        const domCulture = Array.from(counts.entries()).sort(
          (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
        )[0][0];
        cluster = {
          key,
          culture: domCulture,
          color: getCultureColor(domCulture),
          lng: sortedBeings[0].longitude ?? 0,
          lat: sortedBeings[0].latitude ?? 0,
          beings: sortedBeings,
        };
      }

      let maxSpread = 0;
      for (const bp of node.beingPts) {
        const d = Math.hypot(bp.x - node.x, bp.y - node.y);
        if (d > maxSpread) maxSpread = d;
      }

      const manualKeys = Array.from(new Set([key, ...node.baseClusterKeys]));
      const meta: MultiMeta = {
        key,
        manualKeys,
        cluster,
        cx: node.x,
        cy: node.y,
        fanRadius: getFanRadius(sortedBeings.length),
        actualSpread: maxSpread,
        beingPts: node.beingPts,
      };
      multiMetas.push(meta);
      for (const mk of manualKeys) {
        metaByManualKey.set(mk, meta);
      }
    }

    const acceptedManual = new Map<string, MultiMeta>();
    const acceptedAuto = new Map<string, MultiMeta>();

    // Pass 1: Honor manually clicked-open clusters from newest to oldest; older ones collapse if heavily cramped
    for (let i = expandedOrder.length - 1; i >= 0; i--) {
      const expandKey = expandedOrder[i];
      const meta = metaByManualKey.get(expandKey);
      if (!meta || acceptedManual.has(meta.key)) continue;

      const openedAt = expandedZoomRef.current[expandKey] ?? 1;
      if (openedAt > zoom * 1.32) continue;

      let cramped = false;
      for (const other of acceptedManual.values()) {
        const dist = Math.hypot(meta.cx - other.cx, meta.cy - other.cy);
        if (dist < (meta.fanRadius + other.fanRadius) * 0.72) {
          cramped = true;
          break;
        }
      }
      if (!cramped) {
        acceptedManual.set(meta.key, meta);
      }
    }

    // Pass 2: Gradually degroup multi-being clusters as user zooms in,
    // gently favoring clusters with story-bearing entries (or primary phenotypes),
    // and refusing to force overlap when crowded.
    const autoCandidates = multiMetas
      .filter((m) => !acceptedManual.has(m.key))
      .sort((a, b) => {
        const aScore = a.cluster.isPhenotypeCluster
          ? a.cluster.beings.some((x) => x.phenotypeTier === "primary")
            ? -60
            : 0
          : a.cluster.beings.some(beingHasStory)
          ? -45
          : 0;
        const bScore = b.cluster.isPhenotypeCluster
          ? b.cluster.beings.some((x) => x.phenotypeTier === "primary")
            ? -60
            : 0
          : b.cluster.beings.some(beingHasStory)
          ? -45
          : 0;
        return (
          Math.hypot(a.cx - WIDTH / 2, a.cy - HEIGHT / 2) +
          aScore -
          (Math.hypot(b.cx - WIDTH / 2, b.cy - HEIGHT / 2) + bScore)
        );
      });

    for (const meta of autoCandidates) {
      const n = meta.cluster.beings.length;
      const minZoomForN =
        n <= 2
          ? 1.9
          : n <= 4
          ? 2.55
          : n <= 7
          ? 3.25
          : n <= 12
          ? 4.05
          : n <= 20
          ? 4.85
          : 5.75;
      const hasRoomAtZoom =
        zoom >= minZoomForN ||
        (zoom >= 2.15 && meta.actualSpread >= pinVisualRadius * 3.1);
      if (!hasRoomAtZoom) continue;

      if (mapMode === "globe") {
        const distFromCenter = Math.hypot(
          meta.cx - WIDTH / 2,
          meta.cy - HEIGHT / 2
        );
        if (distFromCenter + meta.fanRadius * 0.78 > globeRadius - 4) continue;
      } else {
        if (
          meta.cx < 12 ||
          meta.cx > WIDTH - 12 ||
          meta.cy < 12 ||
          meta.cy > HEIGHT - 12
        ) {
          continue;
        }
      }

      const expandedOverlapFactor = zoom >= 4.2 ? 0.92 : 1.08;
      let crowded = false;
      for (const other of acceptedManual.values()) {
        if (
          Math.hypot(meta.cx - other.cx, meta.cy - other.cy) <
          (meta.fanRadius + other.fanRadius) * expandedOverlapFactor
        ) {
          crowded = true;
          break;
        }
      }
      if (crowded) continue;

      for (const other of acceptedAuto.values()) {
        if (
          Math.hypot(meta.cx - other.cx, meta.cy - other.cy) <
          (meta.fanRadius + other.fanRadius) * expandedOverlapFactor
        ) {
          crowded = true;
          break;
        }
      }
      if (crowded) continue;

      let nearbyMultiCount = 0;
      for (const other of multiMetas) {
        if (
          other.key === meta.key ||
          acceptedManual.has(other.key) ||
          acceptedAuto.has(other.key)
        ) {
          continue;
        }
        const d = Math.hypot(meta.cx - other.cx, meta.cy - other.cy);
        if (
          zoom < 3.5 &&
          other.cluster.beings.length >= 4 &&
          d < meta.fanRadius * 0.7 + clusterVisualRadius
        ) {
          crowded = true;
          break;
        }
        if (d < meta.fanRadius * 0.8 + clusterVisualRadius) {
          nearbyMultiCount++;
        }
      }
      if (crowded || (zoom < 3.5 && nearbyMultiCount >= 2)) continue;

      let nearbySingleCount = 0;
      const singleThreshold = meta.fanRadius * 0.76;
      const maxSingleNeighbors = zoom >= 4.0 ? 5 : zoom >= 2.8 ? 3 : 2;
      for (const sp of singlePins) {
        if (Math.hypot(meta.cx - sp.x, meta.cy - sp.y) < singleThreshold) {
          nearbySingleCount++;
          if (nearbySingleCount >= maxSingleNeighbors) {
            crowded = true;
            break;
          }
        }
      }
      if (crowded) continue;

      acceptedAuto.set(meta.key, meta);
    }

    // Pass 3: Emit single pins, auto-ungrouped beings, manually opened clusters, and remaining clusters
    for (const sp of singlePins) {
      entities.push({
        kind: "pin",
        being: sp.being,
        x: sp.x,
        y: sp.y,
        radius: pinVisualRadius,
        color: sp.color,
      });
    }

    for (const meta of multiMetas) {
      if (acceptedAuto.has(meta.key)) {
        // Keep distinct geographic locations at their true positions; fan out co-located beings into balanced rings
        const colocatedGroups: Array<{
          pts: BeingPt[];
          x: number;
          y: number;
        }> = [];
        for (const bp of meta.beingPts) {
          const match = colocatedGroups.find(
            (g) => Math.hypot(g.x - bp.x, g.y - bp.y) < 6
          );
          if (match) {
            match.pts.push(bp);
            match.x =
              match.pts.reduce((s, p) => s + p.x, 0) / match.pts.length;
            match.y =
              match.pts.reduce((s, p) => s + p.y, 0) / match.pts.length;
          } else {
            colocatedGroups.push({ pts: [bp], x: bp.x, y: bp.y });
          }
        }

        for (const grp of colocatedGroups) {
          const k = grp.pts.length;
          if (k === 1) {
            const b = grp.pts[0].being;
            entities.push({
              kind: "pin",
              being: b,
              x: grp.pts[0].x,
              y: grp.pts[0].y,
              radius: pinVisualRadius,
              color: getPinAccentColor(b),
            });
          } else {
            for (let idx = 0; idx < k; idx++) {
              const b = grp.pts[idx].being;
              const angle =
                k <= 6
                  ? (idx * Math.PI * 2) / k - Math.PI / 2
                  : idx * GOLDEN_ANGLE;
              const ringR =
                k <= 6
                  ? pinVisualRadius * (1.28 + 0.14 * k)
                  : pinVisualRadius * (1.15 + 0.96 * Math.sqrt(idx + 1));
              entities.push({
                kind: "pin",
                being: b,
                x: grp.x + Math.cos(angle) * ringR,
                y: grp.y + Math.sin(angle) * ringR,
                radius: pinVisualRadius,
                color: getPinAccentColor(b),
              });
            }
          }
        }
      } else if (acceptedManual.has(meta.key)) {
        entities.push({
          kind: "collapse",
          cluster: meta.cluster,
          x: meta.cx,
          y: meta.cy,
          radius: collapseVisualRadius,
        });
        const nManual = meta.cluster.beings.length;
        for (let idx = 0; idx < nManual; idx++) {
          const b = meta.cluster.beings[idx];
          const angle =
            nManual <= 6
              ? (idx * Math.PI * 2) / nManual - Math.PI / 2
              : idx * GOLDEN_ANGLE;
          const ringPx =
            nManual <= 6
              ? collapseVisualRadius + pinVisualRadius + 13
              : collapseVisualRadius +
                pinVisualRadius +
                12 +
                pinVisualRadius * 1.18 * Math.sqrt(idx);
          entities.push({
            kind: "pin",
            being: b,
            x: meta.cx + Math.cos(angle) * ringPx,
            y: meta.cy + Math.sin(angle) * ringPx,
            radius: pinVisualRadius,
            color: getPinAccentColor(b),
          });
        }
      } else {
        entities.push({
          kind: "cluster",
          cluster: meta.cluster,
          x: meta.cx,
          y: meta.cy,
          radius: clusterVisualRadius,
        });
      }
    }

    // Deterministic screen-space relaxation so icons, ovaloids, numbers, and '-' handles never overlap
    const pad = 6.2;
    for (let iter = 0; iter < 24; iter++) {
      for (let i = 0; i < entities.length; i++) {
        for (let j = i + 1; j < entities.length; j++) {
          const a = entities[i];
          const b = entities[j];
          const extraClearance =
            a.kind === "collapse" || b.kind === "collapse" ? 8 : 0;
          const minDist = a.radius + b.radius + pad + extraClearance;
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
          let dist = Math.hypot(dx, dy);

          if (dist < minDist) {
            if (dist < 0.01) {
              const theta = (i * 1.7 + j * 2.3) % (Math.PI * 2);
              dx = Math.cos(theta);
              dy = Math.sin(theta);
              dist = 1;
            }
            const push = (minDist - dist) / dist;
            if (a.kind === "collapse" && b.kind !== "collapse") {
              b.x += dx * push;
              b.y += dy * push;
            } else if (b.kind === "collapse" && a.kind !== "collapse") {
              a.x -= dx * push;
              a.y -= dy * push;
            } else {
              a.x -= dx * push * 0.5;
              a.y -= dy * push * 0.5;
              b.x += dx * push * 0.5;
              b.y += dy * push * 0.5;
            }
          }
        }
      }
    }

    return entities;
  }, [
    cultureClusters,
    expandedOrder,
    mapMode,
    globeData,
    flatBase,
    rotation,
    zoom,
    flatTranslate,
    globeRadius,
    defaultPinScale,
    clusterScale,
    collapseScale,
    showPinImages,
    highlightedTypes,
  ]);

  const handBeingIdSet = useMemo(
    () => new Set(atlasHandBeings.map((b) => b.id)),
    [atlasHandBeings]
  );

  // Keep active/located/hovered/highlighted entity rendered on top
  const orderedEntities = useMemo(() => {
    if (
      handBeingIdSet.size === 0 &&
      !locatedBeingId &&
      !hoveredBeing &&
      !hoveredCluster &&
      !hoveredCollapse &&
      highlightedTypes.length === 0
    ) {
      return projectedEntities;
    }
    return [...projectedEntities].sort((a, b) => {
      const rank = (ent: ProjectedMapEntity) => {
        if (ent.kind === "pin") {
          if (
            ent.being.id === hoveredBeing?.id ||
            ent.being.id === locatedBeingId
          ) {
            return 4;
          }
          if (handBeingIdSet.has(ent.being.id)) return 3;
          if (
            highlightedTypes.length > 0 &&
            highlightedTypes.includes(ent.being.primaryArchetype)
          ) {
            return 2.5;
          }
          if (
            highlightedTypes.length > 0 &&
            ent.being.secondaryArchetypes.some((s) =>
              highlightedTypes.some((t) => t.toLowerCase() === s.toLowerCase())
            )
          ) {
            return 2;
          }
          if (isTypeSubsetFiltered && !isSecondaryOnlyMatch(ent.being)) {
            return 1.5;
          }
          return 1;
        }
        if (ent.kind === "cluster") {
          return ent.cluster.key === hoveredCluster?.key ? 2 : 0;
        }
        return ent.cluster.key === hoveredCollapse?.key ? 2 : 1;
      };
      return rank(a) - rank(b);
    });
  }, [
    projectedEntities,
    handBeingIdSet,
    locatedBeingId,
    hoveredBeing?.id,
    hoveredCluster?.key,
    hoveredCollapse?.key,
    highlightedTypes,
    isTypeSubsetFiltered,
    activeDecks,
    selectedTypes,
  ]);

  // Clamp flat map strictly within its viewport borders
  const clampFlatPan = (nx: number, ny: number, targetScale: number) => {
    if (targetScale <= 1) {
      return { x: 0, y: 0 };
    }
    const minX = WIDTH * (1 - targetScale);
    const minY = HEIGHT * (1 - targetScale);
    return {
      x: Math.min(0, Math.max(minX, nx)),
      y: Math.min(0, Math.max(minY, ny)),
    };
  };

  const animateGlobeTo = (
    targetRot: [number, number, number],
    targetZoom: number
  ) => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
    }
    const startRot = [...rotationRef.current] as [number, number, number];
    const startZoom = zoomRef.current;

    const dLambda = ((targetRot[0] - startRot[0] + 540) % 360) - 180;
    const dPhi = targetRot[1] - startRot[1];
    const dZoom = targetZoom - startZoom;
    const duration = 450;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setRotation([
        startRot[0] + dLambda * eased,
        startRot[1] + dPhi * eased,
        0,
      ]);
      setZoom(Number((startZoom + dZoom * eased).toFixed(3)));
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  const focusBeingOnGlobe = (being: MythicalBeing) => {
    // Locate on Atlas switches to Globe view and keeps the creature enlarged with its bottom card until hovered
    setMapMode("globe");
    setFlatTranslate({ x: 0, y: 0 });
    setHoveredBeing(null);
    setLocatedBeingId(being.id);

    const targetCluster = cultureClustersRef.current.find((c) =>
      c.beings.some((b) => b.id === being.id)
    );
    if (targetCluster && targetCluster.beings.length > 1) {
      expandedZoomRef.current[targetCluster.key] = 2.2;
      setExpandedOrder((prev) => [
        ...prev.filter((k) => k !== targetCluster.key),
        targetCluster.key,
      ]);
    }

    if (being.latitude === null || being.longitude === null) {
      animateGlobeTo(INITIAL_ROTATION, 1);
      return;
    }

    animateGlobeTo([-being.longitude, -being.latitude, 0], 2.4);
  };

  useEffect(() => {
    if (!focusRequest) return;
    focusBeingOnGlobe(focusRequest.being);
  }, [focusRequest]);

  const clearHover = () => {
    setHoveredBeing(null);
    setHoveredCluster(null);
    setHoveredCollapse(null);
  };

  useEffect(() => {
    clearHover();
  }, [filteredBeings, mapMode, expandedOrder]);

  const multiplyZoom = (factor: number) => {
    clearHover();
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const minZoom = mapMode === "flat" ? FLAT_MIN_ZOOM : GLOBE_MIN_ZOOM;
    setZoom((prev) => {
      const next = Math.min(
        MAX_ZOOM,
        Math.max(minZoom, Number((prev * factor).toFixed(2)))
      );
      if (next < prev) {
        setExpandedOrder((order) =>
          order.filter((k) => (expandedZoomRef.current[k] ?? 1) <= next * 1.32)
        );
      }
      if (mapMode === "flat") {
        if (next <= 1) {
          setFlatTranslate({ x: 0, y: 0 });
        } else {
          const ratio = next / prev;
          setFlatTranslate((t) =>
            clampFlatPan(
              WIDTH / 2 - (WIDTH / 2 - t.x) * ratio,
              HEIGHT / 2 - (HEIGHT / 2 - t.y) * ratio,
              next
            )
          );
        }
      }
      return next;
    });
  };

  const resetView = () => {
    clearHover();
    setLocatedBeingId(null);
    expandedZoomRef.current = {};
    setExpandedOrder([]);
    if (mapMode === "globe") {
      animateGlobeTo(INITIAL_ROTATION, 1);
    } else {
      setZoom(1);
      setFlatTranslate({ x: 0, y: 0 });
    }
  };

  const toggleMapMode = () => {
    clearHover();
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setZoom(1);
    setFlatTranslate({ x: 0, y: 0 });
    setMapMode((m) => (m === "globe" ? "flat" : "globe"));
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    clearHover();
    multiplyZoom(e.deltaY < 0 ? 1.24 : 1 / 1.24);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest("[data-pin='true']")) return;
    clearHover();
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    dragRef.current = {
      dragging: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      movedPx: 0,
      origRot: rotationRef.current,
      origFlat: flatTranslateRef.current,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (
      (hoveredBeing || hoveredCluster || hoveredCollapse) &&
      (dragRef.current.dragging ||
        !(e.target as HTMLElement).closest("[data-pin='true']"))
    ) {
      clearHover();
    }
    if (!dragRef.current.dragging) return;
    const rawDx = e.clientX - dragRef.current.startClientX;
    const rawDy = e.clientY - dragRef.current.startClientY;
    dragRef.current.movedPx = Math.max(
      dragRef.current.movedPx,
      Math.hypot(rawDx, rawDy)
    );

    const rect = e.currentTarget.getBoundingClientRect();
    const ratioX = WIDTH / rect.width;
    const ratioY = HEIGHT / rect.height;
    const dx = rawDx * ratioX;
    const dy = rawDy * ratioY;

    if (mapMode === "globe") {
      const sensitivity = 0.24 / zoomRef.current;
      const nextLambda = dragRef.current.origRot[0] + dx * sensitivity;
      const nextPhi = Math.max(
        -84,
        Math.min(84, dragRef.current.origRot[1] - dy * sensitivity)
      );
      pendingRotRef.current = [nextLambda, nextPhi, 0];

      if (dragRafRef.current === null) {
        dragRafRef.current = requestAnimationFrame(() => {
          dragRafRef.current = null;
          if (pendingRotRef.current) {
            setRotation(pendingRotRef.current);
          }
        });
      }
    } else {
      pendingFlatRef.current = clampFlatPan(
        dragRef.current.origFlat.x + dx,
        dragRef.current.origFlat.y + dy,
        zoomRef.current
      );
      if (dragRafRef.current === null) {
        dragRafRef.current = requestAnimationFrame(() => {
          dragRafRef.current = null;
          if (pendingFlatRef.current) {
            setFlatTranslate(pendingFlatRef.current);
          }
        });
      }
    }
  };

  const handlePointerUp = () => {
    const wasClick = dragRef.current.dragging && dragRef.current.movedPx < 5;
    dragRef.current.dragging = false;
    if (wasClick) {
      if (openMenu) setOpenMenu(null);
    }
  };

  const trimmedCultureQuery = cultureSearchQuery.trim().toLowerCase();
  const hasCultureSearch = trimmedCultureQuery.length > 0;

  const allCulturesOn =
    selectedCultures.length === allCultures.length &&
    excludedBeingIds.length === 0;
  const allTypesOn = selectedTypes.length === ALL_ARCHETYPES.length;
  const hasExpandedClusters = expandedOrder.length > 0;
  const isFiltered =
    !allCulturesOn ||
    !allTypesOn ||
    highlightedTypes.length > 0 ||
    activeDeckIds.length > 0 ||
    hasExpandedClusters;

  // 1-click multi-select morphotype filter toggle:
  // Hides non-matching morphotypes; primary matches stay full opacity and secondary-only matches fade softly.
  const handleToggleHighlightType = (arch: PrimaryArchetype) => {
    setHighlightedTypes([]);
    if (allTypesOn) {
      onSetSelectedTypes([arch]);
      return;
    }
    if (selectedTypes.includes(arch)) {
      const next = selectedTypes.filter((t) => t !== arch);
      if (next.length === 0) {
        onSelectAllTypes();
      } else {
        onSetSelectedTypes(next);
      }
    } else {
      onSetSelectedTypes([...selectedTypes, arch]);
    }
  };

  useEffect(() => {
    if (zoom <= 1.12) {
      setMobileLegendManualOpen(null);
    }
  }, [zoom]);

  const previewBeing = hoveredBeing;
  const hoveredNameParts = previewBeing
    ? getBeingDisplayParts(previewBeing)
    : null;
  const mobileLegendCollapsed =
    mobileLegendManualOpen !== null ? !mobileLegendManualOpen : zoom > 1.18;

  const activeSpherePath =
    mapMode === "globe" && globeData
      ? globeData.spherePath
      : flatBase.spherePath;
  const activeGraticulePath =
    mapMode === "globe" && globeData
      ? globeData.graticulePath
      : flatBase.graticulePath;
  const activeEquatorPath =
    mapMode === "globe" && globeData
      ? globeData.equatorPath
      : flatBase.equatorPath;
  const activeLandPath =
    mapMode === "globe" && globeData
      ? globeData.landPath
      : flatBase.landPath;
  const activeAntarcticaPath =
    mapMode === "globe" && globeData
      ? globeData.antarcticaPath
      : flatBase.antarcticaPath;
  const activeCountriesPath =
    mapMode === "globe" && globeData
      ? globeData.countriesPath
      : flatBase.countriesPath;

  const strokeScale = mapMode === "flat" ? zoom : Math.sqrt(zoom);

  return (
    <div
      onMouseLeave={clearHover}
      className="relative w-full h-full flex flex-col md:block overflow-hidden select-none bg-[#04070D]"
    >
      {/* Full-Viewport Backdrop: Starry Sky (Globe) OR Wooden Drafting Table (Flat Atlas Plate) */}
      {mapMode === "globe" ? (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {STARFIELD.map((star, idx) => (
            <circle
              key={idx}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill={star.fill}
              fillOpacity={star.opacity}
            />
          ))}
        </svg>
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(135deg, #3C2617 0%, #24160C 100%)",
          }}
          aria-hidden="true"
        >
          <img
            src={tableWoodImg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(8,5,3,0.46) 100%)",
            }}
          />
        </div>
      )}
      {/* Floating Multi-Select Filter Bar Atop the Map */}
      <div
        ref={filterBarRef}
        data-hand-keep="true"
        className="absolute top-4 right-4 z-30 flex items-center gap-2"
      >
        {/* Cultures & Creatures Collapsible Multi-Select */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenu((m) => (m === "cultures" ? null : "cultures"))
            }
            aria-expanded={openMenu === "cultures"}
            aria-label="Cultures and Creatures filter"
            title="Cultures & Creatures"
            className={`inline-flex items-center gap-1.5 md:gap-2 rounded-lg border px-2.5 py-2 md:px-3.5 md:py-2.5 text-[13.5px] sm:text-sm font-medium backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shadow-sm ${
              !allCulturesOn
                ? "border-[#F59E0B]/60 bg-[#181D27]/95 text-[#F3F0E8]"
                : "border-[#2B3342] bg-[#141820]/92 text-[#D1D5DB] hover:border-[#4B5565] hover:text-[#F3F0E8]"
            }`}
          >
            {!allCulturesOn && selectedCultures.length > 0 ? (
              <span className="hidden md:flex items-center -space-x-1">
                {selectedCultures.slice(0, 3).map((c) => (
                  <span
                    key={c}
                    className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-[#0B0D12]"
                    style={{ backgroundColor: getCultureColor(c) }}
                  />
                ))}
              </span>
            ) : null}
            <span className="hidden md:inline">
              {allCulturesOn
                ? "Cultures & Creatures"
                : selectedCultures.length === 0
                ? "Cultures & Creatures: None"
                : selectedCultures.length === 1 && excludedBeingIds.length === 0
                ? selectedCultures[0]
                : `Cultures & Creatures (${
                    beings.filter(
                      (b) =>
                        selectedCultures.includes(b.culture || "Universal") &&
                        !excludedBeingIds.includes(b.id)
                    ).length
                  })`}
            </span>
            <ChevronDown className="w-4 h-4 text-[#9CA3AF] md:text-[#7E8796]" />
          </button>

          {openMenu === "cultures" ? (
            <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-lg border border-[#2B3342] bg-[#12161E]/98 p-2 shadow-xl backdrop-blur-md z-50">
              <div className="flex items-center justify-between gap-2 px-1 pb-2 mb-1.5 border-b border-[#232A36] text-[11px]">
                <div className="flex flex-1 min-w-0 items-center gap-1.5 rounded border border-[#232A36] bg-[#0B0E14] px-2 py-1 focus-within:border-[#F59E0B]/60">
                  <Search className="w-3 h-3 text-[#7E8796] shrink-0" />
                  <input
                    type="text"
                    value={cultureSearchQuery}
                    onChange={(e) => setCultureSearchQuery(e.target.value)}
                    placeholder="Cultures & Creatures"
                    aria-label="Search cultures and creatures"
                    className="w-full min-w-0 bg-transparent text-[11px] text-[#F3F0E8] placeholder:text-[#8A94A6] focus:outline-none"
                  />
                  {hasCultureSearch ? (
                    <button
                      type="button"
                      onClick={() => setCultureSearchQuery("")}
                      aria-label="Clear search"
                      className="text-[#7E8796] hover:text-[#F3F0E8] cursor-pointer shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  ) : null}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onSelectAllCultures}
                    className="font-medium text-[#F59E0B] hover:underline cursor-pointer"
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={onClearAllCultures}
                    className="font-medium text-[#8A94A6] hover:text-[#F3F0E8] cursor-pointer"
                  >
                    None
                  </button>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto space-y-0.5 pr-1">
                {(() => {
                  const rows = allCultures
                    .map((culture) => {
                      const allItems = beingsByCulture.get(culture) || [];
                      if (!hasCultureSearch) {
                        return { culture, allItems, visibleItems: allItems };
                      }
                      const cultureMatches = culture
                        .toLowerCase()
                        .includes(trimmedCultureQuery);
                      const matchingItems = allItems.filter((b) => {
                        const { primary, script } = getBeingDisplayParts(b);
                        return (
                          b.name.toLowerCase().includes(trimmedCultureQuery) ||
                          primary.toLowerCase().includes(trimmedCultureQuery) ||
                          (b.nameNative &&
                            b.nameNative
                              .toLowerCase()
                              .includes(trimmedCultureQuery)) ||
                          (b.homeland &&
                            b.homeland
                              .toLowerCase()
                              .includes(trimmedCultureQuery)) ||
                          (script &&
                            script.toLowerCase().includes(trimmedCultureQuery))
                        );
                      });
                      if (!cultureMatches && matchingItems.length === 0) {
                        return null;
                      }
                      return {
                        culture,
                        allItems,
                        visibleItems: cultureMatches ? allItems : matchingItems,
                      };
                    })
                    .filter(
                      (
                        entry
                      ): entry is {
                        culture: string;
                        allItems: MythicalBeing[];
                        visibleItems: MythicalBeing[];
                      } => Boolean(entry)
                    );

                  if (rows.length === 0) {
                    return (
                      <div className="px-2 py-4 text-center text-[11px] text-[#7E8796]">
                        No matching cultures or creatures
                      </div>
                    );
                  }

                  return rows.map(({ culture, allItems, visibleItems }) => {
                    const cultureSelected = selectedCultures.includes(culture);
                    const activeCount = cultureSelected
                      ? allItems.filter(
                          (b) => !excludedBeingIds.includes(b.id)
                        ).length
                      : 0;
                    const allActive =
                      cultureSelected && activeCount === allItems.length;
                    const partialActive =
                      cultureSelected &&
                      activeCount > 0 &&
                      activeCount < allItems.length;
                    const isExpanded = hasCultureSearch
                      ? true
                      : Boolean(expandedCultureRows[culture]);
                    const color = getCultureColor(
                      culture === "Universal" ? "" : culture
                    );

                    return (
                      <div key={culture} className="space-y-0.5">
                        <div
                          className={`flex items-center justify-between gap-1 rounded px-1.5 py-1 text-xs transition-colors ${
                            cultureSelected && activeCount > 0
                              ? "bg-[#19202C] text-[#F3F0E8]"
                              : "text-[#6E7787] hover:bg-[#161B24] hover:text-[#A9B1BD]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (!hasCultureSearch) {
                                setExpandedCultureRows((prev) => ({
                                  ...prev,
                                  [culture]: !prev[culture],
                                }));
                              }
                            }}
                            aria-expanded={isExpanded}
                            aria-label={`${
                              isExpanded ? "Collapse" : "Expand"
                            } ${culture} creatures`}
                            className="flex flex-1 items-center gap-1.5 min-w-0 text-left py-0.5 px-1 cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#8A94A6]" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#6E7787]" />
                            )}
                            <span
                              className={`h-2.5 w-2.5 rounded-full shrink-0 transition-opacity ${
                                cultureSelected && activeCount > 0
                                  ? "opacity-100"
                                  : "opacity-35"
                              }`}
                              style={{ backgroundColor: color }}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium">
                              {culture}
                            </span>
                            <span className="text-[10px] text-[#7E8796] tabular-nums shrink-0">
                              {partialActive
                                ? `${activeCount}/${allItems.length}`
                                : allItems.length}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleCulture(culture)}
                            aria-label={`Toggle all ${culture} creatures`}
                            className="p-1 cursor-pointer shrink-0"
                          >
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border ${
                                allActive
                                  ? "border-[#F59E0B] bg-[#F59E0B] text-[#0B0D12]"
                                  : partialActive
                                  ? "border-[#F59E0B]/80 bg-[#F59E0B]/25 text-[#FBBF24]"
                                  : "border-[#323B4B] bg-transparent"
                              }`}
                            >
                              {allActive ? (
                                <Check className="w-3 h-3 stroke-[2.5]" />
                              ) : partialActive ? (
                                <Minus className="w-3 h-3 stroke-[2.5]" />
                              ) : null}
                            </span>
                          </button>
                        </div>

                        {isExpanded ? (
                          <div className="ml-3.5 border-l border-[#232A36] pl-2 py-0.5 space-y-0.5">
                            {visibleItems.map((being) => {
                              const creatureActive =
                                cultureSelected &&
                                !excludedBeingIds.includes(being.id);
                              const { primary, script } = getBeingDisplayParts(
                                being
                              );
                              return (
                                <button
                                  key={being.id}
                                  type="button"
                                  onClick={() => onToggleBeing(being)}
                                  className={`w-full flex items-center justify-between gap-2 rounded px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                                    creatureActive
                                      ? "text-[#E5E7EB] hover:bg-[#1A212E]"
                                      : "text-[#6E7787] hover:bg-[#161B24] hover:text-[#A9B1BD]"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 min-w-0 text-left">
                                    <CreatureIcon
                                      archetype={being.primaryArchetype}
                                      color={getTypeColor(
                                        being.primaryArchetype
                                      )}
                                      size={12}
                                    />
                                    <span className="truncate">{primary}</span>
                                    {script ? (
                                      <span className="font-cjk text-[10px] text-[#7E8796] shrink-0">
                                        {script}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span
                                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                                      creatureActive
                                        ? "border-[#F59E0B] bg-[#F59E0B] text-[#0B0D12]"
                                        : "border-[#323B4B] bg-transparent"
                                    }`}
                                  >
                                    {creatureActive ? (
                                      <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                                    ) : null}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          ) : null}
        </div>

        {/* Saved Collection Decks */}
        {savedDecks.length > 0 ? (
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "decks" ? null : "decks"))
              }
              aria-expanded={openMenu === "decks"}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[13.5px] sm:text-sm font-medium backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shadow-sm ${
                activeDeckIds.length > 0
                  ? "border-[#F59E0B]/60 bg-[#181D27]/95 text-[#F3F0E8]"
                  : "border-[#2B3342] bg-[#141820]/92 text-[#D1D5DB] hover:border-[#4B5565] hover:text-[#F3F0E8]"
              }`}
            >
              <Layers className="w-4 h-4 text-[#F59E0B]" />
              <span>
                {activeDeckIds.length === 0
                  ? "Decks"
                  : `${activeDeckIds.length} ${
                      activeDeckIds.length === 1 ? "Deck" : "Decks"
                    }`}
              </span>
            </button>

            {openMenu === "decks" ? (
              <div className="absolute right-0 top-full mt-2 w-64 rounded-lg border border-[#2B3342] bg-[#12161E]/98 p-2 shadow-xl backdrop-blur-md z-50">
                <div className="px-2 pb-2 mb-1.5 border-b border-[#232A36] text-[11px] font-medium text-[#9CA3AF]">
                  Collection decks
                </div>
                <div className="max-h-64 overflow-y-auto space-y-0.5">
                  {savedDecks.map((deck) => {
                    const active = activeDeckIds.includes(deck.id);
                    return (
                      <button
                        key={deck.id}
                        type="button"
                        onClick={() => onToggleDeckId(deck.id)}
                        className={`w-full flex items-center justify-between gap-2 rounded px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          active
                            ? "bg-[#1F2735] text-[#F3F0E8] font-medium"
                            : "text-[#A9B1BD] hover:bg-[#191F2B] hover:text-[#F3F0E8]"
                        }`}
                      >
                        <span className="truncate">{deck.name}</span>
                        {active ? (
                          <Check className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {ENABLE_PHENOTYPES && phenotypes.length > 0 && onToggleShowPhenotypes ? (
          <div className="relative inline-flex items-center rounded-lg border border-[#2B3342] bg-[#141820]/92 p-0.5 backdrop-blur-md shadow-sm">
            {/* 3 compact buttons only: [▾] [♂] [♀] */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenu((curr) =>
                  curr === "phenotypes" ? null : "phenotypes"
                );
              }}
              aria-expanded={openMenu === "phenotypes"}
              aria-label="Filter phenotypes hierarchy"
              title="Filter faces by continent, region, and parent"
              className={`rounded-l-md px-1.5 py-1.5 transition-colors cursor-pointer ${
                showPhenotypes
                  ? "text-[#7DD3FC] hover:bg-[#1E2430]"
                  : "text-[#9CA3AF] hover:text-[#F3F0E8] hover:bg-[#1E2430]"
              }`}
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openMenu === "phenotypes" ? "rotate-180" : ""
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!showPhenotypes) {
                  updatePhenoMode(() => ({
                    showMale: true,
                    showFemale: false,
                    overlapOrder: "none",
                  }));
                  onToggleShowPhenotypes();
                  return;
                }
                if (activePhenoMode.showMale && !activePhenoMode.showFemale) {
                  onToggleShowPhenotypes();
                  return;
                }
                updatePhenoMode((prev) => {
                  if (prev.showMale) {
                    return {
                      showMale: false,
                      showFemale: true,
                      overlapOrder: "none",
                    };
                  }
                  return {
                    showMale: true,
                    showFemale: prev.showFemale,
                    overlapOrder: prev.showFemale
                      ? "male-over-female"
                      : "none",
                  };
                });
              }}
              aria-pressed={showPhenotypes && activePhenoMode.showMale}
              aria-label="♂"
              className={`relative rounded-md px-2 py-1.5 text-sm leading-none transition-all cursor-pointer ${
                showPhenotypes && activePhenoMode.showMale
                  ? "bg-[#1E3A5F] text-[#7DD3FC] font-bold"
                  : "text-[#8A94A6] hover:text-[#F3F0E8] hover:bg-[#1E2430]"
              } ${
                showPhenotypes &&
                activePhenoMode.showMale &&
                activePhenoMode.showFemale &&
                activePhenoMode.overlapOrder === "male-over-female"
                  ? "z-10 translate-x-1 ring-1 ring-[#7DD3FC]/75 shadow-sm"
                  : showPhenotypes &&
                    activePhenoMode.showMale &&
                    activePhenoMode.showFemale &&
                    activePhenoMode.overlapOrder === "female-over-male"
                  ? "z-0 translate-x-0.5 opacity-80"
                  : ""
              }`}
            >
              ♂
            </button>
            <button
              type="button"
              onClick={() => {
                if (!showPhenotypes) {
                  updatePhenoMode(() => ({
                    showMale: false,
                    showFemale: true,
                    overlapOrder: "none",
                  }));
                  onToggleShowPhenotypes();
                  return;
                }
                if (activePhenoMode.showFemale && !activePhenoMode.showMale) {
                  onToggleShowPhenotypes();
                  return;
                }
                updatePhenoMode((prev) => {
                  if (prev.showFemale) {
                    return {
                      showMale: true,
                      showFemale: false,
                      overlapOrder: "none",
                    };
                  }
                  return {
                    showMale: prev.showMale,
                    showFemale: true,
                    overlapOrder: prev.showMale
                      ? "female-over-male"
                      : "none",
                  };
                });
              }}
              aria-pressed={showPhenotypes && activePhenoMode.showFemale}
              aria-label="♀"
              className={`relative rounded-md px-2 py-1.5 text-sm leading-none transition-all cursor-pointer ${
                showPhenotypes && activePhenoMode.showFemale
                  ? "bg-[#4A1D3D] text-[#F9A8D4] font-bold"
                  : "text-[#8A94A6] hover:text-[#F3F0E8] hover:bg-[#1E2430]"
              } ${
                showPhenotypes &&
                activePhenoMode.showMale &&
                activePhenoMode.showFemale &&
                activePhenoMode.overlapOrder === "female-over-male"
                  ? "z-10 -translate-x-1 ring-1 ring-[#F9A8D4]/75 shadow-sm"
                  : showPhenotypes &&
                    activePhenoMode.showMale &&
                    activePhenoMode.showFemale &&
                    activePhenoMode.overlapOrder === "male-over-female"
                  ? "z-0 -translate-x-0.5 opacity-80"
                  : ""
              }`}
            >
              ♀
            </button>

            {/* Hierarchical Phenotypes Dropdown: Continent -> Sub-continent (edaphos) -> Parent phenotype */}
            {openMenu === "phenotypes" ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1.5 w-[212px] sm:w-[228px] max-h-[68vh] flex flex-col rounded-lg border border-[#2B3342] bg-[#12161E]/98 shadow-2xl backdrop-blur-md z-50 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 border-b border-[#222936] text-[10.5px]">
                  <span className="font-semibold text-[#F3F0E8] tracking-wide truncate">
                    Phenotypes{" "}
                    <span className="font-mono tabular-nums text-[#8A94A6] font-normal">
                      ({phenotypes.length - excludedPhenotypeIds.length}/
                      {phenotypes.length})
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setExcludedPhenotypeIds([]);
                        if (!showPhenotypes) onToggleShowPhenotypes();
                      }}
                      className="text-[#38BDF8] hover:text-[#7DD3FC] cursor-pointer"
                    >
                      All
                    </button>
                    <span className="text-[#3A4354]">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setExcludedPhenotypeIds(phenotypes.map((p) => p.id))
                      }
                      className="text-[#9CA3AF] hover:text-[#F3F0E8] cursor-pointer"
                    >
                      None
                    </button>
                  </div>
                </div>



                <div className="overflow-y-auto py-1 px-1 space-y-0.5">
                  {phenotypeTree.map((cont) => {
                    const contIds = cont.items.map((p) => p.id);
                    const contActiveCount = contIds.filter(
                      (id) => !excludedPhenoSet.has(id)
                    ).length;
                    const contAllOn = contActiveCount === contIds.length;
                    const contOpen = Boolean(
                      expandedPhenoContinents[cont.continent]
                    );
                    const toggleGroup = (ids: string[], allOn: boolean) => {
                      if (!showPhenotypes) onToggleShowPhenotypes();
                      setExcludedPhenotypeIds((prev) => {
                        const next = new Set(prev);
                        if (allOn) {
                          ids.forEach((id) => next.add(id));
                        } else {
                          ids.forEach((id) => next.delete(id));
                        }
                        return Array.from(next);
                      });
                    };

                    return (
                      <div key={cont.continent}>
                        <div className="flex items-center gap-1 rounded px-1.5 py-1 hover:bg-[#1B212D]">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPhenoContinents((prev) => ({
                                ...prev,
                                [cont.continent]: !prev[cont.continent],
                              }))
                            }
                            aria-expanded={contOpen}
                            className="p-0.5 text-[#8A94A6] hover:text-[#F3F0E8] cursor-pointer"
                          >
                            {contOpen ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleGroup(contIds, contAllOn)}
                            className="flex-1 flex items-center justify-between gap-2 text-left text-xs cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor: cont.color,
                                  opacity: contActiveCount > 0 ? 1 : 0.28,
                                }}
                              />
                              <span
                                className={`font-medium truncate ${
                                  contActiveCount > 0
                                    ? "text-[#F3F0E8]"
                                    : "text-[#6B7280]"
                                }`}
                              >
                                {cont.continent}
                              </span>
                            </span>
                            <span className="font-mono tabular-nums text-[10px] text-[#8A94A6]">
                              {contActiveCount}/{contIds.length}
                            </span>
                          </button>
                        </div>

                        {contOpen ? (
                          <div className="ml-1.5 pl-1.5 border-l border-[#222936] space-y-0.5 my-0.5">
                            {cont.edaphoi.map((ed) => {
                              const edIds = ed.items.map((p) => p.id);
                              const edActive = edIds.filter(
                                (id) => !excludedPhenoSet.has(id)
                              ).length;
                              const edAllOn = edActive === edIds.length;
                              const edOpen = Boolean(
                                expandedPhenoEdaphoi[ed.meta.no]
                              );
                              return (
                                <div key={ed.meta.no}>
                                  <div className="flex items-center gap-1 rounded px-1 py-0.5 hover:bg-[#1B212D]">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedPhenoEdaphoi((prev) => ({
                                          ...prev,
                                          [ed.meta.no]: !prev[ed.meta.no],
                                        }))
                                      }
                                      aria-expanded={edOpen}
                                      className="p-0.5 text-[#6E7787] hover:text-[#F3F0E8] cursor-pointer"
                                    >
                                      {edOpen ? (
                                        <ChevronDown className="w-3 h-3" />
                                      ) : (
                                        <ChevronRight className="w-3 h-3" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleGroup(edIds, edAllOn)
                                      }
                                      className="flex-1 flex items-center justify-between gap-2 text-left text-[11px] cursor-pointer"
                                    >
                                      <span
                                        className={`truncate ${
                                          edActive > 0
                                            ? "text-[#D1D5DB]"
                                            : "text-[#6B7280]"
                                        }`}
                                      >
                                        {getEdaphosDisplayName(ed.meta)}{" "}
                                        <span className="text-[10px] text-[#7D8797]">
                                          {ed.meta.script}
                                        </span>
                                      </span>
                                      <span className="font-mono tabular-nums text-[9.5px] text-[#7D8797]">
                                        {edActive}/{edIds.length}
                                      </span>
                                    </button>
                                  </div>

                                  {edOpen ? (
                                    <div className="ml-1.5 pl-1.5 border-l border-[#1E2430] space-y-0.5 my-0.5">
                                      {ed.parents.map((grp) => {
                                        const pIds = grp.members.map(
                                          (m) => m.id
                                        );
                                        const pActive = pIds.filter(
                                          (id) => !excludedPhenoSet.has(id)
                                        ).length;
                                        const pAllOn = pActive === pIds.length;
                                        return (
                                          <button
                                            key={grp.parentName}
                                            type="button"
                                            onClick={() =>
                                              toggleGroup(pIds, pAllOn)
                                            }
                                            className="w-full flex items-center justify-between gap-2 rounded px-1.5 py-0.5 text-left text-[10.5px] hover:bg-[#1B212D] cursor-pointer"
                                          >
                                            <span
                                              className={`truncate flex items-center gap-1.5 ${
                                                pActive > 0
                                                  ? "text-[#CBD5E1]"
                                                  : "text-[#64748B]"
                                              }`}
                                            >
                                              <span
                                                className={`inline-block w-1.5 h-1.5 rounded-full ${
                                                  pActive > 0
                                                    ? "bg-[#38BDF8]"
                                                    : "bg-[#334155]"
                                                }`}
                                              />
                                              <span
                                                className={
                                                  grp.hasPrimary
                                                    ? "font-medium"
                                                    : ""
                                                }
                                              >
                                                {grp.parentName}
                                              </span>
                                            </span>
                                            <span className="font-mono tabular-nums text-[9px] text-[#64748B]">
                                              {pIds.length}
                                            </span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {isFiltered ? (
          <button
            type="button"
            onClick={() => {
              setHighlightedTypes([]);
              onResetAllFilters();
              expandedZoomRef.current = {};
              setExpandedOrder([]);
              setOpenMenu(null);
            }}
            className="rounded-lg border border-[#2B3342] bg-[#141820]/92 px-3 py-2.5 text-[13.5px] sm:text-sm font-medium text-[#F59E0B] backdrop-blur-md hover:border-[#F59E0B]/60 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            Reset
          </button>
        ) : null}
      </div>

      {/* Interactive Vector Atlas (Simple Light Blue & Green Globe OR Printed Parchment Atlas Sheet on Wooden Table) */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className={`relative z-10 w-full cursor-grab active:cursor-grabbing block touch-none md:h-full md:shrink-0 ${
          mobileLegendCollapsed
            ? "flex-1 min-h-0"
            : "h-[54vh] min-h-[280px] shrink-0"
        }`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          clearHover();
          handlePointerUp();
        }}
        onMouseLeave={clearHover}
        role="img"
        aria-label={
          mapMode === "globe"
            ? "Interactive 3D Globe of Mythical Beings"
            : "Interactive Parchment World Atlas of Mythical Beings"
        }
      >
        <defs>
          {/* Warm aged parchment sheet gradient */}
          <radialGradient id="atlas-paper-grad" cx="50%" cy="48%" r="68%">
            <stop offset="0%" stopColor="#F7EEDB" />
            <stop offset="72%" stopColor="#EFE1C3" />
            <stop offset="100%" stopColor="#DFCA9F" />
          </radialGradient>

          {/* Subtle aged edge mottling for parchment texture */}
          <radialGradient id="parchment-age-spot-1" cx="14%" cy="18%" r="36%">
            <stop offset="0%" stopColor="#C4A676" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C4A676" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="parchment-age-spot-2" cx="88%" cy="84%" r="38%">
            <stop offset="0%" stopColor="#BA9B69" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#BA9B69" stopOpacity="0" />
          </radialGradient>

          {/* Light fibrous paper texture filter for the flat parchment sheet */}
          <filter
            id="parchment-grain"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.042"
              numOctaves="4"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.42  0 0 0 0 0.33  0 0 0 0 0.21  0 0 0 0.22 0"
              in="noise"
              result="warmGrain"
            />
          </filter>

          {/* Drop shadow lifting the atlas sheet off the wooden drafting table */}
          <filter
            id="atlas-sheet-shadow"
            x="-8%"
            y="-8%"
            width="116%"
            height="118%"
          >
            <feDropShadow
              dx="0"
              dy="6"
              stdDeviation="10"
              floodColor="#090502"
              floodOpacity="0.62"
            />
          </filter>

          {/* Subtle shadow to separate uniform borderless icons cleanly from map surfaces */}
          <filter id="pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow
              dx="0"
              dy="0.8"
              stdDeviation="0.95"
              floodColor="#090D14"
              floodOpacity="0.55"
            />
          </filter>

          {/* Local-space oval clip for layers inside the transformed flat/globe map group */}
          <clipPath id="atlas-local-clip">
            <path d={activeSpherePath} />
          </clipPath>

          {/* Screen-space oval clip for un-transformed clusters & creature pins */}
          <clipPath id="atlas-screen-clip">
            {mapMode === "globe" ? (
              <path d={activeSpherePath} />
            ) : (
              <path
                d={activeSpherePath}
                transform={`translate(${flatTranslate.x}, ${flatTranslate.y}) scale(${zoom})`}
              />
            )}
          </clipPath>
        </defs>

        {/* Map Surfaces */}
        <g
          transform={
            mapMode === "flat"
              ? `translate(${flatTranslate.x}, ${flatTranslate.y}) scale(${zoom})`
              : undefined
          }
        >
          {/* Printed Parchment Atlas Sheet with Classic Degree Graduation Frame (Flat Mode) */}
          {mapMode === "flat" ? (
            <g className="pointer-events-none" aria-hidden="true">
              {/* Outer Parchment Paper Sheet */}
              <rect
                x={40}
                y={24}
                width={1120}
                height={612}
                rx={2.5}
                fill="url(#atlas-paper-grad)"
                stroke="#7D684C"
                strokeWidth={1.1 / zoom}
                filter="url(#atlas-sheet-shadow)"
              />

              {/* Subtle Rag-Parchment Mottling & Fine Fibrous Grain Overlay */}
              <rect
                x={40}
                y={24}
                width={1120}
                height={612}
                rx={2.5}
                fill="url(#parchment-age-spot-1)"
              />
              <rect
                x={40}
                y={24}
                width={1120}
                height={612}
                rx={2.5}
                fill="url(#parchment-age-spot-2)"
              />
              <rect
                x={40}
                y={24}
                width={1120}
                height={612}
                rx={2.5}
                fill="#5A462C"
                filter="url(#parchment-grain)"
                opacity={0.42}
              />

              {/* Outer & Inner Atlas Neatlines */}
              <rect
                x={52}
                y={34}
                width={1096}
                height={592}
                fill="none"
                stroke="#64533C"
                strokeWidth={1.0 / zoom}
              />
              <rect
                x={58}
                y={40}
                width={1084}
                height={580}
                fill="none"
                stroke="#64533C"
                strokeWidth={0.85 / zoom}
              />

              {/* Classic Alternating Degree-Bar Frame along Top & Bottom */}
              {ATLAS_TOP_TICKS.map((t, idx) => (
                <React.Fragment key={`top-bot-${idx}`}>
                  <rect
                    x={t.x}
                    y={34}
                    width={t.w}
                    height={6}
                    fill={t.dark ? "#6A5942" : "#F7EEDB"}
                    stroke="#64533C"
                    strokeWidth={0.45 / zoom}
                  />
                  <rect
                    x={t.x}
                    y={620}
                    width={t.w}
                    height={6}
                    fill={t.dark ? "#6A5942" : "#F7EEDB"}
                    stroke="#64533C"
                    strokeWidth={0.45 / zoom}
                  />
                </React.Fragment>
              ))}

              {/* Alternating Degree-Bar Frame along Left & Right */}
              {ATLAS_SIDE_TICKS.map((t, idx) => (
                <React.Fragment key={`left-right-${idx}`}>
                  <rect
                    x={52}
                    y={t.y}
                    width={6}
                    height={t.h}
                    fill={t.dark ? "#6A5942" : "#F7EEDB"}
                    stroke="#64533C"
                    strokeWidth={0.45 / zoom}
                  />
                  <rect
                    x={1142}
                    y={t.y}
                    width={6}
                    height={t.h}
                    fill={t.dark ? "#6A5942" : "#F7EEDB"}
                    stroke="#64533C"
                    strokeWidth={0.45 / zoom}
                  />
                </React.Fragment>
              ))}

              {/* Corner Squares of the Neatline */}
              {[
                [52, 34],
                [1142, 34],
                [52, 620],
                [1142, 620],
              ].map(([cx, cy], idx) => (
                <rect
                  key={`corner-${idx}`}
                  x={cx}
                  y={cy}
                  width={6}
                  height={6}
                  fill="#F7EEDB"
                  stroke="#64533C"
                  strokeWidth={0.55 / zoom}
                />
              ))}

              {/* Centered Antique Cartographic Title Cartouche (Lowered from top frame so subtitle sits just above the map edge) */}
              <g>
                {/* Left double horizontal rules aligned with lowered title, sitting above ANTHROPOLOGIA MYTHICA */}
                <line
                  x1={68}
                  y1={64}
                  x2={342}
                  y2={64}
                  stroke="#5A4A35"
                  strokeWidth={0.85}
                  strokeOpacity={0.78}
                />
                <line
                  x1={68}
                  y1={67.2}
                  x2={336}
                  y2={67.2}
                  stroke="#5A4A35"
                  strokeWidth={0.45}
                  strokeOpacity={0.55}
                />
                <polygon
                  points="348,61.5 352,64 348,66.5 344,64"
                  fill="#5A4A35"
                  fillOpacity={0.78}
                />

                {/* Right double horizontal rules aligned with lowered title, sitting above NATURAL EARTH PROJECTION */}
                <line
                  x1={858}
                  y1={64}
                  x2={1132}
                  y2={64}
                  stroke="#5A4A35"
                  strokeWidth={0.85}
                  strokeOpacity={0.78}
                />
                <line
                  x1={864}
                  y1={67.2}
                  x2={1132}
                  y2={67.2}
                  stroke="#5A4A35"
                  strokeWidth={0.45}
                  strokeOpacity={0.55}
                />
                <polygon
                  points="852,61.5 856,64 852,66.5 848,64"
                  fill="#5A4A35"
                  fillOpacity={0.78}
                />

                <text
                  x={600}
                  y={82}
                  textAnchor="middle"
                  fill="#2B1F11"
                  fillOpacity={0.96}
                  fontSize="36"
                  fontWeight="700"
                  letterSpacing="5.5"
                  style={{
                    fontFamily:
                      "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                  }}
                >
                  TERRA SAPIENS
                </text>
                <text
                  x={600}
                  y={102}
                  textAnchor="middle"
                  fill="#52412E"
                  fillOpacity={0.9}
                  fontSize="16"
                  fontStyle="italic"
                  letterSpacing="0.85"
                  style={{
                    fontFamily:
                      "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                  }}
                >
                  Orbis Mirabilium · Human and Humanoid Beings of World Lore
                </text>
              </g>

              {/* Top-Left Brief Cartographic Scope Description — enlarged and positioned cleanly underneath left side line */}
              <g transform="translate(70, 82)" opacity={0.9}>
                <text
                  x={0}
                  y={0}
                  fill="#4E3E2B"
                  fontSize="9"
                  fontWeight="700"
                  letterSpacing="1.35"
                  style={{
                    fontFamily:
                      "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                  }}
                >
                  ANTHROPOLOGIA MYTHICA
                </text>
                <line
                  x1={0}
                  y1={4.5}
                  x2={176}
                  y2={4.5}
                  stroke="#64533C"
                  strokeOpacity={0.45}
                  strokeWidth={0.55}
                />
                <text
                  x={0}
                  y={16.5}
                  fill="#564532"
                  fontSize="10.2"
                  fontStyle="italic"
                  style={{
                    fontFamily:
                      "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                  }}
                >
                  <tspan x={0} dy={0}>
                    A geographic survey of human and
                  </tspan>
                  <tspan x={0} dy={11.5}>
                    humanoid peoples across world myth,
                  </tspan>
                  <tspan x={0} dy={11.5}>
                    folklore, and traditional legend.
                  </tspan>
                </text>
              </g>

              {/* Top-Right Projection Note — positioned cleanly underneath right side line */}
              <text
                x={1130}
                y={82}
                textAnchor="end"
                fill="#6C5B44"
                fillOpacity={0.84}
                fontSize="9.2"
                letterSpacing="1.4"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                NATURAL EARTH PROJECTION
              </text>
            </g>
          ) : null}

          {/* Ocean Surface (Lightened Ocean on Globe AND Light Blue Water on Flat Atlas) */}
          {activeSpherePath ? (
            <path
              d={activeSpherePath}
              fill={mapMode === "globe" ? "#7EC0E6" : "#B2DCF0"}
              fillOpacity={1}
              stroke={mapMode === "globe" ? "#B5E2F8" : "#6D9AB6"}
              strokeOpacity={mapMode === "globe" ? 0.6 : 0.8}
              strokeWidth={mapMode === "flat" ? 1.35 / zoom : 1.35}
            />
          ) : null}

          <g clipPath="url(#atlas-local-clip)">
            {/* Subtle Graticule Lines */}
            {activeGraticulePath ? (
              <path
                d={activeGraticulePath}
                fill="none"
                stroke={mapMode === "globe" ? "#E8F6FD" : "#7CB1CC"}
                strokeOpacity={mapMode === "globe" ? 0.22 : 0.34}
                strokeWidth={0.55 / strokeScale}
                strokeDasharray={`${2.5 / strokeScale} ${2.5 / strokeScale}`}
                className="pointer-events-none"
              />
            ) : null}

            {/* Equator Hairline */}
            {activeEquatorPath ? (
              <path
                d={activeEquatorPath}
                fill="none"
                stroke={mapMode === "globe" ? "#F0FAFE" : "#679CB8"}
                strokeOpacity={mapMode === "globe" ? 0.3 : 0.42}
                strokeWidth={0.75 / strokeScale}
                strokeDasharray={`${5 / strokeScale} ${3 / strokeScale}`}
                className="pointer-events-none"
              />
            ) : null}

            {/* Continents (Lightened Green on Globe, Light Green on Parchment Atlas) */}
            {activeLandPath ? (
              <path
                d={activeLandPath}
                fill={mapMode === "globe" ? "#95C787" : "#CFE2BC"}
                fillOpacity={1}
                stroke={mapMode === "globe" ? "#56854F" : "#78674E"}
                strokeOpacity={mapMode === "globe" ? 0.8 : 0.82}
                strokeWidth={(mapMode === "globe" ? 0.78 : 0.85) / strokeScale}
                strokeLinejoin="round"
                className="pointer-events-none"
              />
            ) : null}

            {/* Polar Antarctica Sheet (White-Parchment on Flat Atlas, Light Glacial Ice on Globe) */}
            {activeAntarcticaPath ? (
              <path
                d={activeAntarcticaPath}
                fill={mapMode === "globe" ? "#EDF6F1" : "#FAF6EC"}
                fillOpacity={1}
                stroke={mapMode === "globe" ? "#9FB8AE" : "#78674E"}
                strokeOpacity={0.75}
                strokeWidth={(mapMode === "globe" ? 0.65 : 0.75) / strokeScale}
                strokeLinejoin="round"
                className="pointer-events-none"
              />
            ) : null}

            {/* Light Country Borders (Internal Borders Only, No Labels) */}
            {activeCountriesPath ? (
              <path
                d={activeCountriesPath}
                fill="none"
                stroke={mapMode === "globe" ? "#F7FBF9" : "#F7F3E7"}
                strokeOpacity={mapMode === "globe" ? 0.74 : 0.88}
                strokeWidth={(mapMode === "globe" ? 0.68 : 0.6) / strokeScale}
                className="pointer-events-none"
              />
            ) : null}
          </g>

          {/* Flat Mode Compass Rose Over Map Surface (Under Creature Pins), Interactive Legend & Compact Equatorial Scale */}
          {mapMode === "flat" ? (
            <>
              {/* Enlarged Compass Rose settled in bottom-right corner under creature circles/icons */}
              <g
                className="pointer-events-none"
                aria-hidden="true"
                transform="translate(1062, 540) scale(2.55)"
                opacity={0.78}
              >
                <circle
                  r={15.5}
                  fill="#F5EBD6"
                  fillOpacity={0.36}
                  stroke="#685740"
                  strokeWidth={0.55}
                  strokeOpacity={0.72}
                />
                <circle
                  r={13.5}
                  fill="none"
                  stroke="#685740"
                  strokeWidth={0.32}
                  strokeOpacity={0.5}
                />
                <circle
                  r={10.2}
                  fill="none"
                  stroke="#685740"
                  strokeWidth={0.28}
                  strokeDasharray="0.9 1.3"
                  strokeOpacity={0.45}
                />
                <polygon
                  points="10.2,-10.2 3,-1 1.5,-1.5 1,-3"
                  fill="#B5A180"
                  stroke="#685740"
                  strokeWidth={0.32}
                />
                <polygon
                  points="-10.2,-10.2 -3,-1 -1.5,-1.5 -1,-3"
                  fill="#B5A180"
                  stroke="#685740"
                  strokeWidth={0.32}
                />
                <polygon
                  points="10.2,10.2 3,1 1.5,1.5 1,3"
                  fill="#B5A180"
                  stroke="#685740"
                  strokeWidth={0.32}
                />
                <polygon
                  points="-10.2,10.2 -3,1 -1.5,1.5 -1,3"
                  fill="#B5A180"
                  stroke="#685740"
                  strokeWidth={0.32}
                />
                <polygon points="0,-16 2.9,-3 0,-5 -2.9,-3" fill="#5A4933" />
                <polygon
                  points="0,16 2.9,3 0,5 -2.9,3"
                  fill="#B5A180"
                  stroke="#5A4933"
                  strokeWidth={0.42}
                />
                <polygon
                  points="16,0 3,2.9 5,0 3,-2.9"
                  fill="#B5A180"
                  stroke="#5A4933"
                  strokeWidth={0.42}
                />
                <polygon
                  points="-16,0 -3,2.9 -5,0 -3,-2.9"
                  fill="#B5A180"
                  stroke="#5A4933"
                  strokeWidth={0.42}
                />
                <circle
                  r={1.6}
                  fill="#F7EEDB"
                  stroke="#5A4933"
                  strokeWidth={0.4}
                />
                <text
                  x={0}
                  y={-17.6}
                  textAnchor="middle"
                  fill="#4A3A27"
                  fontSize="5.2"
                  fontWeight="700"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  N
                </text>
                <text
                  x={0}
                  y={21.4}
                  textAnchor="middle"
                  fill="#685740"
                  fontSize="4.2"
                  fontWeight="600"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  S
                </text>
                <text
                  x={19.4}
                  y={1.4}
                  textAnchor="middle"
                  fill="#685740"
                  fontSize="4.2"
                  fontWeight="600"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  E
                </text>
                <text
                  x={-19.6}
                  y={1.4}
                  textAnchor="middle"
                  fill="#685740"
                  fontSize="4.2"
                  fontWeight="600"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  W
                </text>
              </g>

              {/* Bottom-Left Interactive Multi-Select Legend & Bottom-Edge Extended Equatorial Scale */}
              <g
                data-hand-keep="true"
                onPointerDown={(e) => e.stopPropagation()}
              >
                {/* Second compact header bar directly above legend: Phenotypes & Ectypes on/off */}
                {(onToggleShowEctypes ||
                  (ENABLE_PHENOTYPES &&
                    phenotypes.length > 0 &&
                    onToggleShowPhenotypes)) && (
                  <g transform="translate(68, 421)" opacity={0.96}>
                    <rect
                      x={0}
                      y={0}
                      width={260}
                      height={19}
                      rx={2}
                      fill="#F5EBD6"
                      fillOpacity={0.9}
                      stroke="#64533C"
                      strokeOpacity={0.72}
                      strokeWidth={0.8}
                    />
                    {ENABLE_PHENOTYPES &&
                    phenotypes.length > 0 &&
                    onToggleShowPhenotypes ? (
                      <g
                        role="switch"
                        aria-checked={showPhenotypes}
                        aria-label="Toggle phenotypes layer"
                        tabIndex={0}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleShowPhenotypes();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onToggleShowPhenotypes();
                          }
                        }}
                      >
                        <rect
                          x={4}
                          y={2}
                          width={126}
                          height={15}
                          fill="transparent"
                        />
                        <text
                          x={10}
                          y={12.8}
                          fill="#342718"
                          fillOpacity={showPhenotypes ? 1 : 0.65}
                          fontSize="8.6"
                          fontWeight="700"
                          letterSpacing="1.05"
                          style={{
                            fontFamily:
                              "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                          }}
                        >
                          PHENOTYPES
                        </text>
                        <g transform="translate(96, 4.2)">
                          <rect
                            x={0}
                            y={0}
                            width={22}
                            height={10.5}
                            rx={5.25}
                            fill={showPhenotypes ? "#1E3A5F" : "#C4B59A"}
                            stroke="#5A4832"
                            strokeOpacity={0.65}
                            strokeWidth={0.65}
                          />
                          <circle
                            cx={showPhenotypes ? 16.5 : 5.5}
                            cy={5.25}
                            r={3.8}
                            fill="#FAF3E4"
                          />
                        </g>
                      </g>
                    ) : null}
                    {onToggleShowEctypes ? (
                      <g
                        role="switch"
                        aria-checked={showEctypes}
                        aria-label="Toggle ectypes"
                        tabIndex={0}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleShowEctypes();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onToggleShowEctypes();
                          }
                        }}
                      >
                        <line
                          x1={134}
                          y1={3.5}
                          x2={134}
                          y2={15.5}
                          stroke="#64533C"
                          strokeOpacity={0.35}
                          strokeWidth={0.6}
                        />
                        <rect
                          x={136}
                          y={2}
                          width={118}
                          height={15}
                          fill="transparent"
                        />
                        <text
                          x={144}
                          y={12.8}
                          fill="#342718"
                          fillOpacity={showEctypes ? 1 : 0.65}
                          fontSize="8.6"
                          fontWeight="700"
                          letterSpacing="1.05"
                          style={{
                            fontFamily:
                              "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                          }}
                        >
                          ECTYPES
                        </text>
                        <g transform="translate(226, 4.2)">
                          <rect
                            x={0}
                            y={0}
                            width={22}
                            height={10.5}
                            rx={5.25}
                            fill={showEctypes ? "#8B5E2B" : "#C4B59A"}
                            stroke="#5A4832"
                            strokeOpacity={0.65}
                            strokeWidth={0.65}
                          />
                          <circle
                            cx={showEctypes ? 16.5 : 5.5}
                            cy={5.25}
                            r={3.8}
                            fill="#FAF3E4"
                          />
                        </g>
                      </g>
                    ) : null}
                  </g>
                )}
                <g transform="translate(68, 444)" opacity={0.96}>
                  <rect
                    x={0}
                    y={0}
                    width={260}
                    height={124}
                    rx={2}
                    fill="#F5EBD6"
                    fillOpacity={0.9}
                    stroke="#64533C"
                    strokeOpacity={0.72}
                    strokeWidth={0.8}
                  />
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Open expanded Morphotypes legend definitions"
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLegendModalOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setLegendModalOpen(true);
                      }
                    }}
                  >
                    <rect
                      x={6}
                      y={4}
                      width={168}
                      height={17}
                      rx={2}
                      fill="transparent"
                    />
                    <text
                      x={10}
                      y={16.5}
                      fill="#342718"
                      fillOpacity={showMorphotypes ? 1 : 0.55}
                      fontSize="9.6"
                      fontWeight="700"
                      letterSpacing="1.15"
                      className="hover:underline"
                      style={{
                        fontFamily:
                          "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                      }}
                    >
                      LEGEND · MORPHOTYPES
                    </text>
                  </g>
                  {!allTypesOn || isHighlightMode ? (
                    <text
                      x={onToggleShowMorphotypes ? 220 : 250}
                      y={16.5}
                      textAnchor="end"
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setHighlightedTypes([]);
                        onSelectAllTypes();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setHighlightedTypes([]);
                          onSelectAllTypes();
                        }
                      }}
                      fill="#92400E"
                      fontSize="8.8"
                      fontWeight="700"
                      className="cursor-pointer hover:underline"
                      style={{
                        fontFamily:
                          "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                      }}
                    >
                      Reset
                    </text>
                  ) : null}
                  {onToggleShowMorphotypes ? (
                    <g
                      transform="translate(226, 7.5)"
                      role="switch"
                      aria-checked={showMorphotypes}
                      aria-label="Toggle morphotypes layer"
                      tabIndex={0}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleShowMorphotypes();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onToggleShowMorphotypes();
                        }
                      }}
                    >
                      <rect
                        x={0}
                        y={0}
                        width={24}
                        height={11.5}
                        rx={5.75}
                        fill={showMorphotypes ? "#8B5E2B" : "#C4B59A"}
                        stroke="#5A4832"
                        strokeOpacity={0.7}
                        strokeWidth={0.7}
                      />
                      <circle
                        cx={showMorphotypes ? 18 : 6}
                        cy={5.75}
                        r={4.2}
                        fill="#FAF3E4"
                      />
                    </g>
                  ) : null}
                  <line
                    x1={9}
                    y1={22.5}
                    x2={251}
                    y2={22.5}
                    stroke="#64533C"
                    strokeOpacity={0.45}
                    strokeWidth={0.6}
                  />
                  {MAP_GRID_ARCHETYPES.map((arch, idx) => {
                    const row = Math.floor(idx / 4);
                    const col = idx % 4;
                    const gx = 16 + col * 62;
                    const gy = 38 + row * 22;
                    const isSelectedSubset =
                      !allTypesOn && selectedTypes.includes(arch);
                    const isHighlighted =
                      isSelectedSubset || highlightedTypes.includes(arch);
                    const isDimmedFilter =
                      !showMorphotypes ||
                      (!allTypesOn && !selectedTypes.includes(arch)) ||
                      (isHighlightMode && !highlightedTypes.includes(arch));
                    const itemOpacity = !showMorphotypes
                      ? 0.35
                      : isDimmedFilter
                        ? 0.38
                        : 1;
                    const typeColor = getTypeColor(arch);
                    const iconFill = isHighlighted ? typeColor : "#2C2115";
                    const textFill = isHighlighted ? "#92400E" : "#2C2115";

                    return (
                      <g
                        key={arch}
                        transform={`translate(${gx}, ${gy})`}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isHighlighted}
                        aria-label={`${arch}: click to toggle highlight`}
                        opacity={itemOpacity}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleHighlightType(arch);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleToggleHighlightType(arch);
                          }
                        }}
                        className="cursor-pointer group focus:outline-none"
                      >
                        <rect
                          x={-9}
                          y={-9}
                          width={59}
                          height={18}
                          rx={2}
                          fill={isHighlighted ? "#B45309" : "transparent"}
                          fillOpacity={isHighlighted ? 0.12 : 0}
                        />
                        <g transform="scale(0.74)">
                          <ArchetypeSilhouetteShapes
                            archetype={arch}
                            color={iconFill}
                          />
                        </g>
                        <text
                          x={11.5}
                          y={0.8}
                          dominantBaseline="central"
                          fill={textFill}
                          fontSize="10.4"
                          fontWeight={isHighlighted ? "700" : "600"}
                          textDecoration={isHighlighted ? "underline" : undefined}
                          style={{
                            fontFamily:
                              "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                          }}
                        >
                          {arch}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Extended Equatorial Scale Bar right along the bottom edge */}
                <g
                  transform="translate(68, 595)"
                  opacity={0.92}
                  className="pointer-events-none"
                >
                  <text
                    x={0}
                    y={-5}
                    fill="#5A4933"
                    fontSize="7.8"
                    fontWeight="700"
                    letterSpacing="1.15"
                    style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                  >
                    EQUATORIAL SCALE
                  </text>
                  <rect x={0} y={0} width={62} height={5.2} fill="#5A4933" />
                  <rect
                    x={62}
                    y={0}
                    width={62}
                    height={5.2}
                    fill="#F7EEDB"
                    stroke="#5A4933"
                    strokeWidth={0.75}
                  />
                  <rect x={124} y={0} width={62} height={5.2} fill="#5A4933" />
                  <rect
                    x={186}
                    y={0}
                    width={62}
                    height={5.2}
                    fill="#F7EEDB"
                    stroke="#5A4933"
                    strokeWidth={0.75}
                  />
                  <text
                    x={0}
                    y={14.5}
                    fill="#5A4933"
                    fontSize="7.6"
                    style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                  >
                    0
                  </text>
                  <text
                    x={124}
                    y={14.5}
                    textAnchor="middle"
                    fill="#5A4933"
                    fontSize="7.6"
                    style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                  >
                    3,000
                  </text>
                  <text
                    x={248}
                    y={14.5}
                    textAnchor="end"
                    fill="#5A4933"
                    fontSize="7.6"
                    style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                  >
                    6,000 km
                  </text>
                </g>
              </g>
            </>
          ) : null}
        </g>

        {/* Non-Overlapping Culture Number Circles, Collapse Buttons & Creature Icons (Unclipped in Globe & Flat so front-hemisphere pins float cleanly past edges) */}
        <g>
          {orderedEntities.map((entity) => {
            if (entity.kind === "cluster") {
              const { cluster, x, y } = entity;
              const isClusterHovered = hoveredCluster?.key === cluster.key;
              const radius = 9;
              const textColor = isHexLight(cluster.color)
                ? "#11141B"
                : "#FAF6EE";
              const allSecondaryOnly =
                !cluster.isPhenotypeCluster &&
                isTypeSubsetFiltered &&
                cluster.beings.every((b) => isSecondaryOnlyMatch(b)) &&
                !cluster.beings.some((b) => handBeingIdSet.has(b.id));
              const highlightedInCluster =
                !cluster.isPhenotypeCluster && isHighlightMode
                  ? cluster.beings.filter((b) => matchesHighlightedType(b))
                  : [];
              const clusterHasHighlight = highlightedInCluster.length > 0;
              const isClusterDimmedHighlight =
                !cluster.isPhenotypeCluster &&
                isHighlightMode &&
                !clusterHasHighlight;
              const clusterOpacity = isClusterDimmedHighlight
                ? 0.3
                : allSecondaryOnly && !isClusterHovered
                  ? 0.45
                  : 1;

              // If highlighted beings remain co-located together, deterministically step through their portraits
              // with gentle prioritization toward story-bearing entries (not exclusive).
              if (clusterHasHighlight && showPinImages) {
                let clusterSeed = 0;
                for (let ci = 0; ci < cluster.key.length; ci++) {
                  clusterSeed = (clusterSeed + cluster.key.charCodeAt(ci)) | 0;
                }
                const prioritizedPool = buildPrioritizedPreviewList(
                  highlightedInCluster,
                  false
                );
                const cyclingBeing =
                  prioritizedPool[
                    (viewCycleEpoch + clusterSeed) % prioritizedPool.length
                  ];
                const cycImages =
                  cyclingBeing.imageUrls && cyclingBeing.imageUrls.length > 0
                    ? cyclingBeing.imageUrls
                    : cyclingBeing.imageUrl
                    ? [cyclingBeing.imageUrl]
                    : [];
                const cycRawIdx = activeImageIndices?.[cyclingBeing.id] ?? 0;
                const cycImgUrl =
                  cycImages.length > 0
                    ? cycImages[
                        ((cycRawIdx % cycImages.length) + cycImages.length) %
                          cycImages.length
                      ]
                    : cyclingBeing.imageUrl;
                const hasCyclingPhoto =
                  Boolean(cycImgUrl) && !failedImages[cyclingBeing.id];

                if (hasCyclingPhoto) {
                  const cyclingRadius = 15.2;
                  const cyclingScale = isClusterHovered
                    ? hoveredPhotoScale
                    : highlightedPhotoScale * 0.94;

                  return (
                    <g
                      key={`cluster-${cluster.key}`}
                      data-pin="true"
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer focus:outline-none"
                      tabIndex={0}
                      role="button"
                      aria-label={`${cyclingBeing.name} (${highlightedInCluster.length} highlighted in ${cluster.culture}). Click to expand.`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setHoveredCluster(null);
                        expandedZoomRef.current[cluster.key] = zoom;
                        setExpandedOrder((prev) => [
                          ...prev.filter((k) => k !== cluster.key),
                          cluster.key,
                        ]);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setHoveredCluster(null);
                          expandedZoomRef.current[cluster.key] = zoom;
                          setExpandedOrder((prev) => [
                            ...prev.filter((k) => k !== cluster.key),
                            cluster.key,
                          ]);
                        }
                      }}
                      onMouseEnter={() => setHoveredCluster(cluster)}
                      onMouseLeave={() =>
                        setHoveredCluster((curr) =>
                          curr?.key === cluster.key ? null : curr
                        )
                      }
                    >
                      <g
                        transform={`scale(${cyclingScale})`}
                        style={{
                          transition:
                            "transform 110ms ease-out, opacity 140ms ease-out",
                        }}
                      >
                        <circle r={cyclingRadius} fill="transparent" />
                        <foreignObject
                          x={-cyclingRadius}
                          y={-cyclingRadius}
                          width={cyclingRadius * 2}
                          height={cyclingRadius * 2}
                          className="pointer-events-none overflow-visible"
                        >
                          <div
                            className={`w-full h-full rounded-full overflow-hidden shadow-lg ${
                              needsWhiteImageBg(cyclingBeing)
                                ? "bg-white"
                                : "bg-[#141820]"
                            }`}
                            style={{
                              border: `2px solid ${cluster.color}`,
                              boxShadow: "0 0 0 1.5px rgba(245, 158, 11, 0.72)",
                            }}
                          >
                            <img
                              src={cycImgUrl}
                              alt={cyclingBeing.name}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [cyclingBeing.id]: true,
                                }))
                              }
                              className="w-full h-full object-cover"
                              style={getBeingImageStyle(cyclingBeing)}
                            />
                          </div>
                        </foreignObject>
                        {highlightedInCluster.length > 1 ? (
                          <g
                            transform={`translate(${cyclingRadius * 0.72}, ${
                              -cyclingRadius * 0.72
                            })`}
                          >
                            <circle
                              r={5.8}
                              fill="#F59E0B"
                              stroke="#0B0D12"
                              strokeWidth={1.1}
                            />
                            <text
                              textAnchor="middle"
                              dominantBaseline="central"
                              fill="#0B0D12"
                              fontSize="6.5"
                              fontWeight="800"
                              style={{
                                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                              }}
                            >
                              {highlightedInCluster.length}
                            </text>
                          </g>
                        ) : null}
                      </g>
                    </g>
                  );
                }
              }

              // For collapsed phenotype clusters, preview the primary/parent phenotype portrait in a head-shaped ovaloid with count badge
              if (cluster.isPhenotypeCluster && showPinImages) {
                const phenoPool = buildPrioritizedPreviewList(
                  cluster.beings,
                  true
                );
                const rep = phenoPool[0] ?? cluster.beings[0];
                const repMale = getPhenotypeImageForSex(rep, "male");
                const repFemale = getPhenotypeImageForSex(rep, "female");
                const repImg =
                  activePhenoMode.showFemale && !activePhenoMode.showMale
                    ? repFemale
                    : repMale;
                if (repImg && !failedImages[rep.id]) {
                  const ovalW = 21;
                  const ovalH = 26;
                  const phenoScale = isClusterHovered
                    ? clusterScale * 1.32
                    : clusterScale * 1.1;
                  return (
                    <g
                      key={`cluster-${cluster.key}`}
                      data-pin="true"
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer focus:outline-none"
                      tabIndex={0}
                      role="button"
                      aria-label={`${cluster.culture}: ${cluster.beings.length} phenotypes (${rep.name}). Click to expand.`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setHoveredCluster(null);
                        expandedZoomRef.current[cluster.key] = zoom;
                        setExpandedOrder((prev) => [
                          ...prev.filter((k) => k !== cluster.key),
                          cluster.key,
                        ]);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setHoveredCluster(null);
                          expandedZoomRef.current[cluster.key] = zoom;
                          setExpandedOrder((prev) => [
                            ...prev.filter((k) => k !== cluster.key),
                            cluster.key,
                          ]);
                        }
                      }}
                      onMouseEnter={() => setHoveredCluster(cluster)}
                      onMouseLeave={() =>
                        setHoveredCluster((curr) =>
                          curr?.key === cluster.key ? null : curr
                        )
                      }
                    >
                      <g
                        transform={`scale(${phenoScale})`}
                        style={{
                          transition:
                            "transform 110ms ease-out, opacity 140ms ease-out",
                        }}
                      >
                        <foreignObject
                          x={-ovalW / 2}
                          y={-ovalH / 2}
                          width={ovalW}
                          height={ovalH}
                          className="pointer-events-none overflow-visible"
                        >
                          <div
                            className="w-full h-full overflow-hidden shadow-lg bg-[#141820]"
                            style={{
                              borderRadius: HEAD_OVALOID_RADIUS,
                              border: `1.6px solid ${cluster.color}`,
                            }}
                          >
                            <img
                              src={repImg}
                              alt={rep.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              style={{ objectPosition: "50% 34%" }}
                            />
                          </div>
                        </foreignObject>
                        <g transform={`translate(${ovalW * 0.42}, ${ovalH * 0.36})`}>
                          <circle
                            r={6.2}
                            fill={cluster.color}
                            stroke="#0B0D12"
                            strokeWidth={0.85}
                          />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={textColor}
                            fontSize="6.4"
                            fontWeight="800"
                            style={{
                              fontFamily: "ui-sans-serif, system-ui, sans-serif",
                            }}
                          >
                            {cluster.beings.length}
                          </text>
                        </g>
                      </g>
                    </g>
                  );
                }
              }

              return (
                <g
                  key={`cluster-${cluster.key}`}
                  data-pin="true"
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${cluster.culture}: ${cluster.beings.length} beings. Click to expand.`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredCluster(null);
                    expandedZoomRef.current[cluster.key] = zoom;
                    setExpandedOrder((prev) => [
                      ...prev.filter((k) => k !== cluster.key),
                      cluster.key,
                    ]);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setHoveredCluster(null);
                      expandedZoomRef.current[cluster.key] = zoom;
                      setExpandedOrder((prev) => [
                        ...prev.filter((k) => k !== cluster.key),
                        cluster.key,
                      ]);
                    }
                  }}
                  onMouseEnter={() => setHoveredCluster(cluster)}
                  onMouseLeave={() =>
                    setHoveredCluster((curr) =>
                      curr?.key === cluster.key ? null : curr
                    )
                  }
                >
                  <g
                    transform={`scale(${
                      isClusterHovered
                        ? clusterScale * 1.18
                        : clusterHasHighlight
                          ? clusterScale * 1.12
                          : clusterScale
                    })`}
                    opacity={clusterOpacity}
                    style={{
                      transition:
                        "transform 110ms ease-out, opacity 140ms ease-out",
                      filter: isClusterDimmedHighlight
                        ? "grayscale(0.85)"
                        : undefined,
                    }}
                    filter="url(#pin-shadow)"
                  >
                    <circle
                      r={radius}
                      fill={cluster.color}
                      fillOpacity={0.92}
                      stroke={clusterHasHighlight ? "#FBBF24" : undefined}
                      strokeWidth={clusterHasHighlight ? 1.5 : undefined}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={textColor}
                      fontSize="9.5"
                      fontWeight="700"
                      style={{
                        fontFamily: "ui-sans-serif, system-ui, sans-serif",
                      }}
                    >
                      {cluster.beings.length}
                    </text>
                  </g>
                </g>
              );
            }

            if (entity.kind === "collapse") {
              const { cluster, x, y } = entity;
              const isHover = hoveredCollapse?.key === cluster.key;

              return (
                <g
                  key={`collapse-${cluster.key}`}
                  data-pin="true"
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`Minimize ${cluster.culture} cluster`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredCollapse(null);
                    delete expandedZoomRef.current[cluster.key];
                    setExpandedOrder((prev) =>
                      prev.filter((k) => k !== cluster.key)
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setHoveredCollapse(null);
                      delete expandedZoomRef.current[cluster.key];
                      setExpandedOrder((prev) =>
                        prev.filter((k) => k !== cluster.key)
                      );
                    }
                  }}
                  onMouseEnter={() => setHoveredCollapse(cluster)}
                  onMouseLeave={() =>
                    setHoveredCollapse((curr) =>
                      curr?.key === cluster.key ? null : curr
                    )
                  }
                >
                  <g
                    transform={`scale(${
                      isHover ? collapseScale * 1.2 : collapseScale
                    })`}
                    style={{ transition: "transform 110ms ease-out" }}
                  >
                    {/* Subtle spacious target circle with clear minus sign */}
                    <circle r={12} fill="transparent" />
                    <circle
                      r={8}
                      fill="#141820"
                      fillOpacity={isHover ? 0.92 : 0.72}
                      stroke={cluster.color}
                      strokeWidth={1.3}
                    />
                    <line
                      x1="-3.5"
                      y1="0"
                      x2="3.5"
                      y2="0"
                      stroke="#F3F0E8"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              );
            }

            const { being, x, y, color } = entity;
            const isInHand = handBeingIdSet.has(being.id);
            const isLocated = locatedBeingId === being.id;
            const isHovered = hoveredBeing?.id === being.id;
            const isPhenotypePin = being.entryKind === "phenotype";
            const isPrimaryHighlighted =
              !isPhenotypePin &&
              isHighlightMode &&
              highlightedTypes.includes(being.primaryArchetype);
            const isTypeHighlighted =
              !isPhenotypePin &&
              isHighlightMode &&
              matchesHighlightedType(being);
            const isSecondaryHighlighted =
              isTypeHighlighted && !isPrimaryHighlighted;
            const isTypeDimmed =
              !isPhenotypePin &&
              isHighlightMode &&
              !matchesHighlightedType(being);
            const isLargePin = isHovered || isLocated;
            const isModerateHighlight = !isLargePin && isTypeHighlighted;
            const isSecondaryMatch = isSecondaryOnlyMatch(being);
            const isPrimaryFilterMatch =
              !isPhenotypePin && isTypeSubsetFiltered && !isSecondaryMatch;
            const pinOpacity =
              isTypeDimmed && !isHovered && !isInHand
                ? 0.34
                : isSecondaryHighlighted && !isLargePin && !isInHand
                  ? 0.86
                  : isSecondaryMatch &&
                      !isLargePin &&
                      !isModerateHighlight &&
                      !isInHand
                    ? 0.45
                    : 1;
            const pinImages =
              being.imageUrls && being.imageUrls.length > 0
                ? being.imageUrls
                : being.imageUrl
                ? [being.imageUrl]
                : [];
            const hasExplicitPinIdx =
              activeImageIndices !== undefined &&
              Object.prototype.hasOwnProperty.call(activeImageIndices, being.id);
            const pinRawIdx = activeImageIndices?.[being.id] ?? 0;
            const pinImgUrl =
              isPhenotypePin && !hasExplicitPinIdx
                ? getPhenotypeImageForSex(being, phenotypeSex)
                : pinImages.length > 0
                  ? pinImages[
                      ((pinRawIdx % pinImages.length) + pinImages.length) %
                        pinImages.length
                    ]
                  : being.imageUrl;
            const hasValidImage =
              Boolean(pinImgUrl) && !failedImages[being.id];
            const showPhotoCircle =
              hasValidImage &&
              (isPhenotypePin || showPinImages || isLargePin || isModerateHighlight);
            const pinScale = showPhotoCircle
              ? isLargePin
                ? hoveredPhotoScale
                : isInHand
                  ? selectedPhotoScale
                  : isModerateHighlight
                    ? isSecondaryHighlighted
                      ? highlightedPhotoScale * 0.8
                      : highlightedPhotoScale * 1.12
                    : isPrimaryFilterMatch
                      ? defaultPinScale * 1.12
                      : isSecondaryMatch
                        ? defaultPinScale * 0.84
                        : defaultPinScale
              : isLargePin
                ? hoveredIconScale
                : isInHand
                  ? selectedIconScale
                  : isModerateHighlight
                    ? isSecondaryHighlighted
                      ? highlightedIconScale * 0.8
                      : highlightedIconScale * 1.12
                    : isPrimaryFilterMatch
                      ? defaultIconScale * 1.12
                      : isSecondaryMatch
                        ? defaultIconScale * 0.84
                        : defaultIconScale;
            const photoRadius = isLargePin
              ? 21
              : isModerateHighlight
                ? isSecondaryHighlighted
                  ? 12.2
                  : 16.8
                : isPrimaryFilterMatch
                  ? 13.8
                  : isSecondaryMatch
                    ? 11.4
                    : 12.8;

            return (
              <g
                key={being.id}
                data-pin="true"
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${being.name}, ${being.primaryArchetype}${
                  being.culture ? `, ${being.culture}` : ""
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (locatedBeingId === being.id) {
                    setLocatedBeingId(null);
                  }
                  onSelectBeing(being);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (locatedBeingId === being.id) {
                      setLocatedBeingId(null);
                    }
                    onSelectBeing(being);
                  }
                }}
                onMouseEnter={() => {
                  if (locatedBeingId === being.id) {
                    setLocatedBeingId(null);
                  }
                  setHoveredBeing(being);
                }}
                onMouseLeave={() =>
                  setHoveredBeing((curr) =>
                    curr?.id === being.id ? null : curr
                  )
                }
              >
                <g
                  transform={`scale(${pinScale})`}
                  opacity={pinOpacity}
                  style={{
                    transition:
                      "transform 110ms ease-out, opacity 140ms ease-out",
                    filter:
                      isTypeDimmed && !isHovered && !isInHand
                        ? "grayscale(0.85)"
                        : undefined,
                  }}
                  filter={showPhotoCircle ? undefined : "url(#pin-shadow)"}
                >
                  <circle
                    r={showPhotoCircle ? photoRadius : 12}
                    fill="transparent"
                  />

                  {showPhotoCircle ? (
                    isPhenotypePin ? (
                      (() => {
                        const maleUrl = getPhenotypeImageForSex(being, "male");
                        const femaleUrl = getPhenotypeImageForSex(
                          being,
                          "female"
                        );
                        const bothOn =
                          activePhenoMode.showMale &&
                          activePhenoMode.showFemale &&
                          Boolean(maleUrl) &&
                          Boolean(femaleUrl) &&
                          maleUrl !== femaleUrl;
                        const ovalW = photoRadius * 1.72;
                        const ovalH = photoRadius * 2.16;
                        const strokeW =
                          showPinImages && !isLargePin && !isInHand
                            ? Math.max(0.65, 1.45 / photoZoomGrowth).toFixed(2)
                            : Math.max(0.85, 1.9 / photoZoomGrowth).toFixed(2);
                        if (bothOn) {
                          const overlap =
                            activePhenoMode.overlapOrder === "none"
                              ? "female-over-male"
                              : activePhenoMode.overlapOrder;
                          const hoveredSexForPin =
                            hoveredPhenoSex?.beingId === being.id
                              ? hoveredPhenoSex.sex
                              : null;
                          const effectiveOrder = hoveredSexForPin
                            ? hoveredSexForPin === "male"
                              ? "male-over-female"
                              : "female-over-male"
                            : overlap;
                          const gap = ovalW * 0.24;
                          const boxW = ovalW + gap * 2;
                          const maleFirst =
                            effectiveOrder === "female-over-male";
                          const renderOval = (
                            sexKey: PhenotypeSex,
                            src: string,
                            offsetX: number,
                            isBack: boolean,
                            tint: string
                          ) => (
                            <div
                              onMouseEnter={() =>
                                setHoveredPhenoSex({
                                  beingId: being.id,
                                  sex: sexKey,
                                })
                              }
                              onMouseLeave={() =>
                                setHoveredPhenoSex((curr) =>
                                  curr?.beingId === being.id &&
                                  curr.sex === sexKey
                                    ? null
                                    : curr
                                )
                              }
                              className="pointer-events-auto absolute top-0 overflow-hidden shadow-lg bg-[#141820] transition-transform duration-150"
                              style={{
                                left: boxW / 2 - ovalW / 2 + offsetX,
                                width: ovalW,
                                height: ovalH,
                                borderRadius: HEAD_OVALOID_RADIUS,
                                border: `${strokeW}px solid ${tint}`,
                                transform: isBack ? "scale(0.92)" : "scale(1)",
                                opacity: isBack ? 0.94 : 1,
                                zIndex: isBack ? 1 : 2,
                              }}
                            >
                              <img
                                src={src}
                                alt={being.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [being.id]: true,
                                  }))
                                }
                                className="w-full h-full object-cover pointer-events-none"
                                style={{ objectPosition: "50% 34%" }}
                              />
                            </div>
                          );
                          return (
                            <foreignObject
                              x={-boxW / 2}
                              y={-ovalH / 2}
                              width={boxW}
                              height={ovalH}
                              className="overflow-visible"
                            >
                              <div className="relative w-full h-full">
                                {maleFirst ? (
                                  <>
                                    {renderOval(
                                      "male",
                                      maleUrl,
                                      -gap,
                                      true,
                                      color
                                    )}
                                    {renderOval(
                                      "female",
                                      femaleUrl,
                                      gap,
                                      false,
                                      "#F9A8D4"
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {renderOval(
                                      "female",
                                      femaleUrl,
                                      gap,
                                      true,
                                      "#F9A8D4"
                                    )}
                                    {renderOval(
                                      "male",
                                      maleUrl,
                                      -gap,
                                      false,
                                      "#7DD3FC"
                                    )}
                                  </>
                                )}
                              </div>
                            </foreignObject>
                          );
                        }
                        const singleSrc =
                          activePhenoMode.showFemale &&
                          !activePhenoMode.showMale
                            ? femaleUrl
                            : pinImgUrl;
                        return (
                          <foreignObject
                            x={-ovalW / 2}
                            y={-ovalH / 2}
                            width={ovalW}
                            height={ovalH}
                            className="pointer-events-none overflow-visible"
                          >
                            <div
                              className="w-full h-full overflow-hidden shadow-lg bg-[#141820]"
                              style={{
                                borderRadius: HEAD_OVALOID_RADIUS,
                                border: `${strokeW}px solid ${color}`,
                              }}
                            >
                              <img
                                src={singleSrc}
                                alt={being.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [being.id]: true,
                                  }))
                                }
                                className="w-full h-full object-cover"
                                style={{ objectPosition: "50% 34%" }}
                              />
                            </div>
                          </foreignObject>
                        );
                      })()
                    ) : (
                      <foreignObject
                        x={-photoRadius}
                        y={-photoRadius}
                        width={photoRadius * 2}
                        height={photoRadius * 2}
                        className="pointer-events-none overflow-visible"
                      >
                        <div
                          className={`w-full h-full rounded-full overflow-hidden shadow-lg ${
                            needsWhiteImageBg(being)
                              ? "bg-white"
                              : "bg-[#141820]"
                          }`}
                          style={{
                            border: `${
                              showPinImages && !isLargePin && !isInHand
                                ? Math.max(0.6, 1.5 / photoZoomGrowth).toFixed(2)
                                : Math.max(0.8, 2 / photoZoomGrowth).toFixed(2)
                            }px solid ${color}`,
                          }}
                        >
                          <img
                            src={pinImgUrl}
                            alt={being.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [being.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                            style={getBeingImageStyle(being)}
                          />
                        </div>
                      </foreignObject>
                    )
                  ) : (
                    <>
                      {isLargePin || isInHand ? (
                        <circle
                          r={12}
                          fill={mapMode === "globe" ? "#0B0D12" : "#FAF3E4"}
                          fillOpacity={0.86}
                          stroke={color}
                          strokeWidth={1.25}
                        />
                      ) : null}

                      <ArchetypeSilhouetteShapes
                        archetype={being.primaryArchetype}
                        color={color}
                      />
                    </>
                  )}
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-Left Floating Morphotypes Panel (Globe View + Zoomed-in Flat Mode on Desktop) */}
      {mapMode === "globe" || zoom > 1.18 ? (
        <div
          data-hand-keep="true"
          className={`${
            mapMode === "flat" ? "hidden md:block" : "block"
          } absolute bottom-4 left-4 z-20 rounded-lg border border-[#2B3342]/90 bg-[#12161E]/92 px-2.5 py-2 backdrop-blur-md shadow-md`}
        >
          <div
            className={`flex items-center justify-between gap-3 text-[11px] font-medium ${
              typesMinimized ? "" : "pb-1.5 mb-1.5 border-b border-[#222936]"
            }`}
          >
            <button
              type="button"
              onClick={() => setTypesMinimized((m) => !m)}
              aria-expanded={!typesMinimized}
              className="inline-flex items-center gap-1 text-[#F3F0E8] hover:text-[#FBBF24] transition-colors cursor-pointer"
            >
              <span className="font-semibold tracking-wide">Morphotypes</span>
              {typesMinimized ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#8A94A6]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#8A94A6]" />
              )}
            </button>

            <div className="flex items-center gap-2 text-[10px]">
              {onToggleShowEctypes ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={showEctypes}
                  onClick={onToggleShowEctypes}
                  title="Toggle ectypes"
                  className={`px-1.5 py-0.5 rounded border text-[9.5px] font-medium transition-colors cursor-pointer ${
                    showEctypes
                      ? "border-[#F59E0B]/70 bg-[#1B1710] text-[#FBBF24]"
                      : "border-[#2B3342] text-[#8A94A6] hover:text-[#F3F0E8]"
                  }`}
                >
                  Ectypes
                </button>
              ) : null}
              {mapMode === "flat" ? (
                <button
                  type="button"
                  onClick={() => setLegendModalOpen(true)}
                  title="Open full legend"
                  className="text-[9.5px] text-[#9CA3AF] hover:text-[#FBBF24] underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Key
                </button>
              ) : null}
              {onToggleShowMorphotypes ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={showMorphotypes}
                  aria-label="Toggle morphotypes layer"
                  onClick={onToggleShowMorphotypes}
                  className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors cursor-pointer ${
                    showMorphotypes ? "bg-[#F59E0B]" : "bg-[#2B3342]"
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-[#0B0D12] transition-transform ${
                      showMorphotypes ? "translate-x-3.5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              ) : null}
            </div>
          </div>

          {!typesMinimized ? (
            <div
              className={`grid grid-cols-4 gap-1.5 transition-opacity ${
                showMorphotypes ? "opacity-100" : "opacity-40"
              }`}
            >
              {MAP_GRID_ARCHETYPES.map((arch) => {
                const isSelectedSubset =
                  !allTypesOn && selectedTypes.includes(arch);
                const isHighlighted =
                  isSelectedSubset || highlightedTypes.includes(arch);
                const isDimmedHighlight =
                  (!allTypesOn && !selectedTypes.includes(arch)) ||
                  (isHighlightMode && !highlightedTypes.includes(arch));
                const active = selectedTypes.includes(arch);
                const typeColor = getTypeColor(arch);
                return (
                  <button
                    key={arch}
                    type="button"
                    aria-pressed={isHighlighted}
                    onClick={() => handleToggleHighlightType(arch)}
                    aria-label={`${arch}: click to toggle highlight`}
                    className={`group relative flex h-8 w-8 items-center justify-center rounded border transition-all duration-150 cursor-pointer hover:scale-125 hover:z-10 ${
                      isHighlighted
                        ? "border-[#F59E0B] bg-[#211A10] ring-1 ring-[#F59E0B]/45 opacity-100"
                        : isDimmedHighlight
                          ? "border-[#2B3342] bg-[#161B24] opacity-40 hover:opacity-85"
                          : active
                            ? "border-[#2B3342] bg-[#161B24] opacity-100 hover:border-[#4B5565]"
                            : "border-[#1E2430] bg-[#0E1117] opacity-30 hover:opacity-75"
                    }`}
                  >
                    <CreatureIcon
                      archetype={arch}
                      color={typeColor}
                      size={20}
                      showHoverLabel
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Hover Info Bar (bottom-center when hand empty; top-center when building a hand) */}
      {previewBeing && hoveredNameParts ? (
        <div
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 rounded-lg border border-[#2B3342] bg-[#12161E]/95 px-4 py-2.5 shadow-xl backdrop-blur-md ${
            atlasHandBeings.length > 0 ? "top-4" : "bottom-4"
          }`}
        >
          <CreatureIcon
            archetype={previewBeing.primaryArchetype}
            color={getCultureColor(previewBeing.culture)}
            size={32}
          />
          <div className="leading-tight">
            <div className="flex items-baseline gap-2">
              {hoveredNameParts.isVertical && hoveredNameParts.script ? (
                <span className="font-vertical-script max-h-[34px] overflow-hidden text-[11px] leading-none text-[#B6BECB]">
                  {hoveredNameParts.script}
                </span>
              ) : null}
              <span className="font-serif text-lg font-semibold text-[#F3F0E8]">
                {hoveredNameParts.primary}
              </span>
              {!hoveredNameParts.isVertical && hoveredNameParts.script ? (
                <span className="font-cjk text-xs text-[#B6BECB]">
                  {hoveredNameParts.script}
                </span>
              ) : null}
            </div>
            <div className="text-xs text-[#A9B1BD] mt-0.5">
              {previewBeing.entryKind === "phenotype"
                ? [
                    [
                      previewBeing.phenotypeEdaphos,
                      previewBeing.phenotypeEdaphosScript,
                    ]
                      .filter(Boolean)
                      .join(" "),
                    previewBeing.phenotypeContinent,
                    phenotypeSex === "female"
                      ? previewBeing.phenotypeWomenCm
                        ? `♀ ${previewBeing.phenotypeWomenCm} cm`
                        : ""
                      : previewBeing.phenotypeMenCm
                        ? `♂ ${previewBeing.phenotypeMenCm} cm`
                        : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : [
                    previewBeing.primaryArchetype,
                    previewBeing.culture,
                    formatBeingLocation(previewBeing, "compact"),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
            </div>
          </div>
        </div>
      ) : hoveredCluster ? (
        <div
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 rounded-lg border border-[#2B3342] bg-[#12161E]/95 px-3.5 py-2 shadow-xl backdrop-blur-md ${
            atlasHandBeings.length > 0 ? "top-4" : "bottom-4"
          }`}
        >
          <span
            className="h-3 w-3 rounded-full shrink-0"
            style={{ backgroundColor: hoveredCluster.color }}
          />
          <div className="text-xs text-[#F3F0E8]">
            <span className="font-semibold">{hoveredCluster.culture}</span>
            <span className="text-[#8A94A6]">
              {" "}
              · {hoveredCluster.beings.length}{" "}
              {hoveredCluster.isPhenotypeCluster ? "phenotypes" : "beings"} ·
              Click to expand
            </span>
          </div>
        </div>
      ) : hoveredCollapse ? (
        <div
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 rounded-lg border border-[#2B3342] bg-[#12161E]/95 px-3.5 py-2 shadow-xl backdrop-blur-md ${
            atlasHandBeings.length > 0 ? "top-4" : "bottom-4"
          }`}
        >
          <span
            className="h-3 w-3 rounded-full shrink-0"
            style={{ backgroundColor: hoveredCollapse.color }}
          />
          <div className="text-xs text-[#F3F0E8]">
            <span className="font-semibold">{hoveredCollapse.culture}</span>
            <span className="text-[#8A94A6]"> · Click to minimize</span>
          </div>
        </div>
      ) : null}

      {/* Draggable Fanned Playing-Card Hand on the Atlas */}
      {atlasHandBeings.length > 0 ? (
        <CardHand
          beings={atlasHandBeings}
          highlightedBeingIds={highlightedHandIds}
          onToggleHighlightBeing={onToggleHighlightHandCard}
          initialPlacement="bottom-center"
          closeOnClickOutside
          activeImageIndices={
            phenotypeSex === "female"
              ? {
                  ...Object.fromEntries(
                    atlasHandBeings
                      .filter((b) => b.entryKind === "phenotype")
                      .map((b) => [b.id, 1])
                  ),
                  ...(activeImageIndices || {}),
                }
              : activeImageIndices
          }
          onChangeImgIdx={onSetBeingImageIndex}
          onRemoveBeing={onRemoveHandBeing}
          onReorderBeings={onReorderHand}
          onClearAll={onClearHand}
          onExpandToPage={onExpandToPage}
          onLocateOnAtlas={focusBeingOnGlobe}
          onOpenInCompendium={onOpenInCompendium}
          onSelectTrait={onSelectTrait}
          onSelectType={onSelectTypeFromHand}
          onSelectCulture={onSelectCultureFromHand}
          onSelectSize={onSelectSizeFromHand}
        />
      ) : null}

      {/* Minimal Bottom-Right Controls: Image Toggle, Globe/Flat Toggle + Zoom */}
      <div
        data-hand-keep="true"
        className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => setShowPinImages((prev) => !prev)}
          aria-pressed={showPinImages}
          aria-label={
            showPinImages
              ? "Switch map pins to icons"
              : "Switch map pins to images"
          }
          title={
            showPinImages
              ? "Switch to archetype icons"
              : "Switch to creature images"
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3342] bg-[#141820]/92 px-2.5 py-2 text-[11px] font-medium text-[#A9B1BD] hover:bg-[#1E2430] hover:text-[#F3F0E8] backdrop-blur-md shadow-sm transition-colors cursor-pointer"
        >
          {showPinImages ? (
            <>
              <Shapes className="w-3.5 h-3.5" />
              <span>Icons</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Images</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleMapMode}
          aria-label={
            mapMode === "globe" ? "Switch to flat map" : "Switch to 3D globe"
          }
          title={
            mapMode === "globe" ? "Switch to flat map" : "Switch to 3D globe"
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3342] bg-[#141820]/92 px-2.5 py-2 text-[11px] font-medium text-[#A9B1BD] hover:bg-[#1E2430] hover:text-[#F3F0E8] backdrop-blur-md shadow-sm transition-colors cursor-pointer"
        >
          {mapMode === "globe" ? (
            <>
              <MapIcon className="w-3.5 h-3.5" />
              <span>Flat</span>
            </>
          ) : (
            <>
              <Globe className="w-3.5 h-3.5" />
              <span>Globe</span>
            </>
          )}
        </button>

        <div className="flex items-center rounded-lg border border-[#2B3342] bg-[#141820]/92 backdrop-blur-md shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => multiplyZoom(1 / 1.45)}
            aria-label="Zoom out"
            className="p-2 text-[#A9B1BD] hover:bg-[#1E2430] hover:text-[#F3F0E8] transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => multiplyZoom(1.45)}
            aria-label="Zoom in"
            className="p-2 text-[#A9B1BD] hover:bg-[#1E2430] hover:text-[#F3F0E8] border-l border-[#262D3A] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label="Reset map view"
            className="p-2 text-[#A9B1BD] hover:bg-[#1E2430] hover:text-[#F3F0E8] border-l border-[#262D3A] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile Default Expanded Parchment Legend ("on the table" below the wide map; scrolls internally, minimizes on zoom) */}
      <div
        className={`relative z-10 md:hidden ${
          mobileLegendCollapsed
            ? "shrink-0 pb-1"
            : "flex-1 min-h-0 overflow-hidden"
        }`}
        style={{
          backgroundImage:
            mapMode === "flat" ? `url(${tableWoodImg})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <MobileMorphotypeTableLegend
          selectedTypes={selectedTypes}
          countsByType={countsByType}
          showMorphotypes={showMorphotypes}
          showPhenotypes={showPhenotypes}
          showEctypes={showEctypes}
          enablePhenotypes={ENABLE_PHENOTYPES && phenotypes.length > 0}
          collapsed={mobileLegendCollapsed}
          onToggleCollapsed={() =>
            setMobileLegendManualOpen((prev) => {
              const currentOpen = prev !== null ? prev : zoom <= 1.18;
              return !currentOpen;
            })
          }
          onToggleShowMorphotypes={() => onToggleShowMorphotypes?.()}
          onToggleShowPhenotypes={onToggleShowPhenotypes}
          onToggleShowEctypes={onToggleShowEctypes}
          onToggleType={(arch) => _onToggleType(arch)}
          onOpenFullModal={() => setLegendModalOpen(true)}
          onSelectAllTypes={() => {
            setHighlightedTypes([]);
            onSelectAllTypes();
          }}
          onClearAllTypes={() => {
            setHighlightedTypes([]);
            onClearAllTypes();
          }}
        />
      </div>

      {/* Expanded Morphotypes Legend Article Modal */}
      <MorphotypeLegendModal
        open={legendModalOpen}
        onClose={() => setLegendModalOpen(false)}
        selectedTypes={selectedTypes}
        countsByType={countsByType}
        showMorphotypes={showMorphotypes}
        onToggleShowMorphotypes={onToggleShowMorphotypes}
        showPhenotypes={showPhenotypes}
        onToggleShowPhenotypes={onToggleShowPhenotypes}
        showEctypes={showEctypes}
        onToggleShowEctypes={onToggleShowEctypes}
        enablePhenotypes={ENABLE_PHENOTYPES && phenotypes.length > 0}
        phenotypesCount={phenotypes.length}
        archetypesCount={archetypesCount}
        ectypesCount={ectypesCount}
        onToggleType={(arch) => _onToggleType(arch)}
        onSelectSoloType={(arch) => {
          setHighlightedTypes([]);
          onSetSelectedTypes([arch]);
        }}
        onSelectAllTypes={() => {
          setHighlightedTypes([]);
          onSelectAllTypes();
        }}
        onClearAllTypes={() => {
          setHighlightedTypes([]);
          onClearAllTypes();
        }}
      />
    </div>
  );
};

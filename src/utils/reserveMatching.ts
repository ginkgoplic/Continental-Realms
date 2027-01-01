import * as turf from '@turf/turf';
import {
  RESERVE_OVERRIDES,
  RESERVES_TOPOJSON_URL,
  type AboriginalLandType,
  type ReserveRecord,
} from '../data/reservesMetadata';
import type { CountryRecord } from '../types';
import type { KmlGeoFeature } from './kmlShapeRules';

export interface SpatialCountryTarget {
  country: CountryRecord;
  feature: KmlGeoFeature;
  bbox: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
  centroid: [number, number];
  areaDeg: number;
}

export interface UnpackedReserveFeature {
  feature: KmlGeoFeature;
  name1: string;
  altype: AboriginalLandType;
  bbox: [number, number, number, number] | null;
  areaDeg: number;
  samplePts: [number, number][];
}

let reservesCachePromise: Promise<UnpackedReserveFeature[]> | null = null;
let reservesMemoryCache: UnpackedReserveFeature[] | null = null;

function foldAscii(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[łɫ]/gi, 'l')
    .replace(/[ı]/gi, 'i')
    .replace(/[’ʼ`]/g, "'")
    .toLowerCase();
}

const ROMAN_NUMERALS = new Set([
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'IA', 'IB', 'IIA', 'IIB',
]);

const LOWER_SMALL_WORDS = new Set(['of', 'the', 'and', 'in', 'on', 'at', 'by', 'for', 'to', 'de', 'du', 'des', 'la', 'le']);

/** Format raw uppercase NAME1 cleanly while preserving Roman numerals, numbers, hyphenations, and codes */
export function formatReserveDisplayName(rawName1: string): string {
  const clean = rawName1.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Unnamed Aboriginal Land';
  // If already mixed-case (rare), normalize spacing only
  if (/[a-z]/.test(clean) && /[A-Z]/.test(clean)) return clean;

  const words = clean.split(' ');
  return words
    .map((word, idx) => {
      // Handle codes like 201A, 67A, #1, (BC), IA-N
      if (/^[#(]?\d+[A-Z]*\)?$/i.test(word)) {
        return word.toUpperCase();
      }
      const stripped = word.replace(/[^A-Za-z]/g, '').toUpperCase();
      if (ROMAN_NUMERALS.has(stripped) && stripped.length > 0 && !(stripped === 'I' && idx === 0)) {
        return word.toUpperCase();
      }
      if (stripped === 'NWT' || stripped === 'NLCA' || stripped === 'YT' || stripped === 'BC' || stripped === 'AB' || stripped === 'SK' || stripped === 'MB' || stripped === 'ON' || stripped === 'QC' || stripped === 'NB' || stripped === 'NS' || stripped === 'PE' || stripped === 'NL') {
        return word.toUpperCase();
      }
      // Split by hyphen / slash / apostrophe
      const parts = word.split(/([-/'–—])/);
      const cased = parts
        .map((part, pIdx) => {
          if (part === '-' || part === '/' || part === "'" || part === '–' || part === '—') return part;
          const low = part.toLowerCase();
          if (!low) return part;
          if (idx > 0 && pIdx === 0 && LOWER_SMALL_WORDS.has(low)) {
            return low;
          }
          // After apostrophe like D'..., O'..., K'..., check single letter suffix
          if (pIdx > 0 && parts[pIdx - 1] === "'" && low.length <= 2 && (low === 's' || low === 't' || low === 'n')) {
            return low;
          }
          return low.charAt(0).toUpperCase() + low.slice(1);
        })
        .join('');
      return cased;
    })
    .join(' ');
}

function extractFeatureBboxAndSamples(feature: KmlGeoFeature): {
  bbox: [number, number, number, number] | null;
  areaDeg: number;
  samplePts: [number, number][];
} {
  const geom = feature.geometry;
  if (!geom || !geom.coordinates) {
    return { bbox: null, areaDeg: 0, samplePts: [] };
  }

  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  const ringPts: [number, number][] = [];

  const collectRing = (ring: unknown) => {
    if (!Array.isArray(ring)) return;
    for (let i = 0; i < ring.length; i++) {
      const pt = ring[i];
      if (!Array.isArray(pt) || pt.length < 2) continue;
      const lng = Number(pt[0]);
      const lat = Number(pt[1]);
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (ringPts.length < 64) {
        ringPts.push([lng, lat]);
      }
    }
  };

  if (geom.type === 'Polygon') {
    const coords = geom.coordinates as unknown[][];
    if (Array.isArray(coords?.[0])) collectRing(coords[0]);
  } else if (geom.type === 'MultiPolygon') {
    const polys = geom.coordinates as unknown[][][];
    for (let p = 0; p < polys.length; p++) {
      if (Array.isArray(polys[p]?.[0])) collectRing(polys[p][0]);
    }
  }

  if (!Number.isFinite(minLng)) {
    return { bbox: null, areaDeg: 0, samplePts: [] };
  }

  const bbox: [number, number, number, number] = [minLng, minLat, maxLng, maxLat];
  const areaDeg = Math.max(0, maxLng - minLng) * Math.max(0, maxLat - minLat);

  const samplePts: [number, number][] = [];
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onPt = turf.pointOnFeature(feature as any);
    const c = onPt?.geometry?.coordinates;
    if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
      samplePts.push([c[0], c[1]]);
    }
  } catch {
    // Fall back to ring midpoint below
  }

  if (samplePts.length === 0) {
    samplePts.push([(minLng + maxLng) / 2, (minLat + maxLat) / 2]);
  }

  // Add up to 3 spread boundary vertices so overlapping/shared multi-nation reserves are detected accurately
  if (ringPts.length >= 4) {
    const idxs = [0, Math.floor(ringPts.length / 3), Math.floor((ringPts.length * 2) / 3)];
    for (const i of idxs) {
      const rp = ringPts[i];
      if (rp) samplePts.push(rp);
    }
  }

  return { bbox, areaDeg, samplePts };
}

function signedRingAreaDeg(ring: unknown[]): number {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i];
    const b = ring[i + 1];
    if (!Array.isArray(a) || !Array.isArray(b) || a.length < 2 || b.length < 2) continue;
    area += Number(a[0]) * Number(b[1]) - Number(b[0]) * Number(a[1]);
  }
  return area / 2;
}

/** D3 geoPath treats CW outer rings (negative signed area) as interior and CCW holes (positive) as cutouts. */
function normalizeReserveWinding(feature: KmlGeoFeature): void {
  const geom = feature.geometry;
  if (!geom || !geom.coordinates) return;
  const fixPoly = (poly: unknown) => {
    if (!Array.isArray(poly)) return;
    for (let r = 0; r < poly.length; r++) {
      const ring = poly[r];
      if (!Array.isArray(ring) || ring.length < 4) continue;
      const area = signedRingAreaDeg(ring);
      if (r === 0 ? area > 0 : area < 0) {
        ring.reverse();
      }
    }
  };
  if (geom.type === 'Polygon') {
    fixPoly(geom.coordinates);
  } else if (geom.type === 'MultiPolygon') {
    const polys = geom.coordinates as unknown[];
    for (let p = 0; p < polys.length; p++) {
      fixPoly(polys[p]);
    }
  }
}

/** Lazily fetch Reserves TopoJSON once, unpack with topojson-client, and cache in memory */
export async function fetchAndCacheReserves(): Promise<UnpackedReserveFeature[]> {
  if (reservesMemoryCache) return reservesMemoryCache;
  if (reservesCachePromise) return reservesCachePromise;

  reservesCachePromise = (async () => {
    const res = await fetch(RESERVES_TOPOJSON_URL);
    if (!res.ok) {
      throw new Error(`Failed to load Canada Aboriginal Lands (${res.status}).`);
    }
    const topology = await res.json();
    const topojson = window.topojson;
    if (!topojson) {
      throw new Error('topojson-client library is not initialized.');
    }
    const objKeys = Object.keys(topology?.objects ?? {});
    if (objKeys.length === 0) {
      throw new Error('Reserves TopoJSON has no object layers.');
    }
    const fc = topojson.feature(topology, topology.objects[objKeys[0]]) as {
      features?: KmlGeoFeature[];
    };
    const rawFeatures = Array.isArray(fc?.features) ? fc.features : [];
    const unpacked: UnpackedReserveFeature[] = [];

    for (let i = 0; i < rawFeatures.length; i++) {
      const feature = rawFeatures[i];
      if (!feature?.geometry) continue;
      if (feature.geometry.type !== 'Polygon' && feature.geometry.type !== 'MultiPolygon') continue;
      normalizeReserveWinding(feature);
      const name1 = String(feature.properties?.NAME1 ?? '').trim() || `ABORIGINAL LAND ${i + 1}`;
      const altype = String(feature.properties?.ALTYPE ?? '').trim() || 'Indian Reserve';
      const { bbox, areaDeg, samplePts } = extractFeatureBboxAndSamples(feature);
      if (!bbox) continue;
      unpacked.push({
        feature,
        name1,
        altype,
        bbox,
        areaDeg,
        samplePts,
      });
    }

    reservesMemoryCache = unpacked;
    return unpacked;
  })().catch((err) => {
    reservesCachePromise = null;
    throw err;
  });

  return reservesCachePromise;
}

/** Explicit nation & community keyword rules mapped to FIRST_COUNTRIES IDs */
const KEYWORD_TO_COUNTRY_ID: { countryId: string; keywords: string[] }[] = [
  {
    countryId: 'fc-0',
    keywords: ['nunavut land claims', 'inuit owned land', 'inuvialuit'],
  },
  { countryId: 'fc-1', keywords: ['kawawachikamach', 'naskapi'] },
  {
    countryId: 'fc-2',
    keywords: [
      'innu', 'betsiamites', 'pessamit', 'essipit', 'mashteuiatsh',
      'matimekosh', 'mingan', 'ekuanitshit', 'natashquan', 'nutashkuan',
      'unamen shipu', 'pakuashipi', 'sheshatshiu', 'natuashish', 'mushuau',
    ],
  },
  { countryId: 'fc-3', keywords: ['wemontaci', 'wemotaci', 'opitciwan', 'obedjiwan', 'manawan', 'atikamekw'] },
  { countryId: 'fc-4', keywords: ['wendake', 'huron-wendat'] },
  {
    countryId: 'fc-5',
    keywords: ['wolastoq', 'maliseet', 'tobique', 'oromocto', "st. mary's", 'kingsclear', 'madawaska maliseet'],
  },
  { countryId: 'fc-6', keywords: ['passamaquoddy', 'peskotomuhkati'] },
  {
    countryId: 'fc-8',
    keywords: [
      "mi'kma", 'mikma', 'eskasoni', 'membertou', "sipekne'katik", 'millbrook',
      'paqtnkek', 'wagmatcook', "we'koqma'q", 'potlotek', 'elsipogtog',
      'esgenoopetitj', 'metepenagiag', 'eel ground', 'eel river', 'pabineau',
      'listuguj', 'gesgapegiag', 'gespeg', 'lennox island', 'abegweit', 'buctouche',
      'indian brook', 'shubenacadie', 'annapolis valley', 'acadia ', 'bear river',
      'glooscap', 'pictou landing',
    ],
  },
  { countryId: 'fc-9', keywords: ['odanak', 'wolinak', 'abenaki'] },
  {
    countryId: 'fc-10',
    keywords: [
      'six nations', 'kahnawake', 'akwesasne', 'kanesatake', 'tyendinaga',
      'oneida', 'onondaga', 'mohawk', 'wahta', 'haudenosaunee', 'cayuga', 'seneca',
    ],
  },
  {
    countryId: 'fc-14',
    keywords: ['blackfoot', 'siksika', 'kainai', 'blood ', 'piikani', 'peigan'],
  },
  { countryId: 'fc-15', keywords: ["tsuu t'ina", "tsuut'ina", 'tsuu tina', 'sarcee'] },
  { countryId: 'fc-16', keywords: ['stoney', 'nakoda', 'morley', 'big horn', 'eden valley'] },
  {
    countryId: 'fc-17',
    keywords: ['ktunaxa', 'kootenay', "aq'am", 'akisqnuk', 'tobacco plains', 'lower kootenay', 'shuswap indian band'],
  },
  {
    countryId: 'fc-19',
    keywords: ['okanagan', 'syilx', 'westbank', 'penticton', 'osoyoos', 'similkameen'],
  },
  {
    countryId: 'fc-20',
    keywords: [
      'shuswap', 'secwepemc', "tk'emlups", 'kamloops', 'splatsin', 'neskonlith',
      'adams lake', 'bonaparte', 'skeetchestn', 'simpcw', 'soda creek',
      'canim lake', 'esketemc', 'alkali lake', 'spallumcheen',
    ],
  },
  { countryId: 'fc-21', keywords: ["nlaka'pamux", 'nicola', 'spuzzum', 'lytton', 'boothroyd', 'boston bar', 'kanaka bar', 'skuppah', 'siska', 'oregon jack', 'cook\'s ferry', 'nooaitch', 'shackan', 'coldwater', 'lower nicola', 'upper nicola'] },
  { countryId: 'fc-22', keywords: ["st'at'imc", 'lillooet', 't\'it\'q\'et', 'sek\'wel\'was', 'xaxli\'p', 'tskw\'aylaxw', 'xwisten', 'shalalth', 'n\'quatqua', 'lil\'wat', 'mount currie', 'samahquam', 'skatin', 'xa\'xtsa', 'port douglas'] },
  { countryId: 'fc-23', keywords: ['homalco', 'xwemalhkwu'] },
  { countryId: 'fc-24', keywords: ['klahoose'] },
  { countryId: 'fc-25', keywords: ["tla'amin", 'sliammon'] },
  { countryId: 'fc-26', keywords: ["k'omoks", 'comox', 'pentlatch'] },
  { countryId: 'fc-27', keywords: ['sechelt', 'shishalh'] },
  { countryId: 'fc-28', keywords: ['squamish', 'capilano', 'seymour creek', 'cheakamus', 'kitsilano'] },
  {
    countryId: 'fc-29',
    keywords: [
      'cowichan', 'halalt', 'penelakut', 'lyackson', "stz'uminus", 'chemainus',
      'snuneymuxw', 'nanaimo', 'snaw-naw-as', 'nanoose', 'malahat', 'kuper island',
    ],
  },
  { countryId: 'fc-30', keywords: ['musqueam', 'tsleil-waututh', 'burrard', 'tsawwassen'] },
  {
    countryId: 'fc-31',
    keywords: [
      'sto:lo', 'stolo', 'chilliwack', 'chawathil', 'cheam', 'seabird island',
      'soowahlie', 'skowkale', 'tzeachten', 'matsqui', 'sumas', 'katzie',
      'kwantlen', 'scowlitz', 'sq\'ewlets', 'yakweakwioose', 'popkum', 'peter\'s',
      'shxwha:y', 'squiala', 'aitchelitz', 'kwayhquitlum', 'coquitlam', 'semiahmoo',
    ],
  },
  { countryId: 'fc-32', keywords: ['semiahmoo'] },
  { countryId: 'fc-33', keywords: ['saanich', 'tsartlip', 'tsawout', 'pauquachin', 'tseycum'] },
  { countryId: 'fc-34', keywords: ['songhees', 'esquimalt'] },
  { countryId: 'fc-35', keywords: ["t'sou-ke", 'tsou-ke', 'sooke'] },
  { countryId: 'fc-36', keywords: ['pacheedaht'] },
  { countryId: 'fc-37', keywords: ['ditidaht'] },
  {
    countryId: 'fc-38',
    keywords: [
      'nuu-chah-nulth', 'ahousaht', 'hesquiaht', 'tla-o-qui-aht', 'toquaht',
      'uchucklesaht', 'ucluelet', 'tseshaht', 'hupacasath', 'huu-ay-aht',
      'ehattesaht', 'kyuquot', 'mowachaht', 'nuchatlaht', 'yuquot', 'ka:\'yu:\'k\'t\'h',
    ],
  },
  {
    countryId: 'fc-39',
    keywords: [
      'namgis', 'alert bay', 'kwakiutl', "gwa'sala", "nakwaxda'xw", 'tsawataineuk',
      'quatsino', 'mamalilikulla', 'tlawitsis', "da'naxda'xw", "dzawada'enuxw",
      'kwicksutaineuk', 'gwawaenuk', 'kwiakah',
    ],
  },
  { countryId: 'fc-40', keywords: ['we wai kai', 'wei wai kum', 'campbell river', 'cape mudge', 'ligwilda'] },
  { countryId: 'fc-41', keywords: ["tsilhqot'in", 'chilcotin', 'xeni gwet', 'anaham', 'alexis creek', 'redstone', 'tl\'etinqox', 'yunesit\'in'] },
  { countryId: 'fc-42', keywords: ['wuikinuxv', 'owekeno'] },
  { countryId: 'fc-43', keywords: ['bella coola', 'nuxalk'] },
  { countryId: 'fc-44', keywords: ['heiltsuk', 'bella bella'] },
  { countryId: 'fc-45', keywords: ['haisla', 'kitamaat', 'kitimat'] },
  { countryId: 'fc-46', keywords: ["wet'suwet'en", 'witset', 'moricetown', 'hagwilget', 'skin tyee', 'nee-tahi-buhn'] },
  {
    countryId: 'fc-47',
    keywords: [
      'dakelh', 'carrier', 'lheidli', 'nakozdli', "tl'azt'en", 'saikuz',
      "stellat'en", "nadleh whut'en", 'ulkatcho', 'nazko', 'cheslatta', 'takla',
      'takla lake', 'lhoosk\'uz', 'kluscus',
    ],
  },
  { countryId: 'fc-48', keywords: ['lake babine', "nedut'en"] },
  { countryId: 'fc-49', keywords: ["tse'khene", 'tsekhene', 'sekani', 'mcleod lake', 'tsay keh dene'] },
  { countryId: 'fc-50', keywords: ['tsimshian', "lax kw'alaams", 'metlakatla', 'kitselas', 'port simpson'] },
  { countryId: 'fc-51', keywords: ["nisga'a", 'nisgaa', 'new aiyansh', 'gitwinksihlkw', "laxgalts'ap", 'gingolx', 'kincolith'] },
  { countryId: 'fc-52', keywords: ['gitanyow'] },
  { countryId: 'fc-53', keywords: ['gitxsan', 'gitksan', 'hazelton', 'gitanmaax', 'gitsegukla', 'gitwangak', 'kispiox', 'glen vowell'] },
  { countryId: 'fc-54', keywords: ["gitga'at", 'gitgaat', 'hartley bay'] },
  { countryId: 'fc-55', keywords: ['gitxaala', 'kitkatla'] },
  { countryId: 'fc-56', keywords: ['kitsumkalum'] },
  { countryId: 'fc-57', keywords: ['haida', 'skidegate', 'massett', 'masset'] },
  { countryId: 'fc-58', keywords: ['tlingit', 'teslin', 'taku river'] },
  { countryId: 'fc-60', keywords: ["tr'ondek", 'dawson', 'moosehide'] },
  { countryId: 'fc-61', keywords: ['carcross', 'tagish'] },
  { countryId: 'fc-62', keywords: ['white river'] },
  { countryId: 'fc-63', keywords: ['selkirk', 'nacho nyak dun', 'little salmon', 'carmacks', 'northern tutchone'] },
  { countryId: 'fc-64', keywords: ['kluane', 'champagne and aishihik', 'kwanlin dun', "ta'an kwach'an", 'southern tutchone'] },
  { countryId: 'fc-65', keywords: ['kaska', 'liard river', 'ross river', 'dease river', 'kwadacha'] },
  { countryId: 'fc-66', keywords: ['tahltan', 'iskut', 'telegraph creek'] },
  { countryId: 'fc-67', keywords: ['dene tha', 'hay lake', 'chateh', 'meander river'] },
  { countryId: 'fc-68', keywords: ['doig river', 'blueberry river', 'halfway river', 'prophet river', 'fort nelson', 'dane-zaa', 'beaver first nation'] },
  { countryId: 'fc-69', keywords: ['dehcho', 'liidli kue', 'fort simpson', 'fort providence', 'nahanni butte', 'wrigley', 'jean marie river'] },
  { countryId: 'fc-70', keywords: ['tlicho', 'dogrib', 'behchoko', 'gameti', 'wekweti'] },
  { countryId: 'fc-71', keywords: ['yellowknives', 'ndilo', 'dettah', 'detah'] },
  {
    countryId: 'fc-72',
    keywords: [
      'chipewyan', 'denesuline', 'salt river', "smith's landing", "lutse l k'e", 'lutsel',
      'athabasca chipewyan', 'fort chipewyan', 'fort mckay', 'cold lake', 'black lake',
      'fond du lac', 'hatchet lake', 'english river', 'clearwater river', 'buffalo river',
      'birch narrows', 'canoe lake', 'sayisi dene', 'northlands', 'barren lands',
    ],
  },
  { countryId: 'fc-74', keywords: ['sahtu', 'deline', 'tulita', 'norman wells'] },
  { countryId: 'fc-76', keywords: ['colville lake', 'fort good hope'] },
  { countryId: 'fc-77', keywords: ["gwich'in", 'gwichin', 'vuntut', 'tetlit', 'fort mcpherson', 'tsiigehtchic', 'old crow'] },
  {
    countryId: 'fc-78',
    keywords: [
      'cree', 'chisasibi', 'wemindji', 'eastmain', 'waskaganish', 'nemaska',
      'whapmagoostui', 'mistissini', 'ouje-bougoumou', 'waswanipi', 'maskwacis',
      'ermineskin', 'samson', 'louis bull', 'moose factory', 'norway house',
      'cross lake', 'nelson house', 'split lake', 'oxford house', "god's lake",
      'tataskweyak', 'pimicikamak', 'nisichawayasihk', 'opaskwayak', 'lac la ronge',
      'peter ballantyne', 'bigstone', 'woodland cree', 'peerless trout',
      'driftpile', 'swan river', 'sawridge', 'tallcree', 'little red river',
      'beardy', 'okemasis', 'sweetgrass', 'poundmaker', 'little pine',
      'moosomin', 'saulteaux', 'muscowpetung', 'piapot', 'kawacatoose',
      'gordon', 'muskowekwan', 'saddle lake', 'frog lake', 'kehewin',
      'whitefish lake', 'onion lake', 'waterhen lake', 'canoe lake cree',
      'makwa sahgaiehcan', 'flying dust', 'lac des mille lacs', 'attawapiskat',
      'kashechewan', 'fort albany', 'peawanuck', 'constance lake', 'taykwa tagamou',
    ],
  },
  {
    countryId: 'fc-11',
    keywords: [
      'ojibwe', 'ojibway', 'anishinaabe', 'algonquin', 'potawatomi', 'odawa',
      'chippewa', 'mississauga', 'wikwemikong', 'walpole island', 'rama ',
      'curve lake', 'hiawatha', 'alderville', 'saugeen', 'nawash', 'kitigan zibi',
      'pikwakanagan', 'maniwaki', 'timiskaming', 'temagami', 'nipissing', 'dokis',
      'garden river', 'batchewana', 'serpent river', 'sagamok', 'shawanaga',
      'wasauksing', 'lac seul', 'grassy narrows', 'wabaseemoong', 'eabametoong',
      'neskantaga', 'webequie', 'kasabonika', 'mishkeegogamang', 'roseau river',
      'sandy bay', 'long plain', 'sagkeeng', 'fort alexander', 'brokenhead',
      'rainy river', 'couchiching', 'naicatchewenin', 'm\'chigeeng', 'sheguiandah',
      'sheshegwaning', 'zhiibaahaasing', 'auke', 'kettle & stony point', 'aazhoodena',
      'munsee-delaware', 'delaware nation', 'moravian',
    ],
  },
];

function findCountryByKey(key: string, countries: CountryRecord[]): CountryRecord | undefined {
  const byId = countries.find((c) => c.id === key);
  if (byId) return byId;
  const low = foldAscii(key);
  return countries.find(
    (c) =>
      foldAscii(c.displayName) === low ||
      foldAscii(c.macroCountry ?? '') === low ||
      foldAscii(c.nationName) === low
  );
}

/** Resolve one unpacked reserve feature to a ReserveRecord using Overrides -> Name Match -> Spatial Point-in-Polygon -> Nearest */
export function resolveReserveNation(
  item: UnpackedReserveFeature,
  index: number,
  countries: CountryRecord[],
  spatialTargets: SpatialCountryTarget[]
): ReserveRecord {
  const { feature, name1, altype, bbox, areaDeg, samplePts } = item;
  const override = RESERVE_OVERRIDES[name1];
  const displayName = override?.displayName ?? formatReserveDisplayName(name1);
  const centerLonLat: [number, number] | null = samplePts[0]
    ? samplePts[0]
    : bbox
    ? [(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2]
    : null;

  // 1. Check explicit RESERVE_OVERRIDES nationKey
  let overrideCountry: CountryRecord | undefined;
  if (override?.nationKey) {
    overrideCountry = findCountryByKey(override.nationKey, countries);
  }

  // 2. Name / community matching against normalized NAME1
  const normName = foldAscii(name1);
  let nameMatchedCountry: CountryRecord | undefined;
  if (!overrideCountry) {
    for (const rule of KEYWORD_TO_COUNTRY_ID) {
      if (rule.keywords.some((kw) => normName.includes(kw))) {
        nameMatchedCountry = countries.find((c) => c.id === rule.countryId);
        if (nameMatchedCountry) break;
      }
    }
    if (!nameMatchedCountry) {
      // Fallback: check nationName / communities directly
      for (const c of countries) {
        const candTokens = [
          c.displayName,
          c.nationName,
          c.nationInParens ?? '',
          ...(c.communities ?? []),
        ]
          .map((t) => foldAscii(t.replace(/\([^)]*\)/g, '').trim()))
          .filter((t) => t.length >= 5);
        if (candTokens.some((tok) => normName.includes(tok))) {
          nameMatchedCountry = c;
          break;
        }
      }
    }
  }

  // 3. Spatial point-in-polygon check (detects overlapping territories too!)
  const hitCounts = new Map<string, { country: CountryRecord; hits: number; areaDeg: number }>();
  if (spatialTargets.length > 0 && samplePts.length > 0) {
    for (let sIdx = 0; sIdx < samplePts.length; sIdx++) {
      const pt = samplePts[sIdx];
      const lng = pt[0];
      const lat = pt[1];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const turfPt = turf.point([lng, lat]) as any;
      for (let tIdx = 0; tIdx < spatialTargets.length; tIdx++) {
        const tgt = spatialTargets[tIdx];
        const [b0, b1, b2, b3] = tgt.bbox;
        if (lng < b0 || lng > b2 || lat < b1 || lat > b3) continue;
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if (turf.booleanPointInPolygon(turfPt, tgt.feature as any)) {
            const cur = hitCounts.get(tgt.country.id);
            if (cur) {
              cur.hits += sIdx === 0 ? 2 : 1; // interior point gets weight 2
            } else {
              hitCounts.set(tgt.country.id, {
                country: tgt.country,
                hits: sIdx === 0 ? 2 : 1,
                areaDeg: tgt.areaDeg,
              });
            }
          }
        } catch {
          // Skip invalid polygon ring gracefully
        }
      }
    }
  }

  // Rank containing countries: highest hits first, then smaller/more-specific polygon first
  const containingList = Array.from(hitCounts.values()).sort((a, b) => {
    if (b.hits !== a.hits) return b.hits - a.hits;
    return a.areaDeg - b.areaDeg;
  });

  let primaryCountry: CountryRecord | undefined = overrideCountry;
  let matchMethod: ReserveRecord['matchMethod'] = overrideCountry ? 'override' : 'name';

  if (!primaryCountry) {
    if (nameMatchedCountry) {
      primaryCountry = nameMatchedCountry;
      matchMethod = 'name';
    } else if (containingList.length > 0) {
      primaryCountry = containingList[0].country;
      matchMethod = 'spatial';
    } else if (centerLonLat && spatialTargets.length > 0) {
      // Nearest geographic fallback
      const [cLng, cLat] = centerLonLat;
      const cosLat = Math.max(0.25, Math.cos((cLat * Math.PI) / 180));
      let bestTarget: SpatialCountryTarget | null = null;
      let bestDist2 = Infinity;
      for (let tIdx = 0; tIdx < spatialTargets.length; tIdx++) {
        const tgt = spatialTargets[tIdx];
        // Distance to bbox clamped point (accurate for wide countries!)
        const clampLng = Math.max(tgt.bbox[0], Math.min(tgt.bbox[2], cLng));
        const clampLat = Math.max(tgt.bbox[1], Math.min(tgt.bbox[3], cLat));
        const dx = (cLng - clampLng) * cosLat;
        const dy = cLat - clampLat;
        const dist2 = dx * dx + dy * dy + 0.0001 * Math.hypot(cLng - tgt.centroid[0], cLat - tgt.centroid[1]);
        if (dist2 < bestDist2) {
          bestDist2 = dist2;
          bestTarget = tgt;
        }
      }
      if (bestTarget) {
        primaryCountry = bestTarget.country;
        matchMethod = 'estimated';
      }
    }
  }

  // Ultimate fallback if map countries didn't load yet
  if (!primaryCountry) {
    primaryCountry = countries[0] ?? ({
      id: 'fc-78',
      displayName: 'Indigenous Territory',
      nationName: 'First Nations',
      fillColor: '#6E665D',
    } as CountryRecord);
    matchMethod = 'estimated';
  }

  const secondaryNationNames = containingList
    .filter((entry) => entry.country.id !== primaryCountry!.id)
    .slice(0, 3)
    .map((entry) => entry.country.displayName);

  const isSharedDominant = secondaryNationNames.length > 0;
  const matchedCountryName = override?.nationLabelOverride ?? primaryCountry.displayName;
  const matchedNationName = override?.nationLabelOverride ?? primaryCountry.nationName;
  const matchedColor = override?.color ?? primaryCountry.fillColor;

  return {
    id: `res-${index}-${name1.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`,
    name1,
    displayName,
    altype,
    matchedCountryId: primaryCountry.id,
    matchedCountryName,
    matchedNationName,
    matchedColor,
    matchMethod,
    isSharedDominant,
    secondaryNationNames,
    description: override?.description,
    article: override?.article,
    centerLonLat,
    bboxLonLat: bbox,
    bboxAreaDeg: areaDeg,
  };
}

/** Generate clean editorial fallback paragraphs for reserves without custom text in RESERVE_OVERRIDES */
export function buildReserveFallbackParagraphs(reserve: ReserveRecord): string[] {
  if (reserve.article) {
    return reserve.article
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  const typeExplain =
    reserve.altype === 'Land Claim'
      ? 'is mapped as a modern comprehensive Land Claim settlement parcel — lands held under negotiated constitutional agreements recognizing ongoing Indigenous ownership, surface/subsurface rights, and self-government authorities.'
      : reserve.altype === 'Indian Land'
      ? 'is federally recorded under the distinct legal classification "Indian Land" rather than a standard reserve under the Indian Act, reflecting unique historical Crown and community title arrangements.'
      : 'is mapped in federal Aboriginal Lands records as an Indian Reserve — land set apart for the use and benefit of a First Nation community within Canada’s treaty and statutory framework.';

  const intro =
    reserve.description ||
    `${reserve.displayName} (officially recorded as ${reserve.name1}) ${typeExplain}`;

  const relation = reserve.isSharedDominant
    ? `Within the First Countries atlas, this parcel lies across overlapping territories and aligns primarily with ${reserve.matchedCountryName} (${reserve.matchedNationName}), bordering or intersecting ${reserve.secondaryNationNames.join(', ')}.`
    : reserve.matchMethod === 'estimated'
    ? `Geographically, this coastal or boundary parcel is provisionally associated with neighbouring ${reserve.matchedCountryName} (${reserve.matchedNationName}) territory based on proximity.`
    : `Within the First Countries atlas, this parcel sits within the traditional territory of ${reserve.matchedCountryName} (${reserve.matchedNationName}).`;

  const coordNote = reserve.centerLonLat
    ? `Located near ${reserve.centerLonLat[1].toFixed(2)}°N, ${Math.abs(reserve.centerLonLat[0]).toFixed(2)}°W, reserve and settlement parcel boundaries represent only a small fraction of the broader ancestral First Country from which they were demarcated.`
    : `Reserve and settlement parcel boundaries represent legally demarcated community landholdings situated within the broader ancestral First Country.`;

  return [intro, relation, coordNote];
}

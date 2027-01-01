import type { CountryRecord, LabelMode } from '../types';

export interface MapLabelInput {
  id: string;
  primary: string;
  subtitleLine?: string;
  line2?: string;
  tier: 'major' | 'mid' | 'sub';
  action:
    | { type: 'macro'; key: 'Wabanaki' | 'Denendeh' }
    | { type: 'parent'; countryId: string }
    | { type: 'country'; countryId: string }
    | { type: 'sub'; parentId: string; subIndex: number }
    | { type: 'treaty9' }
    | { type: 'haida-toggle' };
}

export interface FormattedLabel {
  primary: string;
  subtitleLine?: string;
  line2?: string;
}

/** English-mode primary names by country/label ID */
const ENGLISH_MAP_PRIMARY: Record<string, string> = {
  'lbl-inuit': 'Inuit Nunangat',
  'lbl-denendeh': 'Denendeh',
  'lbl-creelands': 'Creelands',
  'lbl-eeyou': 'East Cree Territory',
  'lbl-ililiwaskiy': 'Moose Cree Territory',
  'lbl-ininiwaskiy': 'E Swampy Cree Terr.',
  'lbl-nehinawaskiy': 'W Swampy Cree Terr.',
  'lbl-nihithawiaskiy': 'Woods Cree Territory',
  'lbl-nehiyawaskiy': 'Plains Cree Territory',
  'lbl-nihiyawaskiy': 'Woodland Cree Territory',
  'lbl-ithiniwaskiy': 'Rocky Cree Territory',
  'lbl-niyyaw-askiy': 'Rocky Mtn Cree Terr.',
  'lbl-nishnawbe-aski': 'Nishnawbe Aski',
  'lbl-anishinaabewaki': 'Anishinaabe Country',
  'lbl-haida': 'Haida Gwaii',
  'lbl-haida-tlagaa': 'Haida Homeland',
  'lbl-kaigani': 'Kaigani Haida',
  'lbl-kulhulmcilh': 'Nuxalk Territory',
  'lbl-heiltsuk': 'Heiltsuk Territory',
  'lbl-siema': "Terr. of\nthe Si'em",
  'lbl-nuu': 'Nuu\u2011chah\u2011nulth\nTerritory',
  'lbl-ditidaht': 'Ditidaht Territory',
  'lbl-pacheedaht': 'Pacheedaht Territory',
  'lbl-oyate': 'Oyate Territories',
  'lbl-blackfoot': 'Blackfoot Country',
  'lbl-wabanaki': 'Dawnland',
  'lbl-gitxsan': 'Gitxsan Territory',
  'lbl-secwepemc': 'Shuswap Country',
  'lbl-ktunaxa': 'Ktunaxa Territory',
  'lbl-stoney': 'Stoney Nakoda Terr.',
  'lbl-hauden': 'Iroquoia',
  'lbl-lingit': 'Tlingit Aani',
  'lbl-kwakwaka': "Kwakwaka'wakw Terr.",
  'lbl-nitassinan': 'Innu/Ilnu Territory',
  'lbl-nitaskinan': 'Atikamekw Terr.',
  'lbl-staschinuw': 'Naskapi Territory',
  'lbl-mitchif': 'Métis Homeland',
  'lbl-nionwentsio': 'Wendat Territory',
  'lbl-wetsuweten': "Wet'suwet'en Terr.",
  'lbl-neduten': 'Lake Babine Terr.',
  'lbl-syilx': 'Okanagan Country',
  'lbl-nlakapamux': "Nlaka'pamux Terr.",
  'lbl-stlatlimx': "St'at'imc Territory",
  'lbl-tsilhqotin': "Tsilhqot'in Terr.",
  'lbl-dakelh': 'Carrier Territory',
  'lbl-tsmsyen': 'Tsimshian Territory',
  'lbl-nisgaa': "Nisga'a Territory",
  'lbl-nunavut': 'Nunavut',
  'lbl-nunavik': 'Nunavik',
  'lbl-nunakput': 'Inuvialuit Nunangat',
  'lbl-nunatsiavut': 'Nunatsiavut',
  'lbl-nunaput': 'Inuinnait Nunangat',
  'lbl-mikmaki': "Mi'kma'ki",
  'lbl-wolastokuk': 'Wolastoqey Terr.',
  'lbl-ndakina': 'Abenaki Terr.',
  'lbl-peskotom': 'Passamaquoddy Terr.',
  'lbl-penobscot': 'Penobscot Territory',
  'lbl-dehcho': 'Dehcho Territory',
  'lbl-tlicho': 'Tlicho Territory',
  'lbl-denesuline': 'Denesuline Territory',
  'lbl-yellowknives': 'Yellowknives Territory',
  'lbl-sahtu': 'Sahtu Territory',
  'lbl-gwichin': "Gwich'in Territory",
  'lbl-kaska': 'Kaska Territory',
  'lbl-tahltan': 'Tahltan Territory',
  'lbl-denetha': "Dene Tha' Terr.",
  'lbl-dankezhi': 'N Tutchone Terr.',
  'lbl-dakeyi': 'S Tutchone Terr.',
  'lbl-tagish': 'Tagish Territory',
  'lbl-upper-tanana': 'Upper Tanana Terr.',
  'lbl-nakawewaki': 'Saulteaux Territory',
  'lbl-anishinini': 'Oji-Cree Territory',
  'lbl-ojibwewaki': 'Ojibwe Territory',
  'lbl-odawawaki': 'Odawa Territory',
  'lbl-misizaagiing': 'Mississauga Territory',
  'lbl-nitakinan': 'Algonquia',
  'lbl-nbisiing': 'Nipissing Territory',
  'lbl-kanienke': 'Mohawk Country',
  'lbl-onyotake': 'Oneida Country',
  'lbl-onondaga': 'Onondaga Country',
  'lbl-cayuga': 'Cayuga Country',
  'lbl-seneca': 'Seneca Country',
  'lbl-tuscarora': 'Tuscarora Country',
};

const DENE_LABEL_IDS = new Set([
  'lbl-denendeh',
  'lbl-dehcho',
  'lbl-tlicho',
  'lbl-denesuline',
  'lbl-yellowknives',
  'lbl-sahtu',
  'lbl-gwichin',
  'lbl-kaska',
  'lbl-tahltan',
  'lbl-denetha',
  'lbl-dankezhi',
  'lbl-dakeyi',
  'lbl-tagish',
  'lbl-upper-tanana',
  'lbl-wetsuweten',
  'lbl-neduten',
  'lbl-tsilhqotin',
  'lbl-dakelh',
]);

function isDeneCountryRecord(country?: CountryRecord): boolean {
  if (!country) return false;
  return country.languageGroup === 'dene' || country.macroCountry === 'Denendeh';
}

function deriveCountryEnglishName(country: CountryRecord): string {
  const mapById: Record<string, string> = {
    'fc-0': 'Inuit Nunangat',
    'fc-1': 'Naskapi Territory',
    'fc-2': 'Innu/Ilnu Territory',
    'fc-3': 'Atikamekw Territory',
    'fc-4': 'Wendat Territory',
    'fc-5': 'Wolastoqey Territory',
    'fc-6': 'Passamaquoddy Territory',
    'fc-7': 'Penobscot Territory',
    'fc-8': "Mi'kma'ki",
    'fc-9': 'Abenaki Territory',
    'fc-10': 'Iroquoia',
    'fc-11': 'Anishinaabe Country',
    'fc-12': 'Métis Homeland',
    'fc-13': 'Oyate Territories',
    'fc-14': 'Blackfoot Country',
    'fc-15': 'Sarcee Country',
    'fc-16': 'Stoney Nakoda Territory',
    'fc-17': 'Ktunaxa Territory',
    'fc-19': 'Okanagan Country',
    'fc-20': 'Shuswap Country',
    'fc-21': "Nlaka'pamux Territory",
    'fc-22': "St'at'imc Territory",
    'fc-29': "Terr. of\nthe Si'a'am",
    'fc-30': "Terr. of\nthe Si'em",
    'fc-36': 'Pacheedaht Territory',
    'fc-37': 'Ditidaht Territory',
    'fc-38': 'Nuu\u2011chah\u2011nulth Territory',
    'fc-39': "Kwakwaka'wakw Territory",
    'fc-41': "Tsilhqot'in Territory",
    'fc-43': 'Nuxalk Territory',
    'fc-44': 'Heiltsuk Territory',
    'fc-46': "Wet'suwet'en Territory",
    'fc-47': 'Carrier Territory',
    'fc-48': 'Lake Babine Territory',
    'fc-50': 'Tsimshian Territory',
    'fc-51': "Nisga'a Territory",
    'fc-53': 'Gitxsan Territory',
    'fc-57': 'Haida Gwaii',
    'fc-58': 'Tlingit Aani',
    'fc-61': 'Tagish Territory',
    'fc-62': 'Upper Tanana Territory',
    'fc-63': 'Northern Tutchone Territory',
    'fc-64': 'Southern Tutchone Territory',
    'fc-71': 'Yellowknives Territory',
    'fc-72': 'Denesuline Territory',
    'fc-78': 'Creelands',
    'fc-80': "Kitasoo/Xai’xais Terr.",
    'treaty-9': 'Nishnawbe Aski',
    'wendake-ehen': 'Old Huronia',
  };
  if (mapById[country.id]) return mapById[country.id];
  const nat = (country.nationInParens ?? country.nationName ?? '').replace(/^\?\s*/, '').trim();
  if (!nat) return country.displayName;
  if (/territory|country|nation|land|gwaii|nunangat/i.test(nat)) return nat;
  return `${nat} Territory`;
}

/** Format on-map label spec according to the active 5-mode LabelMode */
export function formatMapLabelByMode(
  spec: MapLabelInput,
  countries: CountryRecord[],
  mode: LabelMode
): FormattedLabel {
  if (mode === 'all') {
    return {
      primary: spec.primary,
      subtitleLine: spec.subtitleLine,
      line2: spec.line2,
    };
  }

  // Keep Haudenosaunee & Treaty 9 identity subtitles cleanly formatted
  const isHaudenSub = spec.action.type === 'sub' && spec.action.parentId === 'fc-10';
  const isT9 = spec.id === 'lbl-nishnawbe-aski';

  if (mode === 'basic') {
    if (isHaudenSub) {
      return { primary: spec.primary, line2: spec.line2 };
    }
    if (isT9) {
      return { primary: spec.primary, subtitleLine: spec.subtitleLine, line2: spec.line2 };
    }
    if (spec.id === 'lbl-kulhulmcilh') {
      return { primary: spec.primary, subtitleLine: 'Nuxalkmc', line2: spec.line2 };
    }
    if (spec.id === 'lbl-oyate') {
      return { primary: 'Očhéthi Šakówiŋ', subtitleLine: 'Oyate Makoče', line2: spec.line2 };
    }
    // Strip the explanatory territory/country subtitles while preserving native scripts (line2)
    return {
      primary: spec.primary,
      subtitleLine: undefined,
      line2: spec.line2,
    };
  }

  if (mode === 'english') {
    if (isT9) {
      return { primary: 'Nishnawbe Aski', subtitleLine: 'Treaty 9' };
    }
    if (ENGLISH_MAP_PRIMARY[spec.id]) {
      return { primary: ENGLISH_MAP_PRIMARY[spec.id] };
    }
    if (spec.action.type === 'sub' && spec.action.parentId === 'fc-13') {
      const low = spec.primary
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      if (low.includes('lakhota') || low.includes('lakota')) return { primary: 'Lakota Country' };
      if (low.includes('dakhota') || low.includes('dakota')) return { primary: 'Dakota Country' };
      if (low.includes('nakon') || low.includes('nakhota') || low.includes('nakota') || low.includes('assiniboine')) {
        return { primary: 'Nakota Country' };
      }
    }
    if (spec.action.type === 'sub' && spec.action.parentId === 'fc-14') {
      const low = `${spec.primary} ${spec.subtitleLine ?? ''}`.toLowerCase();
      if (low.includes('siksika')) return { primary: 'Siksika Country' };
      if (low.includes('kainai') || low.includes('blood')) return { primary: 'Blood Country' };
      if (low.includes('piik') || low.includes('peigan') || low.includes('pikuni')) {
        return { primary: 'Piikani Country' };
      }
    }
    if (spec.action.type === 'sub' && spec.action.parentId === 'fc-11') {
      const low = spec.primary
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      if (low.includes('bodewadmi')) return { primary: 'Potawatomi Territory' };
    }
    if (spec.action.type === 'country' || spec.action.type === 'parent') {
      const cid = spec.action.countryId;
      const c = countries.find((x) => x.id === cid);
      if (c) return { primary: deriveCountryEnglishName(c) };
    }
    return {
      primary: spec.subtitleLine ? spec.subtitleLine.replace(/\n/g, ' ') : spec.primary,
    };
  }

  // Native or Only modes
  const isNuu = spec.id === 'lbl-nuu' || (spec.action.type === 'parent' && spec.action.countryId === 'fc-38');
  if (isNuu) {
    return { primary: 'nuučaan̓uuɫ ḥaḥuułi' };
  }

  const isBlackfoot =
    spec.id === 'lbl-blackfoot' ||
    (spec.action.type === 'country' && spec.action.countryId === 'fc-14');
  if (isBlackfoot) {
    return mode === 'native'
      ? { primary: 'Kitáwahsinnoon', subtitleLine: 'ᖽᒣᖷᑊᓯᖺᐡ' }
      : { primary: 'ᖽᒣᖷᑊᓯᖺᐡ' };
  }

  if (spec.id === 'lbl-oyate') {
    return mode === 'native'
      ? { primary: 'Očhéthi Šakówiŋ', subtitleLine: 'Oyate Makoče' }
      : { primary: 'Očhéthi Šakówiŋ' };
  }

  let isDene = DENE_LABEL_IDS.has(spec.id);
  if (!isDene && (spec.action.type === 'country' || spec.action.type === 'parent')) {
    const cid = spec.action.countryId;
    isDene = isDeneCountryRecord(countries.find((x) => x.id === cid));
  }
  if (!isDene && spec.action.type === 'sub') {
    const parentId = spec.action.parentId;
    isDene = isDeneCountryRecord(countries.find((x) => x.id === parentId));
  }

  if (isDene) {
    if (mode === 'native') {
      return spec.line2
        ? { primary: spec.primary, subtitleLine: spec.line2 }
        : { primary: spec.primary };
    }
    return spec.line2 ? { primary: spec.line2 } : { primary: spec.primary };
  }

  // Haudenosaunee sub-units in Native / Only: endonym primary only (strip "(Mohawk Country)")
  if (isHaudenSub) {
    return { primary: spec.primary };
  }

  // All non-Dene countries WITH a native script / syllabics (line2): swap line2 to primary!
  if (spec.line2) {
    if (mode === 'native') {
      return {
        primary: spec.line2,
        subtitleLine: spec.primary.replace(/\n/g, ' '),
      };
    }
    return { primary: spec.line2 };
  }

  // Countries without syllabics / alternate script: keep primary endonym with no English subtitle
  return { primary: spec.primary };
}

/** Return native syllabics/script for sub-units (Cree, Inuit) when selected individually */
export function getSubNativeScript(countryId: string, subName?: string): string | undefined {
  if (!subName) return undefined;
  const low = subName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (countryId === 'fc-78') {
    if (low.includes('eeyou')) return 'ᐄᔫ ᐊᔅᒌ';
    if (low.includes('ililiw')) return 'ᐃᓕᓕᐗᔅᑭᔾ';
    if (low.includes('ininiw')) return 'ᐃᓂᓂᐗᔅᑭᔾ';
    if (low.includes('nehinaw')) return 'ᓀᐦᐃᓇᐘᐢᑭᐩ';
    if (low.includes('nihithaw')) return 'ᓃᐦᐃᖬᐗᐢᑭᐩ';
    if (low.includes('nehiyaw')) return 'ᓀᐦᐃᔭᐘᐢᑭᕀ';
    if (low.includes('nihiyaw')) return 'ᓃᐦᐃᔭᐗᐢᑭᐩ';
    if (low.includes('ithiniw')) return 'ᐄᖨᓂᐗᐢᑭᐩ';
    if (low.includes("niy'yaw") || low.includes('niyyaw')) return 'ᓀᐦᐃᔭᐤ ᐊᐢᑭᕀ';
  }
  if (countryId === 'fc-14') {
    if (low.includes('siksika')) return 'ᓱᖽᐧᖿᐟᔈᖿᐦᖾ';
    if (low.includes('kainai') || low.includes('blood')) return 'ᖿᐟᖻᐟᔈᖿᐦᖾ';
    if (low.includes('piik') || low.includes('peigan') || low.includes('pikuni')) return 'ᑯᖿᖹᔈᖿᐦᖾ';
  }
  if (countryId === 'fc-0') {
    if (low.includes('inuinnait') || low.includes('nunaput')) return 'Inuinnait Nunangat';
    if (low.includes('inuvialuit') || low.includes('nunakput')) return 'Inuvialuit Nunangat';
    if (low.includes('nunatsiavut')) return 'ᓄᓇᑦᓯᐊᕗᑦ';
    if (low.includes('nunavik')) return 'ᓄᓇᕕᒃ';
    if (low.includes('nunavut')) return 'ᓄᓇᕗᑦ';
  }
  return undefined;
}

export interface HeaderFormatInput {
  primary: string;
  script?: string;
  subtitle?: string;
  country?: CountryRecord;
  subName?: string;
  macroKey?: 'Wabanaki' | 'Denendeh';
  mode: LabelMode;
}

export interface HeaderFormatOutput {
  title: string;
  script?: string;
  subtitle?: string;
}

/** Shared formatter for Hover Tooltips, Floating Hovercards, and Article Hero titles */
export function formatDisplayByMode({
  primary,
  script,
  subtitle,
  country,
  subName,
  macroKey,
  mode,
}: HeaderFormatInput): HeaderFormatOutput {
  if (mode === 'all') {
    return { title: primary, script, subtitle };
  }

  const isCreeSub = country?.id === 'fc-78' && Boolean(subName);
  const isNitakinan =
    country?.id === 'fc-11' && Boolean(subName?.toLowerCase().includes('nitakinan'));

  if (mode === 'basic') {
    // Strip the added "East Cree Territory" / regional territory lines while preserving native scripts
    let nextSub = subtitle;
    if (isCreeSub || isNitakinan) {
      nextSub = undefined;
    } else if (
      country &&
      new Set([
        'fc-1',
        'fc-2',
        'fc-3',
        'fc-9',
        'fc-19',
        'fc-20',
        'fc-43',
        'fc-44',
        'fc-61',
        'fc-62',
        'fc-63',
        'fc-64',
        'fc-71',
        'fc-72',
      ]).has(country.id)
    ) {
      nextSub = country.nationInParens ? `(${country.nationInParens})` : undefined;
    } else if (country?.id === 'fc-43') {
      nextSub = 'Nuxalkmc';
    } else if (country?.id === 'fc-13' && !subName) {
      nextSub = 'Oyate Makoče';
    } else if (country?.id === 'fc-0' && subName?.toLowerCase().includes('nunakput')) {
      nextSub = undefined;
    }
    return { title: primary, script, subtitle: nextSub };
  }

  if (mode === 'english') {
    if (macroKey === 'Wabanaki') return { title: 'Dawnland' };
    if (macroKey === 'Denendeh') return { title: 'Denendeh' };
    if (country) {
      if (country.id === 'fc-78' && subName) {
        const pm = subName.match(/^(.+?)\s*\(([^)]+)\)$/);
        if (pm) {
          const eng = pm[2].trim();
          return {
            title: eng === 'Plains Cree' ? 'Plains Cree Territory' : `${eng} Territory`,
          };
        }
      }
      if (country.id === 'fc-0' && subName) {
        const low = subName.toLowerCase();
        if (low.includes('inuvialuit') || low.includes('nunakput')) {
          return { title: 'Inuvialuit Nunangat' };
        }
        if (low.includes('inuinnait') || low.includes('nunaput')) {
          return { title: 'Inuinnait Nunangat' };
        }
        return { title: primary };
      }
      if (country.id === 'fc-10' && subName) {
        const pm = subName.match(/^(.+?)\s*\(([^)]+)\)$/);
        if (pm) return { title: `${pm[2].trim()} Country` };
      }
      if (country.id === 'fc-11' && subName) {
        if (isNitakinan) return { title: 'Algonquia' };
        const pm = subName.match(/^(.+?)\s*\(([^)]+)\)$/);
        if (pm) return { title: `${pm[2].trim()} Territory` };
      }
      if (country.id === 'fc-13' && subName) {
        const low = subName
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
        if (low.includes('lakhota') || low.includes('lakota')) return { title: 'Lakota Country' };
        if (low.includes('dakhota') || low.includes('dakota')) return { title: 'Dakota Country' };
        if (low.includes('nakon') || low.includes('nakhota') || low.includes('nakota') || low.includes('assiniboine')) {
          return { title: 'Nakota Country' };
        }
      }
      if (country.id === 'fc-14' && subName) {
        const pm = subName.match(/^(.+?)\s*\(([^)]+)\)$/);
        if (pm) return { title: `${pm[2].trim()} Country` };
      }
      if (country.id === 'treaty-9') {
        return { title: 'Nishnawbe Aski', subtitle: 'Treaty 9' };
      }
      if (country.id === 'wendake-ehen') {
        return { title: 'Old Huronia', subtitle: 'Wendake Ęhen' };
      }
      if (!subName) {
        return { title: deriveCountryEnglishName(country) };
      }
      const pm = subName.match(/^(.+?)\s*\(([^)]+)\)$/);
      if (pm) return { title: `${pm[2].trim()} Territory` };
    }
    return { title: primary };
  }

  // Native or Only mode
  if (macroKey === 'Denendeh') {
    if (mode === 'native') {
      return { title: 'Denendeh', script: 'ᑌᓀᐣᑌᐧ' };
    }
    return { title: 'ᑌᓀᐣᑌᐧ' };
  }
  if (macroKey === 'Wabanaki') {
    return { title: 'Wabanaki' };
  }

  if (country?.id === 'fc-38' && !subName) {
    return { title: 'nuučaan̓uuɫ ḥaḥuułi' };
  }
  if (country?.id === 'fc-14' && !subName) {
    return mode === 'native'
      ? { title: 'Kitáwahsinnoon', script: 'ᖽᒣᖷᑊᓯᖺᐡ' }
      : { title: 'ᖽᒣᖷᑊᓯᖺᐡ' };
  }

  if (isDeneCountryRecord(country)) {
    const deneScript =
      script && script.trim() && script.trim() !== primary.trim() ? script.trim() : undefined;
    if (mode === 'native') {
      return deneScript ? { title: primary, script: deneScript } : { title: primary };
    }
    return deneScript ? { title: deneScript } : { title: primary };
  }

  const effectiveScript =
    script && script.trim() && script.trim() !== primary.trim() ? script.trim() : undefined;

  if (effectiveScript) {
    if (mode === 'native') {
      return {
        title: effectiveScript,
        script: primary,
      };
    }
    return { title: effectiveScript };
  }

  return { title: primary };
}

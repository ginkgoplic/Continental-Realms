import firstCountriesRaw from './firstCountriesGeo.json';
import { hasVerifiedFlag } from '../components/CountryFlag';
import type {
  CountryRecord,
  GeoPolygon,
  LanguageColorGroup,
  NewsItem,
  OfficialFlagId,
  PopulationCitation,
  ProvinceConfigMeta,
  RegionGroup,
  TreatyLink,
  TreatyStatus,
} from '../types';

interface MetaOverride {
  displayName?: string;
  syllabics?: string;
  nationInParens: string | null;
  nationName: string;
  nationPlural?: string;
  nationNativeScript?: string;
  peoples?: string[];
  nameEtymology?: string;
  secondaryGroup?: string;
  nationGroupOverride?: string;
  colorOverride?: string;
  unitRank?: 'confederacy' | 'country' | 'territory';
  subUnitRank?: 'country' | 'territory';
  macroCountry?: string;
  relatedGroup?: 'wabanaki' | 'dene' | null;
  relatedOrder?: number;
  languageGroup: LanguageColorGroup;
  secondaryLanguageGroup?: LanguageColorGroup;
  languageFamily: string;
  languagesSpoken?: string[];
  languageScript?: string;
  languageNote?: string;
  region: RegionGroup;
  overlappingProvinces: string[];
  population: number;
  treatyStatus: TreatyStatus;
  treatyNote: string;
  treatyLinks?: TreatyLink[];
  edgeBlur: 'exact' | 'light' | 'heavy';
  officialFlags?: { id: OfficialFlagId; label: string }[];
  summary?: string;
  geography?: string;
  governance?: string;
  history?: string;
  news?: NewsItem[];
  communities?: string[];
  wikiUrl?: string;
}

// Cohesive printed-atlas language-family color palettes
const FAMILY_COLORS: Record<LanguageColorGroup, string[]> = {
  // Na-Dené: muted archival sage greens, olives, and umbers
  dene: ['#5B7454', '#6E8254', '#7C7E52', '#70634D', '#62795A', '#836F53', '#52684D', '#74855D', '#66744E', '#7C6B50'],
  // Salishan: distinct salmon shades extending into magenta without hitting Algonquian dark brick/crimson reds
  salishan: [
    '#E58D7D',
    '#BF4779',
    '#DE7772',
    '#D25C8F',
    '#E89C8E',
    '#B6437D',
    '#DC7684',
    '#9C356C',
    '#E48E9C',
    '#C8507E',
    '#DF7E74',
    '#AE3E76',
    '#D86692',
    '#CE686B',
    '#9E396E',
    '#E38E82',
    '#C24A84',
    '#D7708E',
  ],
  // Algonquian: archival reds (Anishinaabe), warm terracotta/ochre (Cree/Innu/Atikamekw/Naskapi), & yellows (Wabanaki)
  algonquian: ['#BA4943', '#CB6D45', '#D8AE4E', '#C76548', '#AF4F44', '#D99457', '#BF583B'],
  // Iroquoian: muted archival plum purples
  iroquoian: ['#684E82', '#7C6298', '#584070'],
  // Wakashan: distinct coastal atlas slate-blues
  wakashan: ['#3B627E', '#5E8DAB', '#2F526B', '#6E9BBA', '#4A7594'],
  // Inuit: soapstone greys (ice-blue/white backup palette documented in defaultIndexData.ts)
  inuit: ['#8E9499', '#A2A7AC', '#7C8287'],
  // Siouan (Oyate): distinct dusty plains slate-blues
  siouan: ['#3F5D82', '#5A7CA3'],
  // Haida & Ktunaxa: charcoal & slate-greys
  'haida-ktunaxa': ['#4B4F54', '#666A70'],
  // Tsimshian (Gityup): distinct yet harmonious archival ochres & golds
  tsimshian: ['#C8A84E', '#D6BC68', '#C5AA59', '#CDB362', '#A98632', '#DFC879', '#B99741'],
  // Métis: deep archival claret red
  metis: ['#963339'],
};

const BLUR_STD_DEV: Record<'exact' | 'light' | 'heavy', number> = {
  exact: 0,
  light: 3.2,
  heavy: 8.5,
};

const OVERRIDES: Record<string, MetaOverride> = {
  'Inuit Nunangat ᐃᓄᐃᑦ ᓄᓇᖓᑦ': {
    displayName: 'Inuit Nunangat',
    syllabics: 'ᐃᓄᐃᑦ ᓄᓇᖓᑦ',
    nationInParens: null,
    nationName: 'Inuit',
    nationPlural: 'Inuit (sg. Inuk, dual Inuuk)',
    nationNativeScript: 'ᐃᓄᐃᑦ',
    peoples: ['Inuvialuit', 'Inuinnait', 'Nunavummiut', 'Nunavimmiut', 'Nunatsiavummiut', 'Kivallirmiut', 'Qikiqtani Inuit'],
    nameEtymology: 'From Inuktitut “inuit” (the people) + “nunangat” (their land, water, and ice). Explicitly encompasses terrestrial land, sea ice, and ocean.',
    macroCountry: 'Inuit Nunangat',
    languageGroup: 'inuit',
    languageFamily: 'Inuit–Yupik–Unangan',
    languagesSpoken: ['Inuktitut', 'Inuinnaqtun', 'Inuvialuktun', 'Inuttitut'],
    languageScript: 'Inuktitut syllabics (ᑖᓐᓇ ᐃᓄᒃᑎᑐᑦ) & Latin orthography',
    languageNote: 'Collectively referred to as Inuktut, forming a continuous dialect chain across the Arctic from Alaska to Kalaallit Nunaat (Greenland).',
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NU', 'NT', 'QC', 'NL'],
    population: 70545,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Governed through four modern comprehensive land-claim agreements covering roughly 35% of Canada’s landmass and over 50% of its coastline.',
    treatyLinks: [
      { name: 'James Bay and Northern Québec Agreement (Nunavik)', year: '1975', url: 'https://en.wikipedia.org/wiki/James_Bay_and_Northern_Quebec_Agreement' },
      { name: 'Inuvialuit Settlement Agreement (ISA)', year: '1984', url: 'https://en.wikipedia.org/wiki/Inuvialuit_Final_Agreement' },
      { name: 'Yukon North Slope / Inuvialuit (WMACNS)', url: 'https://wmacns.ca/yukon-north-slope/inuvialuit/' },
      { name: 'Nunavut Land Claims Agreement', year: '1993', url: 'https://en.wikipedia.org/wiki/Nunavut_Land_Claims_Agreement' },
      { name: 'Labrador Inuit Land Claims Agreement (Nunatsiavut)', year: '2005', url: 'https://en.wikipedia.org/wiki/Nunatsiavut' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'inuit', label: 'Inuit Nunangat' }],
    summary: 'Inuit Nunangat is the Arctic homeland of Inuit in Canada, uniting land, water, and seasonal sea ice across the Canadian Arctic Archipelago, mainland tundra, Hudson Bay, northern Québec, and northern Labrador.',
    geography: 'Spans Inuvialuit Nunangat (Nunakput), Nunavut, Nunavik, and Nunatsiavut — along with Inuinnait Nunangat (Nunaput), an undistinguished cultural region spanning both Inuvialuit Nunangat (Nunakput) and Nunavut’s Kitikmeot region — across tundra, deep fjords, towering Arctic cordilleras, and vital polynyas.',
    governance: 'Historically governed by kinship networks and Inuit Qaujimajatuqangit (traditional knowledge and consensus law). Today represented nationally by Inuit Tapiriit Kanatami (ITK) alongside the Inuvialuit Regional Corporation, Nunavut Tunngavik Inc. (and public Government of Nunavut), Makivvik Corporation, and the Nunatsiavut Government.',
    history: 'Thule ancestors of contemporary Inuit migrated rapidly eastward across the North American Arctic around 1000–1200 CE, adapting intricate marine hunting technologies. Following mid-20th-century forced settlements and High Arctic relocations, Inuit leaders negotiated four landmark modern treaties culminating in the creation of Nunavut on April 1, 1999.',
    news: [
      {
        date: '2024',
        headline: 'Nunavut Devolution Agreement signed with Canada',
        summary: 'Transfers responsibility for public lands, waters, and non-renewable resources from Ottawa to the Government of Nunavut — the largest land transfer in Canadian history.',
        url: 'https://en.wikipedia.org/wiki/Nunavut',
      },
      {
        date: '2022',
        headline: 'Inuit Nunangat Policy adopted federally',
        summary: 'Recognizes Inuit Nunangat as a distinct geographic, cultural, and political region across all federal departments and programs.',
        url: 'https://en.wikipedia.org/wiki/Inuit_Nunangat',
      },
    ],
    communities: ['Iqaluit', 'Kuujjuaq', 'Inuvik', 'Nain', 'Rankin Inlet', 'Cambridge Bay', 'Tuktoyaktuk'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Inuit_Nunangat',
  },

  "ᒋᑦ ᐊᔅᒋᓄᐤ St'aschinuw": {
    displayName: "St'aschinuw",
    syllabics: 'ᒋᑦ ᐊᔅᒋᓄᐤ',
    nationInParens: 'Naskapi',
    nationName: 'Naskapi',
    nationPlural: 'Naskapi (Iyuw Iyimuun)',
    nameEtymology: '“Our land” in Naskapi.',
    colorOverride: '#D99457',
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian',
    languagesSpoken: ['Naskapi (Iyuw Iyimuun)'],
    languageScript: 'Eastern Cree–Naskapi syllabics & Latin',
    languageNote: 'Closely linked to East Cree and Innu-aimun within the Cree–Montagnais–Naskapi dialect continuum.',
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['QC', 'NL'],
    population: 1600,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Signatory to the Northeastern Québec Agreement (1978).',
    treatyLinks: [
      { name: 'Northeastern Québec Agreement', year: '1978', url: 'https://en.wikipedia.org/wiki/Northeastern_Quebec_Agreement' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'naskapi', label: 'Naskapi Nation' }],
    communities: ['Kawawachikamach'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Naskapi',
  },

  'Nitassinan | Ilnu / Innu Assi ᓂᑕᔅᓯᓇᓐ': {
    displayName: 'Nitassinan',
    syllabics: 'ᓂᑕᔅᓯᓇᓐ',
    nationInParens: 'Innu/Ilnu',
    nationName: 'Innu',
    nationPlural: 'Innu (sg. Innu / Ilnu)',
    nationNativeScript: 'ᐃᓐᓄ',
    peoples: ['Mushuaunnuat', 'Sheshatshiu Innu', 'Pekuakamiulnuatsh', 'Ekuanitshit Innu', 'Uashat mak Mani-utenam'],
    nameEtymology: 'From Innu-aimun “nitassinan”, literally “our land”.',
    colorOverride: '#C76548',
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian',
    languagesSpoken: ['Innu-aimun (Montagnais)'],
    languageScript: 'Latin orthography (formerly syllabics)',
    languageNote: 'Spoken by roughly 11,000 people across eastern Québec and Labrador with strong intergenerational transmission.',
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['QC', 'NL'],
    population: 28000,
    treatyStatus: 'Unceded',
    treatyNote: 'No historic cession treaty signed; ongoing Petapan and New Dawn (Tshash Petapen) modern treaty processes.',
    treatyLinks: [
      { name: 'Innu Nation Land Rights (Nitassinan)', url: 'https://en.wikipedia.org/wiki/Nitassinan' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'innu', label: 'Innu Nation' }],
    summary: 'Nitassinan (“Our Land”) is the expansive subarctic boreal and coastal homeland of the Innu people across the Québec–Labrador peninsula, extending from the north shore of the St. Lawrence to the Atlantic coast.',
    governance: 'In Labrador, represented by the Innu Nation uniting Sheshatshiu and Natuashish; in Québec, governed by eleven autonomous Innu communities and regional tribal councils.',
    history: 'For millennia, Innu families moved seasonally between coastal summer fisheries and interior caribou hunting grounds (nutshimit). The mid-20th-century Churchill Falls hydroelectric project flooded ancestral traplines without consent, spurring decades of Innu legal and political mobilization.',
    news: [
      {
        date: '2021',
        headline: 'Muteshekau Shipu (Magpie River) granted legal personhood',
        summary: 'Innu Council of Ekuanitshit and Minganie municipality jointly recognized nine legal rights for the river — a first in Canada.',
        url: 'https://en.wikipedia.org/wiki/Magpie_River_(Quebec)',
      },
    ],
    communities: ['Sheshatshiu', 'Natuashish', 'Mashteuiatsh', 'Uashat mak Mani-utenam', 'Ekuanitshit', 'Pessamit'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nitassinan',
  },

  'Nitaskinan / Nehirowisi Aski': {
    displayName: 'Nitaskinan',
    nationInParens: 'Atikamekw',
    nationName: 'Atikamekw',
    nationPlural: 'Atikamekw Nehirowisiwok',
    nameEtymology: '“Our land” in Atikamekw; “Atikamekw” refers to lake whitefish.',
    colorOverride: '#AF4F44',
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian',
    languagesSpoken: ['Atikamekw (Nehiromowin)'],
    languageNote: 'One of the healthiest Indigenous languages in Canada, spoken fluently by nearly all community members.',
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['QC'],
    population: 8200,
    treatyStatus: 'Unceded',
    treatyNote: 'No land cession treaty signed; Atikamekw Nation Council issued a formal Declaration of Sovereignty in 2014.',
    treatyLinks: [
      { name: 'Atikamekw Sovereignty Declaration (2014)', year: '2014', url: 'https://en.wikipedia.org/wiki/Nitaskinan' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'atikamekw', label: 'Atikamekw Nation' }],
    communities: ['Manawan', 'Opitciwan', 'Wemotaci'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nitaskinan',
  },

  'Nionwentsïo': {
    displayName: 'Wendake, Nionwentsïo',
    nationInParens: 'Huron-Wendat',
    nationName: 'Huron-Wendat',
    nationPlural: 'Wendat',
    nationNativeScript: "Onyionhwentsïio'",
    nameEtymology: 'From Wendat meaning “our magnificent land”.',
    languageGroup: 'iroquoian',
    languageFamily: 'Iroquoian',
    languagesSpoken: ['Wendat (revitalization)', 'French'],
    languageNote: 'Dormant for over a century, Wendat is undergoing active community revitalization in Wendake based on historical dictionaries.',
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['QC', 'ON'],
    population: 4400,
    treatyStatus: 'Peace & Friendship',
    treatyNote: 'British–Huron Treaty of 1760 (Murray Treaty), affirmed by the Supreme Court of Canada in R. v. Sioui (1990).',
    treatyLinks: [
      { name: 'Huron–British Treaty of 1760', year: '1760', url: 'https://en.wikipedia.org/wiki/Huron%E2%80%93British_Treaty_of_1760' },
      { name: 'R. v. Sioui (Supreme Court of Canada)', year: '1990', url: 'https://en.wikipedia.org/wiki/R_v_Sioui' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'wendat', label: 'Huron-Wendat Nation' }],
    communities: ['Wendake'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Huron-Wendat_Nation',
  },

  'Wolastokuk': {
    displayName: 'Wolastokuk',
    nationInParens: 'Maliseet',
    nationName: 'Wolastoqiyik',
    nationPlural: 'Wolastoqiyik (Maliseet)',
    nameEtymology: 'From “Wolastoq” (the beautiful and bountiful river — Saint John River) + locative “-uk”.',
    macroCountry: 'Wabanaki',
    colorOverride: '#C9963B',
    relatedGroup: 'wabanaki',
    relatedOrder: 2,
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Eastern)',
    languagesSpoken: ['Wolastoqey–Passamaquoddy'],
    languageNote: 'Mutually intelligible dialect continuum with Peskotomuhkati (Passamaquoddy).',
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['NB', 'QC'],
    population: 12000,
    treatyStatus: 'Peace & Friendship',
    treatyNote: 'Peace and Friendship Treaties (1725–1779) — no surrender of land or title.',
    treatyLinks: [
      { name: 'Peace and Friendship Treaties', year: '1725–1779', url: 'https://en.wikipedia.org/wiki/Peace_and_Friendship_Treaties' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'wolastokuk', label: 'Wolastoqey Nation' }],
    news: [
      {
        date: '2024',
        headline: 'Wolastoqey Aboriginal title claim advances in New Brunswick courts',
        summary: 'Six Wolastoqey First Nations continue their landmark title action encompassing the Wolastoq watershed.',
        url: 'https://en.wikipedia.org/wiki/Wolastoqiyik',
      },
    ],
    communities: ['Sitansisk', 'Neqotkuk', 'Pilick', 'Wotstak', 'Welamukotuk', 'Madawaska'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Wolastoqiyik',
  },

  'Peskotomuhkatihkuk': {
    displayName: 'Peskotomuhkatihkuk',
    nationInParens: 'Passamaquoddy',
    nationName: 'Passamaquoddy',
    nationPlural: 'Peskotomuhkatiyik',
    nameEtymology: 'Meaning “those of the place where pollock are plentiful.”',
    macroCountry: 'Wabanaki',
    colorOverride: '#BF8A34',
    relatedGroup: 'wabanaki',
    relatedOrder: 3,
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Eastern)',
    languagesSpoken: ['Passamaquoddy–Maliseet'],
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['NB'],
    population: 3800,
    treatyStatus: 'Peace & Friendship',
    treatyNote: 'Peace and Friendship Treaties; cross-border homeland spanning the St. Croix watershed.',
    treatyLinks: [
      { name: 'Peace and Friendship Treaties', year: '1725–1779', url: 'https://en.wikipedia.org/wiki/Peace_and_Friendship_Treaties' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'passamaquoddy', label: 'Passamaquoddy (Peskotomuhkati) Nation' }],
    communities: ['Qonasqamkuk (St. Andrews)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Passamaquoddy',
  },

  'Pαnawαhpskewahki': {
    displayName: 'Pαnawαhpskewahki',
    nationInParens: 'Penobscot',
    nationName: 'Penobscot',
    nationPlural: 'Panawahpskek',
    nameEtymology: '“Where the white rocks widen out” along the Penobscot River.',
    macroCountry: 'Wabanaki',
    colorOverride: '#C7A04A',
    relatedGroup: 'wabanaki',
    relatedOrder: 4,
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Eastern)',
    languagesSpoken: ['Eastern Abenaki (Penobscot)'],
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['NB', 'QC'],
    population: 2400,
    treatyStatus: 'Peace & Friendship',
    treatyNote: 'Member of the Wabanaki Confederacy; historic Peace and Friendship covenants.',
    treatyLinks: [
      { name: 'Wabanaki Confederacy', url: 'https://en.wikipedia.org/wiki/Wabanaki_Confederacy' },
    ],
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Penobscot',
  },

  "Mi'kma'ki": {
    displayName: "Mi'kma'ki",
    nationInParens: null,
    nationName: "Mi'kmaq",
    nationPlural: "Mi'kmaq (sg. Mi'kmaw)",
    peoples: ["Unama'ki", "Eskikewa'kik", "Sipekne'katik", "Kespukwitk", "Siknikt", "Epekwitk aq Piktuk", "Gespe'gewa'gi", "Ktaqmkuk"],
    nameEtymology: 'From “níkmaq” (“my kin / my allies”); Mi’kma’ki means “the land of the Mi’kmaq.”',
    macroCountry: 'Wabanaki',
    colorOverride: '#DDB656',
    relatedGroup: 'wabanaki',
    relatedOrder: 1,
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Eastern)',
    languagesSpoken: ['Mi’kmawi’simk (Mi’kmaq)'],
    languageScript: 'Latin orthographies (Smith–Francis, Listuguj) & historic Komqwejwi’kasikl hieroglyphs',
    languageNote: 'Historically written using Komqwejwi’kasikl (Mi’kmaw hieroglyphic writing), one of the earliest recorded scripts north of Mexico.',
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['NS', 'PE', 'NB', 'QC', 'NL'],
    population: 68000,
    treatyStatus: 'Peace & Friendship',
    treatyNote: 'Covenant Chain of Peace and Friendship Treaties (1725–1779) affirming coexistence without land surrender.',
    treatyLinks: [
      { name: 'Peace and Friendship Treaties', year: '1725–1779', url: 'https://en.wikipedia.org/wiki/Peace_and_Friendship_Treaties' },
      { name: 'R. v. Marshall (Moderate Livelihood)', year: '1999', url: 'https://en.wikipedia.org/wiki/R_v_Marshall' },
      { name: 'Mi’kmaq Concordat (1610)', year: '1610', url: 'https://en.wikipedia.org/wiki/Mi%27kmaq' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'mikmaq', label: "Mi'kma'ki Grand Council" }],
    summary: 'Mi’kma’ki is the ancestral maritime homeland of the Mi’kmaq Nation, organized into seven traditional districts plus Ktaqmkuk (Newfoundland), forming the eastern anchor of the Wabanaki Confederacy.',
    geography: 'Coastal bays, tidal estuaries, Acadian forests, and islands stretching from the Gaspé Peninsula through Nova Scotia, PEI, New Brunswick, and Newfoundland.',
    governance: 'Guided historically and spiritually by the Santé Mawiómi (Mi’kmaq Grand Council) representing each district through consensus and Netukulimk (ecological stewardship), alongside 29 modern Mi’kmaq First Nations.',
    history: 'As one of the first Indigenous nations on Turtle Island to engage European fishers and the French and British Crowns, the Mi’kmaq forged a series of Peace and Friendship Treaties between 1725 and 1779. None of these treaties ceded land. In 1999, the Supreme Court of Canada affirmed the treaty right to fish for a “moderate livelihood.”',
    news: [
      {
        date: '2023–2024',
        headline: 'Mi’kmaq rights-based lobster fisheries & self-governance expansion',
        summary: 'Multiple Mi’kmaq nations continue exercising community-managed moderate livelihood fisheries guided by Netukulimk sustainability standards.',
        url: 'https://en.wikipedia.org/wiki/2020_Mi%27kmaq_lobster_dispute',
      },
    ],
    communities: ['Eskasoni', 'Membertou', 'Sipekne’katik', 'Listuguj', 'Elsipogtog', 'Millbrook', 'Miawpukek'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Mi%27kma%27ki',
  },

  "N'dakina": {
    displayName: "N'dakina",
    nationInParens: 'Abenaki',
    nationName: 'Abenaki',
    nationPlural: 'W8banakiak (Abenaki)',
    nameEtymology: 'From W8banakiak meaning “people of the dawnland”; N’dakina means “our land.”',
    macroCountry: 'Wabanaki',
    colorOverride: '#E4C873',
    relatedGroup: 'wabanaki',
    relatedOrder: 5,
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Eastern)',
    languagesSpoken: ['Western Abenaki (Aln8ba8dwaw8gan)'],
    region: 'Atlantic & St. Lawrence',
    overlappingProvinces: ['QC'],
    population: 6200,
    treatyStatus: 'Peace & Friendship',
    treatyNote: 'Member of the Wabanaki Confederacy; unceded southern Québec watershed lands.',
    treatyLinks: [
      { name: 'Wabanaki Confederacy', url: 'https://en.wikipedia.org/wiki/Wabanaki_Confederacy' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'abenaki', label: 'Abenaki (W8banaki) Nation' }],
    communities: ['Odanak', 'Wôlinak'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Abenaki',
  },

  'Haudenosauneega': {
    displayName: 'Iroquoia',
    nationInParens: null,
    nationName: 'Haudenosaunee',
    nationPlural: 'Haudenosaunee (Six Nations)',
    nationNativeScript: 'Haudenosauneega',
    peoples: ['Kanien’kehá:ka (Mohawk)', 'Onyota’a:ka (Oneida)', 'Onöñda’gega’ (Onondaga)', 'Gayogo̱hó:nǫ’ (Cayuga)', 'Onöndowa’ga:’ (Seneca)', 'Ska:rù:rę’ (Tuscarora)'],
    nameEtymology: 'Literally “People of the Longhouse” — a metaphor for the Six Nations dwelling together in peace from the Hudson River to Lake Erie.',
    macroCountry: 'Haudenosauneega',
    languageGroup: 'iroquoian',
    languageFamily: 'Iroquoian (Northern)',
    languagesSpoken: ['Kanien’kéha', 'Oneida', 'Onondaga', 'Cayuga', 'Seneca', 'Tuscarora'],
    languageNote: 'Polysynthetic Northern Iroquoian languages spoken across Ontario, Québec, and New York State.',
    region: 'Great Lakes & Shield',
    overlappingProvinces: ['ON', 'QC'],
    population: 125000,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Governed under the Two Row Wampum (1613), Silver Covenant Chain, Dish With One Spoon, and the Haldimand Proclamation (1784).',
    treatyLinks: [
      { name: 'Two Row Wampum Treaty', year: '1613', url: 'https://en.wikipedia.org/wiki/Two_Row_Wampum_Treaty' },
      { name: 'Haldimand Proclamation', year: '1784', url: 'https://en.wikipedia.org/wiki/Haldimand_Proclamation' },
      { name: 'Dish With One Spoon', url: 'https://en.wikipedia.org/wiki/Dish_With_One_Spoon' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'haudenosaunee', label: 'Haudenosaunee Confederacy' }],
    summary: 'Haudenosauneega is the homeland of the Six Nations Confederacy, united under the Kaianere’kó:wa (Great Law of Peace) — one of the world’s oldest continuous participatory democracies.',
    governance: 'A matrilineal confederacy in which Clan Mothers nominate, counsel, and hold accountable the 50 Royaner (Confederacy Chiefs) sitting in the Grand Council. Parallel elected band councils also exist under Canada’s Indian Act.',
    history: 'Founded along the lower Great Lakes prior to European contact, the Confederacy brought the Five Nations (later Six with the Tuscarora in 1722) into lasting peace. Its diplomatic treaties shaped the Covenant Chain with the British Crown and inspired early North American federalist thought.',
    news: [
      {
        date: '2024',
        headline: 'Grand River Haldimand Tract litigation continues',
        summary: 'Six Nations continues seeking full accounting and resolution for 1784 Haldimand Tract lands along the Grand River in southern Ontario.',
        url: 'https://en.wikipedia.org/wiki/Haldimand_Proclamation',
      },
    ],
    communities: ['Six Nations of the Grand River', 'Kahnawà:ke', 'Akwesasne', 'Kanesatake', 'Tyendinaga', 'Oneida of the Thames'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Iroquois',
  },

  'Anishinaabewaki ᐊᓂᔑᓈᐯᐗᑭ': {
    displayName: 'Anishinaabewaki',
    syllabics: 'ᐊᓂᔑᓈᐯᐗᑭ',
    // User explicitly noted: Anishinaabewaki has Anishinaabe enough in the name!
    nationInParens: null,
    nationName: 'Anishinaabeg',
    nationPlural: 'Anishinaabeg (sg. Anishinaabe)',
    nationNativeScript: 'ᐊᓂᔑᓈᐯᒃ',
    peoples: ['Ojibwe (Chippewa)', 'Odawa (Ottawa)', 'Potawatomi', 'Algonquin (Omàmiwinini)', 'Mississauga', 'Nipissing', 'Saulteaux (Nakawē)', 'Oji-Cree (Anishinini)'],
    nameEtymology: 'From “Anishinaabe” (original/good/spontaneous beings) + “-waki” (land/earth).',
    macroCountry: 'Anishinaabewaki',
    colorOverride: '#BA4943',
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Central)',
    languagesSpoken: ['Anishinaabemowin (Ojibwe)', 'Oji-Cree (Anishininiimowin)', 'Algonquin', 'Odawa', 'Potawatomi'],
    languageScript: 'Double-vowel Latin orthography & Canadian Aboriginal syllabics (ᐊᓂᔑᓈᐯᒧᐎᓐ)',
    languageNote: 'Spoken from western Québec across the Great Lakes to Saskatchewan, representing one of the largest Indigenous language clusters in North America.',
    region: 'Great Lakes & Shield',
    overlappingProvinces: ['ON', 'QC', 'MB', 'SK'],
    population: 240000,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Includes Treaty of Niagara (1764), Robinson Treaties (1850), Treaties 1, 2, 3, 5, 9, and Williams Treaties (1923); Algonquin territory in the Ottawa Valley remains unceded.',
    treatyLinks: [
      { name: 'Treaty of Niagara', year: '1764', url: 'https://en.wikipedia.org/wiki/Treaty_of_Niagara' },
      { name: 'Robinson Treaties', year: '1850', url: 'https://en.wikipedia.org/wiki/Robinson_Treaties' },
      { name: 'Williams Treaties', year: '1923', url: 'https://en.wikipedia.org/wiki/Williams_Treaties' },
      { name: 'Treaty 3', year: '1873', url: 'https://en.wikipedia.org/wiki/Treaty_3' },
      { name: 'Nitakinan / Anicinàbe Aki (UQAT Territorial Recognition)', url: 'https://www.uqat.ca/reconnaissance-territoriale/' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'anishinaabe', label: 'Anishinabek Nation' }],
    summary: 'Anishinaabewaki spans the freshwater inland seas of the Great Lakes, the Ottawa River valley (Nitakinan, also officially called Anicinàbe Aki), and the Precambrian boreal shield — home to the Ojibwe, Odawa, Potawatomi, Algonquin, Mississauga, Saulteaux, and Oji-Cree peoples.',
    governance: 'Rooted in the doodem (clan) governance system and the Council of Three Fires (Ojibwe, Odawa, Potawatomi), guided by the Seven Grandfather Teachings.',
    history: 'Oral history of the Seven Fires Prophecy recounts the Anishinaabeg migration westward from the Atlantic coast along the St. Lawrence to the place “where food grows on water” (manoomin / wild rice). In 1764, over 2,000 chiefs met at Niagara to formalize the Royal Proclamation via wampum belts.',
    news: [
      {
        date: '2024',
        headline: 'Historic $10B Robinson-Huron Treaty annuities settlement',
        summary: 'Twenty-one Anishinaabe First Nations finalized a landmark settlement over 150 years of unaugmented treaty annuities, reaffirmed by the Supreme Court of Canada in Restoule.',
        url: 'https://en.wikipedia.org/wiki/Robinson_Treaties',
      },
    ],
    communities: ['Wiikwemkoong', 'Kitigan Zibi', 'Garden River', 'Walpole Island', 'Curve Lake', 'Sagkeeng', 'Lac Seul'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Anishinaabe',
  },

  'Mitchif Piyii': {
    displayName: 'Mitchif Piyii',
    nationInParens: 'Métis',
    nationName: 'Métis Nation',
    nationPlural: 'Métis / Otipemisiwak',
    nameEtymology: '“Mitchif Piyii” in Michif means “Métis Country”; in Cree, Otipemisiwak means “the people who own themselves.”',
    macroCountry: 'Mitchif Piyii',
    languageGroup: 'metis',
    languageFamily: 'Mixed Language (Algonquian–Romance)',
    languagesSpoken: ['Michif', 'Bungi', 'Cree', 'French', 'English'],
    languageNote: 'Michif uniquely fuses Plains Cree verb morphology with French noun phrases, regarded by linguists as a classic example of a true mixed language.',
    region: 'Plains & Prairies',
    overlappingProvinces: ['MB', 'SK', 'AB', 'ON', 'BC', 'NT'],
    population: 624220,
    treatyStatus: 'Mixed / Overlapping',
    treatyNote: 'Manitoba Act (1870), Supreme Court ruling in Manitoba Metis Federation v. Canada (2013), and modern self-government agreements.',
    treatyLinks: [
      { name: 'Manitoba Act', year: '1870', url: 'https://en.wikipedia.org/wiki/Manitoba_Act' },
      { name: 'Manitoba Metis Federation v. Canada', year: '2013', url: 'https://en.wikipedia.org/wiki/Manitoba_Metis_Federation_Inc_v_Canada_(AG)' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'metis', label: 'Métis Nation' }],
    summary: 'Mitchif Piyii is the historic homeland of the Métis Nation, forged across the river corridors and plains of the Northwest from kinship between Indigenous women and European fur traders.',
    governance: 'Historically governed by the Laws of the Buffalo Hunt and provisional legislatures led by Louis Riel. Today governed through democratic provincial Métis governments (MMF, MN–S, Otipemisiwak Métis Government, MNBC, MNO).',
    history: 'Following the 1816 Battle of Seven Oaks and the 1869–70 Red River Resistance, the Métis negotiated Manitoba’s entry into Confederation. Unfulfilled land promises under the Manitoba Act later sparked the 1885 Northwest Resistance at Batoche.',
    news: [
      {
        date: '2024',
        headline: 'Red River Métis self-government treaty signed',
        summary: 'The Manitoba Métis Federation and Canada signed a landmark treaty recognizing Red River Métis self-government.',
        url: 'https://en.wikipedia.org/wiki/Manitoba_M%C3%A9tis_Federation',
      },
    ],
    communities: ['Red River / Winnipeg', 'Batoche', 'St. Albert', 'Lac Ste. Anne', 'Île-à-la-Crosse', 'Duck Lake'],
    wikiUrl: 'https://en.wikipedia.org/wiki/M%C3%A9tis_in_Canada',
  },

  'Oyate Makoče': {
    displayName: 'Oyate Makoče',
    syllabics: 'Očhéthi Šakówiŋ',
    nationInParens: 'Dakȟóta, Lakȟóta & Nakhóta',
    nationName: 'Oceti Sakowin',
    nationPlural: 'Dakȟóta, Lakȟóta, Nakhóta',
    nationNativeScript: 'Očhéthi Šakówiŋ',
    peoples: ['Dakȟóta', 'Lakȟóta', 'Nakhóta'],
    nameEtymology: '“Land of the People / Nation” in Dakota/Lakota; Očhéthi Šakówiŋ means “Seven Council Fires.”',
    macroCountry: 'Oyate Makoče',
    subUnitRank: 'country',
    languageGroup: 'siouan',
    languageFamily: 'Siouan (Western)',
    languagesSpoken: ['Dakota', 'Lakota', 'Nakoda'],
    region: 'Plains & Prairies',
    overlappingProvinces: ['MB', 'SK'],
    population: 22000,
    treatyStatus: 'Unceded',
    treatyNote: 'Historic military alliance covenants with the British Crown; recognized Aboriginal status without numbered-treaty cession in Canada.',
    treatyLinks: [
      { name: 'Dakota & Lakota Nations in Canada', url: 'https://en.wikipedia.org/wiki/Sioux' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'oyate', label: 'Oyate Makoče (Pine Ridge Flag)' }],
    communities: ['Sioux Valley', 'Whitecap Dakota', 'Standing Buffalo', 'Wood Mountain'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Sioux',
  },

  'Nitawahsin-nanni ᖹᒣᖷᑊᓱᐡ ᖻᐡᖹ': {
    displayName: 'Kitáwahsinnoon',
    syllabics: 'ᖽᒣᖷᑊᓯᖺᐡ',
    nationInParens: 'Blackfoot',
    nationName: 'Niitsitapi (Blackfoot)',
    nationPlural: 'Niitsitapi (sg. Niitsitapi)',
    nationNativeScript: 'ᖽᒣᖷᑊᓯᖺᐡ',
    peoples: ['Siksikaissksahko (Siksika)', 'Kainaisksahko (Kainai / Blood)', 'Piikanisskahko (Piikani)'],
    nameEtymology: '“Our Land” in Blackfoot (also rendered Nitawahsin-nanni); Niitsitapi means “the real people.”',
    macroCountry: 'Blackfoot Country',
    colorOverride: '#9E3C4E',
    unitRank: 'territory',
    subUnitRank: 'territory',
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Plains)',
    languagesSpoken: ['Siksiká (Blackfoot)'],
    languageScript: 'Blackfoot syllabics (ᖾᖳᖿ) & Latin orthography',
    languageNote: 'One of the most phonologically and grammatically divergent members of the Algonquian family.',
    region: 'Plains & Prairies',
    overlappingProvinces: ['AB', 'SK'],
    population: 45000,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Signatory to Treaty 7 (1877) at Blackfoot Crossing, understood as a peace and sharing pact.',
    treatyLinks: [
      { name: 'Treaty 7', year: '1877', url: 'https://en.wikipedia.org/wiki/Treaty_7' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'blackfoot', label: 'Blackfoot Confederacy' }],
    summary: 'Kitáwahsinnoon (“Our Land,” also known as Nitawahsin-nanni) stretches across the shortgrass prairies and eastern foothills of the Rocky Mountains — the ancestral homeland of the Siksika, Kainai, and Piikani nations, historically allied with the Tsuut’ina.',
    communities: ['Siksika', 'Kainai (Blood)', 'Piikani'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Blackfoot_Confederacy',
  },

  'Tsúùtʼínà Nìsk’ā': {
    displayName: 'Tsúùtʼínà Nìsk’\u0101',
    nationInParens: null,
    nationName: 'Tsuut’ina',
    nationPlural: 'Tsuut’ina',
    nameEtymology: 'Meaning “a great number of people / earth people” in Tsuut’ina. Linguistically Dene and historically confederated with the Blackfoot Confederacy.',
    macroCountry: 'Denendeh',
    secondaryGroup: 'Blackfoot Country',
    unitRank: 'country',
    relatedGroup: 'dene',
    relatedOrder: 18,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Tsuut’ina (Sarcee)'],
    region: 'Plains & Prairies',
    overlappingProvinces: ['AB'],
    population: 2600,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaty 7 (1877) signatory closely allied with the Blackfoot Confederacy.',
    treatyLinks: [{ name: 'Treaty 7', year: '1877', url: 'https://en.wikipedia.org/wiki/Treaty_7' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'tsuutina', label: 'Tsuut’ina Nation' }],
    communities: ['Tsuut’ina Nation'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tsuut%27ina_Nation',
  },

  'Ĩyãħé mąkóce': {
    displayName: 'Ĩyãħé Nakón Mąkóce',
    nationInParens: 'Stoney Nakoda',
    nationName: 'Stoney Nakoda',
    nationPlural: 'Îyârhe Nakoda',
    peoples: ['Bearspaw', 'Chiniki', 'Goodstoney'],
    nameEtymology: '“People of the Mountains” + “mąkóce” (land/country).',
    languageGroup: 'siouan',
    languageFamily: 'Siouan (Western)',
    languagesSpoken: ['Stoney (Nakoda)'],
    region: 'Plains & Prairies',
    overlappingProvinces: ['AB', 'BC'],
    population: 5800,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaty 7 (1877) signatory along the eastern slopes of the Rockies.',
    treatyLinks: [{ name: 'Treaty 7', year: '1877', url: 'https://en.wikipedia.org/wiki/Treaty_7' }],
    edgeBlur: 'heavy',
    officialFlags: [{ id: 'stoney', label: 'Stoney Nakoda Nations' }],
    communities: ['Mînî Thnî (Morley)', 'Bighorn', 'Eden Valley'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Stoney_Nakoda_Nation',
  },

  'Ktunaxa ɁamakɁis': {
    displayName: 'Ktunaxa ɁamakɁis',
    nationInParens: null,
    nationName: 'Ktunaxa',
    nationPlural: 'Ktunaxa',
    nameEtymology: '“Land of the Ktunaxa.”',
    languageGroup: 'haida-ktunaxa',
    languageFamily: 'Language Isolate',
    languagesSpoken: ['Ktunaxa (Kutenai)'],
    languageNote: 'A true language isolate unrelated to any other known language family on Earth.',
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC', 'AB'],
    population: 2100,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Rocky Mountain trench and Columbia Basin homeland.',
    treatyLinks: [{ name: 'Ktunaxa Nation v. BC', year: '2017', url: 'https://en.wikipedia.org/wiki/Ktunaxa_Nation_v_British_Columbia' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'ktunaxa', label: 'Ktunaxa Nation' }],
    communities: ['ʔaq̓am', 'ʔakisq̓nuk', 'Yaqan Nuʔkiy', 'Yaq̓it ʔa·knuqⱡi’it'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Kutenai',
  },

  'sngaytskstx tum-ula7xw': {
    displayName: 'sngaytskstx tum-ula7xw',
    nationInParens: 'Sinixt',
    nationName: 'Sinixt',
    nationPlural: 'Sinixt (Arrow Lakes)',
    nameEtymology: 'From Nsyilxcən referring to the bull trout / speckled trout people and their land.',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Interior)',
    languagesSpoken: ['Sən̓aʔqʷ / Nsyilxcən'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 3200,
    treatyStatus: 'Unceded',
    treatyNote: 'Affirmed as Aboriginal people of Canada in R. v. Desautel (2021).',
    treatyLinks: [{ name: 'R. v. Desautel', year: '2021', url: 'https://en.wikipedia.org/wiki/R_v_Desautel' }],
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sinixt',
  },

  'syilx itmxʷu̓laxʷtət': {
    displayName: 'syilx itmxʷu̓laxʷtət',
    nationInParens: 'Okanagan',
    nationName: 'Syilx (Okanagan)',
    nationPlural: 'Syilx',
    nameEtymology: 'Syilx denotes a braided rope of many strands bound into unity; tmxʷulaxʷ means the living earth.',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Interior)',
    languagesSpoken: ['Nsyilxcən'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 6800,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Okanagan and Similkameen valleys.',
    edgeBlur: 'light',
    officialFlags: [{ id: 'syilx', label: 'Okanagan Nation Alliance (Syilx)' }],
    communities: ['Westbank', 'Penticton', 'Osoyoos', 'Okanagan Indian Band'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Okanagan_people',
  },

  'Secwepemcúl̓ecw': {
    displayName: 'Secwepemcúl̓ecw',
    nationInParens: 'Shuswap',
    nationName: 'Secwépemc',
    nationPlural: 'Secwépemc (Shuswap)',
    nameEtymology: 'Meaning “the spread-out people” + “-úl’ecw” (land/earth).',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Interior)',
    languagesSpoken: ['Secwepemctsín'],
    languageNote: 'Northern Interior Salish language with Eastern and Western dialects.',
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 16000,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded interior plateau homeland; memorialized in the 1910 Sir Wilfrid Laurier Memorial.',
    treatyLinks: [
      { name: 'Laurier Memorial (1910)', year: '1910', url: 'https://en.wikipedia.org/wiki/Secw%C3%A9pemc' },
    ],
    edgeBlur: 'light',
    officialFlags: [{ id: 'secwepemc', label: 'Secwépemc Nation' }],
    communities: ['Tk’emlúps te Secwépemc', 'Skeetchestn', 'Splatsin', 'Williams Lake', 'Simpcw', 'Adams Lake'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Secw%C3%A9pemc',
  },

  // User fix: Thompson -> Nlaka'pamux
  'Nłeʔkepmx Tmxʷulaxʷ': {
    displayName: 'Nłeʔkepmx Tmxʷulaxʷ',
    nationInParens: "Nlaka'pamux",
    nationName: "Nlaka'pamux",
    nationPlural: "Nlaka'pamux",
    nameEtymology: 'Autonym referring to the people of the Fraser & Thompson canyon lands.',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Interior)',
    languagesSpoken: ['Nłeʔkepmxcín'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 7500,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded territory; co-signatory to the 1910 Laurier Memorial.',
    edgeBlur: 'light',
    communities: ['Lytton', 'Coldwater', 'Nicomen', 'Ashcroft', 'Boston Bar'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nlaka%27pamux',
  },

  'St̓át̓imc Tmícw': {
    displayName: 'St̓át̓imcúl̓ecw',
    nationInParens: 'Lillooet',
    nationName: 'St’át’imc',
    nationPlural: 'St’át’imc',
    nameEtymology: '“People of Sat’” (Lillooet) + “tmícw” (land).',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Interior)',
    languagesSpoken: ['St’át’imcets'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 6400,
    treatyStatus: 'Unceded',
    treatyNote: '1911 Declaration of the Lillooet Tribe asserting unextinguished sovereignty.',
    treatyLinks: [{ name: 'Declaration of the Lillooet Tribe', year: '1911', url: 'https://en.wikipedia.org/wiki/St%27at%27imc' }],
    edgeBlur: 'light',
    communities: ['Lil’wat', 'T’it’q’et', 'Xaxli’p', 'N’Quatqua', 'Ts’kw’aylaxw'],
    wikiUrl: 'https://en.wikipedia.org/wiki/St%27at%27imc',
  },

  // West Coast countries — ALL exact borders (edgeBlur: 'exact')
  'Xwémalhkwu Giji': {
    displayName: 'Xwémalhkwu Giji',
    nationInParens: 'Homalco',
    nationName: 'Homalco',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['ʔayʔaǰuθəm'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 520,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Bute Inlet and Discovery Islands territory.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Homalco',
  },
  'ƛohos giǰi': {
    displayName: 'ƛohos giǰi',
    nationInParens: 'Klahoose',
    nationName: 'Klahoose',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['ʔayʔaǰuθəm'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 480,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Toba Inlet and Cortes Island coastal territory.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'klahoose', label: 'Klahoose First Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Klahoose_First_Nation',
  },
  'ɬaʔamɩn gɩǰɛ': {
    displayName: 'ɬaʔamɩn gɩǰɛ',
    nationInParens: 'Tla’amin',
    nationName: 'Tla’amin',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['ʔayʔaǰuθəm'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 1200,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Tla’amin Nation Final Agreement (2016).',
    treatyLinks: [{ name: 'Tla’amin Nation Final Agreement', year: '2016', url: 'https://en.wikipedia.org/wiki/Tla%27amin_Nation' }],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'tlaamin', label: 'Tla’amin Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tla%27amin_Nation',
  },
  // User fix: Comox should be underneath K'ómoks!
  "K'ómoks gɩǰɛ": {
    displayName: "K'ómoks gɩǰɛ",
    nationInParens: 'Comox',
    nationName: 'K’ómoks (Comox)',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['ʔayʔaǰuθəm (Island Comox)', 'Liq̓wala'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 380,
    treatyStatus: 'Unceded',
    treatyNote: 'East Vancouver Island coastal estuary; modern treaty in final stages.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/K%27%C3%B3moks_First_Nation',
  },
  'shíshálh swíya': {
    displayName: 'shíshálh swíya',
    nationInParens: 'Sechelt',
    nationName: 'shíshálh (Sechelt)',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['shashishalhem'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 1500,
    treatyStatus: 'Unceded',
    treatyNote: 'Self-government legislation (1986) & Foundation Agreement with BC.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sh%C3%ADsh%C3%A1lh_Nation',
  },
  'Sḵwx̱wú7meshulh Temíx̱w': {
    displayName: 'Sḵwx̱wú7meshulh Temíx̱w',
    nationInParens: 'Squamish',
    nationName: 'Squamish',
    nationPlural: 'Sḵwx̱wú7mesh Úxwumixw',
    nameEtymology: '“People of the Sacred Water” / “Mother of the Wind” + “temíx̱w” (land).',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['Sḵwx̱wú7mesh sníchim'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 4300,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded homeland encompassing Howe Sound, Burrard Inlet, and Sen̓áḵw.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'squamish', label: 'Squamish Nation' }],
    news: [
      {
        date: '2024',
        headline: 'Sen̓áḵw housing development advances in Vancouver',
        summary: 'The Squamish Nation’s 6,000-home net-zero development at Sen̓áḵw represents the largest First Nations economic development project in Canadian history.',
        url: 'https://en.wikipedia.org/wiki/Sen%CC%93%C3%A1%E1%B8%B5w',
      },
    ],
    communities: ['North Vancouver', 'Squamish Valley', 'Sen̓áḵw', 'Gibsons'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Squamish_Nation',
  },
  "S'aa'lh Tumuhw": {
    displayName: "S'aa'lh Tumuhw",
    nationInParens: 'Territories of Hul’q’umi’num’-speaking Nations',
    nationName: 'Hul’q’umi’num’-speaking Nations',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['Hul’q’umi’num’'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 8600,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded southeast Vancouver Island and Gulf Islands territories.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Halkomelem',
  },
  // User fix: Musqueam & Tsleil-Waututh -> Territories of hən̓q̓əmin̓əm̓-speaking Nations
  'si:ɁemaɁɬ təməxʷ': {
    displayName: 'si:ɁemaɁɬ təməxʷ',
    nationInParens: 'Territories of hən̓q̓əmin̓əm̓-speaking Nations',
    nationName: 'hən̓q̓əmin̓əm̓-speaking Nations',
    peoples: ['xʷməθkʷəy̓əm (Musqueam)', 'səlilwətaɬ (Tsleil-Waututh)', 'qʼʷa:n̓ƛʼən̓ (Kwantlen)', 'q̓íc̓əy̓ (Katzie)', 'sc̓əwaθenaɁɬ təməxʷ (Tsawwassen)'],
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['hən̓q̓əmin̓əm̓ (Downriver Halkomelem)'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 4500,
    treatyStatus: 'Unceded',
    treatyNote: 'Primarily unceded Fraser River delta and Burrard Inlet homelands; Tsawwassen signed a modern treaty in 2009.',
    treatyLinks: [{ name: 'Tsawwassen First Nation Final Agreement', year: '2009', url: 'https://en.wikipedia.org/wiki/Tsawwassen_First_Nation' }],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'musqueam', label: 'xʷməθkʷəy̓əm (Musqueam)' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Musqueam_Indian_Band',
  },
  "S'olh Téméxw": {
    displayName: "S'olh Téméxw",
    nationInParens: 'Stó:lō',
    nationName: 'Stó:lō',
    nameEtymology: '“Our World / Our Land” in Halq’eméylem; “Stó:lō” means “river / people of the river.”',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast)',
    languagesSpoken: ['Halq’eméylem (Upriver Halkomelem)'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 8200,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded lower Fraser River watershed shared across 24 Stó:lō communities.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/St%C3%B3:l%C5%8D',
  },
  'TEṈEW̱s TŦE SEMYOME': {
    displayName: 'TEṈEW̱s TŦE SEMYOME',
    nationInParens: 'Semiahmoo',
    nationName: 'Semiahmoo',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast / Straits)',
    languagesSpoken: ['SENĆOŦEN / Northern Straits Salish'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 120,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Boundary Bay and Semiahmoo Bay coastal territory.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'semiahmoo', label: 'Semiahmoo First Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Semiahmoo_First_Nation',
  },
  'ÁLEṈENEȻ TŦE W̱SÁNEĆ': {
    displayName: 'ÁLEṈENEȻ TŦE W̱SÁNEĆ',
    nationInParens: 'Saanich',
    nationName: 'W̱SÁNEĆ (Saanich)',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast / Straits)',
    languagesSpoken: ['SENĆOŦEN'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 3500,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Douglas Treaties (1852).',
    treatyLinks: [{ name: 'Douglas Treaties', year: '1850–1854', url: 'https://en.wikipedia.org/wiki/Douglas_Treaties' }],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'wsanec', label: 'W̱SÁNEĆ Leadership Council' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Saanich_people',
  },
  'lək̓ʷəŋən təŋəxʷ': {
    displayName: 'lək̓ʷəŋən təŋəxʷ',
    nationInParens: 'Songhees & Esquimalt',
    nationName: 'Songhees & Esquimalt',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast / Straits)',
    languagesSpoken: ['lək̓ʷəŋiʔnəŋ (Lekwungen)'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 1100,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Douglas Treaties (1850).',
    treatyLinks: [{ name: 'Douglas Treaties', year: '1850–1854', url: 'https://en.wikipedia.org/wiki/Douglas_Treaties' }],
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Songhees',
  },
  'T’Sou-ke Tung’exʷ': {
    displayName: 'T’Sou-ke Tung’exʷ',
    nationInParens: null,
    nationName: 'T’Sou-ke',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Coast / Straits)',
    languagesSpoken: ['Northern Straits Salish (T’Sou-ke)'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 280,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Douglas Treaty (1850).',
    treatyLinks: [{ name: 'Douglas Treaties', year: '1850–1854', url: 'https://en.wikipedia.org/wiki/Douglas_Treaties' }],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'tsouke', label: 'T’Sou-ke Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/T%27Sou-ke_Nation',
  },
  'p̓ačidaqiic̓aq disib̓aʔk': {
    displayName: 'p̓ačidaqiic̓aq disib̓aʔk',
    nationInParens: 'Pacheedaht',
    nationName: 'Pacheedaht',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Southern)',
    languagesSpoken: ['Diitiidʔaaʔtx̣'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 310,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded southwest Vancouver Island rainforest and coast.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Pacheedaht_First_Nation',
  },
  'ditidaqiic̓aq disib̓aʔk': {
    displayName: 'ditidaqiic̓aq disib̓aʔk',
    nationInParens: 'Ditidaht',
    nationName: 'Ditidaht',
    nationGroupOverride: 'Nuu-chah-nulth-aht',
    macroCountry: 'ditidaqiic̓aq disib̓aʔk',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Southern)',
    languagesSpoken: ['Diitiidʔaaʔtx̣'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 820,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Nitinaht Lake and west coast territory. Ditidaht are a Nuu-chah-nulth nation whose country stands independent of Nuu-chah-nulth Hahoulthee.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Ditidaht_First_Nation',
  },
  'Nuu-chah-nulth Hahoulthee': {
    displayName: 'Nuu-chah-nulth Hahoulthee',
    nationInParens: null,
    nationName: 'Nuu-chah-nulth',
    nationNativeScript: 'nuučaan̓uuɫ ḥaḥuułi',
    nationGroupOverride: 'Nuu-chah-nulth-aht',
    nameEtymology: '“All along the mountains and sea”; ḥaḥuułi means hereditary chiefly territory.',
    macroCountry: 'Nuu-chah-nulth Hahoulthee',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Southern)',
    languagesSpoken: ['Nuu-chah-nulth (Nuučaan̓uł)'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 10500,
    treatyStatus: 'Mixed / Overlapping',
    treatyNote: 'Five Maa-nulth Nations signed a modern treaty (2011); nine remain unceded.',
    treatyLinks: [{ name: 'Maa-nulth First Nations Final Agreement', year: '2011', url: 'https://en.wikipedia.org/wiki/Maa-nulth_First_Nations' }],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'nuuchahnulth', label: 'Nuu-chah-nulth' }],
    communities: ['Tla-o-qui-aht', 'Ahousaht', 'Huu-ay-aht', 'Yuułuʔiłʔatḥ', 'Mowachaht/Muchalaht', 'Tseshaht'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nuu-chah-nulth',
  },
  "Kwakwa̱ka̱'wakw A̱wi'nakola": {
    displayName: "Kwakwa̱ka̱'wakw A̱wi'nakola",
    nationInParens: null,
    nationName: 'Kwakwa̱ka̱’wakw',
    nameEtymology: '“Those who speak Kwak̓wala” + “a̱wi’nakola” (being one with the land, sea, and sky).',
    macroCountry: "Kwakwa̱ka̱'wakw A̱wi'nakola",
    colorOverride: '#5B8AA8',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Northern)',
    languagesSpoken: ['Kwak̓wala'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 9200,
    treatyStatus: 'Unceded',
    treatyNote: 'Northern Vancouver Island and adjacent mainland inlets.',
    edgeBlur: 'exact',
    communities: ['Alert Bay (’Yalis)', 'Port Hardy', 'Kingcome Inlet', 'Campbell River'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Kwakwaka%27wakw',
  },
  'liǧʷiłdaʔx̌ʷ ʔəwin̓akola': {
    displayName: 'liǧʷiłdaʔx̌ʷ ʔəwin̓akola',
    nationInParens: 'Ligwilda’xw',
    nationName: 'Ligwilda’xw',
    macroCountry: "Kwakwa̱ka̱'wakw A̱wi'nakola",
    relatedOrder: 2,
    colorOverride: '#6D9BB8',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Northern)',
    languagesSpoken: ['Liq̓wala'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 2100,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Johnstone Strait and Discovery Passage waters.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Laich-kwil-tach',
  },
  // User requested Tŝilhqot'in, Wet'suwet'en, Nedut'en as the LAST figures in Denendeh!
  "Tŝilhqot'in Nen": {
    displayName: "Tŝilhqot'in Nen",
    nationInParens: null,
    nationName: 'Tsilhqot’in',
    nameEtymology: '“People of the blue-grey (red-ochre) river” + “nen” (land).',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 90,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Tŝilhqot’in'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 4100,
    treatyStatus: 'Unceded',
    treatyNote: 'First court declaration of Aboriginal title in Canadian history (2014).',
    treatyLinks: [{ name: 'Tsilhqot’in Nation v. British Columbia', year: '2014', url: 'https://en.wikipedia.org/wiki/Tsilhqot%27in_Nation_v_British_Columbia' }],
    edgeBlur: 'light',
    communities: ['Xeni Gwet’in', 'Tl’etinqox', 'Yunesit’in', 'Tŝi Deldel', 'ʔEsdilagh', 'Tl’esqox'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tsilhqot%27in',
  },
  'Wuikinuxv W̓áwís': {
    displayName: 'Wuikinuxv W̓áwís',
    nationInParens: 'Wuikinuxv',
    nationName: 'Wuikinuxv',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Northern)',
    languagesSpoken: ['Oowekyala'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 320,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Rivers Inlet and Owikeno Lake territory.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'wuikinuxw', label: 'Wuikinuxv Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Wuikinuxv',
  },
  'Kulhulmcilh': {
    displayName: 'Kulhulmcilh',
    nationInParens: 'Nuxalk',
    nationName: 'Nuxalk',
    languageGroup: 'salishan',
    languageFamily: 'Salishan (Nuxalk branch)',
    languagesSpoken: ['ItNuxalkmc (Nuxalk)'],
    languageNote: 'Famous among linguists for long vowelless words like “clhp’xwlhtlhplhhskwts’.”',
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 1850,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Bella Coola Valley and Dean Channel ancestral lands.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'nuxalk', label: 'Nuxalk Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nuxalk',
  },
  // User explicitly asked: w̓áxv:w̓uísax̌v should NOT show other Wakashan countries! (relatedGroup: null)
  'w̓áxv:w̓uísax̌v': {
    displayName: 'w̓áxv:w̓uísax̌v',
    nationInParens: 'Heiltsuk',
    nationName: 'Heiltsuk',
    relatedGroup: null,
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Northern)',
    languagesSpoken: ['Haiɫzaqvla'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 2500,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Great Bear Rainforest central coast territory.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'heiltsuk', label: 'Heiltsuk Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Heiltsuk',
  },
  'x̣àʼisla w̓áwís': {
    displayName: 'w̓áw̓aisenuxʷ',
    nationInParens: 'Haisla',
    nationName: 'Haisla',
    languageGroup: 'wakashan',
    languageFamily: 'Wakashan (Northern)',
    languagesSpoken: ['X̄a’islak̓ala'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 2050,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Douglas Channel and Kitimat Valley homeland.',
    edgeBlur: 'exact',
    officialFlags: [{ id: 'haisla', label: 'Haisla Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Haisla_people',
  },
  "Wet'suwet'en Yin'tah ᗘᙢᗥᐣ ᘒᐣᗡᑋ": {
    displayName: "Wet'suwet'en Yintah",
    syllabics: 'ᗘᙢᗥᐣ ᘒᐣᗡᑋ',
    nationInParens: null,
    nationName: 'Wet’suwet’en',
    nameEtymology: '“People of the Wa Dzun Kwuh (Bulkley River)” + “yintah” (the earth/territory).',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 91,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Witsuwit’en'],
    languageScript: 'Carrier syllabics (Dulkw’ahke) & Latin',
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 4800,
    treatyStatus: 'Unceded',
    treatyNote: 'Landmark Delgamuukw v. BC (1997) affirmed unextinguished Aboriginal title and oral history (kungax).',
    treatyLinks: [{ name: 'Delgamuukw v. British Columbia', year: '1997', url: 'https://en.wikipedia.org/wiki/Delgamuukw_v_British_Columbia' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'wetsuweten', label: "Wet'suwet'en" }],
    communities: ['Witset', 'Hagwilget', 'Skin Tyee', 'Nee-Tahi-Buhn', 'Burns Lake'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Wet%27suwet%27en',
  },
  'Dakelh Keyoh ᑕᗸᒡ ᗸᘏᑋ': {
    displayName: 'Dakelh Keyoh',
    syllabics: 'ᑕᗸᒡ ᗸᘏᑋ',
    nationInParens: 'Carrier',
    nationName: 'Dakelh',
    nameEtymology: '“People who travel upon water” + “keyoh” (ancestral family territory).',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 19,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Dakelh (Carrier)'],
    languageScript: 'Dulkw’ahke syllabics (ᑕᗸᒡ) & Latin',
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 14500,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded central interior BC keyoh stewardship territories.',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Dakelh',
  },
  "Nedut’en Yin'tah ᘇᑎᗥᐣ ᘒᐣᗡᑋ": {
    displayName: 'Nedut’en Yintah',
    syllabics: 'ᘇᑎᗥᐣ ᘒᐣᗡᑋ',
    nationInParens: 'Lake Babine',
    nationName: 'Lake Babine (Nedut’en)',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 92,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Nedut’en (Babine–Witsuwit’en)'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 2600,
    treatyStatus: 'Unceded',
    treatyNote: '2020 Foundation Agreement recognizing inherent rights and title.',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Lake_Babine_Nation',
  },
  "Tse'khene Keyoh ᙤᗾᑋᘅ ᗸᘏᑋ": {
    displayName: "Tse'khene Keyoh",
    syllabics: 'ᙤᗾᑋᘅ ᗸᘏᑋ',
    nationInParens: 'Sekani',
    nationName: 'Tsek’hene (Sekani)',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 17,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Tsek’hene'],
    region: 'Plateau & Interior',
    overlappingProvinces: ['BC'],
    population: 1600,
    treatyStatus: 'Mixed / Overlapping',
    treatyNote: 'McLeod Lake adhered to Treaty 8 (2000); Tsay Keh Dene and Kwadacha remain unceded.',
    treatyLinks: [{ name: 'Treaty 8', year: '1899', url: 'https://en.wikipedia.org/wiki/Treaty_8' }],
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sekani',
  },
  // Tsimshian: balanced archival ochres & golds with clear coastal distinction & Gitanyow/Gitxsan harmony
  'La̱xyuubm Ts’msyen': {
    displayName: 'La̱xyuubm Ts’msyen',
    nationInParens: 'Tsimshian',
    nationName: 'Ts’msyen (Tsimshian)',
    colorOverride: '#C8A84E',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Sm’algya̱x'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 10000,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded lower Skeena River and north coast waters.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Tsimshian',
  },
  "Nisg̱a'a Lax̱'yip": {
    displayName: "Nisg̱a'a Lax̱'yip",
    nationInParens: null,
    nationName: 'Nisga’a',
    colorOverride: '#D6BC68',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Nisg̱a’a'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 8000,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Nisga’a Final Agreement (2000) — first modern-era treaty in British Columbia.',
    treatyLinks: [
      { name: 'Calder v. British Columbia', year: '1973', url: 'https://en.wikipedia.org/wiki/Calder_v_British_Columbia_(AG)' },
      { name: 'Nisga’a Final Agreement', year: '2000', url: 'https://en.wikipedia.org/wiki/Nisga%27a_Final_Agreement' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'nisgaa', label: 'Nisga’a Nation' }],
    communities: ['Gitlax̱t’aamiks', 'Gitwinksihlkw', 'Lax̱g̱alts’ap', 'Ging̱olx'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nisga%27a',
  },
  "Gitanyow Lax'yip": {
    displayName: "Gitanyow Lax'yip",
    nationInParens: null,
    nationName: 'Gitanyow',
    colorOverride: '#C5AA59',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Gitxsanimx'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 920,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Nass–Skeena watershed governed by Hereditary Chiefs.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Gitanyow',
  },
  'Gitx̱san Lax̱yip': {
    displayName: 'Gitx̱san Lax̱yip',
    nationInParens: null,
    nationName: 'Gitxsan',
    colorOverride: '#CDB362',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Gitxsanimx'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 7500,
    treatyStatus: 'Unceded',
    treatyNote: 'Co-plaintiffs in Delgamuukw v. BC (1997); 64 Wilp (House) territories.',
    treatyLinks: [{ name: 'Delgamuukw v. British Columbia', year: '1997', url: 'https://en.wikipedia.org/wiki/Delgamuukw_v_British_Columbia' }],
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Gitxsan',
  },
  'Gitga’at Lax Yuup': {
    displayName: 'Gitga’at Lax Yuup',
    nationInParens: null,
    nationName: 'Gitga’at',
    colorOverride: '#A98632',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Sm’algya̱x'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 850,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Hartley Bay coastal fjord territory.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Gitga%27at_First_Nation',
  },
  'Łaxyuulp Gitxaała': {
    displayName: 'Łaxyuulp Gitxaała',
    nationInParens: null,
    nationName: 'Gitxaała',
    colorOverride: '#DFC879',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Sm’algya̱x'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 2000,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded north coast islands and marine passages.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Gitxaa%C5%82a_Nation',
  },
  'La̱xyuubm Gitsumkalum': {
    displayName: 'La̱xyuubm Gitsumkalum',
    nationInParens: 'Kitsumkalum',
    nationName: 'Kitsumkalum',
    colorOverride: '#B99741',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Sm’algya̱x'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 820,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Kitsumkalum watershed along the Skeena River.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kitsumkalum',
  },
  "La̱xyuubm Gits'ilaasü": {
    displayName: "La̱xyuubm Gits'ilaasü",
    nationInParens: 'Kitselas',
    nationName: 'Kitselas',
    colorOverride: '#B5913A',
    languageGroup: 'tsimshian',
    languageFamily: 'Tsimshianic',
    languagesSpoken: ['Sm’algya̱x'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 700,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Kitselas Canyon territory along the Skeena River.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kitselas',
  },
  'Lax Yuup W̓áwís': {
    displayName: 'Lax Yuup W̓áwís',
    nationInParens: 'Kitasoo & Xai’xais',
    nationName: 'Kitasoo/Xai’xais',
    nationPlural: 'Gidasdzuu (Kitasoo) & X̌íx̌ís (Xai’xais)',
    peoples: ['Gidasdzuu / Kitasoo (Southern Tsimshian)', 'X̌íx̌ís / Xai’xais (Northern Wakashan)'],
    nameEtymology: 'Combines Southern Tsimshian Lax Yuup (“homeland/territory”) and Wakashan W̓áwís (“territory/country”), reflecting the dual Kitasoo (Gidasdzuu) and Xai’xais (X̌íx̌ís) nation at Klemtu.',
    colorOverride: '#888E70',
    languageGroup: 'tsimshian',
    secondaryLanguageGroup: 'wakashan',
    languageFamily: 'Tsimshianic & Wakashan (Northern)',
    languagesSpoken: ['Sgüüx̱s (Southern Tsimshian)', 'X̌íx̌ísq̓ala (Xai’xais / Haiɫzaqvla)'],
    languageNote: 'Unique dual-family coastal nation uniting Tsimshianic-speaking Kitasoo (Gidasdzuu) and Wakashan-speaking Xai’xais (X̌íx̌ís) peoples.',
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 520,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded central coast territory in the Great Bear Rainforest (Kitasoo Xai’xais Nation).',
    edgeBlur: 'exact',
    communities: ['Klemtu'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Kitasoo/Xai%27xais_First_Nation',
  },
  // Haida: blacks/greys, exact border
  'Haida Tlagáa': {
    displayName: 'Haida Gwaii',
    nationInParens: null,
    nationName: 'Haida',
    nationPlural: 'Xaayda / X̱aadas',
    nameEtymology: '“Land of the Haida”; Haida Gwaii means “Islands of the People.”',
    languageGroup: 'haida-ktunaxa',
    languageFamily: 'Language Isolate',
    languagesSpoken: ['X̱aad Kíl (Northern Haida)', 'X̱aayda Kil (Skidegate Haida)'],
    languageNote: 'Considered a language isolate by most contemporary linguists, unrelated to Tlingit or Tsimshian despite millennia of coastal exchange.',
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 5200,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Gaayhllxid • Gíihlagalgang “Rising Tide” Haida Title Lands Agreement (2024).',
    treatyLinks: [
      { name: 'Haida Title Lands Agreement (2024)', year: '2024', url: 'https://en.wikipedia.org/wiki/Haida_Gwaii' },
    ],
    edgeBlur: 'exact',
    officialFlags: [{ id: 'haida', label: 'Council of the Haida Nation' }],
    summary: 'Haida Tlagáa encompasses the misty emerald archipelago of Haida Gwaii and surrounding pelagic waters, governed by the Council of the Haida Nation under yahguudang (respect for all living things).',
    news: [
      {
        date: '2024',
        headline: 'British Columbia formally recognizes Haida Aboriginal title across all of Haida Gwaii',
        summary: 'In a historic first outside the courts, the Rising Tide Agreement affirmed Haida title across the entire terrestrial archipelago.',
        url: 'https://en.wikipedia.org/wiki/Council_of_the_Haida_Nation',
      },
    ],
    communities: ['Skidegate (HlG̱aagilda)', 'Old Massett (G̱aw Tlagée)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Haida_people',
  },
  'Lingít Aaní': {
    displayName: 'Lingít Aaní',
    nationInParens: 'Tlingit',
    nationName: 'Tlingit',
    macroCountry: 'Lingít Aaní',
    colorOverride: '#4A6E6B',
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Tlingit branch)',
    languagesSpoken: ['Lingít (Tlingit)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT', 'BC'],
    population: 18000,
    treatyStatus: 'Mixed / Overlapping',
    treatyNote: 'Includes Teslin Tlingit Council (1995), Carcross/Tagish (2006), and Taku River Tlingit (unceded BC).',
    treatyLinks: [{ name: 'Teslin Tlingit Council', year: '1995', url: 'https://en.wikipedia.org/wiki/Teslin_Tlingit_Council' }],
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Tlingit',
  },
  'Tsetsaut Skii Km Lax Ha': {
    displayName: 'Tsetsaut Skii Km Lax Ha',
    nationInParens: null,
    nationName: 'Skii km Lax Ha (Tsetsaut)',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 16,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Athabaskan)',
    languagesSpoken: ['Tsetsaut (historical)', 'Gitxsanimx'],
    region: 'Pacific Coast',
    overlappingProvinces: ['BC'],
    population: 340,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded Upper Nass and Skeena headwaters.',
    edgeBlur: 'exact',
    wikiUrl: 'https://en.wikipedia.org/wiki/Tsetsaut',
  },

  // Denendeh countries — Dehcho Dené Ndéh is FIRST (relatedOrder: 1)! All Dene = light blur + greens/olives/browns
  'Dehcho Dené Ndéh, Denendeh ᑌᑊᗱ ᑌᓀ ᐣᑌᐧ, ᑌᓀᐣᑌᐧ': {
    displayName: 'Dehcho Dené Ndéh',
    syllabics: 'ᑌᑊᗱ ᑌᓀ ᐣᑌᐧ',
    nationInParens: null,
    nationName: 'Dehcho Dene',
    nationPlural: 'Dehcho Dene (South Slavey)',
    nameEtymology: '“Big River” (Mackenzie River) + “Dene” (people) + “Ndéh” (land).',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 1,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Dene Zhatıé (South Slavey)'],
    languageScript: 'Dene syllabics & Latin orthography',
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT', 'BC', 'AB'],
    population: 5200,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaty 11 (1921) peace and friendship interpretation; ongoing Dehcho Process negotiations.',
    treatyLinks: [{ name: 'Treaty 11', year: '1921', url: 'https://en.wikipedia.org/wiki/Treaty_11' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'dehcho', label: 'Dehcho First Nations' }],
    communities: ['Fort Simpson (Łı́ı́dlı̨ı̨ Kų́ę́)', 'Fort Providence', 'Nahanni Butte', 'Wrigley', 'Fort Liard'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Dehcho_First_Nations',
  },
  'Tłı̨chǫ Ndè, Denendeh ᖇᐠᗱᐠ ᐣᑌ, ᑌᓀᐣᑌᐧ': {
    displayName: 'Tłı̨chǫ Ndè',
    syllabics: 'ᖇᐠᗱᐠ ᐣᑌ',
    nationInParens: 'Dogrib',
    nationName: 'Tłı̨chǫ',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 2,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Tłı̨chǫ Yatıì'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT'],
    population: 4100,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Tłı̨chǫ Land Claims and Self-Government Agreement (2005).',
    treatyLinks: [{ name: 'Tłı̨chǫ Agreement', year: '2005', url: 'https://en.wikipedia.org/wiki/T%C5%82%C4%B1%CC%A8ch%C7%AB' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'tlicho', label: 'Tłı̨chǫ Government' }],
    communities: ['Behchokǫ̀', 'Whatì', 'Gamètì', 'Wekweètì'],
    wikiUrl: 'https://en.wikipedia.org/wiki/T%C5%82%C4%B1%CC%A8ch%C7%AB',
  },
  'Dënësųłinë́ Nëné, Denendeh ᑌᓀᓱᐠᒼᕄᓀ ᓀᓀ, ᑌᓀᐣᑌᐧ': {
    displayName: 'Nuhenéné',
    syllabics: 'ᓄᑊᐁᓀᓀ',
    nationInParens: 'Denesuline',
    nationName: 'Denesuline',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 3,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Dëne Sųłıné'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT', 'SK', 'AB', 'MB', 'NU'],
    population: 23000,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaties 6, 8, and 10 spanning northern caribou migration ranges.',
    treatyLinks: [
      { name: 'Treaty 8', year: '1899', url: 'https://en.wikipedia.org/wiki/Treaty_8' },
      { name: 'Treaty 10', year: '1906', url: 'https://en.wikipedia.org/wiki/Treaty_10' },
    ],
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Chipewyan',
  },
  'Gwich’in Nành, Denendeh': {
    displayName: 'Gwich’in Nành',
    nationInParens: null,
    nationName: 'Gwich’in',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 4,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Gwich’in (Dinjii Zhuh K’yaa)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT', 'YT'],
    population: 3400,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Gwich’in Comprehensive Land Claim Agreement (1992) & Vuntut Gwitchin Final Agreement (1995).',
    treatyLinks: [{ name: 'Gwich’in Land Claim', year: '1992', url: 'https://en.wikipedia.org/wiki/Gwich%27in' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'gwichin', label: 'Gwich’in Nation' }],
    communities: ['Old Crow', 'Fort McPherson', 'Tsiigehtchic', 'Aklavik', 'Inuvik'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Gwich%27in',
  },
  'Sahtúgot’ıné Nę́nę́, Denendeh ᓴᑋᕲᒼᑯᑎᑊᓀ ᓀᐠᓀᐠ, ᑌᓀᐣᑌᐧ': {
    displayName: 'Sahtúgot’ıné Nę́nę́',
    syllabics: 'ᓴᑋᕲᒼᑯᑎᑊᓀ ᓀᐠᓀᐠ',
    nationInParens: 'Great Bear Lake Dene',
    nationName: 'Sahtúgot’ıné',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 5,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Sahtúot’ı̨nę Yatı̨́ (North Slavey)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT'],
    population: 1100,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Sahtu Dene & Métis Land Claim (1993) & Délı̨nę Self-Government Agreement (2016).',
    treatyLinks: [{ name: 'Sahtu Dene and Métis Agreement', year: '1993', url: 'https://en.wikipedia.org/wiki/Sahtu' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'sahtu', label: 'Sahtú Dene' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/D%C3%A9l%C4%B1%CC%A8n%C4%99',
  },
  'K’áshogot’ıné Nę́nę́, Denendeh ᑲᑊᗱᑯᑎᑊᓀ ᓀᐠᓀᐠ, ᑌᓀᐣᑌᐧ': {
    displayName: 'K’áshogot’ıné Nę́nę́',
    syllabics: 'ᑲᑊᗱᑯᑎᑊᓀ ᓀᐠᓀᐠ',
    nationInParens: 'Hare Dene',
    nationName: 'K’áshogot’ıné',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 6,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['K’áshogot’ı̨nę (North Slavey)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT'],
    population: 1200,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Sahtu Dene and Métis Agreement (1993).',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sahtu',
  },
  'Shıhgot’ıné Nę́nę́, Denendeh ᗰᑋᑯᑎᑊᓀ ᓀᐠᓀᐠ, ᑌᓀᐣᑌᐧ': {
    displayName: 'Shıhgot’ıné Nę́nę́',
    syllabics: 'ᗰᑋᑯᑎᑊᓀ ᓀᐠᓀᐠ',
    nationInParens: 'Mountain Dene',
    nationName: 'Mountain Dene',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 7,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Shıhgot’ı̨nę (North Slavey)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT', 'YT'],
    population: 900,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Sahtu Dene and Métis Agreement (1993).',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sahtu',
  },
  "K'áálǫ Got'ı̨nę Nę́nę́, Denendeh ᑲᑊᐊ́ᐠᕊᐠ ᑯᑎᑊᓀ ᓀᐠᓀᐠ, ᑌᓀᐣᑌᐧ": {
    displayName: "K'áálǫ Got'ı̨nę Nę́nę́",
    syllabics: 'ᑲᑊᐊ́ᐠᕊᐠ ᑯᑎᑊᓀ ᓀᐠᓀᐠ',
    nationInParens: 'Willow Lake Dene',
    nationName: 'K’áálǫ Got’ı̨nę',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 8,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['North Slavey'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT'],
    population: 650,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Sahtu Dene and Métis Agreement (1993).',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sahtu',
  },
  "T'satsąot'ınę Ndè, Denendeh ᒡᑊᓴᘔᐠᐅᑎᑊᓀᐠ ᐣᑌ, ᑌᓀᐣᑌᐧ": {
    displayName: "T'satsąot'ınę Ndè",
    syllabics: 'ᒡᑊᓴᘔᐠᐅᑎᑊᓀᐠ ᐣᑌ',
    nationInParens: 'Yellowknives Dene',
    nationName: 'Yellowknives Dene',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 9,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Wıìlıìdeh Yatii'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['NT'],
    population: 1700,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaty 8 (1900) signatory; Akaitcho negotiations.',
    treatyLinks: [{ name: 'Treaty 8', year: '1899', url: 'https://en.wikipedia.org/wiki/Treaty_8' }],
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Yellowknives_Dene_First_Nation',
  },
  "Dené Tha' Ndéh, Denendeh ᑌᓀ ᒐ ᐣᑌᐧ, ᑌᓀᐣᑌᐧ": {
    displayName: "Dené Tha' Ndéh",
    syllabics: 'ᑌᓀ ᒐ ᐣᑌᐧ',
    nationInParens: null,
    nationName: 'Dene Tha’',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 10,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Dene Dháh (South Slavey)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['AB', 'BC', 'NT'],
    population: 3200,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaty 8 (1900 adhesion).',
    treatyLinks: [{ name: 'Treaty 8', year: '1899', url: 'https://en.wikipedia.org/wiki/Treaty_8' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'denetha', label: 'Dene Tha’ First Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Dene_Tha%27_First_Nation',
  },
  'Dane-z̲aa nanéʔ, Denendeh ᑕᓀᖚ ᖚᗀᐥ ᓇᓀᐥ, ᑌᓀᐣᑌᐧ': {
    displayName: 'Dane-zaa nanéʔ',
    syllabics: 'ᑕᓀᖚ ᓇᓀᐥ',
    nationInParens: 'Beaver',
    nationName: 'Dane-zaa',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 11,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Dane-zaa Záágéʔ'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['BC', 'AB'],
    population: 2800,
    treatyStatus: 'Historic Treaty',
    treatyNote: 'Treaty 8 (1899–1900); Yahey v. BC (2021) cumulative impacts ruling.',
    treatyLinks: [{ name: 'Treaty 8', year: '1899', url: 'https://en.wikipedia.org/wiki/Treaty_8' }],
    edgeBlur: 'light',
    officialFlags: [{ id: 'danezaa', label: 'Dane-zaa Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Dane-zaa',
  },
  'Kaska Dena Kayeh, Denendeh': {
    displayName: 'Kaska Dena Kayeh',
    nationInParens: null,
    nationName: 'Kaska Dena',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 12,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Dene Zágéʼ (Kaska)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT', 'BC', 'NT'],
    population: 3000,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded homeland across southeastern Yukon and northern BC.',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kaska_Dena',
  },
  'Tāłtān Konelīne, Denendeh': {
    displayName: 'Tāłtān Konelīne',
    nationInParens: null,
    nationName: 'Tahltan',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 13,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Tałtan ẕāke (Tahltan)'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['BC'],
    population: 4000,
    treatyStatus: 'Unceded',
    treatyNote: '1910 Declaration of the Tahltan Tribe; first consent-based agreement under BC DRIPA (2022).',
    edgeBlur: 'light',
    officialFlags: [{ id: 'tahltan', label: 'Tahltan Nation' }],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tahltan',
  },
  "Hwëch'in Nänn, Denendeh": {
    displayName: "Hwëch'in Nänn",
    nationInParens: 'Tr’ondëk Hwëch’in',
    nationName: 'Tr’ondëk Hwëch’in',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 14,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Hän'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT'],
    population: 1100,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Tr’ondëk Hwëch’in Final Agreement (1998).',
    edgeBlur: 'light',
    officialFlags: [{ id: 'hwechin', label: 'Tr’ondëk Hwëch’in' }],
    communities: ['Dawson City (Tr’ochëk)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tr%27ond%C3%ABk_Hw%C3%ABch%27in_First_Nation',
  },
  'Dän Kezhi, Denendeh': {
    displayName: 'Dän Kezhi',
    nationInParens: 'Northern Tutchone',
    nationName: 'Northern Tutchone',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 15,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Northern Tutchone'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT'],
    population: 2200,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Yukon Umbrella Final Agreements.',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Northern_Tutchone',
  },
  'Dákéyi, Denendeh': {
    displayName: 'Dákéyi',
    nationInParens: 'Southern Tutchone',
    nationName: 'Southern Tutchone',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 20,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Southern Tutchone'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT'],
    population: 2600,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Yukon Final Agreements (Champagne & Aishihik, Kwanlin Dün, Kluane, Ta’an Kwäch’än).',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Southern_Tutchone',
  },
  "Den K'èh Aaní, Denendeh": {
    displayName: "Den K'èh Aaní",
    nationInParens: 'Tagish',
    nationName: 'Carcross/Tagish',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 21,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Tagish', 'Lingít'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT', 'BC'],
    population: 750,
    treatyStatus: 'Modern Treaty',
    treatyNote: 'Carcross/Tagish Final Agreement (2006).',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/Tagish',
  },
  "Dinee Nan' K'et, Denendeh": {
    displayName: "Dinee Nan' K'et",
    nationInParens: 'Upper Tanana',
    nationName: 'White River (Upper Tanana)',
    macroCountry: 'Denendeh',
    relatedGroup: 'dene',
    relatedOrder: 22,
    languageGroup: 'dene',
    languageFamily: 'Na-Dené (Northern Athabaskan)',
    languagesSpoken: ['Upper Tanana', 'Northern Tutchone'],
    region: 'Arctic & Subarctic',
    overlappingProvinces: ['YT'],
    population: 320,
    treatyStatus: 'Unceded',
    treatyNote: 'Unceded western Yukon borderlands.',
    edgeBlur: 'light',
    wikiUrl: 'https://en.wikipedia.org/wiki/White_River_First_Nation',
  },

  // User fix: big central block should be "Creelands" with the 6 bumped-out Cree countries as subGeoms!
  'Creelands': {
    displayName: 'Creelands',
    syllabics: 'ᓀᐦᐃᔭᐘᐢᑭᕀ',
    nationInParens: null,
    nationName: 'Cree Nations',
    nationPlural: 'Nêhiyawak · Nīhithawak · Nêhinawak · Ininiwak · Ililiwak · Eeyou / Eenou',
    nationNativeScript: 'ᓀᐦᐃᔭᐘᐠ / ᐄᔫ',
    peoples: [
      'nêhiyâwak (Plains Cree)',
      'Nīhithawak (Woods Cree)',
      'Nīhiyawak (Woodland Cree)',
      'Nêhinawak (Western Swampy Cree)',
      'Ininiwak (Eastern Swampy Cree)',
      'Ililiwak (Moose Cree)',
      'Eeyou / Eenou (East Cree)',
      'Īthiniwak (Rocky Cree)',
      'Aseniwuche Winewak (Rocky Mountain Cree)',
    ],
    nameEtymology: 'Encompasses nine distinct Cree territories spanning from Eeyou Istchee on James Bay to nêhiyâwaskiy and Rocky Mountain Cree lands on the western plains and foothills.',
    macroCountry: 'Creelands',
    colorOverride: '#CB6D45',
    languageGroup: 'algonquian',
    languageFamily: 'Algonquian (Central)',
    languagesSpoken: ['Plains Cree (Y)', 'Woods & Woodland Cree (Th/Y)', 'Swampy Cree (N)', 'Moose Cree (L)', 'East Cree (Iyiyuuyimuwin)'],
    languageScript: 'Cree syllabics (ᓀᐦᐃᔭᐍᐏᐣ) & Standard Roman Orthography',
    languageNote: 'Dialects are distinguished by how Proto-Algonquian *l shifted: Y (Plains), Th (Woodland), N (Swampy), L (Moose), and R (Atikamekw).',
    region: 'Plains & Prairies',
    overlappingProvinces: ['QC', 'ON', 'MB', 'SK', 'AB', 'BC', 'NT'],
    population: 356000,
    treatyStatus: 'Mixed / Overlapping',
    treatyNote: 'Covered by Numbered Treaties 4, 5, 6, 8, 9, and 10, plus the modern James Bay and Northern Québec Agreement (1975).',
    treatyLinks: [
      { name: 'Treaty 6', year: '1876', url: 'https://en.wikipedia.org/wiki/Treaty_6' },
      { name: 'Treaty 5', year: '1875', url: 'https://en.wikipedia.org/wiki/Treaty_5' },
      { name: 'Treaty 8', year: '1899', url: 'https://en.wikipedia.org/wiki/Treaty_8' },
      { name: 'Treaty 9 (James Bay Treaty)', year: '1905', url: 'https://en.wikipedia.org/wiki/Treaty_9' },
      { name: 'James Bay and Northern Québec Agreement', year: '1975', url: 'https://en.wikipedia.org/wiki/James_Bay_and_Northern_Quebec_Agreement' },
    ],
    edgeBlur: 'heavy',
    officialFlags: [],
    summary: 'Creelands represents the interconnected homelands of six distinct Cree countries — the most populous Indigenous nation-family in Canada — stretching from the eastern shores of James Bay across the boreal shield to the Rocky Mountain foothills.',
    governance: 'Rooted in wâhkôhtowin (kinship relationality) and miyo-wîcêhtowin (getting along well together). Today exercised through over 135 autonomous First Nations, tribal councils, Treaty confederacies, and the Grand Council of the Crees (Eeyou Istchee).',
    history: 'Cree nations played central diplomatic and economic roles throughout the northern fur trade and bison economy. In the 1870s, leaders such as Mistahimaskwa (Big Bear) and Pitikwahanapiwiyin (Poundmaker) sought fair treaty protections; a century later, Eeyou Istchee leaders signed Canada’s first modern treaty in 1975.',
    news: [
      {
        date: '2024',
        headline: 'Treaty 9 First Nations challenge unilateral provincial resource decisions',
        summary: 'Ten northern Ontario Cree and Anishinaabe nations continue their landmark constitutional suit asserting joint jurisdiction over the James Bay lowlands.',
        url: 'https://en.wikipedia.org/wiki/Treaty_9',
      },
    ],
    communities: ['Maskwacîs', 'Mistissini', 'Chisasibi', 'Norway House', 'Cross Lake', 'La Ronge', 'Moose Factory', 'Onion Lake'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Cree',
  },
};

const groupCounters: Record<LanguageColorGroup, number> = {
  dene: 0,
  salishan: 0,
  algonquian: 0,
  iroquoian: 0,
  wakashan: 0,
  inuit: 0,
  siouan: 0,
  'haida-ktunaxa': 0,
  tsimshian: 0,
  metis: 0,
};

function nextFamilyColor(group: LanguageColorGroup): string {
  const arr = FAMILY_COLORS[group];
  const idx = groupCounters[group]++;
  return arr[idx % arr.length];
}

function deriveNationGroup(
  rawKey: string,
  displayName: string,
  macroCountry: string,
  languageGroup: LanguageColorGroup
): string {
  const rk = rawKey.toLowerCase();
  const dn = displayName.toLowerCase();
  if (macroCountry === 'Wabanaki') return 'Wabanaki';
  if (macroCountry === 'Haudenosauneega' || dn.includes('haudenosaunee') || dn === 'iroquoia') return 'Haudenosaunee';
  if (dn.includes('nionwents') || rk.includes('wendat') || dn.includes('wendake')) return 'Wendat';
  if (dn.includes('anishinaabe') || macroCountry === 'Anishinaabewaki') return 'Anishinaabeg';
  if (dn.includes('creelands') || macroCountry === 'Creelands') return 'Michetiwak (Cree)';
  if (dn.includes('nitawahsin') || macroCountry === 'Blackfoot Country') return 'Blackfoot';
  if (languageGroup === 'inuit') return 'Inuit';
  if (languageGroup === 'dene') {
    if (macroCountry === 'Lingít Aaní' || dn.includes('lingít')) return 'Dene';
    return 'Dene';
  }
  if (languageGroup === 'tsimshian') return 'Gityup';
  if (languageGroup === 'siouan') return 'Oyate';
  if (languageGroup === 'salishan') return 'Salishan';
  if (languageGroup === 'wakashan') return 'Wakashan';
  if (languageGroup === 'metis') return 'Métis';
  if (languageGroup === 'haida-ktunaxa') {
    if (dn.includes('haida')) return 'Haida';
    return 'Ktunaxa';
  }
  if (dn.includes('nitassinan') || dn.includes("st'aschinuw") || dn.includes('nitaskinan')) {
    return 'Michetiwak (Cree)';
  }
  if (languageGroup === 'iroquoian') return 'Wendat';
  return 'Anishinaabeg';
}

function deriveSubUnitRank(
  displayName: string,
  ovSub?: 'country' | 'territory'
): 'country' | 'territory' | undefined {
  if (ovSub) return ovSub;
  const dn = displayName.toLowerCase();
  if (dn.includes('haudenosaunee') || dn.includes('oyate') || dn.includes('creelands')) {
    return 'country';
  }
  if (
    dn.includes('anishinaabewaki') ||
    dn.includes("mi'kma'ki") ||
    dn.includes('inuit nunangat') ||
    dn.includes('kwakw') ||
    dn.includes('nuu-chah-nulth') ||
    dn.includes('lingít') ||
    dn.includes('nitawahsin') ||
    dn.includes('kitáwahsinnoon')
  ) {
    return 'territory';
  }
  return undefined;
}

const COUNTRY_EXTRAS: Record<
  string,
  {
    alternateName?: string;
    populationDemonym?: string;
    populationSubgroups?: { label: string; count: string }[];
    nameUsageNote?: string;
  }
> = {
  'fc-0': {
    populationDemonym: 'Inuit',
    populationSubgroups: [
      { label: 'Nunavummiut (Nunavut)', count: '30,865' },
      { label: 'Nunavimmiut (Nunavik)', count: '12,590' },
      { label: 'Inuvialuit (Nunakput)', count: '3,145' },
      { label: 'Nunatsiavummiut (Nunatsiavut)', count: '2,095' },
      { label: 'Inuinnait (Nunaput — within Nunavut & Nunakput)', count: '~2,800' },
    ],
    nameUsageNote:
      'Inuit Nunangat is popularly used much like a domestic country (comparable to Greenland within Denmark), though speakers rarely use the English word “country” for it directly — “country” appears in phrases like “country food,” while Inuit Nunangat is usually called a territory or homeland. Pre-colonially, notions of community and nation were rooted first in the immediate community, connected by tight or looser ties to other Inuit communities.',
  },
  'fc-2': {
    alternateName: 'Innu Assi',
    populationDemonym: 'Innu',
    nameUsageNote:
      'Nitassinan (alongside Innu Assi) is widely used in everyday, political, and legal discourse as the primary preferred term for the Innu homeland.',
  },
  'fc-3': {
    alternateName: 'Nehirowisi Aski',
    populationDemonym: 'Atikamekw',
    nameUsageNote:
      'Nitaskinan (alongside Nehirowisi Aski) is widely used by the Atikamekw Nation as the primary preferred term for its ancestral country.',
  },
  'fc-4': {
    populationDemonym: 'Wendat',
    nameUsageNote:
      'Nionwentsïo is the “new Huron Country” around Wendake in Québec, whereas the historic Great Lakes homeland of Wendake Ehen was very much understood as a country — famously known in English and French as Huronia.',
  },
  'fc-5': {
    populationDemonym: 'Wolastoqey',
    nameUsageNote:
      'Wolastokuk (“along the beautiful river”) is actively used all the time in everyday, cultural, and political life.',
  },
  'fc-8': {
    populationDemonym: "Mi'kmaw",
    nameUsageNote:
      "Mi'kma'ki is used all the time across communities, schools, public signage, and diplomacy as the living name of the Mi'kmaw country.",
  },
  'fc-10': {
    alternateName: 'Haudenosauneega · Hodinǫhsǫ́:ni’geh',
    populationDemonym: 'Haudenosaunee',
    populationSubgroups: [
      { label: 'Kanièn:ke (Mohawk)', count: '45,317' },
      { label: 'Onʌyota·ke (Oneida)', count: '~30,000' },
      { label: 'Onoñda’ge:gah (Onondaga)', count: '~4,000' },
      { label: 'Gayogo̱hó:nǫ:gęˀ (Cayuga)', count: '~8,500' },
      { label: 'Onöndowá’geh (Seneca)', count: '~15,000' },
      { label: 'Tuscarora Country (Tuscarora)', count: '~2,000' },
    ],
    nameUsageNote:
      'Citizens frequently refer to their individual and confederacy homelands (Kanièn:ke, Onʌyota·ke, etc.), alongside Haudenosauneega, Hodinǫhsǫ́:ni’geh, the Latinate name Iroquoia, and French l’Iroquoisie.',
  },
  'fc-11': {
    populationDemonym: 'Anishinaabe',
    populationSubgroups: [
      { label: 'Ojibwewaki (Ojibwe)', count: '~160,000' },
      { label: 'Anishinini-aski (Oji-Cree)', count: '~34,000' },
      { label: 'Nakawēwaki (Saulteaux)', count: '~42,000' },
      { label: 'Odawawaki (Odawa)', count: '~16,000' },
      { label: 'Misizaagiing Aki (Mississauga)', count: '~14,000' },
      { label: 'Nitakinan (Algonquin)', count: '~18,000' },
    ],
    nameUsageNote:
      'Anishinaabewaki enjoys growing consciousness today. Historically, Nitakinan — like Nishnawbe Aski, Eeyou Istchee, Nitaskinan, and Nitassinan — centered on family territories and traplines; in more urban, lakeward Anishinaabewaki, Ojibweg and Odawag identified primarily with clan and village while maintaining a clear Ojibwe and Anishinaabe consciousness.',
  },
  'fc-12': {
    populationDemonym: 'Métis',
  },
  'fc-13': {
    alternateName: 'Očhéthi Šakówiŋ',
    populationDemonym: 'Dakȟóta, Lakȟóta & Nakhóta',
    populationSubgroups: [
      { label: 'Dakȟóta Makhóčhe (Canada)', count: '~12,500' },
      { label: 'Lakȟóta Makhóčhe (Canada)', count: '~650' },
      { label: 'Nakhóta Makhóčhe (Canada)', count: '~4,800' },
    ],
  },
  'fc-14': {
    alternateName: 'Nitawahsin-nanni (ᖹᒣᖷᑊᓱᐡ ᖻᐡᖹ)',
    populationDemonym: 'Blackfoot',
    populationSubgroups: [
      { label: 'Kainaisksahko ᖿᐟᖻᐟᔈᖿᐦᖾ (Kainai / Blood)', count: '~13,100' },
      { label: 'Siksikaissksahko ᓱᖽᐧᖿᐟᔈᖿᐦᖾ (Siksika)', count: '~7,800' },
      { label: 'Piikanisskahko ᑯᖿᖹᔈᖿᐦᖾ (North Peigan)', count: '~3,900' },
      { label: 'Aamsskáápipikani (Montana)', count: '~17,300' },
    ],
    nameUsageNote:
      'Kitáwahsinnoon (“Our Land,” also rendered Nitawahsin-nanni) is used rarely to sometimes; in English, people often speak of Blackfoot Country or Blackfoot Territory.',
  },
  'fc-15': {
    nameUsageNote:
      "Also known by the alternate names Tsúùtʼínà Nát'á and Nìhìnìsk’ā.",
  },
  'fc-38': {
    populationDemonym: 'Nuu-chah-nulth',
    populationSubgroups: [
      { label: 'ʕaaḥuusʔatḥ (Ahousaht)', count: '~2,200' },
      { label: 'ƛaʔuukʷiʔatḥ (Tla-o-qui-aht)', count: '~1,250' },
      { label: 'c̓išaaʔatḥ (Tseshaht)', count: '~1,250' },
      { label: 'Huu-ay-aht', count: '~800' },
      { label: 'Yuułuʔiłʔatḥ (Ucluelet)', count: '~700' },
      { label: 'Hesquiaht', count: '~750' },
      { label: 'Mowachaht/Muchalaht', count: '~650' },
      { label: 'Ka:’yu:’k’t’h’ / Che:k:tles7et’h’', count: '~600' },
      { label: 'Hupačasath', count: '~350' },
      { label: 't̓uk̓ʷaaʔatḥ (Toquaht)', count: '~180' },
      { label: 'Uchucklesaht', count: '~240' },
      { label: 'ʔiiḥatisatḥ (Ehattesaht)', count: '~520' },
      { label: 'Nuchatlaht', count: '~170' },
    ],
    nameUsageNote:
      'Nuu-chah-nulth Hahoulthee is sometimes used and its usage is steadily increasing alongside individual ḥaḥuułi names.',
  },
  'fc-39': {
    populationDemonym: "Kwakwa̱ka̱'wakw",
    nameUsageNote:
      "The formal phrase Kwakwa̱ka̱'wakw A̱wi'nakola is almost never used in casual speech — community members usually say “our lands” or “our territory,” or refer to specific tribe territories (a̱wi'nakola).",
  },
  'fc-43': {
    alternateName: 'Nuxalkulmc',
    populationDemonym: 'Nuxalk',
    nameUsageNote:
      'Kulhulmcilh (and Nuxalkulmc) is well known and actively used both as a proper name and as an in-language description of the homeland.',
  },
  'fc-46': {
    populationDemonym: "Wet'suwet'en",
    nameUsageNote:
      "Wet'suwet'en Yintah (“the earth/territory”) is actively used in everyday speech, governance, and public advocacy.",
  },
  'fc-50': {
    nameUsageNote:
      "Like other Tsimshian lax countries, La̱xyuubm Ts’msyen is actively used by the nation (in contrast with Nisga’a, who interestingly rarely use a parallel lax term as a standalone country name).",
  },
  'fc-51': {
    nameUsageNote:
      "Unlike other Tsimshian lax countries, Nisga’a interestingly rarely use Nisg̱a'a Lax̱'yip as an everyday country name, more commonly speaking of the Nass Valley or Nisga’a Lands.",
  },
  'fc-57': {
    populationDemonym: 'Haida',
    nameUsageNote:
      'Haida Gwaii is popularly known as the Haida traditional territory and homeland — a single-nation archipelago — whereas Haida Tlagáa is rarely if ever used in everyday speech and refers to the entire Haida Country including southern Alaska.',
  },
  'fc-65': {
    nameUsageNote:
      'Among Dene countries, some territorial names like Kaska Dena Kayeh are actively used, while others across the North (such as Dákéyi) are used less frequently in everyday conversation.',
  },
  'fc-61': {
    nameUsageNote:
      'Among Dene countries, some territorial names (like Kaska Dena Kayeh) are actively used, whereas Dákéyi is used less frequently in everyday speech.',
  },
  'fc-66': {
    alternateName: 'Tāłtān Nēne',
  },
  'fc-29': {
    populationDemonym: 'Hul’q’umi’num’-speaking Nations',
  },
  'fc-30': {
    populationDemonym: 'hən̓q̓əmin̓əm̓-speaking Nations',
  },
  'fc-34': {
    populationDemonym: 'Songhees & Esquimalt',
  },
  'fc-78': {
    populationDemonym: 'Cree',
    populationSubgroups: [
      { label: 'Eeyou Istchee (East Cree)', count: '~20,000' },
      { label: 'Ililiwaskiy / Môsoniyaskiy ᒨᓱᓂᔭᐢᑭᕀ (Moose Cree)', count: '~12,000' },
      { label: 'Ininiwaskiy / Omushkego Askiy ᐅᒧᐡᑫᑯ ᐊᐢᑭᕀ (Eastern Swampy Cree)', count: '~22,000' },
      { label: 'Nêhinawaskiy / Maskêkowaskiy ᒪᐢᑫᑯᐘᐢᑭᕀ (Western Swampy Cree)', count: '~38,000' },
      { label: 'Nīhithawaskiy (Woods Cree)', count: '~52,000' },
      { label: 'nêhiyâwaskiy (Plains Cree)', count: '~195,000' },
    ],
  },
};

export const FIRST_COUNTRIES: CountryRecord[] = (firstCountriesRaw as GeoPolygon[]).map(
  (geo) => {
    const ov = OVERRIDES[geo.rawKey];
    const ex = COUNTRY_EXTRAS[geo.id];
    const languageGroup: LanguageColorGroup = ov?.languageGroup ?? 'salishan';
    const fillColor = ov?.colorOverride ?? nextFamilyColor(languageGroup);
    const displayName = (ov?.displayName ?? geo.rawKey).normalize('NFC');
    const nationName = (ov?.nationName ?? displayName).normalize('NFC');
    const macroCountry = (ov?.macroCountry ?? displayName).normalize('NFC');
    const region: RegionGroup = ov?.region ?? 'Pacific Coast';
    const population = ov?.population ?? 1800;
    const edgeBlur = ov?.edgeBlur ?? (region === 'Pacific Coast' ? 'exact' : 'light');
    const treatyStatus = ov?.treatyStatus ?? 'Unceded';
    const nationGroup =
      ov?.nationGroupOverride ??
      deriveNationGroup(geo.rawKey, displayName, macroCountry, languageGroup);
    const unitRank =
      ov?.unitRank ??
      (macroCountry === 'Wabanaki' || macroCountry === 'Haudenosauneega' || macroCountry === 'Denendeh'
        ? 'country'
        : 'country');
    const subUnitRank = deriveSubUnitRank(displayName, ov?.subUnitRank);

    return {
      ...geo,
      displayName,
      alternateName: ex?.alternateName,
      syllabics: ov?.syllabics?.normalize('NFC'),
      nationInParens: ov ? (ov.nationInParens ? ov.nationInParens.normalize('NFC') : null) : null,
      nationName,
      nationPlural: (ov?.nationPlural ?? nationName).normalize('NFC'),
      nationNativeScript: ov?.nationNativeScript?.normalize('NFC'),
      peoples: ov?.peoples,
      nameEtymology:
        ov?.nameEtymology ??
        `Traditional territory name of the ${nationName} nation within ${region}.`,
      nameUsageNote: ex?.nameUsageNote,
      macroCountry,
      secondaryGroup: ov?.secondaryGroup,
      nationGroup,
      unitRank,
      subUnitRank,
      relatedGroup: ov?.relatedGroup ?? null,
      relatedOrder: ov?.relatedOrder ?? 50,
      languageGroup,
      secondaryLanguageGroup: ov?.secondaryLanguageGroup,
      languageFamily: ov?.languageFamily ?? 'Indigenous Language Family',
      languagesSpoken: ov?.languagesSpoken ?? [nationName],
      languageScript: ov?.languageScript,
      languageNote:
        ov?.languageNote ??
        `Belongs to the ${ov?.languageFamily ?? 'local Indigenous'} language family; spoken and revitalized across ancestral ${nationName} communities.`,
      region,
      overlappingProvinces: ov?.overlappingProvinces ?? ['BC'],
      population,
      populationLabel: `~${population.toLocaleString('en-CA')}`,
      populationDemonym: ex?.populationDemonym ?? nationName,
      populationSubgroups: ex?.populationSubgroups,
      treatyStatus,
      treatyNote:
        ov?.treatyNote ??
        'Traditional homeland governed under inherent Indigenous legal orders and ongoing nation-to-nation diplomacy.',
      treatyLinks: ov?.treatyLinks ?? [],
      fillColor,
      edgeBlur,
      blurStdDev: BLUR_STD_DEV[edgeBlur],
      officialFlags: (ov?.officialFlags ?? []).filter((f) => hasVerifiedFlag(f.id)),
      flag: {
        primary: fillColor,
        secondary: '#FAF8F4',
        accent: '#1A1816',
      },
      summary:
        ov?.summary ??
        `${displayName} is the ancestral country and living homeland of the ${nationName} people within the ${region.toLowerCase()} region of what is now Canada, encompassing interconnected waterways, seasonal harvesting grounds, and historic settlement sites.`,
      geography:
        ov?.geography ??
        `Defined by natural watershed boundaries, ecological transition zones, and ancestral travel corridors across ${ov?.overlappingProvinces?.join(', ') ?? 'western Canada'}.`,
      governance:
        ov?.governance ??
        `Historically structured through hereditary, clan, or consensus-based Indigenous legal orders tying land stewardship directly to intergenerational responsibility. Today exercised through community governments, tribal councils, and hereditary institutions.`,
      history:
        ov?.history ??
        `The ${nationName} have inhabited and stewarded ${displayName} since time immemorial, sustaining trade, diplomacy, and kinship ties with neighbouring countries long before European arrival and continuing to assert self-determination into the present day.`,
      news: ov?.news ?? [],
      communities: ov?.communities ?? [`${nationName} communities`],
      wikiUrl:
        ov?.wikiUrl ??
        `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(nationName)}`,
    };
  }
);

export const PROVINCE_CONFIGS: ProvinceConfigMeta[] = [
  {
    id: 'treaty-56',
    title: 'Treaty-Harmonized Provinces',
    shortTitle: 'Treaty Provinces (56)',
    subtitle: 'Full bioregional & treaty-aligned reconfiguration',
    unitCountLabel: '56 provinces & territories',
    description:
      'Reimagines internal Canadian borders from the Canada+ KML dataset so provinces align with watersheds, historic treaties, and Indigenous country boundaries — elevating Gwaiiland, Eeyou Istchee, Dehchondeh, Wolastokuk, Unama’ki, Huronia, and Inuit Nunangat.',
    nunavikStatus: 'Distinct constituent unit of Inuit Nunangat',
    haidaStatus: 'Gwaiiland — autonomous island territory',
    treatyPrinciple: 'Harmonizes internal borders with treaty catchments and bioregions rather than colonial straight lines.',
  },
  {
    id: 'inuit-nunangat',
    title: 'Inuit Nunangat United',
    shortTitle: 'Inuit Nunangat',
    subtitle: 'Four Arctic regions federated inside Canada',
    unitCountLabel: '1 Arctic homeland + southern provinces',
    description:
      'Unites the four Inuit land-claim regions — Inuvialuit (Nunakput), Nunavut, Nunavik, and Nunatsiavut — into a single coherent Inuit Nunangat jurisdiction within Canada, ending the artificial split across NWT, Québec, and Newfoundland & Labrador.',
    nunavikStatus: 'United inside Inuit Nunangat',
    haidaStatus: 'Part of British Columbia / coastal co-management',
    treatyPrinciple: 'Recognizes Inuit self-determination across all four comprehensive Arctic land claim agreements.',
  },
  {
    id: 'haida-dotted-nunavik',
    title: 'Haida Gwaii & Dotted Nunavik',
    shortTitle: 'Haida Gwaii + Dotted Nunavik',
    subtitle: 'Asymmetric autonomy inside existing provinces',
    unitCountLabel: '10 provinces + 4 territories + dotted zones',
    description:
      'Elevates Haida Gwaii (Gwaiiland) into a recognized territory following the 2024 Haida Title Agreement, while rendering Nunavik as a dotted-line autonomous zone within northern Québec alongside Eeyou Istchee.',
    nunavikStatus: 'Dotted-line autonomous region in northern Québec',
    haidaStatus: 'Gwaiiland — recognized island territory',
    treatyPrinciple: 'Demonstrates nested, asymmetric federalism where Indigenous homelands hold protected status within or beside provinces.',
  },
  {
    id: 'independent-nunavik',
    title: 'Autonomous Nunavik Variant',
    shortTitle: 'Independent Nunavik',
    subtitle: 'Nunavik as its own province/territory',
    unitCountLabel: 'Separate Nunavik + Eeyou Istchee highlighted',
    description:
      'Illustrates Nunavik standing as its own separate self-governing territory distinct from both Québec and Nunavut, paired with Nunatsiavut and Nunakput as sister Arctic jurisdictions.',
    nunavikStatus: 'Standalone autonomous territory',
    haidaStatus: 'Gwaiiland highlighted as coastal treaty partner',
    treatyPrinciple: 'Tests how regional Inuit self-government operates when decoupled from southern provincial legislatures.',
  },
  {
    id: 'region-states',
    title: 'Six Region-States Confederation',
    shortTitle: 'Six Region-States',
    subtitle: 'Macro-regional confederation from Canada+',
    unitCountLabel: '6 region-states',
    description:
      'Consolidates Canada into six continental region-states — Boreal Cascadia, Masketow, Ontario, Québec, Wabanaki, and Borea — creating balanced regional partners able to negotiate alongside a Chamber of First Countries.',
    nunavikStatus: 'Integrated within Borea / northern region',
    haidaStatus: 'Integrated within Boreal Cascadia',
    treatyPrinciple: 'Simplifies provincial asymmetry into six ecological and cultural macro-regions.',
  },
  {
    id: 'modern',
    title: 'Modern Provinces & Territories',
    shortTitle: 'Modern Baseline (13)',
    subtitle: 'Current 10 provinces & 3 territories',
    unitCountLabel: '10 provinces · 3 territories',
    description:
      'The familiar post-1999 Confederation map. Straight-line colonial boundaries frequently slice across Indigenous nations such as Anishinaabewaki, Creelands, Inuit Nunangat, Nitassinan, and Mi’kma’ki.',
    nunavikStatus: 'Sub-region of northern Québec (JBNQA)',
    haidaStatus: 'Regional district within British Columbia',
    treatyPrinciple: 'Baseline for comparison: demonstrates where inherited lines ignore treaty and ecological reality.',
  },
];

export const REGION_GROUPS: RegionGroup[] = [
  'Arctic & Subarctic',
  'Pacific Coast',
  'Plateau & Interior',
  'Plains & Prairies',
  'Great Lakes & Shield',
  'Atlantic & St. Lawrence',
];

export const NISHNAWBE_ASKI_COUNTRY: CountryRecord = {
  id: 'treaty-9',
  rawKey: 'Nishnawbe Aski ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ',
  color: '#A54840',
  subs: [],
  d: '',
  cx: 717.1,
  cy: 558.4,
  area: 18000,
  bbox: [640, 480, 190, 150],
  displayName: 'Nishnawbe Aski',
  alternateName: 'Treaty 9 (1905–1906)',
  syllabics: 'ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ',
  nationInParens: 'Oji-Cree, Ojibwe & Swampy/Moose Cree',
  nationName: 'Nishnawbe Aski Nation',
  nationPlural: 'Anishiniwak, Anishinaabeg & Ininiwak/Ililiwak',
  nationNativeScript: 'ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ',
  peoples: ['Oji-Cree (Anishinini)', 'Ojibwe', 'Eastern Swampy Cree (Ininiwak)', 'Moose Cree (Ililiwak)'],
  nameEtymology: '“The People and the Land” — modern treaty-wide confederation uniting Anishininiwaski (Oji-Cree) and Ininiwaskī / Ililiwaskī (Cree) nations across Treaty 9.',
  nameUsageNote: 'Unlike single-language First Countries, Nishnawbe Aski represents a living treaty-territory political community spanning both Cree and Anishinaabe countries between Ininiwaskī and Anishininiwaski.',
  macroCountry: 'Treaty 9',
  nationGroup: 'Anishinaabeg & Cree',
  unitRank: 'territory',
  relatedGroup: null,
  languageGroup: 'algonquian',
  languageFamily: 'Algonquian (Central)',
  languagesSpoken: ['Anishininiimowin (Oji-Cree)', 'Swampy Cree', 'Moose Cree', 'Ojibwe'],
  languageScript: 'Canadian Aboriginal Syllabics (ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ) & Latin',
  languageNote: 'Bridges Cree and Anishinaabe dialect continuums across the Hudson and James Bay lowlands.',
  region: 'Great Lakes & Shield',
  overlappingProvinces: ['ON'],
  population: 45000,
  populationLabel: '~45,000',
  populationDemonym: 'Nishnawbe Aski',
  treatyStatus: 'Historic Treaty',
  treatyNote: 'Treaty 9 (James Bay Treaty, 1905–1906 & 1929–1930 adhesions) spanning roughly two-thirds of northern Ontario.',
  treatyLinks: [
    { name: 'Treaty 9 (James Bay Treaty)', year: '1905–1906', url: 'https://en.wikipedia.org/wiki/Treaty_9' },
    { name: 'Nishnawbe Aski Nation', url: 'https://www.nan.ca/' },
  ],
  fillColor: '#A54840',
  edgeBlur: 'heavy',
  blurStdDev: 8.5,
  officialFlags: [{ id: 'treaty9', label: 'Nishnawbe Aski Nation (Treaty 9)' }],
  flag: { primary: '#A54840', secondary: '#FAF8F4', accent: '#1A1816' },
  summary: 'Nishnawbe Aski (the Treaty 9 territory of 1905–1906 and 1929–1930 adhesions) spans 49 First Nations across the James Bay and Hudson Bay watersheds of northern Ontario, bridging Anishininiwaski (Anishinaabewaki) and Ininiwaskī / Ililiwaskī (Creelands).',
  geography: 'Encompasses boreal spruce forests, the Hudson Bay lowlands peatlands, and major subarctic river basins including the Albany, Attawapiskat, Severn, and Moose rivers.',
  governance: 'Represented regionally by Nishnawbe Aski Nation (NAN) alongside autonomous First Nations and tribal councils (Keewaytinook Okimakanak, Matawa, Mushkegowuk, Shibogama, Windigo, Independent First Nations Alliance, Wabun).',
  history: 'Signed in 1905–1906 between Crown commissioners and Cree and Ojibwe leaders — with oral promises preserving hunting, fishing, and shared stewardship often contradicting written surrender clauses — Treaty 9 remains central to northern Ontario constitutional litigation.',
  news: [
    {
      date: '2024',
      headline: 'Treaty 9 First Nations challenge unilateral resource governance',
      summary: 'Ten northern Ontario nations continue pursuing constitutional co-jurisdiction grounded in sacred oral treaty promises.',
      url: 'https://en.wikipedia.org/wiki/Treaty_9',
    },
  ],
  communities: ['Timmins', 'Thunder Bay', 'Moose Factory', 'Attawapiskat', 'Kashechewan', 'Sioux Lookout', 'Sandy Lake', 'Kitchenuhmaykoosib Inninuwug'],
  wikiUrl: 'https://en.wikipedia.org/wiki/Nishnawbe_Aski_Nation',
};

export const WENDAKE_EHEN_COUNTRY: CountryRecord = {
  id: 'wendake-ehen',
  rawKey: 'Wendake Ęhen',
  color: '#6F5888',
  subs: [],
  d: '',
  cx: 814.0,
  cy: 632.0,
  area: 180,
  bbox: [795, 615, 38, 34],
  displayName: 'Wendake Ęhen',
  alternateName: 'Old Huronia',
  nationInParens: 'Wendat Confederacy (Historic)',
  nationName: 'Wendat (Huron)',
  nationPlural: 'Wendat Confederacy',
  peoples: [
    'Attignawantan (Bear)',
    'Attigneenongnahac (Cord)',
    'Arendarhonon (Rock)',
    'Tahontaenrat (Deer)',
    'Ataronchronon (Bog)',
  ],
  nameEtymology: '“Old Wendake” — from Wendat ęhen (“old, former, deceased”) and Wendake (“on the peninsula / island homeland”), distinguishing the historic Georgian Bay confederacy from modern Wendake in Québec (Nionwentsïo).',
  nameUsageNote: 'Historic pre-1649 homeland between Georgian Bay and Lake Simcoe, known in English and French as Huronia (or Old Huronia).',
  macroCountry: 'Wendake (Historic)',
  nationGroup: 'Wendat (Huron-Wyandot)',
  unitRank: 'territory',
  relatedGroup: null,
  languageGroup: 'iroquoian',
  languageFamily: 'Iroquoian (Northern)',
  languagesSpoken: ['Wendat (Huron-Wyandot)'],
  languageScript: 'Latin',
  languageNote: 'Closely related to the Tionontati (Petun), Attiwandaron (Neutral), and Haudenosaunee languages of the Lower Great Lakes.',
  region: 'Great Lakes & Shield',
  overlappingProvinces: ['ON'],
  population: 25000,
  populationLabel: '~20,000–30,000 (c. 1630)',
  populationDemonym: 'Wendat',
  treatyStatus: 'Mixed / Overlapping',
  treatyNote: 'Dispersed in 1649–1650 during the Beaver Wars; no longer held by the Wendat Confederacy, whose descendants live in Nionwentsïo (Wendake, QC) and Wyandot communities in Ontario, Kansas, and Oklahoma.',
  treatyLinks: [
    { name: 'Huronia / Wendat Confederacy (Canadian Encyclopedia)', url: 'https://www.thecanadianencyclopedia.ca/en/article/huron' },
    { name: 'Nation huronne-wendat (Wendake, QC)', url: 'https://wendake.ca/' },
  ],
  fillColor: '#6F5888',
  edgeBlur: 'exact',
  blurStdDev: 0,
  officialFlags: [{ id: 'wendat', label: 'Huron-Wendat Nation' }],
  flag: { primary: '#6F5888', secondary: '#FAF8F4', accent: '#1A1816' },
  summary: 'Wendake Ęhen (“Old Wendake”), known in English and French as Huronia or Old Huronia, was the historic homeland of the Wendat Confederacy between Georgian Bay and Lake Simcoe in present-day Simcoe County, Ontario, before its dispersal in 1649–1650.',
  geography: 'A densely settled upland peninsula framed by Nottawasaga Bay, Matchedash Bay, Lake Couchiching, and Lake Simcoe. Its sandy loam soils supported extensive corn, bean, and squash agriculture alongside rich fisheries and canoe portages linking the St. Lawrence Valley to the Upper Great Lakes.',
  governance: 'Before 1649, Wendake operated as a federated confederacy of five nations — the Attignawantan (Bear), Attigneenongnahac (Cord), Arendarhonon (Rock), Tahontaenrat (Deer), and Ataronchronon — governed through clan mothers, village councils, and a central confederacy council meeting at Ossossané, Cahiagué, and other fortified palisaded towns.',
  history: 'In the early 17th century, Huronia stood at the heart of Great Lakes trade, welcoming French allies and Jesuit missionaries (who built Sainte-Marie among the Hurons in 1639). Catastrophic European epidemics between 1634 and 1640 cut the population roughly in half from an estimated 20,000–30,000 down to around 10,000. Amid intensifying competition over the fur trade (the Beaver Wars), Haudenosaunee forces destroyed the major Wendat towns of Teanaustayé, St. Ignace II, and St. Louis in 1648–1649. After burning Sainte-Marie and wintering on Christian Island (Gahoendoe), the confederacy dispersed: one group travelled east down the St. Lawrence to settle near Québec City — founding Île d’Orléans, Lorette, and modern Wendake in Nionwentsïo (“new Huron Country”); others moved west with Tionontati (Petun) allies through Michilimackinac, Detroit–Windsor (Anderdon), and Ohio as the Wyandot, before 19th-century US removals relocated many to Kansas and Oklahoma (Wyandotte Nation); still others were adopted into Haudenosaunee nations.',
  news: [
    {
      date: 'Ongoing',
      headline: 'Ancestral homeland remembered alongside modern Nionwentsïo',
      summary: 'Citizens of the Huron-Wendat Nation in Wendake, Québec, and Wyandot nations maintain active cultural, diplomatic, and archaeological ties to Wendake Ęhen (Old Huronia).',
      url: 'https://www.thecanadianencyclopedia.ca/en/article/huron',
    },
  ],
  communities: ['Ossossané (historic)', 'Cahiagué (historic)', 'Teanaustayé (historic)', 'Sainte-Marie among the Hurons', 'Christian Island / Gahoendoe', 'Modern descendant: Wendake (QC)'],
  wikiUrl: 'https://en.wikipedia.org/wiki/Wendat_Confederacy',
};

export const LANGUAGE_FAMILY_LEGEND: { group: LanguageColorGroup; label: string; swatch: string }[] = [
  { group: 'algonquian', label: 'Algonquian', swatch: '#CB6D45' },
  { group: 'inuit', label: 'Inuit', swatch: '#96C3E3' },
  { group: 'metis', label: 'Métis', swatch: '#963339' },
  { group: 'dene', label: 'Na-Dene', swatch: '#5E7757' },
  { group: 'salishan', label: 'Salishan', swatch: '#D46684' },
  { group: 'iroquoian', label: 'Iroquoian', swatch: '#684E82' },
  { group: 'wakashan', label: 'Wakashan', swatch: '#497391' },
  { group: 'siouan', label: 'Oyate (Siouan)', swatch: '#4A688C' },
  { group: 'tsimshian', label: 'Gityup (Tsimshian)', swatch: '#C7A84E' },
  { group: 'haida-ktunaxa', label: 'Isolates', swatch: '#4B4F54' },
];

export function getPrimaryAgreementForSelection(
  country: CountryRecord,
  selectedSubName?: string | null
): TreatyLink | null {
  if (selectedSubName) {
    const low = selectedSubName.toLowerCase();
    if (country.id === 'fc-0') {
      if (low.includes('inuvialuit') || low.includes('nunakput')) {
        return {
          name: 'Inuvialuit Settlement Agreement (ISA)',
          year: '1984',
          url: 'https://en.wikipedia.org/wiki/Inuvialuit_Final_Agreement',
        };
      }
      if (low.includes('inuinnait') || low.includes('nunaput')) {
        return {
          name: 'Inuvialuit Settlement Agreement (ISA) & Nunavut Agreement',
          year: '1984 / 1993',
          url: 'https://en.wikipedia.org/wiki/Inuvialuit_Final_Agreement',
        };
      }
      if (low.includes('nunavut')) {
        return {
          name: 'Nunavut Land Claims Agreement',
          year: '1993',
          url: 'https://en.wikipedia.org/wiki/Nunavut_Land_Claims_Agreement',
        };
      }
      if (low.includes('nunavik')) {
        return {
          name: 'James Bay and Northern Québec Agreement',
          year: '1975',
          url: 'https://en.wikipedia.org/wiki/James_Bay_and_Northern_Quebec_Agreement',
        };
      }
      if (low.includes('nunatsiavut')) {
        return {
          name: 'Labrador Inuit Land Claims Agreement',
          year: '2005',
          url: 'https://en.wikipedia.org/wiki/Nunatsiavut',
        };
      }
    }
    if (country.id === 'fc-78') {
      if (low.includes('eeyou')) {
        return {
          name: 'James Bay and Northern Québec Agreement',
          year: '1975',
          url: 'https://en.wikipedia.org/wiki/James_Bay_and_Northern_Quebec_Agreement',
        };
      }
      if (low.includes('ililiwask') || low.includes('ininiwask')) {
        return {
          name: 'Treaty 9 (James Bay Treaty)',
          year: '1905–1906',
          url: 'https://en.wikipedia.org/wiki/Treaty_9',
        };
      }
    }
    if (country.id === 'fc-30') {
      if (low.includes('tsawwassen') || low.includes('sc̓əwaθen') || low.includes('scəwaθen')) {
        return {
          name: 'Tsawwassen First Nation Final Agreement',
          year: '2009',
          url: 'https://en.wikipedia.org/wiki/Tsawwassen_First_Nation',
        };
      }
      // All other constituent hən̓q̓əmin̓əm̓ təməxʷs (Musqueam, Tsleil-Waututh, Kwantlen, Katzie, Kwikwetlem, Qayqayt) are unceded
      return null;
    }
  }
  return country.treatyLinks?.[0] ?? null;
}

export function getPopulationCitation(options: {
  country?: CountryRecord | null;
  selectedSubName?: string | null;
  macroKey?: 'Wabanaki' | 'Denendeh' | null;
}): PopulationCitation {
  const { country, selectedSubName, macroKey } = options;

  if (macroKey === 'Wabanaki') {
    return {
      source: 'Statistics Canada (2021 Census) · CIRNAC First Nations Profiles · U.S. Census Bureau',
      detail:
        'Combined registered band membership and self-identified Mi’kmaw, Wolastoqey, Peskotomuhkati, Abenaki, and Penobscot populations across Atlantic Canada, Québec, and Maine.',
      url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
      linkLabel: 'Statistics Canada 2021 Census',
    };
  }

  if (macroKey === 'Denendeh') {
    return {
      source: 'Statistics Canada (2021 Census — Athabaskan/Dene) · CIRNAC · Dene Nation',
      detail:
        'Approximate combined population across Dene / Northern Athabaskan First Nations in NT, YT, BC, AB, SK, MB, and Alaska Native regional enrollments.',
      url: 'https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/index.cfm?Lang=E',
      linkLabel: 'Statistics Canada 2021 Census Profiles',
    };
  }

  if (country?.id === 'fc-0') {
    const low = (selectedSubName ?? '').toLowerCase();
    if (low.includes('nunavut') && !low.includes('inuinnait') && !low.includes('nunaput')) {
      return {
        source: 'Statistics Canada, 2021 Census of Population (Inuit Identity — Nunavut)',
        detail: '30,865 Inuit residing in Nunavut (Statistics Canada Catalogue No. 98-10-0264-01).',
        url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/page.cfm?topic=9&lang=E&dguid=2021A000262',
        linkLabel: 'StatCan 2021 Focus on Geography: Nunavut',
      };
    }
    if (low.includes('nunavik')) {
      return {
        source: 'Statistics Canada, 2021 Census of Population (Inuit Identity — Nunavik)',
        detail: '12,590 Inuit residing in the Nunavik region of northern Québec (Cat. No. 98-10-0264-01).',
        url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/page.cfm?topic=9&lang=E&dguid=2021A00032499',
        linkLabel: 'StatCan 2021 Focus on Geography: Nunavik',
      };
    }
    if (low.includes('inuvialuit') || low.includes('nunakput')) {
      return {
        source: 'Statistics Canada, 2021 Census of Population (Inuvialuit Settlement Region)',
        detail: '3,145 Inuit residing in the Inuvialuit Settlement Region / Nunakput (Cat. No. 98-10-0264-01).',
        url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
        linkLabel: 'Statistics Canada 2021 Census — Inuit Nunangat',
      };
    }
    if (low.includes('nunatsiavut')) {
      return {
        source: 'Statistics Canada, 2021 Census of Population (Inuit Identity — Nunatsiavut)',
        detail: '2,095 Inuit residing in the Nunatsiavut region of northern Labrador (Cat. No. 98-10-0264-01).',
        url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
        linkLabel: 'Statistics Canada 2021 Census — Inuit Nunangat',
      };
    }
    if (low.includes('inuinnait') || low.includes('nunaput')) {
      return {
        source: 'Statistics Canada (2021 Census — Kitikmeot West, Ulukhaktok & Paulatuk)',
        detail:
          '~2,800 Inuinnait across Cambridge Bay, Kugluktuk, Gjoa Haven, Taloyoak, Ulukhaktok, and Paulatuk within Nunavut and Nunakput.',
        url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
        linkLabel: 'Statistics Canada 2021 Census',
      };
    }
    return {
      source: 'Statistics Canada, 2021 Census of Population (Indigenous Peoples — Inuit)',
      detail:
        '70,545 Inuit across Canada, including 48,690 living inside the four regions of Inuit Nunangat (Cat. No. 98-10-0264-01).',
      url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
      linkLabel: 'Statistics Canada 2021 Census — Inuit',
    };
  }

  if (country?.id === 'fc-12') {
    return {
      source: 'Statistics Canada, 2021 Census of Population (Indigenous Identity — Métis)',
      detail: '624,220 people in Canada reported a Métis identity in the 2021 Census.',
      url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
      linkLabel: 'Statistics Canada 2021 Census — Métis',
    };
  }

  if (country?.id === 'treaty-9') {
    return {
      source: 'Nishnawbe Aski Nation (NAN) · CIRNAC First Nations Profiles',
      detail: 'Combined registered membership across the 49 First Nations of Treaty 9 / Nishnawbe Aski (~45,000 citizens).',
      url: 'https://www.nan.ca/',
      linkLabel: 'Nishnawbe Aski Nation',
    };
  }

  if (country?.id === 'wendake-ehen') {
    return {
      source: 'The Canadian Encyclopedia — Huron-Wendat · Bruce G. Trigger (Children of Aataentsic)',
      detail: 'Pre-epidemic Wendat Confederacy population in Huronia is estimated at roughly 20,000–30,000 before declining sharply during the 1630s–1640s epidemics and 1649 dispersal.',
      url: 'https://www.thecanadianencyclopedia.ca/en/article/huron',
      linkLabel: 'Canadian Encyclopedia — Huron-Wendat',
    };
  }

  if (country?.id === 'fc-78') {
    return {
      source: 'Statistics Canada (2021 Census — Cree Identity) · CIRNAC First Nations Profiles',
      detail:
        'Combined Cree identity and band registry counts across East Cree, Moose Cree, Swampy Cree, Woods Cree, Woodland Cree, Rocky Cree, Rocky Mountain Cree, and Plains Cree nations (~356,000).',
      url: 'https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Index.cfm?Lang=E',
      linkLabel: 'Statistics Canada 2021 Census — Cree',
    };
  }

  if (country?.id === 'fc-11') {
    return {
      source: 'Statistics Canada (2021 Census — Ojibway, Oji-Cree & Algonquin) · CIRNAC',
      detail:
        'Approximate combined population across Ojibwe, Oji-Cree, Saulteaux, Odawa, Mississauga, Potawatomi, and Algonquin nations (~284,000+).',
      url: 'https://fnp-ppn.aadnc-aandc.gc.ca/fnp/Main/Search/SearchFN.aspx',
      linkLabel: 'CIRNAC First Nations Profiles',
    };
  }

  const label = country?.populationLabel ?? 'Recorded estimate';
  const nation = country?.populationDemonym ?? country?.nationName ?? 'Indigenous';
  const communities = country?.communities?.slice(0, 3).join(', ');
  return {
    source: 'CIRNAC First Nations Profiles (Indigenous Services Canada) · Statistics Canada 2021 Census',
    detail: communities
      ? `Estimated ${nation} population (${label}) drawn from First Nations band registries and 2021 Census profiles across ${communities}.`
      : `Estimated ${nation} population (${label}) drawn from First Nations band registries and 2021 Census profiles.`,
    url: 'https://fnp-ppn.aadnc-aandc.gc.ca/fnp/Main/Search/SearchFN.aspx',
    linkLabel: 'CIRNAC First Nations Profiles',
  };
}

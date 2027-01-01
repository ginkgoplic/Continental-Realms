export type DefaultIndexNode =
  | {
      kind: 'macro';
      key: 'Wabanaki' | 'Denendeh';
      label: string;
      subtitle?: string;
      color: string;
      noColor?: boolean;
      unbold?: boolean;
      noteworthy?: boolean;
    }
  | {
      kind: 'country';
      id: string;
      label?: string;
      noteworthy?: boolean;
      showSubs?: boolean;
      noColor?: boolean;
      unbold?: boolean;
      /** Extra full-country children rendered in bold + colour style inside this dropdown (e.g. liǧʷiłdaʔx̌ʷ under Kwakwa̱ka̱'wakw A̱wi'nakola) */
      extraCountryChildIds?: string[];
    }
  | {
      kind: 'group';
      key: string;
      label: string;
      subtitle?: string;
      color: string;
      childIds: string[];
      childLabelOverrides?: Record<string, string>;
      unboldChildIds?: string[];
      noColor?: boolean;
      unbold?: boolean;
      noteworthy?: boolean;
    };

/**
 * Exact default curated index order (shown when none of By Country / By Nation / By Region is pressed).
 */
export const DEFAULT_INDEX_NODES: DefaultIndexNode[] = [
  { kind: 'country', id: 'fc-0', showSubs: true }, // Inuit Nunangat
  { kind: 'macro', key: 'Wabanaki', label: 'Wabanaki', subtitle: 'Dawnland', color: '#D8AE4E', noColor: true, noteworthy: true },
  { kind: 'country', id: 'fc-10', noteworthy: true, showSubs: true }, // Haudenosauneega (Kanien'ke, etc.)
  { kind: 'country', id: 'fc-4', label: 'Nionwentsïo' }, // Direct entry (removed from Wendake folder)
  { kind: 'country', id: 'fc-2' }, // Nitassinan
  { kind: 'country', id: 'fc-1' }, // St'aschinuw
  { kind: 'country', id: 'fc-3' }, // Nitaskinan
  { kind: 'country', id: 'fc-11', showSubs: true }, // Anishinaabewaki
  { kind: 'country', id: 'fc-78', showSubs: true, noColor: true, unbold: true }, // Creelands
  { kind: 'country', id: 'fc-12' }, // Michif Piyii
  {
    kind: 'group',
    key: 'oyatelands',
    label: 'Oyatelands',
    color: '#4A688C',
    unbold: true,
    childIds: ['fc-13', 'fc-16'], // Oyate Makoče (Dakota/Lakota/Nakota) + Ĩyãħé Mąkóce (Stoney Nakoda)
  },
  {
    kind: 'group',
    key: 'blackfoot',
    label: 'Blackfoot Country',
    color: '#9E3C4E',
    childIds: ['fc-14', 'fc-15'], // Nitawahsin-nanni + Tsúùtʼínà Nìsk’ā
  },
  { kind: 'macro', key: 'Denendeh', label: 'Denendeh', color: '#5E7757' },
  { kind: 'country', id: 'fc-58', showSubs: true }, // Lingít Aaní
  { kind: 'country', id: 'fc-17' }, // Ktunaxa ɁamakɁis
  {
    kind: 'group',
    key: 'salishlands',
    label: 'Salishlands',
    color: '#D46684',
    unbold: true,
    childIds: [
      'fc-19', // Syilx
      'fc-18', // Sinixt
      'fc-20', // Secwépemc
      'fc-21', // Nlaka'pamux
      'fc-22', // St'át'imc
      'fc-27', // Sechelt (shíshálh)
      'fc-28', // Squamish
      'fc-30', // hən̓q̓əmin̓əm̓ / si:ɁemaɁɬ təməxʷ
      'fc-31', // Stó:lō (S'olh Téméxw)
      'fc-29', // S'aa'lh Tumuhw
      'fc-32', // Semiahmoo (Semyome)
      'fc-33', // W̱SÁNEĆ
      'fc-34', // lək̓ʷəŋən
      'fc-35', // T'Sou-ke
      'fc-26', // K'ómoks
      'fc-25', // Tla'amin
      'fc-24', // Klahoose
      'fc-23', // Homalco
    ],
    unboldChildIds: ['fc-29'],
  },
  { kind: 'country', id: 'fc-38', showSubs: true }, // Nuu-chah-nulth Hahoulthee
  { kind: 'country', id: 'fc-37' }, // Ditidaht
  { kind: 'country', id: 'fc-36' }, // Pacheedaht
  {
    kind: 'country',
    id: 'fc-39',
    showSubs: true,
    extraCountryChildIds: ['fc-40'], // liǧʷiłdaʔx̌ʷ ʔəwin̓akola rendered LAST under Kwakwa̱ka̱'wakw A̱wi'nakola
  },
  { kind: 'country', id: 'fc-42' }, // ? Wuikinuxv W̓áwís
  { kind: 'country', id: 'fc-43' }, // Kulhulmcilh (Nuxalk)
  { kind: 'country', id: 'fc-44' }, // w̓áxv:w̓uísax̌v (Heiltsuk)
  { kind: 'country', id: 'fc-45' }, // ? x̣àʼisla w̓áwís
  {
    kind: 'group',
    key: 'gityup',
    label: 'La̱xyuubm Gityup',
    color: '#C7A84E',
    noColor: true,
    unbold: true,
    childIds: ['fc-54', 'fc-55', 'fc-50', 'fc-79', 'fc-56', 'fc-52', 'fc-53', 'fc-51', 'fc-80'],
  },
  { kind: 'country', id: 'fc-59' }, // Laxwiiyip Tsetsaut
  { kind: 'country', id: 'fc-57', label: 'Haida Gwaii' },
];

/** Distinct flag-inspired Arctic blues when Inuit Nunangat splits (Nunaput noticeably lightest).
 *  NOTE — Saved ice-blue/white backup palette for main Inuit Nunangat (currently soapstone greys are desired):
 *  - Inuvialuit / Nunakput: '#7DB7F2'
 *  - Inuinnait / Nunaput:   '#EDF6FC' (ice white-blue)
 *  - Nunavut:               '#B5D9F2' (crisp Arctic sky blue)
 *  - Nunavik:               '#6D92D4' (cobalt ice blue)
 *  - Nunatsiavut:           '#94C2E6' (bright Labrador ice blue)
 */
export const INUIT_SUB_COLORS = [
  '#80868C', // Inuvialuit Nunangat (Nunakput — soapstone slate)
  '#C4C9CE', // Inuinnait Nunangat (Nunaput — softest light soapstone)
  '#9DA3A9', // Nunavut — mid soapstone grey
  '#6C7379', // Nunavik — deep soapstone grey
  '#B0B6BC', // Nunatsiavut — pale soapstone grey
];

/** Distinct warm/cool variations when other macro-countries split */
export const CREELANDS_SUB_COLORS = [
  '#D47D4A', // Eeyou Istchee
  '#BC5A3A', // Ililiwaskiy
  '#DC9252', // Ininiwaskiy
  '#C4683E', // Nêhinawaskiy
  '#CE7443', // Nīhithawaskiy
  '#DF9B59', // nêhiyâwaskiy
  '#C96E41', // Nīhiyawaskiy
  '#B65436', // Īthiniwaskiy
  '#D7874D', // Niy'yaw Askiy
];

export const ANISHINAABE_SUB_COLORS = [
  '#C4524B', // 0 Nakawēwaki
  '#AB3E39', // 1 Anishinini-aski
  '#CF6459', // 2 Ojibwewaki
  '#9E3834', // 3 Odawawaki
  '#D67064', // 4 Misizaagiing Aki
  '#B5453F', // 5 Nitakinan
  '#C65A52', // 6 N’dakimenan
  '#E79B92', // 7 Bodéwadmiwki (Potawatomi) — lightest red in Anishinaabewaki
  '#B84842', // 8 Nbisiing Aki
];

export const HAUDENOSAUNEE_SUB_COLORS = [
  '#684E82', // Kanièn:ke (Mohawk)
  '#795E94', // Onʌyota·ke (Oneida)
  '#5A4273', // Onoñda’ge:gah (Onondaga)
  '#876BA3', // Gayogo̱hó:nǫ:gęˀ (Cayuga)
  '#6F548B', // Onöndowá’geh (Seneca)
  '#6A5084', // Tuscarora Country — strictly between Onondaga (#5A4273) and Oneida (#795E94)
];

export const OYATE_SUB_COLORS = ['#3A5678', '#5D80A6', '#48688C'];

export const WAKASHAN_SUB_COLORS = [
  '#3A617D',
  '#5E8DAA',
  '#2E5068',
  '#6F9DBB',
  '#497391',
  '#7BA9C7',
  '#365A73',
];

export const NUU_SUB_COLORS = [
  '#5A88A6',
  '#3D637E',
  '#6D9BB8',
  '#2F526A',
  '#4E7A97',
  '#7BA8C4',
];

export const LINGIT_SUB_COLORS = [
  '#4A6E6B',
  '#527773',
  '#436562',
  '#597E7A',
  '#476B68',
  '#557A76',
];

export const MIKMAW_SUB_COLORS = [
  '#DDB656',
  '#CFA244',
  '#E5C46E',
  '#C4953A',
  '#D6AC4D',
  '#E8CB7D',
  '#C99B40',
  '#DFBA5E',
];

export type ProvinceMapViewId =
  | 'present'
  | '1999'
  | '1949'
  | 'future'
  | 'treaties'
  | 'harmonized'
  | 'region-states';

export interface TreatyStepMeta {
  step: number;
  title: string;
  shortLabel: string;
  note: string;
  buttonLabel: string;
}

export const TREATY_RESPECT_STEPS: TreatyStepMeta[] = [
  {
    step: 0,
    title: 'Treaty Borders of Canada',
    shortLabel: 'Treaties Baseline',
    note: 'Historic and modern treaties cover most of Canada. So far, only one treaty — the 1993 Nunavut Land Claims Agreement — reshaped an internal border of Confederation (creating Nunavut in 1999).',
    buttonLabel: 'What if Treaties were Respected? →',
  },
  {
    step: 1,
    title: 'Step 1: Nunakput Splits Off (NWT & Yukon)',
    shortLabel: 'Nunakput (1984 IFA)',
    note: 'Under the 1984 Inuvialuit Final Agreement, the Inuvialuit Settlement Region separates from the Northwest Territories and Yukon North Slope — named Nunakput after its primary territorial riding.',
    buttonLabel: 'Next: Labrador → Nunatsiavut →',
  },
  {
    step: 2,
    title: 'Step 2: Nunatsiavut Splits from Labrador',
    shortLabel: 'Nunatsiavut (2005)',
    note: 'Under the 2005 Labrador Inuit Land Claims Agreement, Nunatsiavut becomes a recognized autonomous territory separate from Newfoundland & Labrador, governed by the Nunatsiavut Assembly.',
    buttonLabel: 'Next: Northern Québec → Nunavik →',
  },
  {
    step: 3,
    title: 'Step 3: Nunavik Splits from Québec',
    shortLabel: 'Nunavik (1975 JBNQA)',
    note: 'Flowing from the 1975 James Bay and Northern Québec Agreement (Canada’s first modern treaty), Nunavik stands alongside Nunavut, Nunakput, and Nunatsiavut as the fourth Inuit jurisdiction.',
    buttonLabel: 'Next: Eeyou Istchee (JBNQA) →',
  },
  {
    step: 4,
    title: 'Step 4: Eeyou Istchee Recognized (JBNQA)',
    shortLabel: 'Eeyou Istchee (1975)',
    note: 'The 1975 James Bay and Northern Québec Agreement was signed jointly with the Cree of Eeyou Istchee (Grand Council of the Crees). Respecting the agreement elevates Eeyou Istchee beside Nunavik.',
    buttonLabel: 'Next: Nishnawbe Aski (Treaty 9) →',
  },
  {
    step: 5,
    title: 'Step 5: Nishnawbe Aski (Treaty 9)',
    shortLabel: 'Nishnawbe Aski (1905)',
    note: 'Across northern Ontario, Treaty 9 (1905–1906) nations — Nishnawbe Aski Nation — assert treaty-based co-jurisdiction over the Hudson and James Bay watershed rather than unilateral governance from Toronto.',
    buttonLabel: 'Next: Crack the Map — Full Treaty Provinces →',
  },
  {
    step: 6,
    title: 'Full Treaty-Harmonized Provinces (56)',
    shortLabel: 'Treaty Provinces (56)',
    note: 'Extending the treaty principle across every watershed, peace covenant, and unceded homeland cracks colonial straight lines open into 56 bioregional and treaty-harmonized provinces and territories.',
    buttonLabel: 'Restart Treaty Sequence',
  },
];

export const FUTURE_SPOTLIGHTS = {
  haida: {
    id: 'future-haida',
    title: 'Haida Gwaii (Gwaiiland)',
    subtitle: 'Gaayhllxid • Gíihlagalgang “Rising Tide” Agreement (2024)',
    population: '~5,000',
    summary:
      'In April 2024, British Columbia formally recognized inherent Haida Aboriginal Title across the entirety of Haida Gwaii — including terrestrial land, protected areas, and private fee-simple properties upheld alongside Haida title — followed by federal recognition legislation.',
    question: 'With Aboriginal Title recognized across the entire archipelago, is Haida Gwaii Canada’s next territory?',
  },
  inuit: {
    id: 'future-inuit',
    title: 'Inuit Nunangat',
    subtitle: 'Four Modern Comprehensive Treaties',
    population: '~70,545',
    summary:
      'Inuit Nunangat is governed through four modern treaties: the James Bay & Northern Québec Agreement (1975, Nunavik), Inuvialuit Final Agreement (1984, Nunakput), Nunavut Land Claims Agreement (1993), and Labrador Inuit Land Claims Agreement (2005, Nunatsiavut). Whereas the Nunavut treaty produced a public, open territorial government, the other three created Inuit-specific beneficiary governments with growing parliamentary autonomy — such as the Nunatsiavut Assembly.',
    question: 'As Nunatsiavut, Nunavik, and Nunakput deepen self-government, is a federated Inuit Nunangat — or its constituent regions — Canada’s next territory?',
  },
};

/** Text labels for First Countries shown directly over Provinces & Region-States maps (clicking flips to Country-over-Province view!) */
export interface MapCountryLabel {
  id: string;
  label: string;
  x: number;
  y: number;
  size: number;
  macroKey?: 'Wabanaki' | 'Denendeh';
  countryId?: string;
  minZoom?: number;
  maxZoom?: number;
}

export const PROVINCE_COUNTRY_LABELS: MapCountryLabel[] = [
  // Macro-level labels visible at default zoom
  { id: 'lbl-inuit', label: 'Inuit Nunangat', x: 640, y: 200, size: 15, countryId: 'fc-0' },
  { id: 'lbl-denendeh', label: 'Denendeh', x: 350, y: 315, size: 14, macroKey: 'Denendeh', maxZoom: 1.85 },
  { id: 'lbl-creelands', label: 'Creelands', x: 585, y: 495, size: 13.5, countryId: 'fc-78' },
  { id: 'lbl-anish', label: 'Anishinaabewaki', x: 745, y: 605, size: 12.5, countryId: 'fc-11' },
  { id: 'lbl-nitassinan', label: 'Nitassinan', x: 965, y: 475, size: 11.5, countryId: 'fc-2' },
  { id: 'lbl-wabanaki', label: 'Wabanaki', x: 1052, y: 590, size: 11.5, macroKey: 'Wabanaki', maxZoom: 1.85 },
  { id: 'lbl-haud', label: 'Haudenosauneega', x: 878, y: 684, size: 10, countryId: 'fc-10' },
  { id: 'lbl-blackfoot', label: 'Blackfoot Country', x: 368, y: 562, size: 10.5, countryId: 'fc-14' },
  { id: 'lbl-oyate', label: 'Oyate Makoče', x: 515, y: 625, size: 10, countryId: 'fc-13' },
  { id: 'lbl-haida', label: 'Haida Gwaii', x: 175, y: 465, size: 9.5, countryId: 'fc-57' },
  { id: 'lbl-salish', label: 'Salishlands', x: 265, y: 555, size: 9.5, countryId: 'fc-20' },
  // Detailed constituent labels revealed when zoomed in!
  { id: 'lbl-mikmaki', label: "Mi'kma'ki", x: 1095, y: 596, size: 9.5, countryId: 'fc-8', minZoom: 1.85 },
  { id: 'lbl-wolastok', label: 'Wolastokuk', x: 1020, y: 590, size: 8.5, countryId: 'fc-5', minZoom: 1.85 },
  { id: 'lbl-ndakina', label: "N'dakina", x: 960, y: 628, size: 8, countryId: 'fc-9', minZoom: 1.85 },
  { id: 'lbl-dehcho', label: 'Dehcho Ndéh', x: 325, y: 342, size: 8.5, countryId: 'fc-69', minZoom: 1.85 },
  { id: 'lbl-tlicho', label: 'Tłı̨chǫ Ndè', x: 398, y: 298, size: 8.5, countryId: 'fc-70', minZoom: 1.85 },
  { id: 'lbl-denesuline', label: 'Nuhenéné', x: 472, y: 365, size: 8.5, countryId: 'fc-72', minZoom: 1.85 },
  { id: 'lbl-sahtu', label: 'Sahtú', x: 345, y: 258, size: 8.5, countryId: 'fc-74', minZoom: 1.85 },
  { id: 'lbl-gwichin', label: "Gwich'in", x: 260, y: 185, size: 8.5, countryId: 'fc-77', minZoom: 1.85 },
  { id: 'lbl-kaska', label: 'Kaska Dena', x: 278, y: 315, size: 8, countryId: 'fc-65', minZoom: 1.85 },
];

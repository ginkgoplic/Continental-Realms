export type PageId = 'provinces' | 'countries';

export type BaseMapMode = 'terrain' | 'borders';
export type CountryViewMode = 'altogether' | 'individual';
export type LabelMode = 'all' | 'basic' | 'english' | 'native' | 'only';

export type ProvinceConfigId =
  | 'modern'
  | 'inuit-nunangat'
  | 'treaty-56'
  | 'haida-dotted-nunavik'
  | 'independent-nunavik'
  | 'region-states';

export type RegionGroup =
  | 'Arctic & Subarctic'
  | 'Pacific Coast'
  | 'Plateau & Interior'
  | 'Plains & Prairies'
  | 'Great Lakes & Shield'
  | 'Atlantic & St. Lawrence';

export type TreatyStatus =
  | 'Unceded'
  | 'Historic Treaty'
  | 'Modern Treaty'
  | 'Peace & Friendship'
  | 'Mixed / Overlapping';

export type LanguageColorGroup =
  | 'dene'
  | 'salishan'
  | 'algonquian'
  | 'iroquoian'
  | 'wakashan'
  | 'inuit'
  | 'siouan'
  | 'haida-ktunaxa'
  | 'tsimshian'
  | 'metis';

export type OfficialFlagId =
  | 'mikmaq'
  | 'haudenosaunee'
  | 'anishinaabe'
  | 'metis'
  | 'haida'
  | 'innu'
  | 'naskapi'
  | 'atikamekw'
  | 'abenaki'
  | 'wabanaki'
  | 'wendat'
  | 'eeyou'
  | 'oyate'
  | 'nisgaa'
  | 'cree'
  | 'blackfoot'
  | 'pikuni'
  | 'tlicho'
  | 'wetsuweten'
  | 'nuuchahnulth'
  | 'wolastokuk'
  | 'secwepemc'
  | 'ktunaxa'
  | 'syilx'
  | 'musqueam'
  | 'squamish'
  | 'wsanec'
  | 'semiahmoo'
  | 'tsouke'
  | 'tlaamin'
  | 'klahoose'
  | 'haisla'
  | 'heiltsuk'
  | 'nuxalk'
  | 'wuikinuxw'
  | 'inuit'
  | 'nunavut'
  | 'nunavik'
  | 'nunatsiavut'
  | 'inuvialuit'
  | 'treaty9'
  | 'stoney'
  | 'tsuutina'
  | 'ililiwaskiy'
  | 'nipissing'
  | 'passamaquoddy'
  | 'tahltan'
  | 'gwichin'
  | 'hwechin'
  | 'danezaa'
  | 'sahtu'
  | 'dehcho'
  | 'denetha'
  | 'mushkegowuk';

export interface SubGeom {
  name: string;
  d: string;
  cx: number;
  cy: number;
}

export interface GeoPolygon {
  id: string;
  rawKey: string;
  color: string | null;
  subs: string[];
  subGeoms?: SubGeom[];
  /** Optional expanded/refined path used specifically in the Individual Territory View */
  individualD?: string;
  d: string;
  cx: number;
  cy: number;
  area: number;
  bbox: [number, number, number, number];
}

export type UnitHierarchyRank = 'confederacy' | 'country' | 'territory';

export interface TreatyLink {
  name: string;
  year?: string;
  url: string;
}

export interface NewsItem {
  date: string;
  headline: string;
  summary: string;
  url?: string;
}

export interface PopulationCitation {
  source: string;
  detail: string;
  url: string;
  linkLabel: string;
}

export interface CountryRecord extends GeoPolygon {
  displayName: string;
  /** Optional 2nd-level alternate native name (e.g. Očhéthi Šakówiŋ, Innu Assi, Nehirowisi Aski, Nuxalkulmc) */
  alternateName?: string;
  syllabics?: string;
  /** Standard English nation name shown in parentheses ONLY when not already clearly in displayName */
  nationInParens: string | null;
  nationName: string;
  /** Plural & native script display for metadata sidebar */
  nationPlural: string;
  nationNativeScript?: string;
  /** Constituent peoples (e.g. Inuvialuit, Inuinnait for Inuit) */
  peoples?: string[];
  /** Hover etymology blip for country/nation name */
  nameEtymology: string;
  /** Optional notes on real-world name usage and territorial consciousness */
  nameUsageNote?: string;
  /** Macro-country grouping used in "By Country" sort (e.g. Denendeh, Wabanaki, Inuit Nunangat) */
  macroCountry: string;
  /** Optional secondary affiliation (e.g. Tsúùtʼínà Nìsk’ā belongs to both Denendeh & Blackfoot Country) */
  secondaryGroup?: string;
  /** Alphabetical nation group label used in "By Nation" and directory sorting */
  nationGroup: string;
  /** Whether this record is itself a confederacy, country, or territory */
  unitRank: UnitHierarchyRank;
  /** Whether this record's constituent subGeoms are countries or territories */
  subUnitRank?: 'country' | 'territory';
  /** Related group key for Individual Territory View (null = show NO other countries!) */
  relatedGroup: 'wabanaki' | 'dene' | null;
  /** Order index inside relatedGroup (e.g. Dehcho first, Tsilhqot'in/Wet'suwet'en/Nedut'en last) */
  relatedOrder?: number;
  languageGroup: LanguageColorGroup;
  secondaryLanguageGroup?: LanguageColorGroup;
  languageFamily: string;
  languagesSpoken: string[];
  languageScript?: string;
  languageNote: string;
  region: RegionGroup;
  /** Modern Canadian provinces & territories overlapped */
  overlappingProvinces: string[];
  population: number;
  populationLabel: string;
  /** Nation demonym inserted before Population (e.g. "Mi'kmaw Population", "Inuit Population") */
  populationDemonym?: string;
  /** Interactive hover breakdown for multi-group countries */
  populationSubgroups?: { label: string; count: string }[];
  treatyStatus: TreatyStatus;
  treatyNote: string;
  treatyLinks: TreatyLink[];
  fillColor: string;
  /** Exact border (0), light blur (3.2), or heavy prairie blur (8.5) — always land-clipped! */
  edgeBlur: 'exact' | 'light' | 'heavy';
  blurStdDev: number;
  /** Official flag IDs — empty array means NO flag is displayed on the article */
  officialFlags: { id: OfficialFlagId; label: string }[];
  /** Basic primary/secondary/accent colors kept for subtle Politics map dots */
  flag: {
    primary: string;
    secondary: string;
    accent: string;
  };
  summary: string;
  geography: string;
  governance: string;
  history: string;
  news: NewsItem[];
  communities: string[];
  wikiUrl: string;
}

export interface ProvinceConfigMeta {
  id: ProvinceConfigId;
  title: string;
  shortTitle: string;
  subtitle: string;
  unitCountLabel: string;
  description: string;
  nunavikStatus: string;
  haidaStatus: string;
  treatyPrinciple: string;
}

export type ArticleKind = 'country' | 'macro' | 'treaty';

export interface ArticleSection {
  id: string;
  title: string;
  body: string;
  kind: 'intro' | 'standard';
}

export interface ArticleCitation {
  num: number;
  title: string;
  authorOrPublisher?: string;
  date?: string;
  url?: string;
  doi?: string;
  formatted: string;
  /** Optional secondary links preserved from multi-link curated citations */
  extraLinks?: { text: string; url: string }[];
}

export interface SidebarNewsItem {
  id: string;
  date: string;
  source?: string;
  headline: string;
  summary: string;
  url?: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface ArticleDocument {
  key: string;
  kind: ArticleKind;
  title: string;
  sections: ArticleSection[];
  sectionOrder: string[];
  citations: ArticleCitation[];
  news: SidebarNewsItem[];
  updatedAt: string;
  versionNumber: number;
  customFillColor?: string;
  colorHistory?: string[];
  subCustomColors?: Record<string, string>;
}

export interface ArticleVersionSnapshot {
  versionId: string;
  versionNumber: number;
  savedAt: string;
  summaryNote?: string;
  data: ArticleDocument;
}


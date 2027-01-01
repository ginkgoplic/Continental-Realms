export type AboriginalLandType = 'Indian Reserve' | 'Land Claim' | 'Indian Land' | string;

export interface ReserveOverride {
  /** Override Country ID (e.g. 'fc-10', 'fc-0', 'fc-78') or macro key ('Wabanaki', 'Denendeh') */
  nationKey?: string;
  /** Optional explicit nation display label when different from Country displayName */
  nationLabelOverride?: string;
  /** Optional explicit hex fill colour override (used when nation colour is displayed) */
  color?: string;
  /** Optional clean human-readable display name replacing auto-formatted NAME1 */
  displayName?: string;
  /** Short editorial description shown in hovercards & fallback summaries */
  description?: string;
  /** Full archival article markdown/paragraphs for the Reserve article view */
  article?: string;
}

export interface ReserveRecord {
  id: string;
  name1: string;
  displayName: string;
  altype: AboriginalLandType;
  matchedCountryId: string;
  matchedCountryName: string;
  matchedNationName: string;
  matchedColor: string;
  matchMethod: 'override' | 'name' | 'spatial' | 'estimated';
  isSharedDominant: boolean;
  secondaryNationNames: string[];
  description?: string;
  article?: string;
  centerLonLat: [number, number] | null;
  bboxLonLat: [number, number, number, number] | null;
  bboxAreaDeg: number;
}

export const RESERVES_TOPOJSON_URL =
  'https://gist.githubusercontent.com/ginkgoplic/89416dc6670458f40d254c67b61ae761/raw/reserves_ca.topojson';

/**
 * Manual overrides keyed strictly by feature.properties.NAME1 from reserves_ca.topojson.
 * Supports overriding nationKey (country ID or macro key), color, displayName, description, and article.
 */
export const RESERVE_OVERRIDES: Record<string, ReserveOverride> = {
  'SIX NATIONS INDIAN RESERVE NO. 40': {
    nationKey: 'fc-10',
    displayName: 'Six Nations of the Grand River (No. 40)',
    description:
      'The most populous First Nation reserve in Canada, encompassing all six Haudenosaunee Confederacy nations along the Grand River in southern Ontario.',
    article: `Six Nations of the Grand River (Indian Reserve No. 40) sits along the Grand River in southern Ontario and is the only reserve community in North America where all six nations of the Haudenosaunee Confederacy — Mohawk (Kanienʼkeháːka), Cayuga (Gayogo̱hó꞉nǫʼ), Onondaga (Onoñdaʼgegaʼ), Oneida (Onʌyoteʔa·ká·), Seneca (Onödowáʼga꞉), and Tuscarora (Ska꞉rùːręʔ) — live together as a single polity.

Following the American Revolutionary War, the 1784 Haldimand Proclamation granted the Six Nations Confederacy a tract extending six miles deep on each side of the Grand River from its mouth to its source. Over the nineteenth and twentieth centuries, successive Crown surrenders, leases, and boundary reductions shrank the recognized reserve footprint to roughly five percent of the original Haldimand Tract.

Today Six Nations remains a vital centre of Haudenosaunee governance, Hodinöhsö:niʼ Confederacy Council tradition, immersion schooling in Cayuga and Mohawk, and ongoing land-rights assertion along the Grand River corridor.`,
  },
  'KANESATAKE LANDS': {
    nationKey: 'fc-10',
    displayName: 'Kanesatake (Kanienʼkeháːka Lands)',
    description:
      'Kanienʼkeháːka (Mohawk) community at the confluence of the Ottawa and St. Lawrence rivers in western Québec, federally classified as Indian Land.',
    article: `Kanesatake is a Kanienʼkeháːka (Mohawk) territory situated along the Lake of Two Mountains (Lac des Deux Montagnes) near Oka, Québec. Unlike standard reserves created under the Indian Act, Kanesatake is uniquely categorized in federal land records as "Indian Land" — reflecting centuries of unresolved Crown and Sulpician title disputes dating back to 1717.

Longstanding Kanienʼkeháːka stewardship of the Pines and surrounding territory came into international focus during the 1990 Resistance at Kanesatake (Oka Crisis), when community land defenders opposed municipal expansion over ancestral burial grounds.

Governance and land jurisdiction at Kanesatake continue to involve both the Mohawk Council of Kanesatake and traditional Longhouse Clan Mothers following the Kaianereʼkó꞉wa (Great Law of Peace).`,
  },
  'NUNAVUT LAND CLAIMS AGREEMENT – IQALUIT INUIT OWNED LAND': {
    nationKey: 'fc-0',
    displayName: 'Iqaluit Inuit Owned Land (NLCA)',
    description:
      'Inuit Owned Land parcel surrounding Nunavut’s capital at Frobisher Bay, established under the 1993 Nunavut Land Claims Agreement.',
    article: `Under the 1993 Nunavut Land Claims Agreement (NLCA), Inuit of Nunavut retained fee-simple title to roughly 356,000 square kilometres of Inuit Owned Lands across the Qikiqtani, Kivalliq, and Kitikmeot regions, including parcels immediately adjacent to Iqaluit at the head of Frobisher Bay.

Administered by the Qikiqtani Inuit Association alongside Nunavut Tunngavik Incorporated, Inuit Owned Lands include both surface and subsurface rights and protect coastal harvesting camps, travel corridors, and community-governed development.`,
  },
  'INUVIALUIT LANDS': {
    nationKey: 'fc-0',
    displayName: 'Inuvialuit Settlement Region Lands (Nunakput)',
    description:
      'Private Inuvialuit-owned lands across the Mackenzie Delta, Tuktoyaktuk Peninsula, Banks Island, and western Arctic coast under the 1984 Inuvialuit Final Agreement.',
    article: `Established by the 1984 Inuvialuit Final Agreement (Western Arctic Claim) — the first comprehensive modern land claim in northern Canada — Inuvialuit Lands encompass approximately 91,000 square kilometres of fee-simple private land held collectively by the Inuvialuit across Nunakput.

Managed through the Inuvialuit Regional Corporation and community corporations in Aklavik, Inuvik, Paulatuk, Sachs Harbour, Tuktoyaktuk, and Ulukhaktok, these lands safeguard beluga calving estuaries, caribou calving grounds, and Inuvialuit self-government.`,
  },
  'TLICHO LANDS': {
    nationKey: 'fc-70',
    displayName: 'Tłı̨chǫ Lands (Mǫwhì Gogha Dè Nı̨ı̨tłèè)',
    description:
      'Self-governing Tłı̨chǫ Dene lands between Great Slave Lake and Great Bear Lake, recognized under the 2003 Tłı̨chǫ Agreement.',
    article: `Tłı̨chǫ Lands encompass a 39,000-square-kilometre block of self-governing Dene territory lying across the traditional corridor between Whatì, Behchokǫ̀, Gamètì, and Wekweètì in the Northwest Territories.

Recognized under the 2003 Tłı̨chǫ Land Claims and Self-Government Agreement — the first combined comprehensive land claim and self-government treaty in the Northwest Territories — the Tłı̨chǫ Government exercises lawmaking authority over Tłı̨chǫ citizens, land stewardship, language, and resource co-management throughout Mǫwhì Gogha Dè Nı̨ı̨tłèè.`,
  },
  'SAHTU LANDS': {
    nationKey: 'fc-74',
    displayName: 'Sahtú Dene & Métis Settlement Lands',
    description:
      'Comprehensive land claim lands surrounding Great Bear Lake (Sahtú) and the central Mackenzie Valley under the 1993 Sahtu Dene and Metis Agreement.',
    article: `Sahtú Lands span the central Mackenzie Valley and Great Bear Lake watershed under the 1993 Sahtu Dene and Metis Comprehensive Land Claim Agreement.

Encompassing roughly 41,437 square kilometres of settlement lands around Délı̨nę, Tulítʼa, Norman Wells, Fort Good Hope, and Colville Lake, the agreement protects Dene and Métis land ownership, water co-management across Sahtú (Great Bear Lake), and community-led self-government negotiations such as the Délı̨nę Gotʼı̨nę Government.`,
  },
  "GWICH'IN LANDS": {
    nationKey: 'fc-77',
    displayName: 'Gwich’in Settlement Lands (NWT)',
    description:
      'Dene land-claim parcels across the Mackenzie Delta and Peel River watershed held under the 1992 Gwich’in Comprehensive Land Claim Agreement.',
    article: `Recognized by the 1992 Gwich’in Comprehensive Land Claim Agreement, Gwich’in Lands cover more than 22,000 square kilometres in the Beaufort-Delta region around Fort McPherson (Teetł’it Zheh), Tsiigehtchic, Aklavik, and Inuvik, alongside adjacent Yukon overlap lands.

The Gwich’in Tribal Council administers these lands to protect Peel Watershed rivers, Porcupine Caribou habitat, and Teetł’it Gwich’in harvesting rights.`,
  },
  CHISASIBI: {
    nationKey: 'fc-78',
    displayName: 'Chisasibi (Category IA Cree Lands)',
    description:
      'Coastal Eeyou Istchee Category IA lands at the mouth of the La Grande River on James Bay under the James Bay and Northern Québec Agreement.',
    article: `Chisasibi’s Category IA lands lie along the lower La Grande River and eastern shore of James Bay within Eeyou Istchee. Established under the 1975 James Bay and Northern Québec Agreement (JBNQA), Category IA lands are held under Cree community jurisdiction while surrounding Category II and III territories carry protected Cree harvesting and co-management rights.

In 1980, residents relocated from Fort George Island to the south bank of La Grande River following hydroelectric development.`,
  },
  MISTISSINI: {
    nationKey: 'fc-78',
    displayName: 'Mistissini (Category IA Cree Lands)',
    description:
      'Eeyou Istchee Category IA lands at the southern tip of Lake Mistassini under the James Bay and Northern Québec Agreement.',
    article: `Mistissini is the largest Cree community in Eeyou Istchee by land area and population, situated at the southern outlet of Lake Mistassini. Its Category IA lands are governed locally under the James Bay and Northern Québec Agreement and the Cree Nation of Mistissini.`,
  },
  KAWAWACHIKAMACH: {
    nationKey: 'fc-1',
    displayName: 'Kawawachikamach (Naskapi Category IA-N Lands)',
    description:
      'Subarctic Naskapi Nation community lands near Schefferville under the 1978 Northeastern Québec Agreement.',
    article: `Kawawachikamach comprises the Category IA-N lands of the Naskapi Nation of Kawawachikamach under the 1978 Northeastern Québec Agreement. Located on Lake Matemace northeast of Schefferville in St’aschinuw, the community maintains local self-government and exclusive trapping and hunting protections across surrounding Category II-N lands.`,
  },
  'FORT MCKAY INDIAN RESERVE NO. 174': {
    nationKey: 'fc-72',
    displayName: 'Fort McKay Indian Reserve No. 174',
    description:
      'Athabasca River Dene & Cree reserve community within Treaty 8 territory in northeastern Alberta.',
    article: `Fort McKay Indian Reserve No. 174 lies along the Athabasca River north of Fort McMurray within Treaty 8 territory. Home to the Fort McKay First Nation (Denesuline and Cree citizens), the reserve sits at the heart of the Lower Athabasca region where the Nation actively asserts Treaty 8 environmental protections and cumulative-effects stewardship.`,
  },
  'SELKIRK FIRST NATION': {
    nationKey: 'fc-63',
    displayName: 'Selkirk First Nation Settlement Lands',
    description:
      'Northern Tutchone self-governing settlement lands around Pelly Crossing and Fort Selkirk in central Yukon.',
    article: `Selkirk First Nation Settlement Lands encompass Northern Tutchone territory along the Pelly and Yukon rivers, including the historic gathering place of Fort Selkirk. Under its 1997 Final and Self-Government Agreements, the Selkirk First Nation exercises lawmaking, land management, and heritage protection across its settlement parcels.`,
  },
  'TESLIN TLINGIT COUNCIL': {
    nationKey: 'fc-58',
    displayName: 'Teslin Tlingit Council Settlement Lands',
    description:
      'Self-governing Inland Tlingit (Deisleen Ḵwáan) settlement lands around Teslin Lake in southern Yukon.',
    article: `Teslin Tlingit Council Settlement Lands cover key Inland Tlingit (Deisleen Ḵwáan) territories around Teslin Lake and the Nisutlin River watershed. Under the 1993 Final and Self-Government Agreements, the five Tlingit Clans govern settlement lands through a traditional clan-based constitutional system.`,
  },
  'OROMOCTO INDIAN RESERVE NO. 26': {
    nationKey: 'fc-5',
    displayName: 'Welamukotuk (Oromocto No. 26)',
    description:
      'Wolastoqiyik (Maliseet) reserve along the Oromocto and Wolastoq (Saint John) rivers in New Brunswick.',
    article: `Oromocto Indian Reserve No. 26 (Welamukotuk) sits at the confluence of the Oromocto and Wolastoq rivers in New Brunswick. Historically a major Wolastoqey fishing and canoe-portage settlement within Wabanakia, Welamukotuk remains one of six Wolastoqey Nations in New Brunswick.`,
  },
};

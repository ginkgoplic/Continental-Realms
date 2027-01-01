export interface IndigenousCapital {
  id: string;
  name: string;
  nativeScript?: string;
  /** Subtitle shown on hovercard & popup (e.g. "Council Fire · Eeyou Istchee") */
  role: string;
  lon: number;
  lat: number;
  /** Associated First Country ID in FIRST_COUNTRIES (or subIndex if applicable) */
  countryId: string;
  subIndex?: number;
  countryLabel: string;
  tier: 'major' | 'mid';
  provinceOrState: string;
  summary: string;
  governance: string;
  history: string;
  wikiUrl: string;
}

export const INDIGENOUS_CAPITALS: IndigenousCapital[] = [
  {
    id: 'cap-nemaska',
    name: 'Nemaska',
    nativeScript: 'ᓀᒥᔅᑳᐤ',
    role: 'Capital · Eeyou Istchee',
    lon: -76.26,
    lat: 51.69,
    countryId: 'fc-78',
    subIndex: 0,
    countryLabel: 'Eeyou Istchee (Creelands)',
    tier: 'major',
    provinceOrState: 'Eeyou Istchee (Northern Québec)',
    summary:
      'Nemaska (ᓀᒥᔅᑳᐤ, “where the fish are plentiful”) sits on the shore of Champion Lake along the Rupert River watershed and serves as the administrative capital of the Cree Nation Government and the Grand Council of the Crees (Eeyou Istchee).',
    governance:
      'Following the 1975 James Bay and Northern Québec Agreement, Nemaska became the central seat of Cree regional self-government, housing the Cree Nation Government, the Cree School Board, and regional council chambers.',
    history:
      'Long a seasonal gathering point along inland canoe portages between James Bay and Lake Mistassini, the historic Nemaska Hudson’s Bay post was closed in 1970 and its community relocated and rebuilt at Champion Lake in 1977 before growing into the civic heart of Eeyou Istchee.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Nemaska',
  },
  {
    id: 'cap-iqaluit',
    name: 'Iqaluit',
    nativeScript: 'ᐃᖃᓗᐃᑦ',
    role: 'Capital · Nunavut',
    lon: -68.52,
    lat: 63.75,
    countryId: 'fc-0',
    subIndex: 2,
    countryLabel: 'Nunavut (Inuit Nunangat)',
    tier: 'major',
    provinceOrState: 'Nunavut',
    summary:
      'Iqaluit (ᐃᖃᓗᐃᑦ, “place of many fish”) lies at the head of Frobisher Bay on southern Baffin Island and serves as the territorial capital of Nunavut and seat of the Legislative Assembly and Nunavut Tunngavik Inc. headquarters.',
    governance:
      'Governed through Nunavut’s unique consensus parliamentary system grounded in Inuit Qaujimajatuqangit alongside municipal leadership and regional Qikiqtani Inuit Association institutions.',
    history:
      'For centuries an Inuit summer Arctic char fishing camp along the Sylvia Grinnell River, the site expanded after 1942 and was formally chosen by Nunavut voters in the 1995 capital plebiscite ahead of Nunavut’s creation on April 1, 1999.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Iqaluit',
  },
  {
    id: 'cap-kuujjuaq',
    name: 'Kuujjuaq',
    nativeScript: 'ᑰᔾᔪᐊᖅ',
    role: 'Capital · Nunavik',
    lon: -68.40,
    lat: 58.10,
    countryId: 'fc-0',
    subIndex: 3,
    countryLabel: 'Nunavik (Inuit Nunangat)',
    tier: 'major',
    provinceOrState: 'Nunavik (Northern Québec)',
    summary:
      'Kuujjuaq (ᑰᔾᔪᐊᖅ, “the great river”) stands near the mouth of the Koksoak River emptying into Ungava Bay and acts as the political, transportation, and administrative hub of Nunavik.',
    governance:
      'Hosts the headquarters of the Kativik Regional Government (KRG), Avataq Cultural Institute, and Makivvik Corporation offices created under the 1975 James Bay and Northern Québec Agreement.',
    history:
      'Anchored by seasonal Inuit beluga and salmon camps along the Koksoak estuary, modern Kuujjuaq grew across from historic Fort Chimo after the 1940s and remains the primary aviation and civic crossroads of Arctic Québec.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kuujjuaq',
  },
  {
    id: 'cap-nain',
    name: 'Nain',
    nativeScript: 'Naina',
    role: 'Administrative Capital · Nunatsiavut',
    lon: -61.69,
    lat: 56.54,
    countryId: 'fc-0',
    subIndex: 4,
    countryLabel: 'Nunatsiavut (Inuit Nunangat)',
    tier: 'major',
    provinceOrState: 'Nunatsiavut (Labrador)',
    summary:
      'Nain is the northernmost permanent town in Labrador and the official administrative seat of the Nunatsiavut Government under the 2005 Labrador Inuit Land Claims Agreement.',
    governance:
      'Works alongside Hopedale (the legislative capital where the Nunatsiavut Assembly convenes) as the executive administrative centre managing Inuit lands, health, education, and coastal fisheries.',
    history:
      'Established along sheltered Atlantic inlets frequented by Labrador Inuit (Nunatsiavummiut) hunters for centuries, Nain became the oldest continuous Inuit settlement in northern Labrador after 1771.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Nain,_Newfoundland_and_Labrador',
  },
  {
    id: 'cap-inuvik',
    name: 'Inuvik',
    nativeScript: 'ᐃᓅᕕᒃ',
    role: 'Capital · Nunakput (Inuvialuit)',
    lon: -133.72,
    lat: 68.36,
    countryId: 'fc-0',
    subIndex: 0,
    countryLabel: 'Nunakput (Inuit Nunangat)',
    tier: 'major',
    provinceOrState: 'Inuvialuit Settlement Region (NT)',
    summary:
      'Inuvik (ᐃᓅᕕᒃ, “place of the people”) sits on the East Channel of the Mackenzie River Delta and serves as the headquarters of the Inuvialuit Regional Corporation (IRC) and the Gwich’in Tribal Council.',
    governance:
      'Coordinates implementation of the 1984 Inuvialuit Final Agreement across the six Inuvialuit communities (Aklavik, Inuvik, Paulatuk, Sachs Harbour, Tuktoyaktuk, and Ulukhaktok) alongside regional Gwich’in governance.',
    history:
      'Planned and built in the late 1950s as a permanent delta administrative centre above the permafrost on pilings, Inuvik unites Western Arctic Inuvialuit and Dene delta life.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Inuvik',
  },
  {
    id: 'cap-mniku',
    name: 'Mniku',
    nativeScript: 'Chapel Island (Potlotek)',
    role: 'Grand Council Fire · Mi’kma’ki',
    lon: -60.78,
    lat: 45.70,
    countryId: 'fc-8',
    countryLabel: "Mi'kma'ki",
    tier: 'major',
    provinceOrState: "Unama'ki District, Nova Scotia",
    summary:
      'Mniku (Chapel Island, in the Bras d’Or Lakes next to Potlotek) is the traditional sacred meeting place and seat of the Santé Mawiómi — the Mi’kmaq Grand Council spanning all eight districts of Mi’kma’ki.',
    governance:
      'Since time immemorial, District Chiefs (Keptin), Kji-Keptin, Putu’s (wampum & treaty keeper), and the Grand Chief (Kji-Saqamaw) have gathered at Mniku for council deliberations, spiritual renewal, and treaty stewardship.',
    history:
      'Designated a National Historic Site of Canada, Mniku has hosted the annual St. Anne’s Mission gathering continuously for centuries, keeping Mi’kmaw oral diplomacy, language, and Grand Council authority alive across generations.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Chapel_Island_First_Nation',
  },
  {
    id: 'cap-onondaga',
    name: 'Onondaga',
    nativeScript: 'Onoñda’ge:gah',
    role: 'Central Council Fire · Iroquoia',
    lon: -76.15,
    lat: 42.93,
    countryId: 'fc-10',
    subIndex: 2,
    countryLabel: 'Iroquoia (Haudenosauneega)',
    tier: 'major',
    provinceOrState: 'Onondaga Nation Territory (New York State)',
    summary:
      'Located just south of Syracuse in Onondaga Nation Territory, Onondaga is the historic and living Central Council Fire of the Six Nations of the Haudenosaunee Confederacy — “the Keepers of the Central Fire.”',
    governance:
      'According to the Kaianere’kó:wa (Great Law of Peace), all Confederacy-wide councils convene at Onondaga, where the Tadodaho and the 50 Royaner (Confederacy Chiefs) deliberate by consensus under the guidance of Clan Mothers.',
    history:
      'Since the founding of the Confederacy centuries before European contact, Onondaga has remained an unceded territory and the keeper of the Confederacy’s sacred wampum belts, including the Two Row Wampum and Hiawatha Belt.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Onondaga_Nation',
  },
  {
    id: 'cap-red-river',
    name: 'Red River',
    nativeScript: 'Otipemisiwak · Winnipeg',
    role: 'Historic Capital · Mitchif Piyii',
    lon: -97.14,
    lat: 49.89,
    countryId: 'fc-12',
    countryLabel: 'Mitchif Piyii',
    tier: 'major',
    provinceOrState: 'Manitoba',
    summary:
      'Where the Red and Assiniboine rivers meet (The Forks), the Red River Settlement became the political birthplace of the Métis Nation, seat of the 1869–70 Provisional Government, and modern headquarters of the Manitoba Métis Federation.',
    governance:
      'In 1869, Louis Riel and elected English and French Métis parishes established a Provisional Government at Upper Fort Garry that negotiated Manitoba’s entry into Confederation through the Manitoba Act of 1870.',
    history:
      'Anchored by historic parishes such as Saint-Boniface, St. Norbert, and White Horse Plains, Red River anchored the continental pemmican economy, buffalo brigades, and Mitchif cultural identity.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Red_River_Colony',
  },
  {
    id: 'cap-batoche',
    name: 'Batoche',
    nativeScript: 'Pâtos',
    role: 'Council Seat · Mitchif Piyii',
    lon: -106.11,
    lat: 52.75,
    countryId: 'fc-12',
    countryLabel: 'Mitchif Piyii',
    tier: 'mid',
    provinceOrState: 'Saskatchewan',
    summary:
      'Along the South Saskatchewan River, Batoche served as the provisional capital of the Saskatchewan Métis Council in 1885 and remains an enduring spiritual and gathering homeland of the Métis Nation.',
    governance:
      'Hosted the Exovedate council led by Gabriel Dumont and Louis Riel and today hosts the annual Back to Batoche cultural and governance gathering.',
    history:
      'Founded in the 1870s by Métis families migrating west along river-lot homesteads, Batoche was the central site of the May 1885 Northwest Resistance.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Batoche,_Saskatchewan',
  },
  {
    id: 'cap-behchoko',
    name: 'Behchokǫ̀',
    nativeScript: 'ᑉᐁᒋᗱᐠ',
    role: 'Capital · Tłı̨chǫ Ndè (Denendeh)',
    lon: -116.05,
    lat: 62.80,
    countryId: 'fc-70',
    countryLabel: 'Tłı̨chǫ Ndè (Denendeh)',
    tier: 'major',
    provinceOrState: 'Northwest Territories',
    summary:
      'Positioned along the North Arm of Great Slave Lake, Behchokǫ̀ is the largest Dene community in the Northwest Territories and the legislative capital of the Tłı̨chǫ Government.',
    governance:
      'Established under the landmark 2005 Tłı̨chǫ Land Claims and Self-Government Agreement, unifying Rae and Edzo under Indigenous-led lawmaking authority.',
    history:
      'Long a seasonal crossroads for caribou migration routes connecting Tłı̨chǫ trails across Gamètì, Whatì, Wekweètì, and Great Bear Lake.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Behchok%C7%AB%CC%80',
  },
  {
    id: 'cap-liidlii-kue',
    name: 'Łı́ı́dlı̨ı̨ Kų́ę́',
    nativeScript: 'Fort Simpson',
    role: 'Seat · Dehcho Dené Ndéh',
    lon: -121.35,
    lat: 61.86,
    countryId: 'fc-69',
    countryLabel: 'Dehcho Dené Ndéh (Denendeh)',
    tier: 'mid',
    provinceOrState: 'Northwest Territories',
    summary:
      'At the confluence of the Liard (Nahendeh) and Mackenzie (Dehcho) rivers, Łı́ı́dlı̨ı̨ Kų́ę́ (“place where rivers come together”) serves as the headquarters of the Dehcho First Nations.',
    governance:
      'Hosts Dehcho Grand Assemblies uniting ten First Nations and two Métis locals advancing the Dehcho Process.',
    history:
      'Historically known across the north for Treaty 11 negotiations in 1921 and Dene assemblies defending the Mackenzie Valley during the Berger Inquiry.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Fort_Simpson',
  },
  {
    id: 'cap-old-crow',
    name: 'Old Crow',
    nativeScript: 'Teechik',
    role: 'Seat · Vuntut Gwitchin',
    lon: -139.83,
    lat: 67.57,
    countryId: 'fc-77',
    countryLabel: 'Gwich’in Nành (Denendeh)',
    tier: 'mid',
    provinceOrState: 'Yukon',
    summary:
      'On the Porcupine River north of the Arctic Circle, Old Crow (Teechik) is Yukon’s northernmost community and the capital of the Vuntut Gwitchin Government.',
    governance:
      'Self-governing since the 1995 Vuntut Gwitchin Final Agreement, safeguarding the calving grounds of the Porcupine Caribou Herd alongside Alaskan Gwich’in kin.',
    history:
      'Archaeological evidence at nearby Bluefish Caves places human presence in the Old Crow basin back over 24,000 years.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Old_Crow,_Yukon',
  },
  {
    id: 'cap-hlgaagilda',
    name: 'HlG̱aagilda',
    nativeScript: 'Skidegate',
    role: 'Seat · Haida Tlagáa',
    lon: -132.00,
    lat: 53.25,
    countryId: 'fc-57',
    countryLabel: 'Haida Gwaii (Haida Tlagáa)',
    tier: 'major',
    provinceOrState: 'British Columbia',
    summary:
      'On the southeast shore of Graham Island overlooking Skidegate Inlet, HlG̱aagilda alongside Old Massett anchors the Council of the Haida Nation and Haida Heritage Centre at Kay Llnagaay.',
    governance:
      'Co-stewards terrestrial title recognized under the 2024 Gaayhllxid • Gíihlagalgang “Rising Tide” Haida Title Lands Agreement alongside Skidegate Band Council.',
    history:
      'Historically a vital maritime crossroads uniting southern Moresby and Graham Island Haida lineages.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Skidegate,_British_Columbia',
  },
  {
    id: 'cap-wendake',
    name: 'Wendake',
    nativeScript: 'Nionwentsïo',
    role: 'Capital · Nionwentsïo',
    lon: -71.35,
    lat: 46.86,
    countryId: 'fc-4',
    countryLabel: 'Wendake, Nionwentsïo',
    tier: 'mid',
    provinceOrState: 'Québec',
    summary:
      'Nestled along the Akiawenhrahk (Saint-Charles) River just north of Québec City, Wendake is the civic and cultural capital of the Huron-Wendat Nation.',
    governance:
      'Governed by the Council of the Huron-Wendat Nation administering Nionwentsïo lands and affirming rights protected by the 1760 Murray Treaty (R. v. Sioui).',
    history:
      'Established in 1697 as Lorette after the dispersal from historic Wendake Ehen (Huronia), preserving Wendat heritage, diplomacy, and snowshoe/canoe craftsmanship.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Wendake',
  },
  {
    id: 'cap-odanak',
    name: 'Odanak',
    nativeScript: 'W8banaki',
    role: 'Council Seat · N’dakina',
    lon: -72.83,
    lat: 46.07,
    countryId: 'fc-9',
    countryLabel: "N'dakina (Wabanaki)",
    tier: 'mid',
    provinceOrState: 'Québec',
    summary:
      'Along the St. Francis (Alsigôntegw) River near Lake Saint-Pierre, Odanak (“at the village”) serves alongside Wôlinak as the heart of W8banaki governance in N’dakina.',
    governance:
      'Coordinates cultural stewardship and territorial consultation across N’dakina through the Grand Conseil de la Nation Waban-Aki (GCNWA).',
    history:
      'Established in the 17th century as a pivotal Abenaki diplomat hub linking Wabanaki coastal nations with the St. Lawrence Valley.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Odanak,_Quebec',
  },
  {
    id: 'cap-sitansisk',
    name: 'Sitansisk',
    nativeScript: 'Wolastokuk',
    role: 'Civic Centre · Wolastokuk',
    lon: -66.64,
    lat: 45.97,
    countryId: 'fc-5',
    countryLabel: 'Wolastokuk (Wabanaki)',
    tier: 'mid',
    provinceOrState: 'New Brunswick',
    summary:
      'Sitting on the banks of the Wolastoq (Saint John River), Sitansisk (St. Mary’s) sits alongside Neqotkuk and Pilick at the geographic and diplomatic core of Wolastokuk.',
    governance:
      'Part of the six New Brunswick Wolastoqey Nations advancing watershed-wide Aboriginal title and Peace and Friendship Treaty rights.',
    history:
      'Anchors river-crossing camps around the Nashwaak–Wolastoq confluence used for millennia for salmon harvesting and Wabanaki travel.',
    wikiUrl: 'https://en.wikipedia.org/wiki/St._Mary%27s_First_Nation',
  },
  {
    id: 'cap-kawawachikamach',
    name: 'Kawawachikamach',
    nativeScript: 'ᑲᐧᐊᐧᐊᒋᑲᒪᒡ',
    role: 'Capital · St’aschinuw',
    lon: -66.76,
    lat: 54.83,
    countryId: 'fc-1',
    countryLabel: "St'aschinuw",
    tier: 'mid',
    provinceOrState: 'Northern Québec',
    summary:
      'Set beside Lake Matemace in the subarctic Labrador Trough north of Schefferville, Kawawachikamach (“winding river/shore”) is the self-governing capital of the Naskapi Nation.',
    governance:
      'Governed under the 1978 Northeastern Québec Agreement and the 1984 Cree-Naskapi (of Quebec) Act.',
    history:
      'Built in the early 1980s after decades of difficult relocations following mid-century iron-ore mining around Schefferville, anchoring Naskapi language and caribou stewardship.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kawawachikamach',
  },
  {
    id: 'cap-sheshatshiu',
    name: 'Sheshatshiu',
    nativeScript: 'Innu Nation',
    role: 'Seat · Nitassinan',
    lon: -60.15,
    lat: 53.52,
    countryId: 'fc-2',
    countryLabel: 'Nitassinan',
    tier: 'mid',
    provinceOrState: 'Labrador (Nitassinan)',
    summary:
      'Located at the head of Lake Melville (Atatshi-uinipekᵘ), Sheshatshiu alongside Natuashish forms the headquarters of the Innu Nation in eastern Nitassinan.',
    governance:
      'Leads Innu Nation land-rights, Tshash Petapen modern treaty negotiations, and environmental guardianship across central Labrador.',
    history:
      'Long a seasonal summer gathering camp at the Northwest River outlet connecting interior Nutshimit caribou trails to Hamilton Inlet.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sheshatshiu',
  },
  {
    id: 'cap-wemotaci',
    name: 'Wemotaci',
    nativeScript: 'Nitaskinan',
    role: 'Seat · Nitaskinan',
    lon: -73.78,
    lat: 47.90,
    countryId: 'fc-3',
    countryLabel: 'Nitaskinan',
    tier: 'mid',
    provinceOrState: 'Upper Mauricie, Québec',
    summary:
      'Perched above the Saint-Maurice River (Tapiskwan Sipi) in the Upper Mauricie highlands, Wemotaci alongside Manawan and Opitciwan anchors the Conseil de la Nation Atikamekw.',
    governance:
      'Coordinates Atikamekw sovereignty assertions across Nitaskinan following the 2014 Declaration of Sovereignty.',
    history:
      'Historically a vital inland portage crossroads where Atikamekw families gathered after winter hunting grounds before trading along the St. Maurice watershed.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Wemotaci,_Quebec',
  },
  {
    id: 'cap-wiikwemkoong',
    name: 'Wiikwemkoong',
    nativeScript: 'ᐐᑴᒻᑰᓐᒃ',
    role: 'Unceded Seat · Anishinaabewaki',
    lon: -81.72,
    lat: 45.80,
    countryId: 'fc-11',
    subIndex: 3,
    countryLabel: 'Anishinaabewaki',
    tier: 'mid',
    provinceOrState: 'Manitoulin Island (Odawawaki / Anishinaabewaki)',
    summary:
      'Covering the eastern peninsula of Mnidoo Mnising (Manitoulin Island) in Lake Huron, Wiikwemkoong Unceded Territory never ceded its lands by treaty and serves as a major hub of the Three Fires Confederacy.',
    governance:
      'Operates as Canada’s only officially recognized Unceded First Nation in Ontario, preserving strong Odawa and Ojibwe language, cultural, and treaty stewardship.',
    history:
      'Following the 1836 Bond Head Treaty, the eastern peninsula held fast against the 1862 Manitoulin Island Treaty, becoming a sanctuary of Anishinaabe continuity.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Wiikwemkoong_Unceded_Territory',
  },
  {
    id: 'cap-blackfoot-crossing',
    name: 'Blackfoot Crossing',
    nativeScript: 'Soyohpawahko',
    role: 'Historic Treaty Seat · Nitawahsin-nanni',
    lon: -112.92,
    lat: 50.79,
    countryId: 'fc-14',
    countryLabel: 'Nitawahsin-nanni (Blackfoot Country)',
    tier: 'mid',
    provinceOrState: 'Siksika Nation, Alberta',
    summary:
      'Soyohpawahko (Blackfoot Crossing) along the Bow River in Siksika Nation is the sacred gathering ground and site of the signing of Treaty 7 in September 1877.',
    governance:
      'Home to the Blackfoot Crossing Historical Park and cultural archives uniting the history of Siksika, Kainai, Piikani, and Aamsskáápipikani.',
    history:
      'For centuries a prime shallow river ford and buffalo wintering valley, Chief Crowfoot (Isapo-muxika) and Confederacy chiefs met Crown commissioners here in 1877.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Blackfoot_Crossing',
  },
  {
    id: 'cap-sioux-valley',
    name: 'Sioux Valley',
    nativeScript: 'Dakota Oyate',
    role: 'Self-Governing Seat · Oyate Makoče',
    lon: -100.56,
    lat: 49.85,
    countryId: 'fc-13',
    subIndex: 0,
    countryLabel: 'Očhéthi Šakówiŋ (Oyate Makoče)',
    tier: 'mid',
    provinceOrState: 'Manitoba',
    summary:
      'Situated near the Assiniboine River valley in southwestern Manitoba, Sioux Valley Dakota Nation is the first self-governing Dakota First Nation on the Canadian Prairies (2014).',
    governance:
      'Operates under its own constitution, lawmaking authority, and the 2013 Self-Government Agreement outside the Indian Act.',
    history:
      'Recognized for centuries-long Crown military alliances dating back to the War of 1812 before establishing permanent Prairie homelands.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sioux_Valley_Dakota_Nation',
  },
  {
    id: 'cap-tkemlups',
    name: 'Tk’emlúps',
    nativeScript: 'Kamloops',
    role: 'Council Crossroads · Secwepemcúl̓ecw',
    lon: -120.31,
    lat: 50.69,
    countryId: 'fc-20',
    countryLabel: 'Secwepemcúl̓ecw',
    tier: 'mid',
    provinceOrState: 'British Columbia',
    summary:
      'Where the North and South Thompson rivers meet (“the meeting of the waters”), Tk’emlúps te Secwépemc has long stood as the central diplomatic crossroads of the Secwépemc Nation.',
    governance:
      'Key anchor of the Shuswap Nation Tribal Council and Secwépemc title advocacy stretching back to the 1910 Laurier Memorial.',
    history:
      'Site of the annual Kamloopa Powwow, historic salmon fisheries, and vital national reckoning following the 2021 ground-penetrating radar findings at the former Kamloops Indian Residential School.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Tk%27eml%C3%BAps_te_Secw%C3%A9pemc',
  },
  {
    id: 'cap-gitanmaax',
    name: 'Gitanmaax',
    nativeScript: 'Gitx̱san',
    role: 'House Seat · Gitx̱san Lax̱yip',
    lon: -127.67,
    lat: 55.25,
    countryId: 'fc-53',
    countryLabel: 'Gitx̱san Lax̱yip',
    tier: 'mid',
    provinceOrState: 'British Columbia',
    summary:
      'At the confluence of the Bulkley (Wedzin Kwa) and Skeena (Xsan) rivers, Gitanmaax (“people who fish with burning torches”) is a foundational village of Gitx̱san Hereditary Chiefs and Wilp (House) governance.',
    governance:
      'Guided by hereditary Simgigyet (Chiefs) through the feast hall (li’ligit) legal order and central to the landmark Delgamuukw v. BC (1997) Aboriginal title ruling.',
    history:
      'Continuously inhabited for thousands of years as an upper Skeena canyon salmon fishery and home of the Ksan Historical Village.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Gitanmaax',
  },
];

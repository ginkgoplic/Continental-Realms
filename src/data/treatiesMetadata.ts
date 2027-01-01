import type { TreatyRecord } from '../components/EqualEarthAtlasMap';

export interface TreatySourceLink {
  label: string;
  url: string;
}

export type TreatyEraGroup =
  | 'Peace & Friendship Treaties'
  | 'Pre-Confederation Treaties'
  | 'Numbered Treaties'
  | 'Modern Treaties & Self-Government Agreements';

export interface TreatyArticleMeta {
  tagId: string;
  shortName: string;
  title: string;
  era: TreatyEraGroup;
  year: string;
  classification: string;
  region: string;
  indigenousParties: string;
  crownParties: string;
  summary: string;
  history: string;
  provisions: string[];
  significance: string;
  sources: TreatySourceLink[];
}

export const TREATY_METADATA_BY_TAG: Record<string, TreatyArticleMeta> = {
  GP0009b: {
    tagId: 'GP0009b',
    shortName: 'Peace & Friendship',
    title: 'Peace and Friendship Treaties (1725–1779)',
    era: 'Peace & Friendship Treaties',
    year: '1725–1779',
    classification: 'Peace and Friendship Treaty',
    region: 'Mi’kma’ki, Wolastokuk & Peskotomuhkatihkuk (Maritimes, Gaspé & northern New England)',
    indigenousParties: 'Mi’kmaq, Wolastoqiyik (Maliseet), Peskotomuhkati (Passamaquoddy), Penobscot, and Abenaki nations of the Wabanaki Confederacy',
    crownParties: 'The British Crown (Governors of Nova Scotia and Massachusetts Bay)',
    summary:
      'A sequence of diplomatic agreements negotiated between 1725 and 1779 to end hostilities and regulate trade, peaceful coexistence, and neutral relations between the British Crown and the nations of the Wabanaki Confederacy. Crucially, unlike later treaties further west, the Peace and Friendship Treaties contain no land-surrender clauses.',
    history:
      'Beginning with Dummer’s Treaty in Boston (1725, ratified at Annapolis Royal in 1726), followed by renewals in 1749, 1752, 1760–1761, and 1778–1779, the Crown sought Wabanaki neutrality and alliance amid imperial wars with France and the American Revolution. Ceremonies in Halifax and along the Saint John River affirmed “truckhouse” trade guarantees and mutual non-interference.',
    provisions: [
      'Cessation of hostilities and mutual peaceful coexistence between Indigenous nations and British subjects.',
      'No cession or surrender of Indigenous title, lands, or sovereignty anywhere in Dawnland.',
      'Guaranteed right to hunt, fish, harvest, and trade at designated truckhouses without molestation (Treaty of 1752 and 1760–1761 treaties).',
      'Protection of Indigenous diplomatic and political autonomy through Grand Council and confederacy channels.',
    ],
    significance:
      'Recognized in landmark Supreme Court of Canada decisions—most notably R. v. Simon (1985) and R. v. Marshall (1999)—which confirmed ongoing treaty rights to hunt, fish, and earn a moderate livelihood from natural resources without historic title ever having been extinguished.',
    sources: [
      { label: 'The Canadian Encyclopedia — Peace and Friendship Treaties', url: 'https://www.thecanadianencyclopedia.ca/en/article/peace-and-friendship-treaties' },
      { label: 'CIRNAC — Peace and Friendship Treaties (1725–1779)', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100028589/1539608999656' },
      { label: 'Wikipedia — Peace and Friendship Treaties', url: 'https://en.wikipedia.org/wiki/Peace_and_Friendship_Treaties' },
    ],
  },
  HT03: {
    tagId: 'HT03',
    shortName: 'Southern Ontario',
    title: 'Upper Canada Land Surrenders / Southern Ontario Treaties (1764–1862)',
    era: 'Pre-Confederation Treaties',
    year: '1764–1862',
    classification: 'Upper Canada Land Surrender',
    region: 'Southern Ontario, Great Lakes–St. Lawrence Lowlands & Manitoulin Island',
    indigenousParties: 'Anishinaabe (Mississaugas, Chippewas/Ojibweg, Odawag, Potawatomi), Haudenosaunee, and Wendat nations',
    crownParties: 'British Crown and Crown Colony of Upper Canada (Province of Canada after 1841)',
    summary:
      'A series of roughly thirty agreements negotiated between 1764 and 1862 across southern Ontario following the Royal Proclamation of 1763, including the Niagara Treaty (1764), Toronto Purchase (1787/1805), Between the Lakes Purchase (1792), Saugeen Peninsula treaties, and the Manitoulin Island Treaty (1862).',
    history:
      'After the Seven Years’ War and Pontiac’s War, King George III’s Royal Proclamation of 1763 mandated that only the Crown could negotiate lands reserved for Indigenous nations. Following the American Revolution, British officials hastened to acquire agricultural and Loyalist settlement corridors along Lakes Ontario, Erie, and Huron—often through vague verbal promises, rushed deeds, or disputed boundaries.',
    provisions: [
      'Early transactions relied on one-time lump-sum payments in trade goods or cash rather than perpetual annuities until 1818.',
      'Several deeds reserved specific hunting, fishing, and camp rights alongside small reserved village tracts.',
      'Included the Crawford Purchases (1783), McKee Treaty (1790), Simcoe Patent / Haldimand Tract (1784/1793), and Bond Head Treaties (1836).',
    ],
    significance:
      'Many Upper Canada surrenders suffered from unclear boundaries, unrecorded signatures, and unfulfilled promises. Landmark modern settlements—including the 2010 Toronto Purchase Settlement ($145M) and ongoing Saugeen Ojibway and Huron-Robinson claims—trace directly to these pre-Confederation deeds.',
    sources: [
      { label: 'The Canadian Encyclopedia — Upper Canada Land Surrenders', url: 'https://www.thecanadianencyclopedia.ca/en/article/upper-canada-land-surrenders' },
      { label: 'CIRNAC — Upper Canada Land Surrenders and the Williams Treaties', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1360941656761/1544619778887' },
      { label: 'Wikipedia — Upper Canada Treaties', url: 'https://en.wikipedia.org/wiki/Upper_Canada_Treaties' },
    ],
  },
  HT05: {
    tagId: 'HT05',
    shortName: 'Robinson-Superior',
    title: 'Robinson-Superior Treaty (1850)',
    era: 'Pre-Confederation Treaties',
    year: '1850',
    classification: 'Robinson Treaty',
    region: 'North shore of Lake Superior (Pigeon River east to Batchawana Bay), Ontario',
    indigenousParties: 'Anishinaabe (Ojibwe) Chiefs and bands of Lake Superior, including Chief Peau de Chat and Joseph Peau de Chat',
    crownParties: 'Crown Commissioner William Benjamin Robinson on behalf of the Province of Canada',
    summary:
      'Signed at Sault Ste. Marie on September 7, 1850, the Robinson-Superior Treaty was negotiated following mining intrusions at Mica Bay and along the Lake Superior copper belt, setting the template for Canada’s later Numbered Treaties.',
    history:
      'When mining companies began prospecting Lake Superior without Indigenous consent, Anishinaabe leaders led by Shingwaukonse and Nebenaigoching asserted jurisdiction at Mica Bay in 1849. Commissioner William B. Robinson travelled to Sault Ste. Marie in 1850, resulting in two twin agreements: Robinson-Superior (Sept 7) and Robinson-Huron (Sept 9).',
    provisions: [
      'Recognized permanent Anishinaabe reserves selected by the bands themselves.',
      'Guaranteed the ongoing right to hunt and fish freely throughout the ceded territory on unoccupied Crown lands.',
      'Provided an initial lump sum plus perpetual annual payments containing a historic escalator clause tied to Crown resource revenues.',
    ],
    significance:
      'The first Canadian treaty to combine reserved lands, perpetual annuities, hunting/fishing protections, and a revenue-sharing escalator clause—a clause frozen at $4 per person since 1875 until landmark Supreme Court litigation in Restoule v. Canada (2024).',
    sources: [
      { label: 'The Canadian Encyclopedia — Robinson Treaties of 1850', url: 'https://www.thecanadianencyclopedia.ca/en/article/robinson-treaties-of-1850' },
      { label: 'Wikipedia — Robinson Treaties', url: 'https://en.wikipedia.org/wiki/Robinson_Treaties' },
      { label: 'Government of Ontario — Robinson-Superior & Robinson-Huron', url: 'https://www.ontario.ca/page/robinson-treaties' },
    ],
  },
  PT0002a: {
    tagId: 'PT0002a',
    shortName: 'Robinson-Huron',
    title: 'Robinson-Huron Treaty (1850)',
    era: 'Pre-Confederation Treaties',
    year: '1850',
    classification: 'Robinson Treaty',
    region: 'Northern and eastern shores of Lake Huron (Batchawana Bay to Penetanguishene, inland to the Hudson Bay watershed), Ontario',
    indigenousParties: '21 Anishinaabe (Ojibwe) Nations and bands of Lake Huron, including Shingwaukonse, Nebenaigoching, and Tagawinini',
    crownParties: 'Crown Commissioner William Benjamin Robinson for the Province of Canada',
    summary:
      'Signed on September 9, 1850, two days after the Robinson-Superior Treaty, covering roughly 35,700 square miles north and east of Lake Huron and introducing perpetual annuities, reserve schedules, and Crown revenue-sharing escalators.',
    history:
      'Anishinaabe leaders along Lake Huron had long petitioned Montreal and Toronto against unauthorized timber and copper licences. At Sault Ste. Marie, chiefs insisted that the Crown commit to rising annuities whenever Crown land and mineral revenues increased so Indigenous peoples would not be impoverished as settlement grew.',
    provisions: [
      'Protected 21 Anishinaabe reserves and affirmed full freedom to hunt and fish throughout the territory.',
      'Established perpetual annual payments (£600 initial distribution, later £4 / $4 per capita) with an explicit augmentation clause.',
      'Served directly as the legal model for Numbered Treaties 1–11 across the Prairies and North.',
    ],
    significance:
      'In July 2024, the Supreme Court of Canada in Ontario (Attorney General) v. Restoule unanimously held that the Crown breached its honour by failing to increase annuities for 150 years—leading to a historic $10 billion past-compensation settlement for the 21 Robinson-Huron First Nations.',
    sources: [
      { label: 'The Canadian Encyclopedia — Robinson Treaties of 1850', url: 'https://www.thecanadianencyclopedia.ca/en/article/robinson-treaties-of-1850' },
      { label: 'Wikipedia — Robinson Treaties', url: 'https://en.wikipedia.org/wiki/Robinson_Treaties' },
      { label: 'Robinson Huron Treaty Litigation Fund', url: 'https://www.robinsonhurontreaty1850.com/' },
    ],
  },
  HT06: {
    tagId: 'HT06',
    shortName: 'Douglas',
    title: 'Douglas Treaties / Vancouver Island Treaties (1850–1854)',
    era: 'Pre-Confederation Treaties',
    year: '1850–1854',
    classification: 'Pre-Confederation Vancouver Island Treaty',
    region: 'Southern and northeastern Vancouver Island (Victoria, Metchosin, Sooke, Saanich, Nanaimo, and Fort Rupert), BC',
    indigenousParties: 'Coast Salish (Lekwungen, T’Sou-ke, WSÁNEĆ, Snuneymuxw) and Kwakwa̱ka̱’wakw (Kwakiutl) nations (14 agreements)',
    crownParties: 'James Douglas, Chief Factor of the Hudson’s Bay Company and Governor of the Colony of Vancouver Island',
    summary:
      'Fourteen pre-Confederation purchases negotiated by James Douglas between 1850 and 1854 covering approximately 930 square kilometres around Victoria, Saanich, Sooke, Nanaimo, and Fort Rupert—making them the only historic treaties on Vancouver Island and nearly all of British Columbia prior to 1899.',
    history:
      'Bound by the HBC’s 1849 Royal Grant to follow British colonial law on Indigenous title, Douglas met Coast Salish and Kwakwa̱ka̱’wakw leaders, distributed blankets, and affixed signatures or “X” marks—sometimes onto blank sheets later filled with standard New Zealand Company deed wording shipped from London.',
    provisions: [
      'Explicitly protected existing Indigenous village sites and enclosed cultivated fields.',
      'Guaranteed the enduring right to “hunt over the unoccupied lands, and to carry on our fisheries as formerly.”',
      'Comprised 14 distinct territorial accords covering Victoria, Fort Rupert (Kwakiutl), Saanich, Sooke, and Snuneymuxw (Nanaimo).',
    ],
    significance:
      'Indigenous Elders emphasize that leaders understood the Douglas Treaties as peace and land-sharing alliances rather than total surrender. Canadian courts (including R. v. White and Bob, 1964, and Claxton v. Saanich) upheld the Douglas Treaties as binding constitutional treaties under Section 35.',
    sources: [
      { label: 'The Canadian Encyclopedia — Douglas Treaties', url: 'https://www.thecanadianencyclopedia.ca/en/article/douglas-treaties' },
      { label: 'Wikipedia — Douglas Treaties', url: 'https://en.wikipedia.org/wiki/Douglas_Treaties' },
      { label: 'CIRNAC — The Douglas Treaties (1850–1854)', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100029052/1581515763202' },
    ],
  },
  HT07: {
    tagId: 'HT07',
    shortName: 'Treaty 1',
    title: 'Treaty 1 — Stone Fort Treaty (1871)',
    era: 'Numbered Treaties',
    year: '1871',
    classification: 'Numbered Treaty',
    region: 'Southern Manitoba (Red River valley, Winnipeg, Portage la Prairie, and Roseau River)',
    indigenousParties: 'Anishinaabe (Ojibwe) and Swampy Cree (Muskego) Nations of southern Manitoba (Peguis, Brokenhead, Long Plain, Roseau River, Sagkeeng, Sandy Bay, Swan Lake)',
    crownParties: 'Lieutenant-Governor Adams G. Archibald & Commissioner Wemyss Simpson for the Dominion of Canada',
    summary:
      'Signed on August 3, 1871, at Lower Fort Garry (the Stone Fort), Treaty 1 was the very first of the eleven post-Confederation Numbered Treaties—establishing the pattern of Crown-Indigenous diplomacy across western Canada.',
    history:
      'After Canada acquired Rupert’s Land from the Hudson’s Bay Company in 1870, Anishinaabe and Cree leaders halted surveyors and pressed Ottawa to negotiate before settlers moved in. Over eight days of talks at Lower Fort Garry, Indigenous spokespeople insisted on agricultural tools, livestock, schools, and “outside promises” beyond the printed text.',
    provisions: [
      'Reserved 160 acres per family of five (plus cash annuities, initially $3 and raised to $5 in 1875).',
      'Verbal “Outside Promises” committed Canada to supply livestock, plows, buggies, and farm equipment—omitted from the initial written text until amended by Order-in-Council in 1875.',
      'Guaranteed Crown-funded schools on every reserve when requested by the community.',
    ],
    significance:
      'Demonstrated from the outset that written Crown texts did not capture the full treaty relationship, establishing the enduring principle that oral promises and Indigenous understandings carry equal force.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaties 1 and 2', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaties-1-and-2' },
      { label: 'Wikipedia — Treaty 1', url: 'https://en.wikipedia.org/wiki/Treaty_1' },
      { label: 'CIRNAC — Treaty No. 1 and No. 2 Texts', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100028664/1581294165927' },
    ],
  },
  HT08: {
    tagId: 'HT08',
    shortName: 'Treaty 2',
    title: 'Treaty 2 — Manitoba Post Treaty (1871)',
    era: 'Numbered Treaties',
    year: '1871',
    classification: 'Numbered Treaty',
    region: 'West-central & southwestern Manitoba and southeastern Saskatchewan (Lake Manitoba, Riding Mountain, Turtle Mountain)',
    indigenousParties: 'Anishinaabe (Ojibwe) and Dakota-allied bands at Manitoba House / Manitoba Post (including Ebb and Flow, Dauphin River, Keeseekoowenin, Lake St. Martin, O-Chi-Chak-Ko-Sipi, Pinaymootang, Skownan)',
    crownParties: 'Commissioner Wemyss Simpson & Lieutenant-Governor Adams G. Archibald for Canada',
    summary:
      'Signed on August 21, 1871, at Manitoba House on the western shore of Lake Manitoba just weeks after Treaty 1, extending the Numbered Treaty framework across central and southwestern Manitoba.',
    history:
      'Following the Lower Fort Garry negotiations, commissioners travelled north to the Hudson’s Bay Company post at Manitoba House. Chiefs accepted terms closely parallel to Treaty 1 while securing assurances regarding reserve locations around Lake Manitoba, Dauphin Lake, and Riding Mountain.',
    provisions: [
      'Land reserves of 160 acres per family of five and $3 annual treaty payments (later adjusted to $5 in 1875).',
      'Prohibition of non-Indigenous liquor sales within reserve boundaries.',
      'Included schools, agricultural assistance, and the 1875 "Outside Promises" agricultural tools amendment.',
    ],
    significance:
      'Together with Treaty 1, Treaty 2 opened the Red River and Interlake plains to agricultural settlement while creating persistent disputes over unfulfilled Treaty Land Entitlement (TLE) acreages.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaties 1 and 2', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaties-1-and-2' },
      { label: 'Wikipedia — Treaty 2', url: 'https://en.wikipedia.org/wiki/Treaty_2' },
      { label: 'Treaty Relations Commission of Manitoba — Treaty 2', url: 'https://trcm.ca/lets-talk-treaties/treaties-1-11/treaty-2/' },
    ],
  },
  HT09: {
    tagId: 'HT09',
    shortName: 'Treaty 3',
    title: 'Treaty 3 — North-West Angle Treaty (1873)',
    era: 'Numbered Treaties',
    year: '1873',
    classification: 'Numbered Treaty',
    region: 'Northwestern Ontario & southeastern Manitoba (Lake of the Woods, Rainy River, Lac Seul east toward Lake Superior)',
    indigenousParties: 'Anishinaabe (Ojibwe / Saulteaux) Nations of Grand Council Treaty #3 (28 First Nations)',
    crownParties: 'Lieutenant-Governor Alexander Morris, J.A.N. Provencher, and Simon J. Dawson for the Dominion of Canada',
    summary:
      'Signed on October 3, 1873, at the North-West Angle of Lake of the Woods after three years of firm Anishinaabe refusal, Treaty 3 significantly expanded treaty concessions—securing larger reserves, higher annuities, and explicit hunting and fishing guarantees.',
    history:
      'Because the Dawson Route between Fort William and Red River crossed Anishinaabe waters without permission, Chiefs led by Mawedopenais turned Crown negotiators back in 1871 and 1872. In 1873, they negotiated tougher terms than Treaties 1 and 2, alongside the famous Paypom Treaty text recorded by the Anishinaabe.',
    provisions: [
      'Increased reserve entitlement fourfold to one square mile (640 acres) per family of five.',
      'Increased perpetual annuities to $5 per person, $15 for headmen, and $25 for Chiefs, plus $1,500 annually for ammunition and twine.',
      'Guaranteed ongoing rights to hunt and fish throughout the ceded tract, and featured in the Paypom Treaty document.',
    ],
    significance:
      'Set the standard formula (one square mile per family of five and $5 annuities) for Treaties 4 through 11, and grounded major modern litigation over provincial forestry and jurisdiction (Grassy Narrows v. Ontario, 2014).',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 3', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-3' },
      { label: 'Wikipedia — Treaty 3', url: 'https://en.wikipedia.org/wiki/Treaty_3' },
      { label: 'Grand Council Treaty #3', url: 'https://gct3.ca/' },
    ],
  },
  HT10: {
    tagId: 'HT10',
    shortName: 'Treaty 4',
    title: 'Treaty 4 — Qu’Appelle Treaty (1874)',
    era: 'Numbered Treaties',
    year: '1874',
    classification: 'Numbered Treaty',
    region: 'Southern Saskatchewan, southeastern Alberta & southwestern Manitoba (Qu’Appelle Valley, Cypress Hills, Lake Winnipegosis)',
    indigenousParties: 'Nêhiyawak (Plains Cree), Anishinaabe (Saulteaux), and Nakota (Assiniboine) Nations (35+ First Nations today)',
    crownParties: 'Lieutenant-Governor Alexander Morris, David Laird, and William Joseph Christie for Canada',
    summary:
      'Negotiated at Fort Qu’Appelle on September 15, 1874 (with adhesions through 1877), Treaty 4 covers much of southern Saskatchewan—entered amid the rapid disappearance of the bison and growing disputes over Hudson’s Bay Company land grants.',
    history:
      'Talks nearly collapsed over the Hudson’s Bay Company’s 1870 transfer of Rupert’s Land—Plains Cree leader Gambler (Otahaoman) famously asked: “What did the Company steal from you?” Only after Alexander Morris offered assurances about protecting the buffalo and honoring subsistence needs did Chiefs sign.',
    provisions: [
      'One square mile per family of five in reserve land and $5 annual annuities ($25 for Chiefs, $15 for headmen).',
      'Annual $750 supply of powder, shot, ball, and twine, plus farming tools, oxen, and seeds.',
      'Right to hunt, trap, and fish throughout unoccupied Crown lands.',
    ],
    significance:
      'Following the 1885 North-West Resistance, federal officials punished several Treaty 4 bands and withheld annuities. In the 1990s, the landmark Saskatchewan Treaty Land Entitlement (TLE) Framework Agreement addressed unfulfilled reserve lands owed under Treaty 4.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 4', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-4' },
      { label: 'Wikipedia — Treaty 4', url: 'https://en.wikipedia.org/wiki/Treaty_4' },
      { label: 'Office of the Treaty Commissioner (SK)', url: 'https://www.otc.ca/' },
    ],
  },
  PT0011a: {
    tagId: 'PT0011a',
    shortName: 'Treaty 5',
    title: 'Treaty 5 — Winnipeg Treaty (1875 & 1908–1910)',
    era: 'Numbered Treaties',
    year: '1875–1910',
    classification: 'Numbered Treaty',
    region: 'Central & northern Manitoba, eastern Saskatchewan & northwestern Ontario (Lake Winnipeg, Nelson and Churchill rivers)',
    indigenousParties: 'Swampy Cree (Omushkego), Rocky Cree, and Anishinaabe (Saulteaux) Nations across Manitoba and Ontario',
    crownParties: 'Lieutenant-Governor Alexander Morris and James McKay (1875); John Semmens (1908–1910 adhesions)',
    summary:
      'Initially signed at Berens River (Sept 20, 1875) and Norway House (Sept 24, 1875), and expanded northern adhesions between 1908 and 1910, Treaty 5 spans roughly 345,000 km² across the Lake Winnipeg, Nelson River, and Hudson Bay watersheds.',
    history:
      'Requested in part by Lake Winnipeg Cree and Anishinaabe communities facing steamboat traffic and dwindling fisheries, Treaty 5 was rushed by Ottawa along northern water routes. Northern bands at Split Lake, Nelson House, York Factory, and Churchill signed adhesions between 1908 and 1910.',
    provisions: [
      'Reserve land reduced compared to Treaties 3 and 4: 160 acres (100 acres at Norway House/Fisher River) per family of five, reflecting boreal non-agricultural terrain.',
      '$5 annual annuities, $500 annually for ammunition and fishing twine, and guaranteed hunting and fishing rights.',
      '1876–1910 adhesions added over 20 northern Swampy and Rocky Cree nations.',
    ],
    significance:
      'Massive hydroelectric developments on the Nelson and Churchill rivers in the 1960s–1970s flooded Treaty 5 communities and fisheries—leading to the 1977 Northern Flood Agreement and multi-million-dollar compensation accords.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 5', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-5' },
      { label: 'Wikipedia — Treaty 5', url: 'https://en.wikipedia.org/wiki/Treaty_5' },
      { label: 'Treaty Relations Commission of Manitoba — Treaty 5', url: 'https://trcm.ca/lets-talk-treaties/treaties-1-11/treaty-5/' },
    ],
  },
  PT0012a: {
    tagId: 'PT0012a',
    shortName: 'Treaty 6',
    title: 'Treaty 6 (1876)',
    era: 'Numbered Treaties',
    year: '1876 (adhesions to 1956)',
    classification: 'Numbered Treaty',
    region: 'Central Alberta and central Saskatchewan (North Saskatchewan River valley, Fort Carlton, Fort Pitt)',
    indigenousParties: 'Plains and Woodland Cree (Nêhiyawak), Nakota (Assiniboine), Anishinaabe (Saulteaux), and Denesuline Nations',
    crownParties: 'Commissioners Alexander Morris, W.J. Christie, and James McKay for Canada',
    summary:
      'Negotiated at Fort Carlton (August 23, 1876) and Fort Pitt (September 9, 1876), Treaty 6 is renowned for its unique Medicine Chest and Famine/Pestilence clauses—won by Chiefs Mistawasis, Ahtahkakoop, and Poundmaker amid the collapse of the buffalo and devastating smallpox epidemics.',
    history:
      'Big Bear (Mistahi-maskwa) and Poundmaker warned that “when we are set, we may be a very small people.” Though Mistawasis and Ahtahkakoop signed to secure agricultural aid and health protection, Big Bear held out until December 1882 to seek better terms across the Plains.',
    provisions: [
      'Unique “Medicine Chest” clause requiring the Indian Agent to keep medicines on reserve—widely held by First Nations as a perpetual treaty right to universal health care.',
      'Unique Famine and Pestilence relief clause obligating the Crown to assist in times of general famine or epidemic.',
      'One square mile per family of five, $5 annuities, and hunting, fishing, and trapping rights.',
    ],
    significance:
      'Treaty 6 remains central to Canadian constitutional debates over treaty healthcare obligations (medicine chest), unfulfilled agricultural “cows and plows” benefits, and the 1885 execution and subsequent exoneration of Chief Poundmaker (2019).',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 6', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-6' },
      { label: 'Wikipedia — Treaty 6', url: 'https://en.wikipedia.org/wiki/Treaty_6' },
      { label: 'Confederacy of Treaty Six First Nations', url: 'https://treatysix.org/' },
    ],
  },
  HT13: {
    tagId: 'HT13',
    shortName: 'Treaty 7',
    title: 'Treaty 7 — Blackfoot Crossing Treaty (1877)',
    era: 'Numbered Treaties',
    year: '1877',
    classification: 'Numbered Treaty',
    region: 'Southern Alberta (Bow, Red Deer & Belly river basins to the Rocky Mountains)',
    indigenousParties: 'Siksika (Blackfoot), Kainai (Blood), Piikani (Peigan), Îyârhe Nakoda (Stoney Nakoda), and Tsuut’ina (Sarcee) Nations',
    crownParties: 'Lieutenant-Governor David Laird & NWMP Commissioner James F. Macleod for Canada',
    summary:
      'Signed on September 22, 1877, at Soyohpowahko (Blackfoot Crossing) on the Bow River, Treaty 7 was the last of the seven 1870s Prairie treaties—uniting the Blackfoot Confederacy, Îyârhe Nakoda, and Tsuut’ina Nation in a peace and sharing agreement.',
    history:
      'With bison dwindling and NWMP posts established at Fort Macleod and Fort Calgary, Crowfoot (Isapo-Muxika), Red Crow (Mekasto), Bull Head, and John Chiniquay met Crown commissioners. Translation across Blackfoot, Nakoda, Dene, and English was deeply flawed; Elders have consistently testified that Chiefs understood Treaty 7 as a peace and sharing accord, never a land surrender.',
    provisions: [
      'Established major reserves across southern Alberta (Kainai, Siksika, Piikani, Stoney Nakoda, and Tsuut’ina).',
      'Provided $12 initial payment per person, $5 annual annuities, cattle, ammunition, and school teachers.',
      'Guaranteed ongoing rights to hunt across the ceded tract; Tsuut’ina later enacted its own Citizenship Code outside Bill C-31.',
    ],
    significance:
      'Oral traditions preserved in The True Spirit and Original Intent of Treaty 7 (1996) demonstrate stark differences between Crown surrender wording and the Blackfoot/Nakoda/Tsuut’ina understanding of shared land stewardship.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 7', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-7' },
      { label: 'Wikipedia — Treaty 7', url: 'https://en.wikipedia.org/wiki/Treaty_7' },
      { label: 'Parks Canada — Blackfoot Crossing (Treaty No. 7 Signing Site)', url: 'https://www.pc.gc.ca/apps/dfhd/page_nhs_eng.aspx?id=9&i=81762' },
    ],
  },
  HT14: {
    tagId: 'HT14',
    shortName: 'Treaty 8',
    title: 'Treaty 8 (1899)',
    era: 'Numbered Treaties',
    year: '1899 (adhesions 1900–1910)',
    classification: 'Numbered Treaty',
    region: 'Northern Alberta, northeastern BC, northwestern Saskatchewan & southern NWT (~841,000 km²)',
    indigenousParties: 'Cree (Nêhiyawak), Denesuline (Chipewyan), Dane-zaa (Beaver), Dehcho Dene, Tłı̨chǫ, Yellowknives, and Tsek’ehne (Sekani) Nations',
    crownParties: 'Commissioners David Laird, J.A.J. McKenna, and J.H. Ross (1899); Inspector J.A. Macrae (1900 adhesions)',
    summary:
      'Signed on June 21, 1899, at Lesser Slave Lake and extended north to Fort Resolution, Fort Chipewyan, and northeastern BC (1900–1910), Treaty 8 is the largest numbered treaty by area in Canada—covering roughly 841,000 km².',
    history:
      'After two decades of declining boreal fur trade without Crown assistance, the 1897 Klondike Gold Rush sent thousands of prospectors flooding through Dene and Cree lands. Commissioners assured Chiefs at Lesser Slave Lake that signing would not force them onto reserves or interfere with their freedom to hunt, trap, and fish as long as the sun shines.',
    provisions: [
      'Protected “usual vocations of hunting, trapping and fishing” across the entire 841,000 km² tract—a promise later breached by industrial clearing and provincial wildlife laws.',
      'Allowed families to choose either one square mile per family of five in reserve land or 160 acres in severalty.',
      'Included $5 annual annuities ($25 for Chiefs, $15 for headmen), agricultural implements, ammunition, and twine.',
    ],
    significance:
      'In Mikisew Cree First Nation v. Canada (2005) and Yahey v. British Columbia (2021, Blueberry River First Nations), courts ruled that cumulative industrial oil, gas, and forestry impacts infringed Treaty 8 hunting and way-of-life promises.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 8', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-8' },
      { label: 'Wikipedia — Treaty 8', url: 'https://en.wikipedia.org/wiki/Treaty_8' },
      { label: 'CIRNAC — Treaty Research Report: Treaty Eight', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100028810/1564415098336' },
    ],
  },
  PT0015a: {
    tagId: 'PT0015a',
    shortName: 'Treaty 9',
    title: 'Treaty 9 — The James Bay Treaty (1905–1906 & 1929–1930)',
    era: 'Numbered Treaties',
    year: '1905–1906 (adhesions 1929–1930)',
    classification: 'Numbered Treaty',
    region: 'Northern Ontario (Hudson & James Bay watershed south to the height of land; Nishnawbe Aski)',
    indigenousParties: 'Anishinaabe (Ojibwe) and Omushkego / Ininiwak (Cree) Nations of Nishnawbe Aski Nation',
    crownParties: 'Commissioners Duncan Campbell Scott, Samuel Stewart (Canada) and Daniel G. MacMartin (Ontario)',
    summary:
      'Signed across northern Ontario in 1905–1906 (and expanded north to Hudson Bay in 1929–1930), Treaty 9 was the first numbered treaty in which a provincial government—Ontario—acted as a co-negotiating party alongside Canada.',
    history:
      'Facing mining, railway, and hydro expansion in northern Ontario, Canada and Ontario struck a secret 1905 agreement giving Ontario veto power over reserve locations and no provincial obligation to fund annuities. Commissioners presented a finished non-negotiable text at Osnaburgh House, Fort Albany, Moose Factory, and Longlac while verbally promising hunting and fishing freedoms.',
    provisions: [
      'One square mile per family of five in reserve allocations approved jointly by Canada and Ontario.',
      '$8 initial gratuity and $4 annual annuities (paid by Ontario after the province recouped costs)—lower than the $5 annuities of Treaties 3–8.',
      'Oral promises guaranteed Indigenous peoples could continue hunting, fishing, and travelling freely—recently litigated regarding resource extraction.',
    ],
    significance:
      'Rediscovered in 2010, Commissioner Daniel MacMartin’s diaries confirmed that Indigenous signatories were promised unrestricted land use while provincial/federal officials kept secret restrictions from them—fueling major modern Treaty 9 co-governance litigation.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 9', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-9' },
      { label: 'Wikipedia — Treaty 9', url: 'https://en.wikipedia.org/wiki/Treaty_9' },
      { label: 'Nishnawbe Aski Nation — Treaty 9', url: 'https://www.nan.ca/about-us/history/' },
    ],
  },
  HT16: {
    tagId: 'HT16',
    shortName: 'Treaty 10',
    title: 'Treaty 10 (1906)',
    era: 'Numbered Treaties',
    year: '1906 (adhesions 1907)',
    classification: 'Numbered Treaty',
    region: 'Northern Saskatchewan and northeastern Alberta (~220,000 km²)',
    indigenousParties: 'Denesuline (Chipewyan) and Woodland Cree (Nihithawak) Nations (English River, Hatchet Lake, Birch Narrows, Buffalo River, Canoe Lake, Barren Lands, Northlands)',
    crownParties: 'Commissioner James Andrew Joseph McKenna (1906) and Thomas Borthwick (1907)',
    summary:
      'Signed in August and September 1906 at Île-à-la-Crosse and Canoe Lake (with 1907 adhesions at Lac du Brochet), Treaty 10 filled the gap between Treaties 6, 8, and 5 across northern Saskatchewan and northeast Alberta.',
    history:
      'Following Saskatchewan’s creation as a province in 1905, Cree and Denesuline communities at Île-à-la-Crosse and Reindeer Lake—already feeling Métis scrip commissions and provincial game restrictions—pressed Ottawa for treaty recognition matching Treaty 8.',
    provisions: [
      'One square mile per family of five (or 160 acres in severalty) and $5 annual treaty payments.',
      'Oral assurances by Commissioner McKenna that hunting, trapping, and fishing livelihoods would not be curtailed and forced settlement on reserves was not required.',
      'Included assistance for education and agricultural/trapping twine.',
    ],
    significance:
      'In 1952, federal and provincial officials bombed and dismantled the Primrose Lake Air Weapons Range across Treaty 10 communities (Canoe Lake, English River, Cold Lake) without consent—leading to landmark compensation negotiations decades later.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 10', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-10' },
      { label: 'Wikipedia — Treaty 10', url: 'https://en.wikipedia.org/wiki/Treaty_10' },
      { label: 'CIRNAC — Treaty Research Report: Treaty 10', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100028874/1564415229995' },
    ],
  },
  GP0010a: {
    tagId: 'GP0010a',
    shortName: 'Treaty 11',
    title: 'Treaty 11 (1921)',
    era: 'Numbered Treaties',
    year: '1921',
    classification: 'Numbered Treaty',
    region: 'Mackenzie River basin & western Northwest Territories (~620,000 km²)',
    indigenousParties: 'Dehcho Dene (Slavey), Tłı̨chǫ (Dogrib), Sahtúot’ı̨nę, Gwich’in (Dinjii Zhuh), and K’áshogot’ı̨nę Nations',
    crownParties: 'Commissioner Henry Anthony Conroy (accompanied by Bishop Gabriel Breynat) for Canada',
    summary:
      'Signed in the summer of 1921 along the Mackenzie River—from Fort Providence to Fort McPherson and Fort Rae (Behchokǫ̀)—Treaty 11 was the last of the eleven Numbered Treaties, hastily concluded after Imperial Oil struck oil at Norman Wells in 1920.',
    history:
      'For decades Canada ignored Dene petitions across the Mackenzie district until oil gushed near Tulita in August 1920. Commissioner Henry Conroy travelled downriver between June and August 1921. Dene Chiefs and Elders testified that they were told Treaty 11 was purely a peace and friendship accord—protecting hunting and trapping with zero mention of land surrender.',
    provisions: [
      'Annual payments of $5 per person ($25 Chiefs, $15 headmen), hunting/trapping gear, and promised reserves (nearly none were surveyed).',
      'Explicit verbal assurances that Dene freedom to hunt, trap, and travel would never be restricted.',
      'Never adhered to by Fort Liard until later decades (Dehcho communities still contest surrender interpretation).',
    ],
    significance:
      'In the historic Paulette Caveat (1973–1977), Justice William Morrow ruled that Treaty 11 Elders never understood themselves to have ceded Aboriginal title—sparking the Dene Declaration (1975), Berger Inquiry, and modern Gwich’in, Sahtú, Tłı̨chǫ, and Délı̨nę agreements.',
    sources: [
      { label: 'The Canadian Encyclopedia — Treaty 11', url: 'https://www.thecanadianencyclopedia.ca/en/article/treaty-11' },
      { label: 'Wikipedia — Treaty 11', url: 'https://en.wikipedia.org/wiki/Treaty_11' },
      { label: 'CIRNAC — Treaty Research Report: Treaty No. 11', url: 'https://www.cirnac-rcaanc.gc.ca/eng/1100100028912/1564415459067' },
    ],
  },
  HT18: {
    tagId: 'HT18',
    shortName: 'Williams',
    title: 'Williams Treaties (1923)',
    era: 'Pre-Confederation Treaties',
    year: '1923',
    classification: 'Williams Treaty',
    region: 'Central Ontario between Georgian Bay, Lake Simcoe, the Kawartha Lakes & the Ottawa River (~52,000 km²)',
    indigenousParties: 'Chippewas of Beausoleil, Georgina Island & Rama; Mississaugas of Alderville, Curve Lake, Hiawatha & Scugog Island',
    crownParties: 'Canada & Ontario Commissioners Angus S. Williams, Robert V. Sinclair & Uriah McFadden',
    summary:
      'Signed in October and November 1923 with seven Anishinaabe First Nations in south-central Ontario to settle longstanding title questions left open after the disputed 1787–1788 "Gunshot Treaty."',
    history:
      'For over a century after Loyalist settlement, Anishinaabe communities north of Lake Ontario insisted that huge tracts between Lake Simcoe and the Ottawa River had never been properly surrendered. In 1923, Canada and Ontario dispatched a commission headed by A.S. Williams. Given little time or independent counsel, Chiefs signed deeds that—unlike the Robinson Treaties—stripped away hunting and fishing rights off-reserve.',
    provisions: [
      'A one-time $500,000 settlement ($25 per band member) split between Canada and Ontario—no ongoing annuities.',
      'Notoriously omitted traditional hunting and fishing protections off-reserve, leading to 95 years of criminalization of harvesters.',
      'Settled in 2018 through a historic $1.11 billion federal-provincial settlement restoring harvesting rights across the treaty area.',
    ],
    significance:
      'After decades of litigation (R. v. Taylor and Williams, R. v. Howard), Canada, Ontario, and the seven Williams Treaties First Nations reached a landmark $1.11B settlement in 2018 recognizing pre-existing harvesting rights and compensating for past wrongs.',
    sources: [
      { label: 'The Canadian Encyclopedia — Williams Treaties', url: 'https://www.thecanadianencyclopedia.ca/en/article/williams-treaties' },
      { label: 'Wikipedia — Williams Treaties', url: 'https://en.wikipedia.org/wiki/Williams_Treaties' },
      { label: 'Williams Treaties Settlement Agreement (2018)', url: 'https://www.williamstreatiesfirstnations.ca/' },
    ],
  },
  GP0025a: {
    tagId: 'GP0025a',
    shortName: 'JBNQA',
    title: 'James Bay and Northern Quebec Agreement — JBNQA (1975)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1975 (effective 1977)',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Eeyou Istchee (eastern James Bay) & Nunavik (northern Quebec), ~1,086,000 km²',
    indigenousParties: 'Grand Council of the Crees (Eeyou Istchee) and Makivik Corporation (Inuit of Nunavik)',
    crownParties: 'Government of Canada, Government of Quebec, Hydro-Québec, James Bay Energy Corp. & James Bay Development Corp.',
    summary:
      'Signed on November 11, 1975 (entering into force in 1977), the James Bay and Northern Quebec Agreement was Canada’s very first modern comprehensive land claims treaty—negotiated after Cree and Inuit legal action halted Quebec’s massive James Bay hydroelectric project.',
    history:
      'In 1971 Quebec announced the James Bay hydroelectric project on unceded Eeyou and Inuit territory without consultation. Grand Chief Billy Diamond and Inuit leader Charlie Watt secured a landmark 1973 Quebec Superior Court injunction (Malouf decision), forcing Ottawa and Quebec to negotiate a comprehensive treaty.',
    provisions: [
      'Divided 1.08M km² into Category I (exclusive Indigenous land), Category II (exclusive Indigenous hunting/fishing/trapping rights), and Category III (public co-managed lands).',
      'Provided $225 million in compensation plus Cree and Inuit school boards (Cree School Board, Kativik Ilisarniliriniq), health boards, and local governance.',
      'Guaranteed Indigenous environmental assessment participation and income-security programs for Cree hunters and trappers.',
    ],
    significance:
      'Transformed Canadian treaty-making by inaugurating the Comprehensive Land Claims era, protected under Section 35 of the Constitution Act, 1982, and paved the way for the Paix des Braves (2002) and Eeyou Marine Region agreements.',
    sources: [
      { label: 'The Canadian Encyclopedia — James Bay and Northern Quebec Agreement', url: 'https://www.thecanadianencyclopedia.ca/en/article/james-bay-and-northern-quebec-agreement' },
      { label: 'Wikipedia — James Bay and Northern Quebec Agreement', url: 'https://en.wikipedia.org/wiki/James_Bay_and_Northern_Quebec_Agreement' },
      { label: 'Grand Council of the Crees (Eeyou Istchee)', url: 'https://www.cngov.ca/' },
    ],
  },
  GP0026a: {
    tagId: 'GP0026a',
    shortName: 'Northeastern QC',
    title: 'The Northeastern Quebec Agreement — NQA (1978)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1978',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Naskapi territory of Kawawachikamach & northeastern Quebec (Schefferville region)',
    indigenousParties: 'Naskapi Nation of Kawawachikamach (formerly Naskapi Band of Schefferville)',
    crownParties: 'Government of Canada, Government of Quebec, Grand Council of the Crees, Makivik Corp. & Hydro-Québec',
    summary:
      'Signed on January 31, 1978, as a companion treaty amending the 1975 JBNQA, the Northeastern Quebec Agreement brought the Naskapi Nation of Kawawachikamach into the modern treaty regime across northeastern Quebec.',
    history:
      'Having been excluded from the initial 1975 JBNQA talks while suffering decades of relocation from Fort Chimo to Schefferville, the Naskapi leadership led by Chief Joe Guanish negotiated parallel rights, dedicated Category I lands, and funds to build a new community at Kawawachikamach.',
    provisions: [
      'Allocated 326 km² of Category IA-N and IB-N lands and 4,144 km² of Category II-N exclusive harvesting lands.',
      'Provided $9 million in capital compensation and established the Naskapi Development Corporation.',
      'Created the Central Naskapi School (Jimmy Sandy Memorial School), hunter support programs, and co-management wildlife seats.',
    ],
    significance:
      'Protected under Section 35 of the Constitution Act, 1982 alongside the JBNQA, enabling the Naskapi Nation to build Kawawachikamach in 1983 and maintain distinct cultural, linguistic, and environmental stewardship.',
    sources: [
      { label: 'The Canadian Encyclopedia — Northeastern Quebec Agreement', url: 'https://www.thecanadianencyclopedia.ca/en/article/northeastern-quebec-agreement' },
      { label: 'Wikipedia — Northeastern Quebec Agreement', url: 'https://en.wikipedia.org/wiki/Northeastern_Quebec_Agreement' },
      { label: 'Naskapi Nation of Kawawachikamach', url: 'https://www.naskapi.ca/' },
    ],
  },
  NT01: {
    tagId: 'NT01',
    shortName: 'Inuvialuit',
    title: 'Inuvialuit Final Agreement — Western Arctic Claim (1984)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1984',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Nunakput (Inuvialuit Settlement Region): Beaufort Sea coast, Mackenzie Delta, Banks & western Victoria islands (~906,000 km²)',
    indigenousParties: 'Committee for Original Peoples’ Entitlement (COPE) & Inuvialuit Regional Corporation',
    crownParties: 'Government of Canada',
    summary:
      'Signed on June 5, 1984, in Tuktoyaktuk, the Inuvialuit Final Agreement was the first comprehensive land claim settled north of the 60th parallel and only the second modern treaty in Canadian history.',
    history:
      'Formed in 1970 amid Beaufort Sea oil drilling and proposed Mackenzie pipelines, COPE filed its Inuvialuit Nunangat claim in 1977. An Agreement-in-Principle followed in 1978, leading to the 1984 Final Agreement after extensive negotiations across Tuktoyaktuk, Inuvik, Aklavik, Paulatuk, Sachs Harbour, and Ulukhaktok.',
    provisions: [
      'Fee simple title to 91,000 km² of land (including 13,000 km² with subsurface oil, gas, and mineral rights).',
      '$45 million (1977 dollars) in financial compensation plus a $10M Economic Enhancement Fund and $7.5M Social Development Fund.',
      'Co-management boards for wildlife, screening, and environmental impact review, plus creation of Ivvavik and Tuktut Nogait national parks.',
    ],
    significance:
      'Set the institutional blueprint for northern modern treaties—demonstrating how Indigenous regional corporations and joint wildlife/environmental co-management boards could operate across the Arctic.',
    sources: [
      { label: 'The Canadian Encyclopedia — Inuvialuit Final Agreement', url: 'https://www.thecanadianencyclopedia.ca/en/article/inuvialuit-final-agreement' },
      { label: 'Wikipedia — Inuvialuit Final Agreement', url: 'https://en.wikipedia.org/wiki/Inuvialuit_Final_Agreement' },
      { label: 'Inuvialuit Regional Corporation', url: 'https://irc.inuvialuit.com/' },
    ],
  },
  YT15: {
    tagId: 'YT15',
    shortName: 'Inuvialuit (YT)',
    title: 'Inuvialuit Final Agreement — Yukon North Slope Portion (1984)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1984',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Yukon North Slope (Beaufort Sea coast, Ivvavik National Park & Herschel Island–Qikiqtaruk)',
    indigenousParties: 'Inuvialuit Regional Corporation & Aklavik Hunters and Trappers Committee',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'The Yukon North Slope component of the 1984 Inuvialuit Final Agreement designates the entire Yukon Arctic coast north of the British Mountains as a special conservation regime centered on Ivvavik National Park and Herschel Island (Qikiqtaruk).',
    history:
      'Justice Thomas Berger’s 1977 Mackenzie Valley Pipeline Inquiry singled out the Yukon North Slope—calving ground of the Porcupine Caribou Herd—as needing permanent wilderness protection. When the 1984 IFA was signed, Ottawa and the Inuvialuit enshrined that recommendation directly into law.',
    provisions: [
      'Established Ivvavik National Park—Canada’s first national park created directly through an Indigenous land claims agreement.',
      'Established the Yukon North Slope Wildlife Management Advisory Council (WMAC-NS).',
      'Protected Qikiqtaruk (Herschel Island) Territorial Park and exclusive Inuvialuit harvesting access.',
    ],
    significance:
      'Remains one of North America’s most rigorous treaty-protected Arctic conservation zones, balancing Porcupine caribou calving habitats with Inuvialuit harvesting and cultural heritage.',
    sources: [
      { label: 'Wildlife Management Advisory Council (North Slope)', url: 'https://wmacns.ca/' },
      { label: 'Parks Canada — Ivvavik National Park', url: 'https://parks.canada.ca/pn-np/yt/ivvavik' },
      { label: 'Wikipedia — Inuvialuit Final Agreement', url: 'https://en.wikipedia.org/wiki/Inuvialuit_Final_Agreement' },
    ],
  },
  GP0013a: {
    tagId: 'GP0013a',
    shortName: "Gwich'in",
    title: 'Gwich’in Comprehensive Land Claim Agreement (1992)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1992',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Mackenzie Delta & Peel River watershed (Aklavik, Fort McPherson, Inuvik, Tsiigehtchic), NWT & Yukon (~57,000 km²)',
    indigenousParties: 'Gwich’in Tribal Council (representing the four NWT Gwich’in communities and Tetlit Gwich’in in Yukon)',
    crownParties: 'Government of Canada & Government of the Northwest Territories',
    summary:
      'Signed on April 22, 1992, at Fort McPherson (taking effect December 22, 1992), the Gwich’in Comprehensive Land Claim Agreement was the first regional Dene-Métis settlement reached in the Northwest Territories after the 1990 collapse of a single territory-wide claim.',
    history:
      'After Gwich’in, Sahtú, and other Dene leaders rejected the extinguishment terms of the 1990 pan-Dene/Métis agreement-in-principle, the Gwich’in moved forward with a regional settlement grounded in the Peel and Mackenzie Delta lands.',
    provisions: [
      'Fee simple ownership of 22,422 km² in the NWT (plus 1,554 km² in Yukon), including 6,158 km² with subsurface mineral rights.',
      '$75 million (1990 dollars) tax-free compensation over 15 years plus a share of Mackenzie Valley Crown resource royalties.',
      'Creation of the Gwich’in Land and Water Board, Renewable Resources Board, and Land Use Planning Board.',
    ],
    significance:
      'Empowered the Gwich’in Tribal Council as a major northern co-manager and anchored their successful multi-decade legal battle to protect 80%+ of the Peel Watershed in Yukon.',
    sources: [
      { label: 'GNWT — Gwich’in Comprehensive Land Claim Agreement', url: 'https://www.gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/gwichin-comprehensive-land-claim-agreement' },
      { label: 'The Canadian Encyclopedia — Gwich’in', url: 'https://www.thecanadianencyclopedia.ca/en/article/gwichin' },
      { label: 'Gwich’in Tribal Council', url: 'https://gwichintribal.ca/' },
    ],
  },
  GP0022a: {
    tagId: 'GP0022a',
    shortName: 'Nunavut',
    title: 'Nunavut Land Claims Agreement (1993)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1993 (effective 1999)',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Eastern & Central Arctic — Nunavut Settlement Area (~2,000,000 km²)',
    indigenousParties: 'Tungavik Federation of Nunavut (now Nunavut Tunngavik Incorporated — NTI)',
    crownParties: 'Government of Canada & Government of the Northwest Territories',
    summary:
      'Signed in Iqaluit on May 25, 1993, by Prime Minister Brian Mulroney and Inuit negotiators led by Paul Quassa, the Nunavut Agreement is the largest land claim settlement in Canadian history—covering one-fifth of Canada’s landmass and leading directly to the creation of the Territory of Nunavut on April 1, 1999.',
    history:
      'Inuit Tapirisat of Canada first proposed creating an Inuit-majority territory called Nunavut in 1976 after exhaustive land-use mapping proved unbroken Inuit occupancy across the central and eastern Arctic. Seventeen years of negotiations culminated in a 1992 plebiscite and the 1993 treaty.',
    provisions: [
      'Inuit ownership of 356,000 km² of land (38,000 km² with subsurface mineral rights)—the largest private Indigenous landholding in North America.',
      '$1.148 billion over 14 years plus a share of federal Crown resource royalties and a $13 million training trust.',
      'Article 4 mandated the political division of the NWT to establish Nunavut as a public government territory in 1999.',
    ],
    significance:
      'Redrew the political map of Canada for the first time since Newfoundland joined in 1949, creating an Inuit-majority self-governing public territory with Inuktut as an official language and co-management across wildlife, water, and Arctic waters.',
    sources: [
      { label: 'The Canadian Encyclopedia — Nunavut Land Claims Agreement', url: 'https://www.thecanadianencyclopedia.ca/en/article/nunavut-land-claims-agreement' },
      { label: 'Wikipedia — Nunavut Land Claims Agreement', url: 'https://en.wikipedia.org/wiki/Nunavut_Land_Claims_Agreement' },
      { label: 'Nunavut Tunngavik Incorporated', url: 'https://www.tunngavik.com/' },
    ],
  },
  GP0014a: {
    tagId: 'GP0014a',
    shortName: 'Sahtu',
    title: 'Sahtú Dene and Métis Comprehensive Land Claim Agreement (1994)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: 'Signed 1993 (effective 1994)',
    classification: 'Comprehensive Land Claim Agreement',
    region: 'Sahtú Region: Great Bear Lake, Norman Wells, Tulita, Délı̨nę, Fort Good Hope & Colville Lake (~280,278 km²)',
    indigenousParties: 'Sahtú Secretariat Incorporated (Dene & Métis of Colville Lake, Délı̨nę, Fort Good Hope, Norman Wells & Tulita)',
    crownParties: 'Government of Canada & Government of the Northwest Territories',
    summary:
      'Signed on September 6, 1993, and enacted on June 23, 1994, the Sahtú Dene and Métis Comprehensive Land Claim Agreement covers roughly 280,278 km² around Great Bear Lake (Sahtú) and the central Mackenzie Valley.',
    history:
      'Following the 1990 split in NWT-wide Dene-Métis negotiations, Sahtú communities negotiated a regional treaty preserving their stewardship over Great Bear Lake—recognized as the largest pristine lake entirely inside Canada—and surrounding caribou and oil/gas corridors.',
    provisions: [
      'Title to 41,437 km² of land within the 280,000 km² settlement area, including 1,813 km² with subsurface mineral and oil rights.',
      '$75 million (1990 dollars) paid over 15 years plus a share of Mackenzie Valley Crown resource royalties.',
      'Guaranteed wildlife harvesting, heritage protection (Tsá Tué Biosphere Reserve), and future self-government negotiations.',
    ],
    significance:
      'Created the Sahtú Renewable Resources Board and Sahtú Land and Water Board, and laid the legal groundwork for the landmark Délı̨nę Final Self-Government Agreement (2016).',
    sources: [
      { label: 'CIRNAC — Sahtu Dene and Metis Agreement Summary', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100031147/1542814191472' },
      { label: 'The Canadian Encyclopedia — Dene Nation', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
      { label: 'Sahtú Secretariat Incorporated', url: 'https://sahtu.ca/' },
    ],
  },
  GP0005a: {
    tagId: 'GP0005a',
    shortName: "Nisg̱a'a",
    title: 'Nisg̱a’a Final Agreement (2000)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2000',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'Nass River valley (Gitlaxt’aamiks, Gitwinksihlkw, Laxgalts’ap, Gingolx), northwestern BC',
    indigenousParties: 'Nisg̱a’a Nation (Nisg̱a’a Lisims Government)',
    crownParties: 'Government of Canada & Government of British Columbia',
    summary:
      'Taking effect May 11, 2000, the Nisg̱a’a Final Agreement was British Columbia’s first modern treaty—ending a 113-year struggle for recognition dating back to Chief Arthur Calder’s 1887 canoe voyage to Victoria and the landmark Calder (1973) Supreme Court ruling.',
    history:
      'The Nisg̱a’a Land Committee, formed in 1890, never ceased asserting unceded title in the Nass Valley. In 1973, Calder v. Attorney-General of British Columbia led Canada to acknowledge Aboriginal title in Canadian law and open modern land-claim negotiations, culminating in the 1998–2000 Final Agreement.',
    provisions: [
      'Fee simple ownership of ~2,000 km² in the lower Nass Valley (including surface and subsurface resources) and creation of Bear Glacier Provincial Park.',
      'Constitutionalized Nisg̱a’a Lisims Government with law-making powers over citizenship, language, culture, land, education, policing, and health.',
      '$196.1 million financial settlement plus defined Nass River salmon allocations and commercial licences.',
    ],
    significance:
      'Replacing the Indian Act entirely in the Nass Valley, the Nisg̱a’a Final Agreement became the cornerstone precedent for modern self-government treaties in British Columbia and across Canada.',
    sources: [
      { label: 'The Canadian Encyclopedia — Nisga’a Final Agreement', url: 'https://www.thecanadianencyclopedia.ca/en/article/nisgaa-land-treaty' },
      { label: 'Wikipedia — Nisga’a Final Agreement', url: 'https://en.wikipedia.org/wiki/Nisga%27a_Final_Agreement' },
      { label: 'Nisg̱a’a Lisims Government', url: 'https://www.nisgaanation.ca/' },
    ],
  },
  CL1601a: {
    tagId: 'CL1601a',
    shortName: 'Tłı̨chǫ (Mǫwhì)',
    title: 'Tłı̨chǫ Agreement — Mǫwhì Gogha Dè Nįįtłèè (2005)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2005',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'Between Great Slave Lake & Great Bear Lake (Behchokǫ̀, Whatì, Gamètì, Wekweètì), NWT (~291,000 km²)',
    indigenousParties: 'Tłı̨chǫ Nation (Tłı̨chǫ Government)',
    crownParties: 'Government of Canada & Government of the Northwest Territories',
    summary:
      'Signed on August 25, 2003, at Behchokǫ̀—82 years after Chief Monfwi signed Treaty 11—and coming into force August 4, 2005, the Tłı̨chǫ Agreement was the first combined land claim and constitutionally protected Indigenous self-government treaty in the Northwest Territories.',
    history:
      'Rooted in Chief Monfwi’s 1921 boundary description (Mǫwhì Gogha Dè Nįįtłèè), Tłı̨chǫ Elders and negotiators rejected extinguishment and instead won a unified treaty protecting both their traditional harvesting lands and sovereign self-governance across their four communities.',
    provisions: [
      'Single block ownership of 39,000 km² of Tłı̨chǫ Lands—including both surface and subsurface mineral rights.',
      'Establishes the Tłı̨chǫ Government with authority to pass laws covering language, culture, education, child welfare, land use, and taxation.',
      '$152 million in capital transfers plus ongoing federal Mackenzie Valley resource royalty sharing.',
    ],
    significance:
      'Represents a watershed in Dene governance: instead of surrendering Treaty 11 rights, the agreement translates Monfwi’s 1921 promise into durable constitutional self-government.',
    sources: [
      { label: 'Justice Laws — Tłı̨chǫ Land Claims and Self-Government Act', url: 'https://laws-lois.justice.gc.ca/eng/acts/T-11.3/FullText.html' },
      { label: 'Wikipedia — Tłı̨chǫ Agreement', url: 'https://en.wikipedia.org/wiki/T%C5%82%C4%B1%CC%A8ch%C7%AB_Agreement' },
      { label: 'Tłı̨chǫ Government', url: 'https://www.tlicho.ca/' },
    ],
  },
  NT04: {
    tagId: 'NT04',
    shortName: 'Tłı̨chǫ (Wek’èezhìi)',
    title: 'Tłı̨chǫ Agreement — Wek’èezhìi Management Area (2005)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2005',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'Wek’èezhìi co-management region north of Great Slave Lake (barren-ground caribou & diamond belt), NWT',
    indigenousParties: 'Tłı̨chǫ Government',
    crownParties: 'Government of Canada & Government of the Northwest Territories',
    summary:
      'Wek’èezhìi is the co-management region created within the 2005 Tłı̨chǫ Agreement surrounding Tłı̨chǫ owned lands—empowering Tłı̨chǫ and Crown co-management boards to regulate water, land use, environmental assessment, and Bathurst caribou herds across major northern mining districts.',
    history:
      'Following the 1990s Lac de Gras diamond discoveries directly inside traditional Tłı̨chǫ hunting grounds, negotiators created Wek’èezhìi so that public and Crown lands surrounding the 39,000 km² Tłı̨chǫ block would remain subject to joint Indigenous-Crown environmental oversight.',
    provisions: [
      'Established the Wek’èezhìi Land and Water Board (WLWB) and Wek’èezhìi Renewable Resources Board (WRRB).',
      'Equal Indigenous and Crown representation on resource licensing, diamond mine reclamation, and caribou protection.',
      'Guaranteed Tłı̨chǫ harvesting rights across the entire Wek’èezhìi management zone.',
    ],
    significance:
      'Demonstrates how modern Indigenous treaties extend environmental and wildlife governance well beyond owned lands into surrounding public watersheds.',
    sources: [
      { label: 'Wek’èezhìi Land and Water Board', url: 'https://wlwb.ca/' },
      { label: 'Wek’èezhìi Renewable Resources Board', url: 'https://www.wrrb.ca/' },
      { label: 'Tłı̨chǫ Government — Our Agreement', url: 'https://www.tlicho.ca/government/tlicho-agreement' },
    ],
  },
  GP0012a: {
    tagId: 'GP0012a',
    shortName: 'Labrador Inuit',
    title: 'Labrador Inuit Land Claims Agreement — Nunatsiavut (2005)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2005',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'Nunatsiavut (northern Labrador: Nain, Hopedale, Makkovik, Postville, Rigolet & Lake Melville)',
    indigenousParties: 'Labrador Inuit Association (now Nunatsiavut Government)',
    crownParties: 'Government of Canada & Government of Newfoundland and Labrador',
    summary:
      'Coming into effect on December 1, 2005, the Labrador Inuit Land Claims Agreement created the Nunatsiavut Government—the first Inuit self-government agreement in Atlantic Canada, encompassing 72,520 km² of land and 48,690 km² of coastal sea ice and tidal waters.',
    history:
      'Unlike Inuit in northern Quebec or the NWT, Labrador Inuit were omitted from the 1949 Terms of Union when Newfoundland joined Canada. Beginning with the Labrador Inuit Association’s 1977 land claim, negotiations concluded with a 2004 ratification vote (76% approval) and constitutional proclamation in 2005.',
    provisions: [
      '72,520 km² Labrador Inuit Settlement Area, including 15,800 km² of Inuit-owned Labrador Inuit Lands and Torngat Mountains National Park.',
      'Created the Nunatsiavut Government with legislative powers over education, health, justice, language, and taxation.',
      '$140 million federal transfer, $156 million implementation funding, and royalty shares from Voisey’s Bay and subsurface projects.',
    ],
    significance:
      'Completed the constitutional recognition of all four regions of Inuit Nunangat alongside Inuvialuit, Nunavut, and Nunavik.',
    sources: [
      { label: 'The Canadian Encyclopedia — Labrador Inuit Land Claims Agreement', url: 'https://www.thecanadianencyclopedia.ca/en/article/nunatsiavut' },
      { label: 'Wikipedia — Nunatsiavut', url: 'https://en.wikipedia.org/wiki/Nunatsiavut' },
      { label: 'Nunatsiavut Government', url: 'https://www.nunatsiavut.com/' },
    ],
  },
  BC52: {
    tagId: 'BC52',
    shortName: 'Tsawwassen',
    title: 'Tsawwassen First Nation Final Agreement (2009)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2009',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'Fraser River delta & Boundary Bay (south of Vancouver), British Columbia',
    indigenousParties: 'Tsawwassen First Nation (Coast Salish / Hun’qumi’num)',
    crownParties: 'Government of Canada & Government of British Columbia',
    summary:
      'Effective April 3, 2009, the Tsawwassen First Nation Final Agreement was the first urban modern treaty in British Columbia and the first treaty completed under the BC Treaty Commission’s six-stage process.',
    history:
      'Facing heavy industrialization from ferry terminals, ports, and suburban highways across the Fraser delta, Tsawwassen entered the BC Treaty Process in 1993 and negotiated directly with Canada, BC, and Metro Vancouver.',
    provisions: [
      'Fee simple ownership of 724 hectares of Tsawwassen Lands (more than doubling the former reserve), removing Indian Act application.',
      'Established Tsawwassen First Nation as both a self-governing First Nation and full member of Metro Vancouver regional governance.',
      'Guaranteed Fraser River sockeye, chum, and chinook salmon allocations plus wildlife and marine harvesting rights.',
    ],
    significance:
      'Demonstrated that modern urban treaties could harmonize Indigenous self-government, metropolitan regional planning, and port-industrial co-existence.',
    sources: [
      { label: 'Tsawwassen First Nation — Our Treaty', url: 'https://tsawwassenfirstnation.com/treaty/' },
      { label: 'Wikipedia — Tsawwassen First Nation', url: 'https://en.wikipedia.org/wiki/Tsawwassen_First_Nation' },
      { label: 'CIRNAC — Tsawwassen First Nation Final Agreement', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100022706/1542730261263' },
    ],
  },
  BC30: {
    tagId: 'BC30',
    shortName: 'Maa-nulth',
    title: 'Maa-nulth First Nations Final Agreement (2011)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2011',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'West coast of Vancouver Island (Barkley & Kyuquot sounds), British Columbia',
    indigenousParties: 'Five Nuu-chah-nulth Nations: Huu-ay-aht, Ka:’yu:’k’t’h’/Che:k’tles7et’h’, Toquaht, Uchucklesaht, and Yuułuʔiłʔatḥ (Ucluelet)',
    crownParties: 'Government of Canada & Government of British Columbia',
    summary:
      'Coming into force on April 1, 2011, the Maa-nulth First Nations Final Agreement is the first multi-nation modern treaty completed on Vancouver Island and the first under the BC Treaty Process covering multiple independent self-governing nations.',
    history:
      'Five northern and central Nuu-chah-nulth Hahoulthee nations collaborated as the Maa-nulth Treaty Society starting in the 1990s, building on Nuu-chah-nulth hereditary leadership principles while negotiating modern forestry, marine, and fiscal powers.',
    provisions: [
      '24,550 hectares of Treaty Settlement Lands (with full forestry, surface, and subsurface title) across the five nations.',
      'Each of the five nations exercises distinct constitutionally protected self-government under its own constitution and legislature.',
      '$73.1 million in capital transfers plus salmon allocations, shellfishing rights, and resource revenue sharing.',
    ],
    significance:
      'Removed the Indian Act from five Vancouver Island nations while offering a landmark non-extinguishment model (“modification” rather than extinguishment of rights).',
    sources: [
      { label: 'Maa-nulth Treaty Society', url: 'https://www.maanulth.ca/' },
      { label: 'Wikipedia — Maa-nulth First Nations', url: 'https://en.wikipedia.org/wiki/Maa-nulth_First_Nations' },
      { label: 'BC Government — Maa-nulth Final Agreement', url: 'https://www2.gov.bc.ca/gov/content/environment/natural-resource-stewardship/consulting-with-first-nations/first-nations-negotiations/first-nations-a-z-listing/maa-nulth-first-nations' },
    ],
  },
  SA0002c: {
    tagId: 'SA0002c',
    shortName: "Tla'amin",
    title: 'Tla’amin Nation Final Agreement (2016)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2016',
    classification: 'Comprehensive Land Claim with Self-Government Agreement',
    region: 'Northern Sunshine Coast & Desolation Sound (Powell River region), British Columbia',
    indigenousParties: 'Tla’amin Nation (Northern Coast Salish / ʔayʔaǰuθəm)',
    crownParties: 'Government of Canada & Government of British Columbia',
    summary:
      'Taking effect on April 5, 2016, the Tla’amin Nation Final Agreement replaced the Indian Act with a constitutionally protected Tla’amin Constitution, expanding the nation’s land base by more than 400% around Powell River and Desolation Sound.',
    history:
      'After enduring the flooding and industrialization of their historic village at Tis’kwat for the Powell River pulp mill in 1910, Tla’amin leaders entered the BC Treaty Commission process in 1994, ratifying their treaty by referendum in 2012.',
    provisions: [
      '8,323 hectares of Tla’amin Treaty Settlement Lands (combining former reserves and Crown forestry/marine parcels) plus subsurface ownership.',
      '$33.9 million in capital transfers, $29.7 million in economic/reconciliation payments, and commercial fishery allocations.',
      'Self-government over citizenship, cultural heritage, resource management, policing, and taxation.',
    ],
    significance:
      'Enabled Tla’amin Nation to reclaim stewardship over ancestral coastal sites and later establish the landmark Tis’kwat joint mill-site transfer in 2024.',
    sources: [
      { label: 'Tla’amin Nation — Our Treaty', url: 'https://www.tlaaminnation.com/treaty/' },
      { label: 'Wikipedia — Tla’amin Nation', url: 'https://en.wikipedia.org/wiki/Tla%E2%80%99amin_Nation' },
      { label: 'BC Government — Tla’amin Final Agreement', url: 'https://www2.gov.bc.ca/gov/content/environment/natural-resource-stewardship/consulting-with-first-nations/first-nations-negotiations/first-nations-a-z-listing/tla-amin-nation-sliammon' },
    ],
  },
  SG1601a: {
    tagId: 'SG1601a',
    shortName: 'Délı̨nę',
    title: 'Délı̨nę Final Self-Government Agreement (2016)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2016',
    classification: 'Self-Government Agreement',
    region: 'Délı̨nę District & western Great Bear Lake (Sahtú), Northwest Territories',
    indigenousParties: 'Délı̨nę Got’ı̨nę (Sahtú Dene & Métis of Délı̨nę)',
    crownParties: 'Government of Canada & Government of the Northwest Territories',
    summary:
      'Effective September 1, 2016, the Délı̨nę Final Self-Government Agreement established Canada’s first single-community public-style Indigenous self-government in the NWT—replacing both the local Indian Act band council and municipal charter with one unified Délı̨nę Got’ı̨nę Government.',
    history:
      'Negotiated pursuant to the 1994 Sahtú Dene and Métis Comprehensive Land Claim Agreement, Délı̨nę leaders spent nearly two decades crafting a government reflecting Dene consensus traditions alongside municipal service delivery for all community residents.',
    provisions: [
      'Created the Délı̨nę Got’ı̨nę Government (DGG), uniting First Nation governance, Métis representation, and municipal functions.',
      'Enacted Délı̨nę laws covering Dene language, justice, citizenship, child and family services, and Tsá Tué Biosphere stewardship.',
      'Operates within the broader Sahtú land-claim settlement boundary surrounding Great Bear Lake.',
    ],
    significance:
      'Pioneered a practical community-level self-government model in the Sahtú region, placing Great Bear Lake stewardship—Sahtú K’aowé (“The Lake is the Boss”)—at the core of local law.',
    sources: [
      { label: 'GNWT — Délı̨nę Final Self-Government Agreement', url: 'https://www.gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/deline-self-government-agreement' },
      { label: 'Délı̨nę Got’ı̨nę Government', url: 'https://www.deline.ca/' },
      { label: 'CIRNAC — Délı̨nę Self-Government Agreement', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1450284965742/1542989242554' },
    ],
  },
  SG2301a: {
    tagId: 'SG2301a',
    shortName: 'Whitecap Dakota',
    title: 'Whitecap Dakota Self-Government Treaty (2023)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2023',
    classification: 'Self-Government Treaty',
    region: 'South of Saskatoon (South Saskatchewan River valley), Saskatchewan',
    indigenousParties: 'Whitecap Dakota Nation / Wapaha Ska Dakota Oyate',
    crownParties: 'Government of Canada',
    summary:
      'Signed on May 2, 2023 (and enacted via federal legislation in June 2023), the Whitecap Dakota Self-Government Treaty became Canada’s historic recognition of the Whitecap Dakota Nation as a Section 35 treaty-holding Indigenous Nation in Saskatchewan—after 150 years of being excluded from the Numbered Treaties.',
    history:
      'Because Canadian governments historically misclassified Dakota nations in the Prairies as "American refugees" despite deep pre-colonial roots across the northern Plains, Whitecap Dakota had never signed a numbered treaty. Under Chief Darcy Bear, the Nation negotiated an unprecedented modern self-government treaty confirming their Section 35 status inside Canada.',
    provisions: [
      'Formally recognizes Whitecap Dakota Nation’s inherent right of self-government under Section 35 of the Constitution Act, 1982.',
      'Replaces Indian Act governance with the Whitecap Dakota Constitution and law-making jurisdiction over membership, land, taxation, and social services.',
      'Establishes a formal Nation-to-Nation fiscal relationship while leaving unresolved historical land grievances open for ongoing dialogue.',
    ],
    significance:
      'Marked a watershed for Dakota and Lakota nations across Canada, ending over a century of constitutional exclusion from historic Prairie treaty recognition.',
    sources: [
      { label: 'CIRNAC — Whitecap Dakota Nation Self-Government Treaty', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1683042879147/1683042900493' },
      { label: 'Justice Laws — Whitecap Dakota Nation Self-Government Treaty Act', url: 'https://laws-lois.justice.gc.ca/eng/acts/W-8.7/' },
      { label: 'Whitecap Dakota Nation', url: 'https://www.whitecapdakota.com/' },
    ],
  },
  GP0029a: {
    tagId: 'GP0029a',
    shortName: 'Nacho Nyak Dun',
    title: 'First Nation of Na-Cho Nyäk Dun Final Agreement (1995)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: 'Signed 1993 (effective 1995)',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Stewart, Macmillan & Peel River basins (Mayo region), central Yukon',
    indigenousParties: 'First Nation of Na-Cho Nyäk Dun (Northern Tutchone)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'One of the first four Yukon First Nations Final Agreements signed on May 29, 1993 (effective February 14, 1995) under the Yukon Umbrella Final Agreement—securing 4,739 km² of settlement lands and full self-government across the Stewart and Peel watersheds.',
    history:
      'Building on the 1973 Together Today for Our Children Tomorrow paper presented by Yukon Chiefs to Pierre Trudeau, Na-Cho Nyäk Dun Elders and negotiators helped anchor the 1993 Umbrella Final Agreement and became among the first Yukon nations to exit the Indian Act.',
    provisions: [
      '4,739.68 km² of Settlement Land (including 2,408 km² of Category A land with surface and subsurface ownership).',
      '$14.5 million (1989 dollars) in compensation plus resource royalty sharing and co-management seats.',
      'Supreme Court of Canada victory in First Nation of Nacho Nyak Dun v. Yukon (2017) protecting 80% of the Peel Watershed from staking.',
    ],
    significance:
      'The 2017 Supreme Court ruling in the Peel Watershed case set national precedent holding governments strictly to the collaborative land-use planning processes written into modern treaties.',
    sources: [
      { label: 'Mapping the Way — Na-Cho Nyäk Dun Agreement', url: 'https://www.mappingtheway.ca/first-nation-of-nacho-nyak-dun' },
      { label: 'First Nation of Na-Cho Nyäk Dun', url: 'https://www.nndfn.com/' },
      { label: 'Wikipedia — Umbrella Final Agreement', url: 'https://en.wikipedia.org/wiki/Umbrella_Final_Agreement' },
    ],
  },
  YT01: {
    tagId: 'YT01',
    shortName: 'Carcross/Tagish',
    title: 'Carcross/Tagish First Nation Final Agreement (2006)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2006',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Southern Lakes, Carcross & Tagish (Southern Yukon & northern BC borderlands)',
    indigenousParties: 'Carcross/Tagish First Nation (Tagish & Inland Tlingit)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Effective January 9, 2006, the Carcross/Tagish First Nation Final and Self-Government Agreements govern roughly 1,554 km² of settlement land across the Southern Lakes headwaters of the Yukon River.',
    history:
      'Carcross/Tagish ancestors—including Skookum Jim, Kate Carmack, and Dawson Charlie, whose 1896 Klondike discovery reshaped Yukon history—preserved clan-based stewardship around Tagish, Marsh, and Bennett lakes. Their 2005–2006 Final Agreement was the eleventh and most recent signed under the 1993 Yukon Umbrella Final Agreement.',
    provisions: [
      '1,554 km² of Settlement Land (including 1,036 km² with subsurface mineral rights) and $18.2 million in financial compensation.',
      'Matrilineal clan-based Assembly and Council structure integrating Crow and Wolf clan governance into modern law-making.',
      'Joint management of Tagish and Southern Lakes caribou herds and heritage trails including the Chilkoot corridor.',
    ],
    significance:
      'Blends traditional matrilineal Tlingit/Tagish clan governance directly with constitutionally recognized Section 35 self-government authority.',
    sources: [
      { label: 'Mapping the Way — Carcross/Tagish First Nation', url: 'https://www.mappingtheway.ca/carcrosstagish-first-nation' },
      { label: 'Carcross/Tagish First Nation', url: 'https://www.ctfn.ca/' },
      { label: 'Wikipedia — Carcross/Tagish First Nation', url: 'https://en.wikipedia.org/wiki/Carcross/Tagish_First_Nation' },
    ],
  },
  YT02: {
    tagId: 'YT02',
    shortName: 'Champagne & Aishihik',
    title: 'Champagne and Aishihik First Nations Final Agreement (1995)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: 'Signed 1993 (effective 1995)',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Southwestern Yukon (Haines Junction, Kluane & Alsek/Tatshenshini basins)',
    indigenousParties: 'Champagne and Aishihik First Nations (Southern Tutchone & coastal/inland Tlingit heritage)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'One of the first four Yukon First Nations Final Agreements signed on May 29, 1993 (effective February 14, 1995), recognizing Champagne and Aishihik ownership of 2,427 km² alongside cooperative management of Kluane National Park and Reserve.',
    history:
      'Built on decades of Southern Tutchone leadership starting with Chief Elijah Smith and the 1973 Yukon land claim, CAFN signed in 1993 to end Indian Act governance and restore stewardship across the Aishihik, Champagne, and Alsek valleys.',
    provisions: [
      '2,427.34 km² of Settlement Land (1,230 km² Category A with subsurface rights) and $27.5 million financial transfer.',
      'Formal cooperative management board for Kluane National Park & Reserve and Tatshenshini-Alsek.',
      'Comprehensive CAFN law-making authority over citizenship, language, heritage, and renewable resources.',
    ],
    significance:
      'Helped transform Kluane from an exclusionary wilderness park into an internationally recognized co-managed Indigenous cultural landscape.',
    sources: [
      { label: 'Mapping the Way — Champagne & Aishihik', url: 'https://www.mappingtheway.ca/champagne-and-aishihik-first-nations' },
      { label: 'Champagne and Aishihik First Nations', url: 'https://cafn.ca/' },
      { label: 'Wikipedia — Umbrella Final Agreement', url: 'https://en.wikipedia.org/wiki/Umbrella_Final_Agreement' },
    ],
  },
  YT04: {
    tagId: 'YT04',
    shortName: 'Kluane',
    title: 'Kluane First Nation Final Agreement (2004)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2004',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Łù’àn Män (Kluane Lake), Burwash Landing & St. Elias Mountains, southwestern Yukon',
    indigenousParties: 'Kluane First Nation (Southern Tutchone)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Taking effect on February 2, 2004, the Kluane First Nation Final Agreement and Self-Government Agreement secure 906 km² of settlement land around Burwash Landing and Kluane Lake, alongside co-management in Kluane National Park.',
    history:
      'Displaced when the Kluane Game Sanctuary and Alaska Highway bisected their homeland in 1942–1943, Burwash Landing families spent decades negotiating the restoration of harvesting rights inside Kluane National Park and Lake.',
    provisions: [
      '906.5 km² of Settlement Land (647.5 km² Category A with subsurface rights) and $16 million compensation.',
      'Restored subsistence harvesting rights inside Kluane National Park and the former Kluane Game Sanctuary.',
      'Established Kluane First Nation General Assembly and Council under a modern constitution.',
    ],
    significance:
      'Reversed 60 years of park displacement and restored Kluane Lake and Saint Elias alpine stewardship to the Burwash Landing community.',
    sources: [
      { label: 'Mapping the Way — Kluane First Nation', url: 'https://www.mappingtheway.ca/kluane-first-nation' },
      { label: 'Kluane First Nation', url: 'https://kfn.ca/' },
    ],
  },
  YT05: {
    tagId: 'YT05',
    shortName: 'Kwanlin Dun',
    title: 'Kwanlin Dün First Nation Final Agreement (2005)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2005',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Upper Yukon River corridor & Whitehorse (Kwanlin), southern Yukon',
    indigenousParties: 'Kwanlin Dün First Nation (Southern Tutchone, Tagish & Tlingit heritage)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Effective April 1, 2005, the Kwanlin Dün First Nation Final Agreement is the largest urban land-claim and self-government treaty in northern Canada, encompassing 1,042 km² inside and surrounding the City of Whitehorse.',
    history:
      'Repeatedly relocated from Whitehorse’s waterfront and Marwell neighborhoods during mid-century urban development, Kwanlin Dün citizens spent three decades negotiating an innovative settlement blending wilderness and downtown Whitehorse riverfront lands.',
    provisions: [
      '1,042.5 km² of Settlement Land (647.5 km² Category A with subsurface title), including key parcels within the City of Whitehorse.',
      '$20.8 million in financial compensation plus dedicated riverfront cultural center and economic-development parcels.',
      'Self-government jurisdiction replacing the Indian Act across Whitehorse-area citizens and lands.',
    ],
    significance:
      'Remade Whitehorse’s civic landscape—from the Kwanlin Dün Cultural Centre on the Yukon River to joint municipal-First Nation urban planning.',
    sources: [
      { label: 'Mapping the Way — Kwanlin Dün First Nation', url: 'https://www.mappingtheway.ca/kwanlin-dun-first-nation' },
      { label: 'Kwanlin Dün First Nation', url: 'https://www.kwanlindun.com/' },
    ],
  },
  YT06: {
    tagId: 'YT06',
    shortName: 'Little Salmon/Carmacks',
    title: 'Little Salmon/Carmacks First Nation Final Agreement (1997)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1997',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Central Yukon River & Little Salmon River basin (Carmacks region)',
    indigenousParties: 'Little Salmon/Carmacks First Nation (Northern Tutchone)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Signed on July 21, 1997 (effective October 1, 1997), the Little Salmon/Carmacks Final Agreement secures 2,598 km² of Northern Tutchone lands in the central Yukon Valley and gave rise to one of Canada’s landmark Supreme Court rulings on modern treaty consultation.',
    history:
      'Rooted in the river and caribou camps around Little Salmon and Carmacks, LSCFN completed its Final and Self-Government agreements as part of the second wave of Yukon UFA treaties in 1997.',
    provisions: [
      '2,598.62 km² of Settlement Land (1,553.99 km² Category A) and $21.5 million in compensation.',
      'Fish, wildlife, heritage, and forestry co-management across the Carmacks district.',
      'Landmark Supreme Court ruling in Beckman v. Little Salmon/Carmacks First Nation (2010) affirming that the Crown’s duty to consult applies throughout modern treaty territories.',
    ],
    significance:
      'Beckman (2010) established nationwide law that signing a modern treaty does not extinguish the Honour of the Crown or the duty to consult.',
    sources: [
      { label: 'Mapping the Way — Little Salmon/Carmacks', url: 'https://www.mappingtheway.ca/little-salmoncarmacks-first-nation' },
      { label: 'Supreme Court — Beckman v. Little Salmon/Carmacks', url: 'https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/7896/index.do' },
    ],
  },
  YT08: {
    tagId: 'YT08',
    shortName: 'Selkirk',
    title: 'Selkirk First Nation Final Agreement (1997)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1997',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Pelly River & central Yukon River confluence (Pelly Crossing & Fort Selkirk), central Yukon',
    indigenousParties: 'Selkirk First Nation (Northern Tutchone)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Signed on July 21, 1997 (effective October 1, 1997), the Selkirk First Nation Final Agreement owns 4,739 km² of Northern Tutchone homeland—the largest single Category A/B settlement block in the central Yukon—and co-manages the historic Fort Selkirk heritage site.',
    history:
      'Centered at Pelly Crossing and ancestral Fort Selkirk (where the Pelly meets the Yukon River), Selkirk citizens negotiated alongside Little Salmon/Carmacks under the 1993 Yukon Umbrella Final Agreement.',
    provisions: [
      '4,739.68 km² of Settlement Land (2,408.69 km² Category A with subsurface rights) and $22.6 million in capital transfers.',
      'Joint management and restoration of Fort Selkirk (Ts’ëh’tä), a major Northern Tutchone gathering and historic trading site.',
      'Full law-making powers over citizenship, language, land, and social programs.',
    ],
    significance:
      'Preserved vast intact boreal wetlands, salmon streams, and heritage sites along the Pelly and Yukon rivers under Northern Tutchone law.',
    sources: [
      { label: 'Mapping the Way — Selkirk First Nation', url: 'https://www.mappingtheway.ca/selkirk-first-nation' },
      { label: 'Selkirk First Nation', url: 'https://www.selkirkfn.com/' },
    ],
  },
  YT09: {
    tagId: 'YT09',
    shortName: "Ta'an Kwäch'än",
    title: 'Ta’an Kwäch’än Council Final Agreement (2002)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '2002',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Lake Laberge (Tàa’an Män) & northern Whitehorse corridor, southern Yukon',
    indigenousParties: 'Ta’an Kwäch’än Council (Southern Tutchone)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Effective April 1, 2002, the Ta’an Kwäch’än Council Final and Self-Government Agreements restore governance and 785 km² of settlement land around Lake Laberge (Tàa’an Män) and northern Whitehorse.',
    history:
      'Amalgamated into the Whitehorse Band by federal officials in the 1950s despite a distinct Southern Tutchone identity rooted at Lake Laberge under Chief Jim Boss—who first petitioned Ottawa for land rights in 1902—the Ta’an Kwäch’än regained separate recognition in 1998 and signed their treaty in 2002.',
    provisions: [
      '785.08 km² of Settlement Land (388.5 km² Category A) and $11.5 million in compensation.',
      'Re-established independent Ta’an Kwäch’än governance rooted in traditional families of Lake Laberge.',
      'Co-management of Lake Laberge fish, caribou, and heritage routes.',
    ],
    significance:
      'Fulfilled Chief Jim Boss’s historic 1902 petition (“Tell the King very hard we want something for our Indians because they take our land and game”).',
    sources: [
      { label: 'Mapping the Way — Ta’an Kwäch’än Council', url: 'https://www.mappingtheway.ca/taan-kwachan-council' },
      { label: 'Ta’an Kwäch’än Council', url: 'https://taan.ca/' },
    ],
  },
  YT10: {
    tagId: 'YT10',
    shortName: 'Teslin Tlingit',
    title: 'Teslin Tlingit Council Final Agreement (1995)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: 'Signed 1993 (effective 1995)',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Teslin Lake, Nisutlin River & southern Yukon / northern BC borderlands',
    indigenousParties: 'Teslin Tlingit Council (Inland Tlingit — five clans: Kùkhhittàn, Ishkahittàn, Yanyèdi, Dèshìtàn, Dakhl’awèdi)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Signed on May 29, 1993 (effective February 14, 1995) as one of the first four Yukon treaties, the Teslin Tlingit Council Final Agreement covers 2,427 km² and is celebrated across Canada for embedding the five Inland Tlingit clans directly into constitutional law.',
    history:
      'Speaking Lingít alongside neighbouring Dene nations along the Nisutlin and Teslin rivers, Teslin Tlingit leaders negotiated one of the earliest self-government justice and administration-of-justice agreements in Yukon.',
    provisions: [
      '2,427.34 km² of Settlement Land (1,230 km² Category A) and $22.4 million compensation.',
      'Five traditional clans form the constitutional Executive Council and General Council.',
      'Included the Nisutlin River Delta National Wildlife Area and pioneering Peacemaker Court justice jurisdiction.',
    ],
    significance:
      'Set a gold standard for Indigenous-led justice and clan-based parliamentary structure in North America.',
    sources: [
      { label: 'Mapping the Way — Teslin Tlingit Council', url: 'https://www.mappingtheway.ca/teslin-tlingit-council' },
      { label: 'Teslin Tlingit Council', url: 'https://www.ttc-teslin.com/' },
    ],
  },
  YT12: {
    tagId: 'YT12',
    shortName: "Tr'ondëk Hwëch'in",
    title: 'Tr’ondëk Hwëch’in Final Agreement (1998)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: '1998',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Klondike River valley, Dawson City, Sixtymile & Blackstone uplands, west-central Yukon',
    indigenousParties: 'Tr’ondëk Hwëch’in (Hän people of the Klondike)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Signed on July 16, 1998 (effective September 15, 1998), 100 years after the Klondike Gold Rush overwhelmed their Tr’ochëk fish camp, the Tr’ondëk Hwëch’in Final Agreement restores title over 2,598 km² across the Dawson City region and Tombstone Territorial Park.',
    history:
      'Guided from Tr’ochëk to Moosehide Village by Chief Isaac during the 1898 stampede to protect their community from displacement, Hän citizens achieved modern constitutional recognition and UNESCO recognition of Tr’ondëk-Klondike as a World Heritage Site in 2023.',
    provisions: [
      '2,598.62 km² of Settlement Land (1,553.99 km² Category A), including Tr’ochëk National Historic Site at Dawson City.',
      'Created Tombstone Territorial Park (Ddhäl Ch’èl Cha Nän) under cooperative management.',
      'Full self-government powers and heritage, salmon, and Forty Mile caribou stewardship.',
    ],
    significance:
      'Anchored the 2023 UNESCO World Heritage designation of Tr’ondëk-Klondike, honoring Hän stewardship alongside Klondike history.',
    sources: [
      { label: 'Mapping the Way — Tr’ondëk Hwëch’in', url: 'https://www.mappingtheway.ca/trondek-hwechin' },
      { label: 'Tr’ondëk Hwëch’in Government', url: 'https://www.trondek.ca/' },
    ],
  },
  YT14: {
    tagId: 'YT14',
    shortName: 'Vuntut Gwitchin',
    title: 'Vuntut Gwitchin First Nation Final Agreement (1993–1995)',
    era: 'Modern Treaties & Self-Government Agreements',
    year: 'Signed 1993 (effective 1995)',
    classification: 'Yukon Umbrella Final Agreement & Self-Government',
    region: 'Old Crow, Old Crow Flats & Porcupine River basin, northern Yukon',
    indigenousParties: 'Vuntut Gwitchin First Nation (“People of the Lakes”)',
    crownParties: 'Government of Canada & Government of Yukon',
    summary:
      'Signed on May 29, 1993 (effective February 14, 1995), the Vuntut Gwitchin First Nation Final Agreement secures 7,744 km² of settlement lands—the largest single land block in the Yukon agreements—and safeguards Vuntut National Park and the Old Crow Flats Ramsar wetlands.',
    history:
      'Centered in fly-in Old Crow north of the Arctic Circle, Vuntut Gwitchin depend vitally on the Porcupine Caribou Herd. Their 1993 treaty locked in long-term protection for caribou migration corridors and traditional governance.',
    provisions: [
      '7,744.1 km² of Settlement Land (entirely Category A with subsurface mineral rights).',
      'Established Vuntut National Park bordering Ivvavik and the Arctic National Wildlife Refuge.',
      'Landmark Supreme Court ruling in Dickson v. Vuntut Gwitchin First Nation (2024) affirming the First Nation’s constitutional authority to require elected leaders to reside on Settlement Land.',
    ],
    significance:
      'In Dickson v. Vuntut Gwitchin (2024), the Supreme Court affirmed Section 25 Charter protection for Indigenous self-government residency rules rooted in connection to the land.',
    sources: [
      { label: 'Mapping the Way — Vuntut Gwitchin First Nation', url: 'https://www.mappingtheway.ca/vuntut-gwitchin-first-nation' },
      { label: 'Vuntut Gwitchin Government', url: 'https://www.vgfn.ca/' },
      { label: 'Wikipedia — Vuntut Gwitchin First Nation', url: 'https://en.wikipedia.org/wiki/Vuntut_Gwitchin_First_Nation' },
    ],
  },
};

export function getTreatyArticleMeta(treaty: TreatyRecord): TreatyArticleMeta {
  if (TREATY_METADATA_BY_TAG[treaty.tagId]) {
    return TREATY_METADATA_BY_TAG[treaty.tagId];
  }
  const byTag = Object.values(TREATY_METADATA_BY_TAG).find(
    (m) => m.tagId.toLowerCase() === treaty.tagId.toLowerCase()
  );
  if (byTag) return byTag;

  const normShort = treaty.shortName.toLowerCase();
  const byShort = Object.values(TREATY_METADATA_BY_TAG).find(
    (m) => m.shortName.toLowerCase() === normShort
  );
  if (byShort) return byShort;

  return {
    tagId: treaty.tagId,
    shortName: treaty.shortName,
    title: treaty.ename || treaty.shortName,
    era: /peace/i.test(treaty.category)
      ? 'Peace & Friendship Treaties'
      : /numbered/i.test(treaty.category)
      ? 'Numbered Treaties'
      : /comprehensive|self-government/i.test(treaty.category)
      ? 'Modern Treaties & Self-Government Agreements'
      : 'Pre-Confederation Treaties',
    year: treaty.ename.match(/\(([^)]*\d{4}[^)]*)\)/)?.[1] ?? 'Historic',
    classification: treaty.category || 'Indigenous Treaty',
    region: 'Canada',
    indigenousParties: treaty.shortName,
    crownParties: 'The Crown in Right of Canada',
    summary: `${treaty.ename} (${treaty.category}) defines historical and legal commitments between Indigenous signatories and the Crown across the mapped treaty territory.`,
    history:
      'Negotiated between Indigenous leadership and Crown representatives to establish enduring terms of peace, land stewardship, jurisdiction, and treaty obligations.',
    provisions: [
      'Recognizes enduring treaty relationships protected under Section 35 of the Constitution Act, 1982.',
      'Establishes defined territorial boundaries, resource rights, and nation-to-nation commitments.',
    ],
    significance:
      'Remains part of Canada’s living constitutional framework governing Indigenous-Crown relations in this territory.',
    sources: [
      { label: 'CIRNAC — Treaties and Agreements', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100028574/1529354437231' },
      { label: 'The Canadian Encyclopedia — Treaties with Indigenous Peoples', url: 'https://www.thecanadianencyclopedia.ca/en/article/aboriginal-treaties' },
    ],
  };
}

export const ALL_TREATIES_ORDERED: TreatyArticleMeta[] = [
  TREATY_METADATA_BY_TAG.GP0009b,
  TREATY_METADATA_BY_TAG.HT03,
  TREATY_METADATA_BY_TAG.HT05,
  TREATY_METADATA_BY_TAG.PT0002a,
  TREATY_METADATA_BY_TAG.HT06,
  TREATY_METADATA_BY_TAG.HT18,
  TREATY_METADATA_BY_TAG.HT07,
  TREATY_METADATA_BY_TAG.HT08,
  TREATY_METADATA_BY_TAG.HT09,
  TREATY_METADATA_BY_TAG.HT10,
  TREATY_METADATA_BY_TAG.PT0011a,
  TREATY_METADATA_BY_TAG.PT0012a,
  TREATY_METADATA_BY_TAG.HT13,
  TREATY_METADATA_BY_TAG.HT14,
  TREATY_METADATA_BY_TAG.PT0015a,
  TREATY_METADATA_BY_TAG.HT16,
  TREATY_METADATA_BY_TAG.GP0010a,
  TREATY_METADATA_BY_TAG.GP0025a,
  TREATY_METADATA_BY_TAG.GP0026a,
  TREATY_METADATA_BY_TAG.NT01,
  TREATY_METADATA_BY_TAG.YT15,
  TREATY_METADATA_BY_TAG.GP0013a,
  TREATY_METADATA_BY_TAG.GP0022a,
  TREATY_METADATA_BY_TAG.GP0014a,
  TREATY_METADATA_BY_TAG.GP0029a,
  TREATY_METADATA_BY_TAG.YT02,
  TREATY_METADATA_BY_TAG.YT10,
  TREATY_METADATA_BY_TAG.YT14,
  TREATY_METADATA_BY_TAG.YT06,
  TREATY_METADATA_BY_TAG.YT08,
  TREATY_METADATA_BY_TAG.YT12,
  TREATY_METADATA_BY_TAG.GP0005a,
  TREATY_METADATA_BY_TAG.YT09,
  TREATY_METADATA_BY_TAG.YT04,
  TREATY_METADATA_BY_TAG.YT05,
  TREATY_METADATA_BY_TAG.CL1601a,
  TREATY_METADATA_BY_TAG.NT04,
  TREATY_METADATA_BY_TAG.GP0012a,
  TREATY_METADATA_BY_TAG.YT01,
  TREATY_METADATA_BY_TAG.BC52,
  TREATY_METADATA_BY_TAG.BC30,
  TREATY_METADATA_BY_TAG.SA0002c,
  TREATY_METADATA_BY_TAG.SG1601a,
  TREATY_METADATA_BY_TAG.SG2301a,
];

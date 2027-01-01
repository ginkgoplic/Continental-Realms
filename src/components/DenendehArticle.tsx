import { useState, type ReactNode } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';

interface DenendehArticleProps {
  onSelectCountry: (countryId: string, sectionId?: string) => void;
  onOpenTreaty: (tagId: string) => void;
}

const DENENDEH_SOURCES: { num: number; label: string; links: { text: string; url: string }[] }[] = [
  { num: 1, label: 'Dene Nation, Our Nation', links: [{ text: 'denenation.com/our-nation', url: 'https://denenation.com/our-nation/' }] },
  { num: 2, label: 'Denendeh.ca, About Us', links: [{ text: 'denendeh.ca/about-us', url: 'https://denendeh.ca/about-us/' }] },
  { num: 3, label: 'University of Alberta, Indigenous Canada, Lesson 8: Sovereign Lands', links: [{ text: 'ualberta.ca — Lesson 8', url: 'https://cloudfront.ualberta.ca/en/admissions-programs/online-courses/indigenous-canada/glossary/lesson-8-sovereign-lands.html' }] },
  { num: 4, label: 'Wikipedia, List of traditional territories of the Indigenous peoples of North America', links: [{ text: 'Wikipedia — Traditional territories', url: 'https://en.wikipedia.org/wiki/List_of_traditional_territories_of_the_Indigenous_peoples_of_North_America' }] },
  { num: 5, label: 'Wikipedia, Northwest Territories (Denendeh)', links: [{ text: 'Wikipedia — Denendeh', url: 'https://en.wikipedia.org/wiki/Denendeh' }] },
  { num: 6, label: 'The Canadian Encyclopedia, Dene', links: [{ text: 'thecanadianencyclopedia.ca — Dene', url: 'https://thecanadianencyclopedia.ca/en/article/dene' }] },
  { num: 7, label: 'Dene Nation, We Have Always Been Here (2019); area figures calculated from the atlas KML data', links: [{ text: 'We Have Always Been Here (PDF)', url: 'https://denenation.com/wp-content/uploads/2025/07/2019-06-14-We-Have-Always-Been-Here-Dene-Knowledge-003.pdf' }] },
  {
    num: 8,
    label: 'The Canadian Encyclopedia, Great Bear Lake; Wikipedia, Great Bear Lake',
    links: [
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/great-bear-lake' },
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Bear_Lake' },
    ],
  },
  { num: 9, label: 'Délı̨nę Got’ı̨nę Government, Sahtú K’aowé news release', links: [{ text: 'DGG / GNWT IPCA Release (PDF)', url: 'https://gtno.ca/sites/default/files/legacy_flagship/documents/dgg_gnwt_canada_ipca_sahtu_en.pdf' }] },
  {
    num: 10,
    label: 'Wikipedia, Great Slave Lake; The Canadian Encyclopedia, Great Slave Lake; Up Here, Big Lake',
    links: [
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Slave_Lake' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/great-slave-lake' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/big-lake' },
    ],
  },
  {
    num: 11,
    label: 'Wikipedia, Mackenzie River; The Canadian Encyclopedia, Mackenzie River; DataStream, Five things about the Mackenzie',
    links: [
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Mackenzie_River' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/mackenzie-river' },
      { text: 'DataStream', url: 'https://datastream.org/en-ca/article/five-things-you-may-not-know-about-the-mackenzie-river' },
    ],
  },
  {
    num: 12,
    label: "The Canadian Encyclopedia, Yukon River; Government of Yukon, West Dawson Shipyard; Tr'ondëk Hwëch'in, Yukon River Hydrology; Wikipedia, Yukon River",
    links: [
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/yukon-river' },
      { text: 'Government of Yukon (PDF)', url: 'https://yukon.ca/sites/default/files/tc/wdwson-shpyrd-wlkingtr-web.pdf' },
      { text: "Tr'ondëk Hwëch'in Hydrology (PDF)", url: 'https://www.trondek.ca/wp-content/uploads/2024/04/hydrology_190603.pdf' },
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Yukon_River' },
    ],
  },
  {
    num: 13,
    label: 'Up Here, The Hero of the Dene; NWT Heritage Centre, Yamoria exhibit; NWT ECE, Stories of Our Origins; SFU Press (archaeology of Yamoria)',
    links: [
      { text: 'Up Here', url: 'https://uphere.ca/articles/hero-dene' },
      { text: 'NWT Heritage Centre', url: 'https://www.nwtexhibits.ca/yamoria/' },
      { text: 'NWT ECE (PDF)', url: 'https://www.ece.gov.nt.ca/sites/ece/files/resources/edukit_-_stories_of_our_origin_-_teacher_guide.pdf' },
      { text: 'SFU Press', url: 'https://archpress.lib.sfu.ca/index.php/archpress/catalog/download/42/14/643?inline=1' },
    ],
  },
  {
    num: 14,
    label: 'Wikipedia, Romulus and Remus; The Canadian Encyclopedia, Nanabozo; Culture hero; Wikipedia, List of culture heroes',
    links: [
      { text: 'Wikipedia — Romulus and Remus', url: 'https://en.wikipedia.org/wiki/Romulus_and_Remus' },
      { text: 'The Canadian Encyclopedia — Nanabozo', url: 'https://thecanadianencyclopedia.ca/en/article/nanabozo' },
      { text: 'Wikipedia — Culture hero', url: 'https://en.wikipedia.org/wiki/Culture_hero' },
      { text: 'Wikipedia — List of culture heroes', url: 'https://en.wikipedia.org/wiki/List_of_culture_heroes' },
    ],
  },
  { num: 15, label: 'Wikipedia, Canadian Indigenous law', links: [{ text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Canadian_Indigenous_law' }] },
  {
    num: 16,
    label: 'The Dene Declaration (1975), Public Autonomy Project; Dene Nation, History; Up Here, Our Life, Our Land, Our Voice',
    links: [
      { text: 'Public Autonomy Project', url: 'https://publicautonomy.org/2018/08/23/the-dene-declaration/' },
      { text: 'Dene Nation History', url: 'https://denenation.com/history/' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/our-life-our-land-our-voice' },
    ],
  },
  {
    num: 17,
    label: "The Canadian Encyclopedia, Treaty 8; RCAANC, Treaty Research Report, Treaty Eight; RCAANC, British Columbia Indian Treaties in Historical Perspective; Deninu K'ue Ethno-history Report",
    links: [
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/treaty-8' },
      { text: 'RCAANC Report (PDF)', url: 'https://www.rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/texte-text/tre8_1100100028810_eng.pdf' },
      { text: 'BC Indian Treaties', url: 'https://www.cirnac.gc.ca/eng/1100100028952/1564583850270' },
      { text: "Deninu K'ue Report (PDF)", url: 'https://reviewboard.ca/upload/project_document/EA1314-02_Deninu_K_ue_Ethno-history_Report.PDF' },
    ],
  },
  { num: 18, label: 'Treaty 8, Lesser Slave Lake original text', links: [{ text: 'Lesser Slave Lake Original Copy', url: 'https://www.scribd.com/document/826386422/Treaty-8-Lesser-Slave-Lake-Original-Copy' }] },
  {
    num: 19,
    label: 'RCAANC, Treaty Research Report, Treaty No. 11; The Canadian Encyclopedia, Treaty 11; RCAP, Events surrounding Treaty 11; RCAP, It Was Only a Treaty; Spectacular NWT, Tulita; Tulita Land Corporation newsletter',
    links: [
      { text: 'RCAANC Treaty 11', url: 'https://www.cirnac-rcaanc.gc.ca/eng/1100100028912/1564415459067' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/treaty-11' },
      { text: 'RCAP Events (PDF)', url: 'https://data2.archives.ca/rcap/pdf/rcap-534.pdf' },
      { text: 'RCAP (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/bcp-pco/Z1-1991-1-41-154-eng.pdf' },
      { text: 'Spectacular NWT', url: 'https://spectacularnwt.com/communities/sahtu/tulita/' },
      { text: 'Tulita Land Corp (PDF)', url: 'http://www.tulitalandcorp.ca/_media/issue_6_tulita_land_corp_news_september_15_2023.pdf' },
    ],
  },
  {
    num: 20,
    label: "GNWT, Gwich'in Comprehensive Land Claim Agreement; RCAANC, General Briefing Note",
    links: [
      { text: 'GNWT', url: 'https://gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/gwichin-comprehensive-land-claim-agreement' },
      { text: 'RCAANC', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1373385502190/1542727338550' },
    ],
  },
  {
    num: 21,
    label: 'Sahtu Dene and Metis Comprehensive Land Claim Agreement, Vol. I; The Canadian Encyclopedia, Dene Nation',
    links: [
      { text: 'Sahtu Agreement (PDF)', url: 'https://www.eia.gov.nt.ca/sites/eia/files/sahtu_dene_and_metis_comprehensive_land_claim_agreement_0.pdf' },
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
    ],
  },
  {
    num: 22,
    label: 'Tlicho Land Claims and Self-Government Act, Justice Laws; Tłı̨chǫ Government documents',
    links: [
      { text: 'Justice Laws Canada', url: 'https://laws-lois.justice.gc.ca/eng/acts/T-11.3/FullText.html' },
      { text: 'Tłı̨chǫ Government', url: 'https://tlicho.ca/government/documents' },
    ],
  },
  { num: 23, label: 'GNWT, Délı̨nę Final Self-Government Agreement', links: [{ text: 'GNWT', url: 'https://gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/deline-self-government-agreement' }] },
  {
    num: 24,
    label: 'Dehcho First Nations, Land, Resources and Self-Government (2024); Dehcho Negotiations newsletter; Dehcho Process Negotiating Team Report 2016',
    links: [
      { text: 'DFN Draft (2024 PDF)', url: 'https://dehcho.org/wp-content/uploads/2024/11/2024-09-10-DFN-LRSG-RDv2-Main-Table-Version.pdf' },
      { text: 'DFN Newsletter (PDF)', url: 'https://dehcho.org/wp-content/uploads/2022/03/DFN_Negotiations_NL_2011_06_17-1.pdf' },
      { text: 'DFN Report (2016 PDF)', url: 'https://dehcho.org/wp-content/uploads/2022/03/DFN_NEG_Process_NegotiatingTeamReport_2016_12-2.pdf' },
    ],
  },
  {
    num: 25,
    label: 'Council for Yukon Indians comprehensive claims (1993); RCAANC, Umbrella Final Agreement; Yukon First Nations Land Claims Settlement Act; Mapping the Way, Our Agreements; RCAANC, Building the Future; CYFN, History of Land Claims',
    links: [
      { text: 'CYI Claims (PDF)', url: 'https://publications.gc.ca/collections/collection_2018/aanc-inac/R32-380-1993-eng.pdf' },
      { text: 'RCAANC UFA', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1297278586814/1542811130481' },
      { text: 'Yukon Settlement Act', url: 'https://laws-lois.justice.gc.ca/eng/acts/Y-2.3/page-1.html' },
      { text: 'Mapping the Way', url: 'https://www.mappingtheway.ca/our-agreements' },
      { text: 'RCAANC Building the Future', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1316214942825/1617131037517' },
      { text: 'CYFN', url: 'https://cyfn.ca/history/history-of-land-claims/' },
    ],
  },
  { num: 26, label: 'Senate of Canada, Kaska testimony', links: [{ text: 'Senate Committee Testimony', url: 'https://sencanada.ca/content/sen/committee/372/enrg/witn/kaska-e.htm' }] },
  {
    num: 27,
    label: "RCAANC, Negotiations in progress; BC Treaty Commission Annual Report 2022; BC Government, Xeni Gwet'in; BIV, Carrier Sekani deal; Carrier Sekani First Nations; BC Government, Tsilhqot'in decision key messages",
    links: [
      { text: 'RCAANC', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1100100030285/1529354158736' },
      { text: 'BCTC Report 2022 (PDF)', url: 'https://bctreaty.ca/wp-content/uploads/2022/11/BCTC_Annual_Report_2022_Digital.pdf' },
      { text: "BC Gov — Xeni Gwet'in", url: 'https://www2.gov.bc.ca/gov/content/environment/natural-resource-stewardship/consulting-with-first-nations/first-nations-negotiations/first-nations-a-z-listing/xeni-gwet-in-first-nations-nemiah' },
      { text: 'BIV', url: 'https://www.biv.com/news/economy-law-politics/carrier-sekani-deal-proves-reconciliation-can-work-8259378' },
      { text: 'Carrier Sekani', url: 'https://www.csfns.ca/' },
      { text: 'BC Gov (PDF)', url: 'http://docs.openinfo.gov.bc.ca/d62391314a_response_package_oop-2014-00477.pdf' },
    ],
  },
  {
    num: 28,
    label: "First Peoples Law, Why is Delgamuukw important; The Canadian Encyclopedia, Delgamuukw; Constitutional Studies, Aboriginal Title; CanLII Connects, Tsilhqot'in decision; Supreme Court of Canada, Tsilhqot'in Nation v. BC; CBC, 25 years after Delgamuukw",
    links: [
      { text: 'First Peoples Law', url: 'https://www.firstpeopleslaw.com/public-education/indigenous-rights-in-one-minute/why-is-the-delgamuukw-decision-important' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/index.php/en/article/delgamuukw-case' },
      { text: 'Constitutional Studies', url: 'https://www.constitutionalstudies.ca/2021/09/aboriginal-title/' },
      { text: 'CanLII Connects', url: 'https://canliiconnects.org/fr/commentaires/28101' },
      { text: 'Supreme Court of Canada', url: 'https://decisions.scc-csc.ca/scc-csc/scc-csc/en/14246/1/document.do' },
      { text: 'CBC News', url: 'https://www.cbc.ca/1.6646687' },
    ],
  },
  {
    num: 29,
    label: 'Indian and Northern Affairs (1977), ANCSA summary; ANCSA: The First Twenty Years; ICT, ANCSA and sovereignty; Native News Online, ANCSA shareholders; ANCSA, govinfo',
    links: [
      { text: 'INAC 1977 (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-188-1977-eng.pdf' },
      { text: 'ANCSA First 20 Years (PDF)', url: 'https://ancsa.lbblawyers.com/wp-content/uploads/ANCSA-Paper-with-Table-of-Contents-1992.pdf' },
      { text: 'ICT News', url: 'https://ictnews.org/news/ancsa-a-complete-or-incomplete-story-of-sovereignty/' },
      { text: 'Native News Online', url: 'https://nativenewsonline.net/sovereignty/ancsa-made-only-natives-born-before-december-1971-corporate-shareholders-those-born-after-want-change/' },
      { text: 'govinfo (PDF)', url: 'https://www.govinfo.gov/content/pkg/COMPS-10354/pdf/COMPS-10354.pdf' },
    ],
  },
  {
    num: 30,
    label: 'Alaska v. Native Village of Venetie Tribal Government, 522 U.S. 520 (1998)',
    links: [
      { text: 'Library of Congress (PDF)', url: 'https://tile.loc.gov/storage-services/service/ll/usrep/usrep522/usrep522520/usrep522520.pdf' },
      { text: 'govinfo (PDF)', url: 'https://www.govinfo.gov/content/pkg/USREPORTS-522/pdf/USREPORTS-522-520.pdf' },
    ],
  },
  {
    num: 31,
    label: "Tsuut'ina Nation, Our History; Tsuut'ina Nation; Parks Canada, Treaty No. 7 Signing Site; Navajo amicus brief (Arizona v. Navajo Nation); Wikipedia, Apache",
    links: [
      { text: "Tsuut'ina History", url: 'https://tsuutina.com/our-history/' },
      { text: "Tsuut'ina Nation", url: 'https://tsuutina.com/' },
      { text: 'Parks Canada — Treaty 7', url: 'https://www.pc.gc.ca/apps/dfhd/page_nhs_eng.aspx?id=9&i=81762' },
      { text: 'Navajo Amicus Brief (PDF)', url: 'https://sct.narf.org/documents/arizona_v_navajo/amicus_dine.pdf' },
      { text: 'Wikipedia — Apache', url: 'https://en.wikipedia.org/wiki/Apache' },
    ],
  },
  {
    num: 32,
    label: 'UBC Indigenous Foundations, Bill C-31; RCAANC, Background on Indian registration; The Canadian Encyclopedia, Bill C-31',
    links: [
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/bill_c-31/' },
      { text: 'RCAANC', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1540405608208/1568898474141' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/bill-c-31' },
    ],
  },
  {
    num: 33,
    label: "Wikipedia, Hudson's Bay Company; History of the Northwest Territories; North-Western Territory; Law Society of the NWT, Law and Institutions",
    links: [
      { text: "Wikipedia — HBC", url: "https://en.wikipedia.org/wiki/Hudson's_Bay_Company" },
      { text: 'Wikipedia — History of NWT', url: 'https://en.wikipedia.org/wiki/History_of_the_Northwest_Territories' },
      { text: 'Wikipedia — North-Western Territory', url: 'https://en.wikipedia.org/wiki/North-Western_Territory' },
      { text: 'Law Society of the NWT', url: 'https://lawsociety.nt.ca/sites/default/files/LAW%20AND%20INSTITUTIONS%20IN%20THE%20NORTHWEST%20TERRITORIES%201670.doc' },
    ],
  },
  {
    num: 34,
    label: "Law Society of the NWT, Law and Institutions; Terra Nullius, The Department Store that was Once a Country; The Flatlander, HBC and Rupert's Land",
    links: [
      { text: 'Law Society of the NWT', url: 'https://lawsociety.nt.ca/sites/default/files/LAW%20AND%20INSTITUTIONS%20IN%20THE%20NORTHWEST%20TERRITORIES%201670.doc' },
      { text: 'Terra Nullius', url: 'https://www.terranullius.world/p/the-department-store-that-was-once' },
      { text: 'The Flatlander', url: 'https://theflatlander.ca/did-the-hudson-bay-company-sow-the-seeds-for-western-alienation/' },
    ],
  },
  {
    num: 35,
    label: "The Canadian Encyclopedia, Thanadelthur; Canada's History, Thanadelthur",
    links: [
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/thanadelthur' },
      { text: "Canada's History", url: 'https://www.canadashistory.ca/explore/first-nations-inuit-metis/thanadelthur' },
    ],
  },
  {
    num: 36,
    label: 'Manitoba Historical Society, Indian Migrations in Manitoba and the West; ACFN report on Chipewyan and Cree history; Indian Affairs, Indians of the Yukon and NWT (1964)',
    links: [
      { text: 'Manitoba Historical Society', url: 'https://mhs.mb.ca/docs/transactions/3/indianmigrations.shtml' },
      { text: 'ACFN Report (PDF)', url: 'https://landuse.alberta.ca/Forms%20and%20Applications/RFR_ACFN%20Reply%20to%20IR2%20Response%20Attach%20G%20McCormack_2014-10-21.pdf' },
      { text: 'Indian Affairs 1964 (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-326-1964-eng.pdf' },
    ],
  },
  {
    num: 37,
    label: "Canada's History, Charting a Course; NWT Timeline, War and Peace",
    links: [
      { text: "Canada's History", url: 'https://www.canadashistory.ca/explore/business-industry/charting-a-course' },
      { text: 'NWT Timeline', url: 'https://www.nwttimeline.ca/stories/war-and-peace/' },
    ],
  },
  {
    num: 38,
    label: 'The Canadian Encyclopedia, Tlicho (Dogrib); NWT Timeline, War and Peace; Borders of Time, Yellowknives',
    links: [
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/tlicho-dogrib' },
      { text: 'NWT Timeline', url: 'https://www.nwttimeline.ca/stories/war-and-peace/' },
      { text: 'Borders of Time', url: 'https://www.bordersoftime.com/place/yellowknives' },
    ],
  },
  {
    num: 39,
    label: 'Indian Affairs (1964); Vanstone, The Snowdrift Chipewyan; Carlos and Lewis, Mortality from Smallpox; The Canadian Encyclopedia, Denesuline',
    links: [
      { text: 'Indian Affairs 1964 (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-326-1964-eng.pdf' },
      { text: 'Snowdrift Chipewyan (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R42-3-1963-4-eng.pdf' },
      { text: 'Carlos & Lewis (SSRN)', url: 'https://papers.ssrn.com/sol3/Delivery.cfm/SSRN_ID1998301_code895770.pdf?abstractid=1998301&mirid=1' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/chipewyan' },
    ],
  },
  {
    num: 40,
    label: 'TRC, The Inuit and Northern Experience; Indians of Yukon and NWT (1970); Carrière, The Oblates and the Northwest',
    links: [
      { text: 'TRC Vol. 2 (PDF)', url: 'https://www.publicsafety.gc.ca/lbrr/archives/cn000043947884-vol.2-eng.pdf' },
      { text: 'Indians of Yukon & NWT (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-326-1970-eng.pdf' },
      { text: 'CCHA Journal', url: 'https://cchahistory.ca/journal/CCHA1970/Carriere.html' },
    ],
  },
  {
    num: 41,
    label: 'TRC, They Came for the Children; NWT ECE, History of NWT Educational Facilities; The Canadian Encyclopedia, Residential Schools timeline; CanLII, The Inuit and Northern Experience',
    links: [
      { text: 'TRC (PDF)', url: 'https://publications.gc.ca/collections/collection_2012/cvrc-trcc/IR4-4-2012-eng.pdf' },
      { text: 'NWT ECE (PDF)', url: 'https://www.ece.gov.nt.ca/sites/ece/files/resources/report-on-history-of-nwt-educational-facilities.pdf' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/timeline/residential-schools' },
      { text: 'CanLII Commentary', url: 'https://www.canlii.org/en/commentary/doc/2015CanLIIDocs5500' },
    ],
  },
  {
    num: 42,
    label: 'Aboriginal Healing Foundation, Residential School Directory; Government of Yukon, Residential Schools Bibliography; Rocky Mountain Outlook, Lejac',
    links: [
      { text: 'AHF Directory (PDF)', url: 'https://www.ahf.ca/files/ahf/residential-school-directory.pdf' },
      { text: 'Yukon Bibliography (PDF)', url: 'https://yukon.ca/sites/default/files/tc-yukon-residential-schools-bibliography.pdf' },
      { text: 'Rocky Mountain Outlook', url: 'https://www.rmoutlook.com/indigenous/potential-unmarked-graves-identified-at-former-residential-school-in-central-bc-9888394' },
    ],
  },
  { num: 43, label: 'Wikipedia, Canadian Indian residential school gravesites', links: [{ text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Canadian_Indian_residential_school_gravesites' }] },
  {
    num: 44,
    label: 'UBC Indigenous Foundations, The White Paper 1969; AU Press, The White Paper',
    links: [
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/the_white_paper_1969/' },
      { text: 'AU Press', url: 'https://read.aupress.ca/read/c56ad4e3-39f9-4fe6-8fb7-e2f420597260/section/730ea956-6c73-4a6e-afbf-3689947c26c9' },
    ],
  },
  {
    num: 45,
    label: 'RCAP, Dene Nation: An Analysis; Up Here, Our Life, Our Land, Our Voice',
    links: [
      { text: 'RCAP Analysis (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/bcp-pco/Z1-1991-1-41-158-eng.pdf' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/our-life-our-land-our-voice' },
    ],
  },
  {
    num: 46,
    label: 'CBC, Road to West Point; Dene Nation, History; Wikipedia, Paulette Caveat; UBC Indigenous Foundations, Berger Inquiry',
    links: [
      { text: 'CBC News', url: 'https://www.cbc.ca/news/canada/north/dene-nation-history-1.4789202' },
      { text: 'Dene Nation History', url: 'https://denenation.com/history/' },
      { text: 'Wikipedia — Paulette Caveat', url: 'https://en.wikipedia.org/wiki/Paulette_Caveat' },
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/berger_inquiry/' },
    ],
  },
  {
    num: 47,
    label: 'NWT Timeline, The Berger Inquiry; UBC Indigenous Foundations, Berger Inquiry; Up Here, Our Life, Our Land, Our Voice',
    links: [
      { text: 'NWT Timeline', url: 'https://www.nwttimeline.ca/stories/the-berger-inquiry/' },
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/berger_inquiry/' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/our-life-our-land-our-voice' },
    ],
  },
  {
    num: 48,
    label: 'CBC, Road to West Point; The Canadian Encyclopedia, Dene Nation',
    links: [
      { text: 'CBC News', url: 'https://www.cbc.ca/news/canada/north/dene-nation-history-1.4789202' },
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
    ],
  },
  {
    num: 49,
    label: 'Negotiations about land, resources and self-government in the NWT (2007); Comprehensive Claims Policy and Status of Claims (2000)',
    links: [
      { text: 'INAC 2007 (PDF)', url: 'https://publications.gc.ca/collections/collection_2014/aadnc-aandc/R34-9-20-2007-eng.pdf' },
      { text: 'INAC 2000 (PDF)', url: 'https://publications.gc.ca/collections/Collection/R32-221-2000E.pdf' },
    ],
  },
  {
    num: 50,
    label: 'Wikipedia, Dene; The Canadian Encyclopedia, Dene Nation',
    links: [
      { text: 'Wikipedia — Dene', url: 'https://en.wikipedia.org/wiki/Dene' },
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
    ],
  },
  { num: 51, label: 'Atlas data: countriesMetadata.ts and the Denendeh KML placemark names', links: [] },
];

function Cite({ n }: { n: number }) {
  return (
    <button
      type="button"
      onClick={() => {
        const el = document.getElementById(`denendeh-src-${n}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('bg-[#EFE6D5]');
          window.setTimeout(() => el.classList.remove('bg-[#EFE6D5]'), 1600);
        }
      }}
      title={`Jump to Source ${n}`}
      className="text-[11px] font-mono text-[#4B2E6B] hover:underline align-super px-0.5 cursor-pointer"
    >
      ({n})
    </button>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#4B2E6B] underline decoration-[#4B2E6B]/40 underline-offset-2 hover:decoration-[#4B2E6B]"
    >
      {children}
    </a>
  );
}

function CountryLink({
  id,
  sectionId,
  italic = false,
  onSelect,
  children,
}: {
  id: string;
  sectionId?: string;
  italic?: boolean;
  onSelect: (id: string, sectionId?: string) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(id, sectionId)}
      className={`text-[#4B2E6B] underline decoration-[#4B2E6B]/50 underline-offset-2 hover:decoration-[#4B2E6B] font-medium cursor-pointer text-left diacritic-safe ${
        italic ? 'italic' : ''
      }`}
    >
      {children}
    </button>
  );
}

function TreatyLink({
  tagId,
  onOpenTreaty,
  children,
}: {
  tagId: string;
  onOpenTreaty: (tagId: string) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpenTreaty(tagId)}
      className="text-[#562540] underline decoration-[#562540]/50 underline-offset-2 hover:decoration-[#562540] font-medium cursor-pointer text-left diacritic-safe"
    >
      {children}
    </button>
  );
}

function FoldBlock({
  label,
  expanded,
  onToggle,
  children,
}: {
  label: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="pt-1">
      {!expanded ? (
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B2E6B] hover:underline cursor-pointer"
        >
          <span>{label}</span>
          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      ) : (
        <div className="space-y-4">
          {children}
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
          >
            <span>Show less</span>
            <ChevronDown className="w-3.5 h-3.5 rotate-180" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function DenendehArticle({ onSelectCountry, onOpenTreaty }: DenendehArticleProps) {
  const [openFolds, setOpenFolds] = useState<Record<string, boolean>>({});
  const toggleFold = (key: string) =>
    setOpenFolds((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-8 max-w-prose text-[#2F2B26]">
      {/* SUMMARY */}
      <section className="space-y-4">
        <p className="text-[17px] leading-[1.75] text-[#1A1816]">
          Denendeh ("Land of the People") spans the boreal forests, cordilleran valleys and
          barren-ground caribou ranges of northwestern North America. It runs from Bouclier Bay
          (Hudson Bay) across the{' '}
          <Ext href="https://en.wikipedia.org/wiki/Mackenzie_River">Dehcho (Mackenzie River)</Ext>{' '}
          basin into the Yukon, northern Boreal Cascadia (northern British Columbia) and interior
          Alaska.
          <Cite n={1} />
          <Cite n={5} /> It is the name for the homelands of the Dene nations, and it is in active
          use today by the Dene Nation, the Government of the Northwest Territories and Dene
          educators.
          <Cite n={1} />
          <Cite n={2} />
          <Cite n={3} />
        </p>
        <p className="text-[15.5px] leading-[1.75]">
          In practice, "Denendeh" mostly refers to the Dene lands of the Northwest Territories:
          those of the{' '}
          <CountryLink id="fc-77" onSelect={onSelectCountry}>
            Gwich'in
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-74" onSelect={onSelectCountry}>
            Sahtú
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-69" onSelect={onSelectCountry}>
            Dehcho
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-70" onSelect={onSelectCountry}>
            Tłı̨chǫ
          </CountryLink>{' '}
          and{' '}
          <CountryLink id="fc-71" onSelect={onSelectCountry}>
            Akaitcho
          </CountryLink>
          .
          <Cite n={1} />
          <Cite n={7} /> People often extend it to the Yukon, and sometimes to northern Boreal
          Cascadia, northern Alberta and the Alaskan interior.
          <Cite n={3} />
          <Cite n={4} /> Outside the NWT, Dene nations mostly name their homelands in their own
          words, such as{' '}
          <CountryLink id="fc-65" italic onSelect={onSelectCountry}>
            Kaska Dena Kayeh
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-66" italic onSelect={onSelectCountry}>
            Tāłtān Konelīne
          </CountryLink>{' '}
          and{' '}
          <CountryLink id="fc-47" italic onSelect={onSelectCountry}>
            Dakelh Keyoh
          </CountryLink>
          . Inside the NWT the same is true:{' '}
          <CountryLink id="fc-70" italic onSelect={onSelectCountry}>
            Tłı̨chǫ Ndè
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-69" italic onSelect={onSelectCountry}>
            Dehcho Dené Ndéh
          </CountryLink>{' '}
          and{' '}
          <CountryLink id="fc-72" italic onSelect={onSelectCountry}>
            Dënësųłinë́ Nëné
          </CountryLink>{' '}
          are used far more often than "Denendeh" for a single nation's land.
          <Cite n={51} />
        </p>

        <FoldBlock
          label="Read full Summary"
          expanded={Boolean(openFolds.summary)}
          onToggle={() => toggleFold('summary')}
        >
          <p className="text-[15px] leading-[1.75]">
            The Denendeh shown here is neither the widest nor the narrowest definition.{' '}
            <CountryLink id="fc-41" italic onSelect={onSelectCountry}>
              Tŝilhqot'in Nen
            </CountryLink>{' '}
            and{' '}
            <CountryLink id="fc-15" italic onSelect={onSelectCountry}>
              Tsúùt'ínà Nìsk'ā
            </CountryLink>{' '}
            sit on its edges, related to Denendeh but not contained by it. At its widest, the name
            is sometimes read to reach{' '}
            <Ext href="https://en.wikipedia.org/wiki/Din%C3%A9tah">Dinétah</Ext>, the Navajo
            country, and the Apache homelands of{' '}
            <Ext href="https://en.wikipedia.org/wiki/Apache">Apachería</Ext>. Those peoples speak
            Southern Athabaskan languages and are close relatives of the northern Dene.
            <Cite n={6} />
          </p>
        </FoldBlock>
      </section>

      <hr className="border-[#E5DDD0]" />

      {/* TREATIES & TITLE */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1A1816]">Treaties &amp; Title</h2>
        <p className="text-[15px] leading-[1.75]">
          Dene lands fall under three kinds of arrangement. The first is the historic numbered
          treaties:{' '}
          <TreatyLink tagId="HT14" onOpenTreaty={onOpenTreaty}>
            Treaties 8
          </TreatyLink>{' '}
          and{' '}
          <TreatyLink tagId="GP0010a" onOpenTreaty={onOpenTreaty}>
            11
          </TreatyLink>
          , plus{' '}
          <TreatyLink tagId="HT13" onOpenTreaty={onOpenTreaty}>
            Treaty 7
          </TreatyLink>{' '}
          for Tsuut'ina. The second is modern land claim and self-government agreements, which cover
          most of the NWT and much of the Yukon. The third is land where title remains unceded and
          is pursued through negotiation or the courts, which describes much of northern Boreal
          Cascadia and the Dene countries of Alaska.
        </p>
        <p className="text-[15px] leading-[1.75]">
          The numbered treaties were Canada's way of opening northern land to settlement and
          industry.{' '}
          <TreatyLink tagId="HT14" onOpenTreaty={onOpenTreaty}>
            Treaty 8
          </TreatyLink>{' '}
          was first signed on June 21, 1899, at Lesser Slave Lake in what is now northern Alberta.
          Commissioners David Laird, J.A.J. McKenna and J.H. Ross negotiated it with Cree,{' '}
          <CountryLink id="fc-72" onSelect={onSelectCountry}>
            Denesuline (Chipewyan)
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-68" onSelect={onSelectCountry}>
            Dane-zaa (Beaver)
          </CountryLink>{' '}
          and other peoples. It became the largest treaty in Canada by area, at roughly 841,000
          km².
          <Cite n={17} />
        </p>

        <FoldBlock
          label="Read full Treaties & Title"
          expanded={Boolean(openFolds.treaties)}
          onToggle={() => toggleFold('treaties')}
        >
          <p className="text-[15px] leading-[1.75]">
            <TreatyLink tagId="HT14" onOpenTreaty={onOpenTreaty}>
              Treaty 8
            </TreatyLink>{' '}
            reached Dene lands through adhesions, which are later signings by other groups. In July
            1900 an Indian Affairs inspector, J.A. Macrae, took adhesions at Fort Resolution, a
            trading post on the south shore of{' '}
            <Ext href="https://en.wikipedia.org/wiki/Great_Slave_Lake">Great Slave Lake</Ext> near
            the mouth of the Slave River. The{' '}
            <CountryLink id="fc-70" onSelect={onSelectCountry}>
              Tłı̨chǫ (Dogrib)
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-71" onSelect={onSelectCountry}>
              Yellowknives
            </CountryLink>
            , Denesuline and Slavey (
            <CountryLink id="fc-69" onSelect={onSelectCountry}>
              Dehcho Dene
            </CountryLink>
            ) who gathered there signed.
            <Cite n={17} /> Macrae also took the adhesion of part of the{' '}
            <CountryLink id="fc-68" onSelect={onSelectCountry}>
              Dane-zaa
            </CountryLink>{' '}
            at Fort St. John in northeastern BC, where 46 people signed on May 30, 1900.
            <Cite n={17} /> The Fort Nelson bands (mostly Dehcho Dene, with some{' '}
            <CountryLink id="fc-49" onSelect={onSelectCountry}>
              Tsek'ehne
            </CountryLink>
            , or Sekani) signed on August 15, 1910.
            <Cite n={17} /> Some bands inside the treaty boundary in BC never signed, including
            those of the Liard River, Fort Grahame and the Finlay River.
            <Cite n={17} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            Canada showed little interest in a treaty north of the 60th parallel until oil came in
            at Norman Wells on August 25, 1920. Norman Wells sits on the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Mackenzie_River">Mackenzie River</Ext> beside
            Fort Norman, now Tulita, where the Great Bear River joins the Mackenzie.
            <Cite n={19} /> Imperial Oil's strike made a treaty urgent.{' '}
            <TreatyLink tagId="GP0010a" onOpenTreaty={onOpenTreaty}>
              Treaty 11
            </TreatyLink>{' '}
            covered about 620,000 km² and an expected 3,400 people.
            <Cite n={19} /> Commissioner Henry Conroy travelled north in the summer of 1921 with
            Bishop Gabriel Breynat, who had worked in the Mackenzie region for years.
            <Cite n={19} /> Their stops were Fort Providence (where the Mackenzie River leaves Great
            Slave Lake), Fort Simpson, Fort Wrigley, Fort Norman, Fort Good Hope, Arctic Red
            River, Fort McPherson and Fort Rae (Behchokǫ̀), between June 27 and August 22. Fort Liard
            was missed.
            <Cite n={19} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            At Fort Simpson, the mission diary records that the people had "no desire to accept the
            treaty" on July 8, yet by July 11 all had.
            <Cite n={19} /> Treaty 11 elders later gave testimony in the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Paulette_Caveat">Paulette case</Ext>. They said
            the commissioner never mentioned land and described only protection and peace.
            <Cite n={19} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            Further south, the{' '}
            <CountryLink id="fc-15" onSelect={onSelectCountry}>
              Tsuut'ina
            </CountryLink>{' '}
            signed{' '}
            <TreatyLink tagId="HT13" onOpenTreaty={onOpenTreaty}>
              Treaty 7
            </TreatyLink>{' '}
            in 1877 (see the Tsuut'ina section below).
            <Cite n={31} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            Finally, many people read these treaties as land surrenders. The government's text does
            say "cede, release, surrender and yield up".
            <Cite n={18} /> Dene Elders have consistently said they understood them as peace and
            sharing agreements.
            <Cite n={17} />
            <Cite n={19} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Northwest Territories
          </h3>
          <p className="text-[15px] leading-[1.75]">
            Four modern agreements now cover much of the NWT:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-[1.75]">
            <li>
              The{' '}
              <TreatyLink tagId="GP0013a" onOpenTreaty={onOpenTreaty}>
                Gwich'in Comprehensive Land Claim Agreement
              </TreatyLink>{' '}
              was signed April 22, 1992, and took effect on December 22, 1992.
              <Cite n={20} />
            </li>
            <li>
              The{' '}
              <TreatyLink tagId="GP0014a" onOpenTreaty={onOpenTreaty}>
                Sahtú Dene and Métis
              </TreatyLink>{' '}
              agreement was signed September 6, 1993, and took effect June 23, 1994. It gave title
              to 41,437 km² within a settlement area of about 280,000 km².
              <Cite n={21} />
            </li>
            <li>
              The{' '}
              <TreatyLink tagId="CL1601a" onOpenTreaty={onOpenTreaty}>
                Tłı̨chǫ Land Claims and Self-Government Agreement
              </TreatyLink>{' '}
              was signed August 25, 2003, 82 years after Chief Monfwi signed Treaty 11 at Fort Rae.
              It took effect in 2005 and created a government that owns about 39,000 km² including
              subsurface resources.
              <Cite n={22} />
            </li>
            <li>
              The{' '}
              <TreatyLink tagId="SG1601a" onOpenTreaty={onOpenTreaty}>
                Délı̨nę Final Self-Government Agreement
              </TreatyLink>{' '}
              took effect on September 1, 2016.
              <Cite n={23} />
            </li>
          </ul>
          <p className="text-[15px] leading-[1.75]">
            They differ in how they treat the older treaties. The Sahtú text includes a clause
            ceding aboriginal claims in exchange for the agreement's rights.
            <Cite n={21} /> In the Dehcho Process, the negotiating table launched under a 2001
            framework agreement, the Dehcho First Nations say the new treaty will build on Treaties 8
            and 11, which remain in effect and are celebrated every year.
            <Cite n={24} /> As of September 2024, the Dehcho Agreement-in-Principle was still a
            rolling draft with chapters unfinished.
            <Cite n={24} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Yukon
          </h3>
          <p className="text-[15px] leading-[1.75]">
            The Yukon's path began in 1973, when Canada accepted the Council for Yukon Indians'
            claim, titled <em>Together Today for Our Children Tomorrow</em>, for negotiation. After
            about two decades, the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Umbrella_Final_Agreement">
              Umbrella Final Agreement (UFA)
            </Ext>{' '}
            was signed on May 29, 1993, by Canada, the Yukon and the Council.
            <Cite n={25} /> The UFA is a framework and creates no rights by itself. Each of the 14
            Yukon First Nations negotiates its own final agreement, which must include all UFA
            provisions and gets constitutional protection under section 35 of the{' '}
            <em>Constitution Act, 1982</em>.
            <Cite n={25} /> The UFA also sets territory-wide rules for land and resource
            management, water, fish and wildlife, compensation and royalty sharing.
            <Cite n={25} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            The first four final agreements were signed the same day:{' '}
            <TreatyLink tagId="YT02" onOpenTreaty={onOpenTreaty}>
              Champagne and Aishihik
            </TreatyLink>
            ,{' '}
            <TreatyLink tagId="GP0029a" onOpenTreaty={onOpenTreaty}>
              Nacho Nyak Dun
            </TreatyLink>
            ,{' '}
            <TreatyLink tagId="YT10" onOpenTreaty={onOpenTreaty}>
              Teslin Tlingit
            </TreatyLink>{' '}
            and{' '}
            <TreatyLink tagId="YT14" onOpenTreaty={onOpenTreaty}>
              Vuntut Gwitchin
            </TreatyLink>
            .
            <Cite n={25} /> By 2005, eleven First Nations had final agreements, and many also have
            self-government agreements.
            <Cite n={25} /> The Dene nations covered by these include{' '}
            <CountryLink id="fc-63" onSelect={onSelectCountry}>
              Northern
            </CountryLink>{' '}
            and{' '}
            <CountryLink id="fc-64" onSelect={onSelectCountry}>
              Southern Tutchone
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-62" onSelect={onSelectCountry}>
              Tagish
            </CountryLink>
            , Hän (
            <CountryLink id="fc-60" onSelect={onSelectCountry}>
              Tr'ondëk Hwëch'in
            </CountryLink>
            ) and Gwich'in (Vuntut).
            <Cite n={51} /> The{' '}
            <CountryLink id="fc-65" onSelect={onSelectCountry}>
              Kaska
            </CountryLink>{' '}
            (Ross River Dena Council and Liard First Nation) and the{' '}
            <CountryLink id="fc-61" onSelect={onSelectCountry}>
              White River First Nation
            </CountryLink>{' '}
            (Upper Tanana) have not settled and remain bands under the <em>Indian Act</em>.
            <Cite n={25} />
            <Cite n={26} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Boreal Cascadia (unceded)
          </h3>
          <p className="text-[15px] leading-[1.75]">
            With minor exceptions, treaties were not made in BC, so Dene nations here hold
            unresolved claims.
            <Cite n={28} /> The BC Treaty Commission was created in 1993 to oversee a six-stage
            negotiating process, but several Dene nations have taken other routes.
            <Cite n={27} /> Among those in the process, the{' '}
            <CountryLink id="fc-65" onSelect={onSelectCountry}>
              Kaska Dena Council
            </CountryLink>{' '}
            (Kwadacha, Daylu Dena Council and Dease River) and{' '}
            <CountryLink id="fc-49" onSelect={onSelectCountry}>
              Tsay Keh Dene
            </CountryLink>{' '}
            are at stage 4, and Yekooche is at stage 5, as of the Commission's 2022 report.
            <Cite n={27} /> The Carrier Sekani Tribal Council left the treaty process and signed the{' '}
            <em>Pathway Forward</em> agreements with BC in 2017 and 2019. A $200 million
            reconciliation agreement followed in 2020.
            <Cite n={27} /> The{' '}
            <CountryLink id="fc-41" onSelect={onSelectCountry}>
              Tsilhqot'in
            </CountryLink>{' '}
            are not in the process at all.
            <Cite n={27} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            The courts have shaped this ground. In 1984 the{' '}
            <CountryLink id="fc-53" onSelect={onSelectCountry}>
              Gitxsan
            </CountryLink>{' '}
            and{' '}
            <CountryLink id="fc-46" onSelect={onSelectCountry}>
              Wet'suwet'en
            </CountryLink>{' '}
            hereditary chiefs filed{' '}
            <Ext href="https://en.wikipedia.org/wiki/Delgamuukw_v_British_Columbia">
              <em>Delgamuukw</em>
            </Ext>
            , claiming 58,000 km² in northwestern BC. In 1997 the Supreme Court of Canada ruled that
            Aboriginal title is a right to the land itself, protected by section 35, and was not
            extinguished when BC joined Confederation.
            <Cite n={28} /> To prove it, a nation must show occupation before the Crown asserted
            sovereignty. That occupation must have continued and been exclusive. The Court also
            ruled that oral histories count as evidence on equal footing with documents.
            <Cite n={28} /> It ordered a new trial, which has never been held. This joint Gitxsan and
            Wet'suwet'en case clarified the third path to title, alongside historic and modern
            treaties.
            <Cite n={28} /> In 2014 the Tsilhqot'in won the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Tsilhqot%27in_Nation_v_British_Columbia">
              first declaration of Aboriginal title
            </Ext>{' '}
            in Canadian history, after a 339-day trial that began with a 1983 logging licence. It
            covers about 1,700 km² of a claim area of about 4,400 km².
            <Cite n={28} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Alaska
          </h3>
          <p className="text-[15px] leading-[1.75]">
            No treaties cover the Dene countries of Alaska, such as Ahtna, Dena'ina, Koyukon (
            <em>Doogh Hit'an</em>) and Gwich'in. In 1971 the U.S. Congress passed the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Alaska_Native_Claims_Settlement_Act">
              Alaska Native Claims Settlement Act (ANCSA)
            </Ext>
            , which extinguished all aboriginal title and claims based on use and occupancy, including
            aboriginal hunting and fishing rights.
            <Cite n={29} /> In return, Alaska Natives received 44 million acres and about $962.5
            million, delivered through twelve regional corporations (a thirteenth for non-residents)
            and more than 200 village corporations.
            <Cite n={29} /> Doyon, Limited, the Interior regional corporation, is the largest private
            landholder in Alaska, with about 12 million acres.
            <Cite n={29} /> A corporation, not a government or tribe, holds the land. In 1998 the
            U.S. Supreme Court ruled in the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Alaska_v._Native_Village_of_Venetie_Tribal_Government">
              Venetie case
            </Ext>{' '}
            that the 1.8-million-acre former reserve of the Neets'aii Gwich'in, which the community
            had chosen to keep in place of cash and land, is not "Indian country". Tribal governments
            there are, in the Court's phrase, "sovereigns without territorial reach".
            <Cite n={30} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            ANCSA enrolled only Natives born before December 18, 1971, though Doyon now issues
            shares to descendants.
            <Cite n={29} /> Tanana Chiefs Conference, a consortium serving 42 Interior villages, has
            described fighting repeated infringements on tribal jurisdiction. A Gwich'in educator
            notes that young people now answer "what tribe are you from?" by naming their
            corporation.
            <Cite n={29} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Tsuut'ina
          </h3>
          <p className="text-[15px] leading-[1.75]">
            The{' '}
            <CountryLink id="fc-15" onSelect={onSelectCountry}>
              Tsuut'ina Nation
            </CountryLink>{' '}
            lives far south of the rest of Denendeh, beside Calgary on the northern Plains. It is a
            Dene nation that moved south long ago, and it speaks an Athabaskan language.
            <Cite n={31} /> The Tsuut'ina have long been allied with the Blackfoot (Siksika, Kainai,
            Piikani). Parks Canada counts them as the fifth nation of the{' '}
            <CountryLink id="fc-14" onSelect={onSelectCountry}>
              Blackfoot Confederacy
            </CountryLink>
            , though the Blackfoot core is three nations.
            <Cite n={31} /> Tsuut'ina leaders signed{' '}
            <TreatyLink tagId="HT13" onOpenTreaty={onOpenTreaty}>
              Treaty 7
            </TreatyLink>{' '}
            at Blackfoot Crossing on September 22, 1877, with the Blackfoot, Kainai, Piikani and
            Stoney Nakoda.
            <Cite n={31} /> Canada's text speaks of surrender, while the Nation calls it a Peace and
            Friendship Treaty under which it never relinquished any inherent right.
            <Cite n={31} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            Why it matters: Tsuut'ina is the only Dene-speaking group in Treaty 7, and its answer to
            the 1985 <em>Indian Act</em> amendments (
            <Ext href="https://en.wikipedia.org/wiki/Indian_Act#Bill_C-31">Bill C-31</Ext>) was to
            write its own law. C-31 restored status to women who lost it by marrying non-status men
            and abolished enfranchisement. It also separated Indian status from band membership, so
            Ottawa kept control of status while bands could take over membership.
            <Cite n={32} /> Tsuut'ina was one of two reserves to decline that adaptation and adopt
            its own Citizenship Code.
            <Cite n={31} /> That makes it a leading Dene example of a nation deciding for itself who
            belongs.
          </p>
        </FoldBlock>
      </section>

      <hr className="border-[#E5DDD0]" />

      {/* GEOGRAPHY */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1A1816]">Geography</h2>
        <p className="text-[15px] leading-[1.75]">
          Denendeh is a country of big lands and big waters. The 27 Denendeh polygons in this atlas
          cover roughly 2.64 million km² (calculated from the atlas data), about the size of
          Argentina. About 1.93 million km² of that lies in Canada, close to a fifth of the country.
          Adding the edge territories of{' '}
          <CountryLink id="fc-15" onSelect={onSelectCountry}>
            Tsuut'ina
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-41" onSelect={onSelectCountry}>
            Tsilhqot'in
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-47" onSelect={onSelectCountry}>
            Dakelh
          </CountryLink>
          ,{' '}
          <CountryLink id="fc-46" onSelect={onSelectCountry}>
            Wet'suwet'en
          </CountryLink>{' '}
          and Nedut'en brings the widest reading to about 2.79 million km², of which about 2.08
          million lies in Canada.
          <Cite n={7} /> The five NWT regions alone cover about 1.35 million km², almost exactly the
          area of the territory.
          <Cite n={7} />
        </p>
        <p className="text-[15px] leading-[1.75]">
          Dene say the land was shaped by a traveller. Stories of the hero Yamǫ́rıa (or Yamǫǫ̀zha)
          explain much of the country's landscape, from a beaver lodge island at Whatì to the three
          beaver pelts stretched on Bear Rock at Tulita.
          <Cite n={13} /> Researchers note that almost every Yamoria or Yamozha tale takes place at
          a place important to the Dene. They describe the stories as signs that help travellers
          navigate the land.
          <Cite n={13} />
        </p>

        <FoldBlock
          label="Read full Geography"
          expanded={Boolean(openFolds.geography)}
          onToggle={() => toggleFold('geography')}
        >
          <p className="text-[15px] leading-[1.75]">
            <Ext href="https://en.wikipedia.org/wiki/Great_Bear_Lake">
              <em>Great Bear Lake (Sahtú)</em>
            </Ext>{' '}
            covers 31,328 km². It is the largest lake entirely within Canada, the eighth largest in
            the world and the fourth largest in North America.
            <Cite n={8} /> Its Dene name, <em>Sahtú</em>, means "bear water", and the{' '}
            <CountryLink id="fc-74" onSelect={onSelectCountry}>
              Sahtú
            </CountryLink>{' '}
            people are named after it.
            <Cite n={8} /> Délı̨nę Got'ı̨nę describe the lake as <em>Sahtu K'aowé</em>, "the Lake is
            the Boss".
            <Cite n={9} /> It is part of the Yamoria legends.
            <Cite n={8} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            <Ext href="https://en.wikipedia.org/wiki/Great_Slave_Lake">
              <em>Great Slave Lake</em>
            </Ext>{' '}
            covers about 27,200 km², making it the tenth largest lake in the world. At 614 m it is
            the deepest lake in North America.
            <Cite n={10} /> Its Indigenous names include <em>Tıdeè</em> (Tłı̨chǫ), <em>Tinde'e</em>{' '}
            (Yellowknives), <em>Tu Nedhé</em> (Denesuline) and <em>Tucho</em> (Dehcho Dene), and in
            several of these languages the name simply means "big lake" or "big water".
            <Cite n={10} /> The English name comes from "Slavey", an exonym applied to Dene people
            west of the lake that traders took from Cree usage.
            <Cite n={10} /> Dene have proposed <em>Tu Nedhé</em> and <em>Tucho</em> as replacement
            names.
            <Cite n={10} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            <Ext href="https://en.wikipedia.org/wiki/Mackenzie_River">
              <em>The Dehcho (Mackenzie River)</em>
            </Ext>{' '}
            is the largest river flowing into the Arctic from North America. Its main stem is 1,738
            km long, and with its tributaries it reaches 4,241 km. Its basin of about 1.8 million
            km² drains a fifth of Canada, and it supplies roughly 11% of the freshwater entering the
            Arctic Ocean.
            <Cite n={11} /> Its Gwich'in name is <em>Nagwichoonjik</em>, and Dene fish camps still
            line it.
            <Cite n={11} /> In summer, tug-pushed barge trains of up to fifteen vessels carry goods
            from the rail hub at Hay River to Tuktoyaktuk. In winter, thick ice becomes a road to
            communities such as Fort Good Hope, Norman Wells and Tulita.
            <Cite n={11} /> The HBC's SS <em>Distributor</em> made trips from 1920 until the late
            1940s carrying goods, personnel and children bound for northern residential schools. Dene
            broke trail and guided survey crews for the wartime Canol project.
            <Cite n={11} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            <Ext href="https://en.wikipedia.org/wiki/Yukon_River">
              <em>The Yukon River</em>
            </Ext>{' '}
            is 3,185 km long, of which 1,149 km lie in Canada, and it runs through the territories
            of the{' '}
            <CountryLink id="fc-60" onSelect={onSelectCountry}>
              Tr'ondëk Hwëch'in
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-63" onSelect={onSelectCountry}>
              Tutchone
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-62" onSelect={onSelectCountry}>
              Tagish
            </CountryLink>{' '}
            and{' '}
            <CountryLink id="fc-58" onSelect={onSelectCountry}>
              Tlingit
            </CountryLink>{' '}
            before crossing Alaska.
            <Cite n={12} /> Its name comes from the Gwich'in word for "great river", and Dene
            nations call it by their own names, such as <em>Chu Kon'dëk</em> (Hän) and{' '}
            <em>Tagé Cho</em> (Northern Tutchone).
            <Cite n={12} /> It carries one of the longest salmon runs in the world.
            <Cite n={12} /> Yukon First Nations have fished and travelled it for countless
            generations.
            <Cite n={12} /> During the Klondike era more than 250 sternwheelers worked the system,
            and Tr'ondëk Hwëch'in and other First Nations people worked as deckhands, longshoremen
            and woodcutters.
            <Cite n={12} /> The Athapaskan hero Tachokaii ("the Traveller") is said to have made the
            river and time itself.
            <Cite n={12} />
          </p>
        </FoldBlock>
      </section>

      <hr className="border-[#E5DDD0]" />

      {/* GOVERNANCE */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1A1816]">Governance</h2>
        <p className="text-[15px] leading-[1.75]">
          Dene law is old, but it has no code. Rather than being written down like the Civil Code or
          the Common Law, it runs through stories and Elders. It is understood to have been set by
          the Great Lawmakers, Yamǫ́rıa and Yamǫǫ̀zha. Its foundations are equality, sharing,
          reciprocity and interdependence with human and nonhuman life.
          <Cite n={15} /> Dene law does not separate people from ravens, caribou, trees, lakes or
          mountains. Travellers pay for passage by gifting waterways and landforms.
          <Cite n={15} />
        </p>
        <p className="text-[15px] leading-[1.75]">
          Every nation names it differently. The Tłı̨chǫ call it <em>Dǫ Nàowoòdeè</em>, the Kaska
          call it <em>Dena Á'Nezen</em>, and the Dene Zhatıé (South Slavey) call their laws and
          stories <em>Mek'ı̨́ı̨́ Dene Ts'elı̨</em> and <em>Megǫndıé</em>.
          <Cite n={15} /> In 1975 the{' '}
          <Ext href="https://en.wikipedia.org/wiki/Dene_Declaration">Dene Declaration</Ext> framed
          one aim as re-establishing control of the "independent Dene confederacy", a reminder that
          these laws once governed whole nations.
          <Cite n={16} />
        </p>

        <FoldBlock
          label="Read full Governance"
          expanded={Boolean(openFolds.governance)}
          onToggle={() => toggleFold('governance')}
        >
          <p className="text-[15px] leading-[1.75]">
            Indeed, Dene law still clashes with colonial laws, such as territorial wildlife rules.
            As an example, when a territorial directive tells hunters to take only male caribou,
            colonial law sees stewardship of the herd. Dene law sees the killing of all the men of a
            community, with their knowledge and leadership lost. Losing the herd's Elders risks the
            collapse of the herd's own structures of knowledge, and the practice also runs against
            Dene legal principles. In Dene law, animals give themselves to hunters, and hunters owe
            them respect and gratitude.
            <Cite n={15} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            Traditionally, governance rested on extended-family hunting bands, seasonal gatherings
            and consensus leadership guided by this law. Today it is carried across overlapping
            layers:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-[1.75]">
            <li>
              Indian Act band councils in each Dene community. The Dene Nation covers 27 communities
              in the NWT.
              <Cite n={2} />
            </li>
            <li>
              Regional and political organizations: the Dene Nation, the Gwich'in Tribal Council,
              Dehcho First Nations and the Council of Yukon First Nations.
              <Cite n={1} />
              <Cite n={20} />
              <Cite n={24} />
            </li>
            <li>
              Self-governments such as the{' '}
              <CountryLink id="fc-70" sectionId="country-sec-governance" onSelect={onSelectCountry}>
                Tłı̨chǫ Government
              </CountryLink>
              , which can pass laws that courts must take notice of, and Délı̨nę.
              <Cite n={22} />
              <Cite n={23} />
            </li>
            <li>
              Hereditary house systems, such as the{' '}
              <CountryLink id="fc-46" onSelect={onSelectCountry}>
                Wet'suwet'en
              </CountryLink>
              , where Canada and BC recognized in 2020 that rights and title are held by the houses.
              <Cite n={15} />
            </li>
            <li>
              The NWT's territorial consensus government, which sits over all of this.
              <Cite n={5} />
            </li>
          </ul>
          <p className="text-[15px] leading-[1.75]">
            Further south, the Navajo Nation's government draws on Diné bi beehaz'áanii (Navajo law)
            in all its branches, and the Apache peoples organize as separate tribes.
            <Cite n={31} />
          </p>
        </FoldBlock>
      </section>

      <hr className="border-[#E5DDD0]" />

      {/* HISTORY */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1A1816]">History</h2>
        <p className="text-[15px] leading-[1.75]">
          Yamǫ́rıa (Dehcho and Sahtú) and Yamǫǫ̀zha (Tłı̨chǫ and Yellowknives) are the culture heroes
          and lawgivers of the Dene. Yamǫ́rıa's name is translated as "The One Who Travels", and
          Yamǫǫ̀zha is glossed as "Walks Around the World".
          <Cite n={13} /> Every Dene language has its own name for the figure: <em>Atachuukaii</em>{' '}
          for the Gwich'in, <em>Zhamba Deja</em> for the South Slavey and <em>Hachoghe</em> for the
          Chipewyan.
          <Cite n={13} /> Some tellings, including George Blondin's, make them two brothers, while
          others treat them as one figure under different names.
          <Cite n={13} /> One Tłı̨chǫ telling gives Yamǫǫ̀zha a brother, Sazea ("Little Bear"), who
          went to the Arctic coast.
          <Cite n={13} />
        </p>
        <p className="text-[15px] leading-[1.75]">
          In the stories they travelled Denendeh, putting everything in its rightful place and
          separating animals from people. They killed the giant beavers and other monsters that
          preyed on the Dene, and set the laws that people and animals still follow.
          <Cite n={13} /> Their journeys left a map on the land.
          <Cite n={13} />
        </p>

        <FoldBlock
          label="Read full History"
          expanded={Boolean(openFolds.history)}
          onToggle={() => toggleFold('history')}
        >
          <p className="text-[15px] leading-[1.75]">
            Culture heroes appear in many traditions, as figures credited with bringing law, fire or
            other foundations of civilization.
            <Cite n={14} />{' '}
            <Ext href="https://en.wikipedia.org/wiki/Romulus_and_Remus">Romulus and Remus</Ext> were
            twin brothers whose story ends with the founding of Rome, after Romulus killed Remus.
            <Cite n={14} /> <Ext href="https://en.wikipedia.org/wiki/Odin">Odin</Ext> hung himself
            on the world tree to win the runes.
            <Cite n={14} />{' '}
            <Ext href="https://en.wikipedia.org/wiki/Nanabozho">Nanabozho</Ext>, the Ojibwe
            trickster and culture hero, protects and creates life and also breaks the rules.
            <Cite n={14} />{' '}
            <Ext href="https://en.wikipedia.org/wiki/Fionn_mac_Cumhaill">Finn McCool</Ext> leads
            Ireland's warrior band, the Fianna.
            <Cite n={14} /> Yamǫ́rıa and Yamǫǫ̀zha belong in that company as the lawmakers of a
            nation that still follows laws they are said to have set.
          </p>
          <p className="text-[15px] leading-[1.75]">
            Before contact, at least seven northern Dene groups held the north (with their older
            names in parentheses): the{' '}
            <CountryLink id="fc-72" onSelect={onSelectCountry}>
              Denesuline (Chipewyan)
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-70" onSelect={onSelectCountry}>
              Tłı̨chǫ (Dogrib)
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-71" onSelect={onSelectCountry}>
              T'atsąot'ınę (Yellowknives, "Copper people")
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-69" onSelect={onSelectCountry}>
              Dehcho Dene (Slavey)
            </CountryLink>
            ,{' '}
            <CountryLink id="fc-74" onSelect={onSelectCountry}>
              Sahtúot'ı̨nę (Bear Lake people)
            </CountryLink>
            , K'áshogot'ı̨nę (Hare) and{' '}
            <CountryLink id="fc-77" onSelect={onSelectCountry}>
              Dinjii Zhuh (Gwich'in)
            </CountryLink>
            .
            <Cite n={50} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            The fur trade, 1715 to 1830
          </h3>
          <p className="text-[15px] leading-[1.75]">
            King Charles II granted the Hudson's Bay Company (HBC) the Hudson Bay watershed in 1670,
            and that charter covered only land draining into the bay. The company reached the Dene
            lands of the Mackenzie basin by licence in 1821, when it absorbed the North West
            Company.
            <Cite n={33} />{' '}
            <Ext href="https://en.wikipedia.org/wiki/Thanadelthur">Thanadelthur</Ext>, a Denesuline
            woman captured by the Cree in 1713, guided HBC servant William Stuart and about 150 Cree
            in 1715 to find her people. She talked the Denesuline into returning with her, and the
            peace was sealed. They reached York Factory on May 7, 1716, and the HBC built Churchill
            in 1717.
            <Cite n={35} /> That peace did not hold in the west. A separate truce in the Athabasca
            and Slave river country came around 1760.
            <Cite n={36} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            The Coppermine River, which flows north into the Arctic Ocean, is where{' '}
            <Ext href="https://en.wikipedia.org/wiki/Samuel_Hearne">Samuel Hearne</Ext> reached the
            sea in 1771 with the Denesuline leader{' '}
            <Ext href="https://en.wikipedia.org/wiki/Matonabbee">Matonabbee</Ext>. His journal
            records Matonabbee's Dene party attacking a group of Inuit camped there.
            <Cite n={37} /> A smallpox epidemic in 1781 devastated the Denesuline Nation. Hearne
            estimated as many as nine in ten died, though later reassessments put the regional toll
            far lower.
            <Cite n={39} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            The Yellowknives and Tłı̨chǫ, both Dene and neighbours north of Great Slave Lake, were
            enemies for roughly fifty years from the 1770s. The Tłı̨chǫ killed 34 Yellowknives in
            1823. Their chief <Ext href="https://en.wikipedia.org/wiki/Edzo">Edzo</Ext> made peace
            with the Yellowknives leader{' '}
            <Ext href="https://en.wikipedia.org/wiki/Akaitcho">Akaitcho</Ext> in the 1820s, and the
            two nations sealed it with a two-day dance and agreed that their peoples should
            intermarry.
            <Cite n={38} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Missions
          </h3>
          <p className="text-[15px] leading-[1.75]">
            Catholic Oblate missionaries reached the Mackenzie in 1852 and set up St. Joseph's
            Mission at Fort Resolution. Father Henri Grollier founded missions at Fort Rae, Fort
            Providence, Fort Simpson, Fort Norman, Fort Good Hope and Fort McPherson between 1858
            and 1860.
            <Cite n={40} /> Anglican missionaries arrived the same year, and the two churches
            matched each other post by post. Oblate priests even rebaptized Dene already baptized by
            the Anglicans.
            <Cite n={40} /> By the 1890s most people in the Athabasca-Mackenzie region were at
            least nominally Catholic, while the Yukon was largely Anglican.
            <Cite n={40} /> The missions became the base for residential schools, such as the Grey
            Nuns' school at Fort Providence.
            <Cite n={40} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            When Denendeh stopped being its own country
          </h3>
          <p className="text-[15px] leading-[1.75]">
            Canada dates its authority from 1870, when it bought Rupert's Land and the
            North-Western Territory from the HBC through the Deed of Surrender. The deal took effect
            July 15, 1870, with £300,000 paid to the company.
            <Cite n={34} /> Then came Treaties 8 and 11, described above. The Dene did not read
            these as surrenders, and Dene Elders testified that they never gave up the land.
            <Cite n={17} />
            <Cite n={19} /> The Yukon, Alaska and BC Dene never signed numbered treaties at all.
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            Residential schools
          </h3>
          <p className="text-[15px] leading-[1.75]">
            Sacred Heart Mission School at Fort Providence opened in 1867 and ran until 1960. It
            was the first residential school in the NWT.
            <Cite n={41} /> Attendance was compulsory for First Nations children, and in 1913 police
            were called when a mother took her daughter from the Fort Resolution school.
            <Cite n={41} /> Children were forcibly removed from their families and sent to schools
            that were often hundreds of kilometres away.
            <Cite n={41} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            "Hostels" were the large boarding residences attached to the new federal day schools of
            the 1950s and 1960s. Grollier Hall (Catholic) and Stringer Hall (Anglican) at Inuvik
            opened in 1959. Staff at Grollier Hall were later convicted of abuse, and the hall closed
            in 1996.
            <Cite n={41} /> In the Yukon, the Anglican Chooutla school at Carcross, in the southern
            Yukon, ran from 1911 to 1969.
            <Cite n={42} /> Dakelh and Sekani children went to Lejac at Fraser Lake in BC, from 1922
            to 1976.
            <Cite n={42} /> In 2022 the Dene Nation proposed investigating 15 school locations in the
            NWT for unmarked graves.
            <Cite n={43} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            1969: the White Paper
          </h3>
          <p className="text-[15px] leading-[1.75]">
            On June 25, 1969, Prime Minister Pierre Trudeau's government and Indian Affairs Minister
            Jean Chrétien proposed abolishing Indian status, repealing the <em>Indian Act</em> and
            treating Indigenous people as ordinary citizens.
            <Cite n={44} /> Across Canada the response was outrage.{' '}
            <Ext href="https://en.wikipedia.org/wiki/Harold_Cardinal">Harold Cardinal</Ext> of the
            Indian Association of Alberta called it "a thinly disguised programme of extermination
            through assimilation".
            <Cite n={44} /> His group's 1970 reply,{' '}
            <Ext href="https://en.wikipedia.org/wiki/Citizens_Plus">
              <em>Citizens Plus</em>
            </Ext>
            , known as the Red Paper, demanded that treaties be honoured. The government withdrew the
            policy in March 1971.
            <Cite n={44} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            In Denendeh the shock was personal. In 1969, sixteen Dene chiefs at Fort Smith were
            told that Indian Affairs would close its NWT branch and hand responsibility to the new
            territorial government. They formed a temporary council of their own, and on October 3,
            1969, became the Indian Brotherhood of the Northwest Territories.
            <Cite n={45} /> The Brotherhood lobbied successfully for Indian Affairs to return. Dene
            leaders argue that the{' '}
            <Ext href="https://en.wikipedia.org/wiki/1969_White_Paper">White Paper</Ext> was
            nonetheless carried out in the NWT, because federal funding for treaty people was routed
            through the territorial administration.
            <Cite n={45} />
          </p>

          <h3 className="font-display text-base font-semibold italic text-[#1A1816] pt-2">
            The 1970s
          </h3>
          <p className="text-[15px] leading-[1.75]">
            In 1973, Chief François Paulette and other chiefs filed a caveat in Yellowknife. A
            caveat is a notice of prior interest in land, and theirs asserted Dene title to lands
            covered by Treaties 8 and 11.
            <Cite n={46} /> Canada argued that the treaties had extinguished Dene title. Justice
            William Morrow took his court to the communities, heard elders say the treaties were
            peace agreements, and ruled that the chiefs had shown enough of a claim to file.
            <Cite n={46} /> The Supreme Court of Canada overturned the order in 1977 on a
            technicality, since the Land Titles Act did not allow a caveat on Crown land with no
            title issued. It did not overturn Morrow's findings on Aboriginal rights.
            <Cite n={46} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            The federal government then appointed{' '}
            <Ext href="https://en.wikipedia.org/wiki/Mackenzie_Valley_Pipeline_Inquiry">
              Justice Thomas Berger
            </Ext>{' '}
            to examine the pipeline. His inquiry (1974 to 1977) heard from Dene, Métis and
            Inuvialuit in more than 30 communities, and his report of May 9, 1977, recommended
            delaying the pipeline for ten years so land claims could be settled first.
            <Cite n={47} /> At Fort Good Hope, 25-year-old chief Frank T'Seleie called the pipeline
            company's president a "20th Century General Custer".
            <Cite n={47} />
          </p>
          <p className="text-[15px] leading-[1.75]">
            On July 19, 1975, more than 300 delegates from all Denendeh communities met at Fort
            Simpson. The meeting was the Second Joint General Assembly of the Indian Brotherhood and
            the Métis Association. It passed the{' '}
            <Ext href="https://en.wikipedia.org/wiki/Dene_Declaration">Dene Declaration</Ext>, which
            asserts "the right to be regarded by ourselves and the world as a nation". It called for
            independence and self-determination within Canada.
            <Cite n={16} /> The Brotherhood became the Dene Nation in 1978.
            <Cite n={48} /> A joint Dene and Métis claim negotiated from 1981 was never ratified,
            and Canada and regional groups turned to regional claims, producing the Gwich'in (1992),
            Sahtú (1993) and Tłı̨chǫ (2003) agreements.
            <Cite n={49} />
          </p>
        </FoldBlock>
      </section>

      <hr className="border-[#E5DDD0]" />

      {/* SOURCES */}
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#1A1816]">Sources</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 text-[11px] leading-[1.4] text-[#3F3A34]">
          {DENENDEH_SOURCES.map((src) => (
            <li
              key={src.num}
              id={`denendeh-src-${src.num}`}
              className="rounded px-1.5 py-0.5 -mx-1.5 transition-colors duration-300"
            >
              <span className="font-mono font-semibold text-[#1A1816] mr-1">{src.num}.</span>
              <span>{src.label}</span>
              {src.links.length > 0 && (
                <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 ml-1.5">
                  {src.links.map((lk) => (
                    <a
                      key={lk.url}
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#4B2E6B] hover:underline font-medium"
                    >
                      <span>{lk.text}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

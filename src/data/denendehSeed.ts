import type { ArticleCitation, ArticleDocument } from '../types';

export const DENENDEH_CITATIONS_SEED: ArticleCitation[] = [
  {
    num: 1,
    title: 'Our Nation',
    authorOrPublisher: 'Dene Nation',
    url: 'https://denenation.com/our-nation/',
    formatted: 'Dene Nation, Our Nation',
    extraLinks: [{ text: 'denenation.com/our-nation', url: 'https://denenation.com/our-nation/' }],
  },
  {
    num: 2,
    title: 'About Us',
    authorOrPublisher: 'Denendeh.ca',
    url: 'https://denendeh.ca/about-us/',
    formatted: 'Denendeh.ca, About Us',
    extraLinks: [{ text: 'denendeh.ca/about-us', url: 'https://denendeh.ca/about-us/' }],
  },
  {
    num: 3,
    title: 'Indigenous Canada, Lesson 8: Sovereign Lands',
    authorOrPublisher: 'University of Alberta',
    url: 'https://cloudfront.ualberta.ca/en/admissions-programs/online-courses/indigenous-canada/glossary/lesson-8-sovereign-lands.html',
    formatted: 'University of Alberta, Indigenous Canada, Lesson 8: Sovereign Lands',
    extraLinks: [{ text: 'ualberta.ca — Lesson 8', url: 'https://cloudfront.ualberta.ca/en/admissions-programs/online-courses/indigenous-canada/glossary/lesson-8-sovereign-lands.html' }],
  },
  {
    num: 4,
    title: 'List of traditional territories of the Indigenous peoples of North America',
    authorOrPublisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/List_of_traditional_territories_of_the_Indigenous_peoples_of_North_America',
    formatted: 'Wikipedia, List of traditional territories of the Indigenous peoples of North America',
    extraLinks: [{ text: 'Wikipedia — Traditional territories', url: 'https://en.wikipedia.org/wiki/List_of_traditional_territories_of_the_Indigenous_peoples_of_North_America' }],
  },
  {
    num: 5,
    title: 'Northwest Territories (Denendeh)',
    authorOrPublisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Denendeh',
    formatted: 'Wikipedia, Northwest Territories (Denendeh)',
    extraLinks: [{ text: 'Wikipedia — Denendeh', url: 'https://en.wikipedia.org/wiki/Denendeh' }],
  },
  {
    num: 6,
    title: 'Dene',
    authorOrPublisher: 'The Canadian Encyclopedia',
    url: 'https://thecanadianencyclopedia.ca/en/article/dene',
    formatted: 'The Canadian Encyclopedia, Dene',
    extraLinks: [{ text: 'thecanadianencyclopedia.ca — Dene', url: 'https://thecanadianencyclopedia.ca/en/article/dene' }],
  },
  {
    num: 7,
    title: 'We Have Always Been Here (2019); area figures calculated from the atlas KML data',
    authorOrPublisher: 'Dene Nation',
    date: '2019',
    url: 'https://denenation.com/wp-content/uploads/2025/07/2019-06-14-We-Have-Always-Been-Here-Dene-Knowledge-003.pdf',
    formatted: 'Dene Nation, We Have Always Been Here (2019); area figures calculated from the atlas KML data',
    extraLinks: [{ text: 'We Have Always Been Here (PDF)', url: 'https://denenation.com/wp-content/uploads/2025/07/2019-06-14-We-Have-Always-Been-Here-Dene-Knowledge-003.pdf' }],
  },
  {
    num: 8,
    title: 'Great Bear Lake',
    authorOrPublisher: 'The Canadian Encyclopedia; Wikipedia',
    url: 'https://thecanadianencyclopedia.ca/en/article/great-bear-lake',
    formatted: 'The Canadian Encyclopedia, Great Bear Lake; Wikipedia, Great Bear Lake',
    extraLinks: [
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/great-bear-lake' },
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Bear_Lake' },
    ],
  },
  {
    num: 9,
    title: "Sahtú K'aowé news release",
    authorOrPublisher: "Délı̨nę Got'ı̨nę Government",
    url: 'https://gtno.ca/sites/default/files/legacy_flagship/documents/dgg_gnwt_canada_ipca_sahtu_en.pdf',
    formatted: "Délı̨nę Got’ı̨nę Government, Sahtú K’aowé news release",
    extraLinks: [{ text: 'DGG / GNWT IPCA Release (PDF)', url: 'https://gtno.ca/sites/default/files/legacy_flagship/documents/dgg_gnwt_canada_ipca_sahtu_en.pdf' }],
  },
  {
    num: 10,
    title: 'Great Slave Lake',
    authorOrPublisher: 'Wikipedia; The Canadian Encyclopedia; Up Here',
    url: 'https://en.wikipedia.org/wiki/Great_Slave_Lake',
    formatted: 'Wikipedia, Great Slave Lake; The Canadian Encyclopedia, Great Slave Lake; Up Here, Big Lake',
    extraLinks: [
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Great_Slave_Lake' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/great-slave-lake' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/big-lake' },
    ],
  },
  {
    num: 11,
    title: 'Mackenzie River',
    authorOrPublisher: 'Wikipedia; The Canadian Encyclopedia; DataStream',
    url: 'https://en.wikipedia.org/wiki/Mackenzie_River',
    formatted: 'Wikipedia, Mackenzie River; The Canadian Encyclopedia, Mackenzie River; DataStream, Five things about the Mackenzie',
    extraLinks: [
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Mackenzie_River' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/mackenzie-river' },
      { text: 'DataStream', url: 'https://datastream.org/en-ca/article/five-things-you-may-not-know-about-the-mackenzie-river' },
    ],
  },
  {
    num: 12,
    title: 'Yukon River',
    authorOrPublisher: "The Canadian Encyclopedia; Government of Yukon; Tr'ondëk Hwëch'in",
    url: 'https://thecanadianencyclopedia.ca/en/article/yukon-river',
    formatted: "The Canadian Encyclopedia, Yukon River; Government of Yukon, West Dawson Shipyard; Tr'ondëk Hwëch'in, Yukon River Hydrology; Wikipedia, Yukon River",
    extraLinks: [
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/yukon-river' },
      { text: 'Government of Yukon (PDF)', url: 'https://yukon.ca/sites/default/files/tc/wdwson-shpyrd-wlkingtr-web.pdf' },
      { text: "Tr'ondëk Hwëch'in Hydrology (PDF)", url: 'https://www.trondek.ca/wp-content/uploads/2024/04/hydrology_190603.pdf' },
      { text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Yukon_River' },
    ],
  },
  {
    num: 13,
    title: 'The Hero of the Dene; Yamoria exhibit; Stories of Our Origins',
    authorOrPublisher: 'Up Here; NWT Heritage Centre; NWT ECE; SFU Press',
    url: 'https://uphere.ca/articles/hero-dene',
    formatted: 'Up Here, The Hero of the Dene; NWT Heritage Centre, Yamoria exhibit; NWT ECE, Stories of Our Origins; SFU Press (archaeology of Yamoria)',
    extraLinks: [
      { text: 'Up Here', url: 'https://uphere.ca/articles/hero-dene' },
      { text: 'NWT Heritage Centre', url: 'https://www.nwtexhibits.ca/yamoria/' },
      { text: 'NWT ECE (PDF)', url: 'https://www.ece.gov.nt.ca/sites/ece/files/resources/edukit_-_stories_of_our_origin_-_teacher_guide.pdf' },
      { text: 'SFU Press', url: 'https://archpress.lib.sfu.ca/index.php/archpress/catalog/download/42/14/643?inline=1' },
    ],
  },
  {
    num: 14,
    title: 'Culture hero comparative references',
    authorOrPublisher: 'Wikipedia; The Canadian Encyclopedia',
    url: 'https://en.wikipedia.org/wiki/Culture_hero',
    formatted: 'Wikipedia, Romulus and Remus; The Canadian Encyclopedia, Nanabozo; Culture hero; Wikipedia, List of culture heroes',
    extraLinks: [
      { text: 'Wikipedia — Romulus and Remus', url: 'https://en.wikipedia.org/wiki/Romulus_and_Remus' },
      { text: 'The Canadian Encyclopedia — Nanabozo', url: 'https://thecanadianencyclopedia.ca/en/article/nanabozo' },
      { text: 'Wikipedia — Culture hero', url: 'https://en.wikipedia.org/wiki/Culture_hero' },
      { text: 'Wikipedia — List of culture heroes', url: 'https://en.wikipedia.org/wiki/List_of_culture_heroes' },
    ],
  },
  {
    num: 15,
    title: 'Canadian Indigenous law',
    authorOrPublisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Canadian_Indigenous_law',
    formatted: 'Wikipedia, Canadian Indigenous law',
    extraLinks: [{ text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Canadian_Indigenous_law' }],
  },
  {
    num: 16,
    title: 'The Dene Declaration (1975)',
    authorOrPublisher: 'Public Autonomy Project; Dene Nation; Up Here',
    date: '1975',
    url: 'https://publicautonomy.org/2018/08/23/the-dene-declaration/',
    formatted: 'The Dene Declaration (1975), Public Autonomy Project; Dene Nation, History; Up Here, Our Life, Our Land, Our Voice',
    extraLinks: [
      { text: 'Public Autonomy Project', url: 'https://publicautonomy.org/2018/08/23/the-dene-declaration/' },
      { text: 'Dene Nation History', url: 'https://denenation.com/history/' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/our-life-our-land-our-voice' },
    ],
  },
  {
    num: 17,
    title: 'Treaty 8 and Treaty Research Reports',
    authorOrPublisher: "The Canadian Encyclopedia; RCAANC; Deninu K'ue",
    url: 'https://thecanadianencyclopedia.ca/en/article/treaty-8',
    formatted: "The Canadian Encyclopedia, Treaty 8; RCAANC, Treaty Research Report, Treaty Eight; RCAANC, British Columbia Indian Treaties in Historical Perspective; Deninu K'ue Ethno-history Report",
    extraLinks: [
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/treaty-8' },
      { text: 'RCAANC Report (PDF)', url: 'https://www.rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/texte-text/tre8_1100100028810_eng.pdf' },
      { text: 'BC Indian Treaties', url: 'https://www.cirnac.gc.ca/eng/1100100028952/1564583850270' },
      { text: "Deninu K'ue Report (PDF)", url: 'https://reviewboard.ca/upload/project_document/EA1314-02_Deninu_K_ue_Ethno-history_Report.PDF' },
    ],
  },
  {
    num: 18,
    title: 'Treaty 8, Lesser Slave Lake original text',
    authorOrPublisher: 'Scribd Archive',
    url: 'https://www.scribd.com/document/826386422/Treaty-8-Lesser-Slave-Lake-Original-Copy',
    formatted: 'Treaty 8, Lesser Slave Lake original text',
    extraLinks: [{ text: 'Lesser Slave Lake Original Copy', url: 'https://www.scribd.com/document/826386422/Treaty-8-Lesser-Slave-Lake-Original-Copy' }],
  },
  {
    num: 19,
    title: 'Treaty Research Report, Treaty No. 11',
    authorOrPublisher: 'RCAANC; The Canadian Encyclopedia; RCAP',
    url: 'https://www.cirnac-rcaanc.gc.ca/eng/1100100028912/1564415459067',
    formatted: 'RCAANC, Treaty Research Report, Treaty No. 11; The Canadian Encyclopedia, Treaty 11; RCAP, Events surrounding Treaty 11; RCAP, It Was Only a Treaty; Spectacular NWT, Tulita; Tulita Land Corporation newsletter',
    extraLinks: [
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
    title: "Gwich'in Comprehensive Land Claim Agreement",
    authorOrPublisher: 'GNWT; RCAANC',
    url: 'https://gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/gwichin-comprehensive-land-claim-agreement',
    formatted: "GNWT, Gwich'in Comprehensive Land Claim Agreement; RCAANC, General Briefing Note",
    extraLinks: [
      { text: 'GNWT', url: 'https://gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/gwichin-comprehensive-land-claim-agreement' },
      { text: 'RCAANC', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1373385502190/1542727338550' },
    ],
  },
  {
    num: 21,
    title: 'Sahtu Dene and Metis Comprehensive Land Claim Agreement, Vol. I',
    authorOrPublisher: 'GNWT; The Canadian Encyclopedia',
    url: 'https://www.eia.gov.nt.ca/sites/eia/files/sahtu_dene_and_metis_comprehensive_land_claim_agreement_0.pdf',
    formatted: 'Sahtu Dene and Metis Comprehensive Land Claim Agreement, Vol. I; The Canadian Encyclopedia, Dene Nation',
    extraLinks: [
      { text: 'Sahtu Agreement (PDF)', url: 'https://www.eia.gov.nt.ca/sites/eia/files/sahtu_dene_and_metis_comprehensive_land_claim_agreement_0.pdf' },
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
    ],
  },
  {
    num: 22,
    title: 'Tlicho Land Claims and Self-Government Act',
    authorOrPublisher: 'Justice Laws Canada; Tłı̨chǫ Government',
    url: 'https://laws-lois.justice.gc.ca/eng/acts/T-11.3/FullText.html',
    formatted: 'Tlicho Land Claims and Self-Government Act, Justice Laws; Tłı̨chǫ Government documents',
    extraLinks: [
      { text: 'Justice Laws Canada', url: 'https://laws-lois.justice.gc.ca/eng/acts/T-11.3/FullText.html' },
      { text: 'Tłı̨chǫ Government', url: 'https://tlicho.ca/government/documents' },
    ],
  },
  {
    num: 23,
    title: 'Délı̨nę Final Self-Government Agreement',
    authorOrPublisher: 'GNWT',
    url: 'https://gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/deline-self-government-agreement',
    formatted: 'GNWT, Délı̨nę Final Self-Government Agreement',
    extraLinks: [{ text: 'GNWT', url: 'https://gnwt.ca/reconciliation-and-indigenous-governments/treaties-and-agreements/deline-self-government-agreement' }],
  },
  {
    num: 24,
    title: 'Land, Resources and Self-Government (2024)',
    authorOrPublisher: 'Dehcho First Nations',
    date: '2024',
    url: 'https://dehcho.org/wp-content/uploads/2024/11/2024-09-10-DFN-LRSG-RDv2-Main-Table-Version.pdf',
    formatted: 'Dehcho First Nations, Land, Resources and Self-Government (2024); Dehcho Negotiations newsletter; Dehcho Process Negotiating Team Report 2016',
    extraLinks: [
      { text: 'DFN Draft (2024 PDF)', url: 'https://dehcho.org/wp-content/uploads/2024/11/2024-09-10-DFN-LRSG-RDv2-Main-Table-Version.pdf' },
      { text: 'DFN Newsletter (PDF)', url: 'https://dehcho.org/wp-content/uploads/2022/03/DFN_Negotiations_NL_2011_06_17-1.pdf' },
      { text: 'DFN Report (2016 PDF)', url: 'https://dehcho.org/wp-content/uploads/2022/03/DFN_NEG_Process_NegotiatingTeamReport_2016_12-2.pdf' },
    ],
  },
  {
    num: 25,
    title: 'Umbrella Final Agreement & Yukon Land Claims',
    authorOrPublisher: 'Council for Yukon Indians; RCAANC; CYFN',
    date: '1993',
    url: 'https://www.rcaanc-cirnac.gc.ca/eng/1297278586814/1542811130481',
    formatted: 'Council for Yukon Indians comprehensive claims (1993); RCAANC, Umbrella Final Agreement; Yukon First Nations Land Claims Settlement Act; Mapping the Way, Our Agreements; RCAANC, Building the Future; CYFN, History of Land Claims',
    extraLinks: [
      { text: 'CYI Claims (PDF)', url: 'https://publications.gc.ca/collections/collection_2018/aanc-inac/R32-380-1993-eng.pdf' },
      { text: 'RCAANC UFA', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1297278586814/1542811130481' },
      { text: 'Yukon Settlement Act', url: 'https://laws-lois.justice.gc.ca/eng/acts/Y-2.3/page-1.html' },
      { text: 'Mapping the Way', url: 'https://www.mappingtheway.ca/our-agreements' },
      { text: 'RCAANC Building the Future', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1316214942825/1617131037517' },
      { text: 'CYFN', url: 'https://cyfn.ca/history/history-of-land-claims/' },
    ],
  },
  {
    num: 26,
    title: 'Kaska testimony',
    authorOrPublisher: 'Senate of Canada',
    url: 'https://sencanada.ca/content/sen/committee/372/enrg/witn/kaska-e.htm',
    formatted: 'Senate of Canada, Kaska testimony',
    extraLinks: [{ text: 'Senate Committee Testimony', url: 'https://sencanada.ca/content/sen/committee/372/enrg/witn/kaska-e.htm' }],
  },
  {
    num: 27,
    title: 'BC Treaty Commission Annual Report 2022 & Negotiations',
    authorOrPublisher: 'RCAANC; BC Treaty Commission; BC Government',
    date: '2022',
    url: 'https://bctreaty.ca/wp-content/uploads/2022/11/BCTC_Annual_Report_2022_Digital.pdf',
    formatted: "RCAANC, Negotiations in progress; BC Treaty Commission Annual Report 2022; BC Government, Xeni Gwet'in; BIV, Carrier Sekani deal; Carrier Sekani First Nations; BC Government, Tsilhqot'in decision key messages",
    extraLinks: [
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
    title: "Delgamuukw and Tsilhqot'in Aboriginal Title Cases",
    authorOrPublisher: 'First Peoples Law; The Canadian Encyclopedia; Supreme Court of Canada',
    url: 'https://decisions.scc-csc.ca/scc-csc/scc-csc/en/14246/1/document.do',
    formatted: "First Peoples Law, Why is Delgamuukw important; The Canadian Encyclopedia, Delgamuukw; Constitutional Studies, Aboriginal Title; CanLII Connects, Tsilhqot'in decision; Supreme Court of Canada, Tsilhqot'in Nation v. BC; CBC, 25 years after Delgamuukw",
    extraLinks: [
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
    title: 'ANCSA summary and sovereignty',
    authorOrPublisher: 'Indian and Northern Affairs (1977); ICT; Native News Online',
    date: '1977',
    url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-188-1977-eng.pdf',
    formatted: 'Indian and Northern Affairs (1977), ANCSA summary; ANCSA: The First Twenty Years; ICT, ANCSA and sovereignty; Native News Online, ANCSA shareholders; ANCSA, govinfo',
    extraLinks: [
      { text: 'INAC 1977 (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-188-1977-eng.pdf' },
      { text: 'ANCSA First 20 Years (PDF)', url: 'https://ancsa.lbblawyers.com/wp-content/uploads/ANCSA-Paper-with-Table-of-Contents-1992.pdf' },
      { text: 'ICT News', url: 'https://ictnews.org/news/ancsa-a-complete-or-incomplete-story-of-sovereignty/' },
      { text: 'Native News Online', url: 'https://nativenewsonline.net/sovereignty/ancsa-made-only-natives-born-before-december-1971-corporate-shareholders-those-born-after-want-change/' },
      { text: 'govinfo (PDF)', url: 'https://www.govinfo.gov/content/pkg/COMPS-10354/pdf/COMPS-10354.pdf' },
    ],
  },
  {
    num: 30,
    title: 'Alaska v. Native Village of Venetie Tribal Government, 522 U.S. 520',
    authorOrPublisher: 'U.S. Supreme Court',
    date: '1998',
    url: 'https://tile.loc.gov/storage-services/service/ll/usrep/usrep522/usrep522520/usrep522520.pdf',
    formatted: 'Alaska v. Native Village of Venetie Tribal Government, 522 U.S. 520 (1998)',
    extraLinks: [
      { text: 'Library of Congress (PDF)', url: 'https://tile.loc.gov/storage-services/service/ll/usrep/usrep522/usrep522520/usrep522520.pdf' },
      { text: 'govinfo (PDF)', url: 'https://www.govinfo.gov/content/pkg/USREPORTS-522/pdf/USREPORTS-522-520.pdf' },
    ],
  },
  {
    num: 31,
    title: "Tsuut'ina Nation History & Treaty No. 7",
    authorOrPublisher: "Tsuut'ina Nation; Parks Canada; Wikipedia",
    url: 'https://tsuutina.com/our-history/',
    formatted: "Tsuut'ina Nation, Our History; Tsuut'ina Nation; Parks Canada, Treaty No. 7 Signing Site; Navajo amicus brief (Arizona v. Navajo Nation); Wikipedia, Apache",
    extraLinks: [
      { text: "Tsuut'ina History", url: 'https://tsuutina.com/our-history/' },
      { text: "Tsuut'ina Nation", url: 'https://tsuutina.com/' },
      { text: 'Parks Canada — Treaty 7', url: 'https://www.pc.gc.ca/apps/dfhd/page_nhs_eng.aspx?id=9&i=81762' },
      { text: 'Navajo Amicus Brief (PDF)', url: 'https://sct.narf.org/documents/arizona_v_navajo/amicus_dine.pdf' },
      { text: 'Wikipedia — Apache', url: 'https://en.wikipedia.org/wiki/Apache' },
    ],
  },
  {
    num: 32,
    title: 'Bill C-31',
    authorOrPublisher: 'UBC Indigenous Foundations; RCAANC; The Canadian Encyclopedia',
    url: 'https://indigenousfoundations.arts.ubc.ca/bill_c-31/',
    formatted: 'UBC Indigenous Foundations, Bill C-31; RCAANC, Background on Indian registration; The Canadian Encyclopedia, Bill C-31',
    extraLinks: [
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/bill_c-31/' },
      { text: 'RCAANC', url: 'https://www.rcaanc-cirnac.gc.ca/eng/1540405608208/1568898474141' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/bill-c-31' },
    ],
  },
  {
    num: 33,
    title: "Hudson's Bay Company & History of the Northwest Territories",
    authorOrPublisher: 'Wikipedia; Law Society of the NWT',
    url: "https://en.wikipedia.org/wiki/Hudson's_Bay_Company",
    formatted: "Wikipedia, Hudson's Bay Company; History of the Northwest Territories; North-Western Territory; Law Society of the NWT, Law and Institutions",
    extraLinks: [
      { text: 'Wikipedia — HBC', url: "https://en.wikipedia.org/wiki/Hudson's_Bay_Company" },
      { text: 'Wikipedia — History of NWT', url: 'https://en.wikipedia.org/wiki/History_of_the_Northwest_Territories' },
      { text: 'Wikipedia — North-Western Territory', url: 'https://en.wikipedia.org/wiki/North-Western_Territory' },
      { text: 'Law Society of the NWT', url: 'https://lawsociety.nt.ca/sites/default/files/LAW%20AND%20INSTITUTIONS%20IN%20THE%20NORTHWEST%20TERRITORIES%201670.doc' },
    ],
  },
  {
    num: 34,
    title: "Rupert's Land & HBC Deed of Surrender",
    authorOrPublisher: 'Law Society of the NWT; Terra Nullius; The Flatlander',
    url: 'https://www.terranullius.world/p/the-department-store-that-was-once',
    formatted: "Law Society of the NWT, Law and Institutions; Terra Nullius, The Department Store that was Once a Country; The Flatlander, HBC and Rupert's Land",
    extraLinks: [
      { text: 'Law Society of the NWT', url: 'https://lawsociety.nt.ca/sites/default/files/LAW%20AND%20INSTITUTIONS%20IN%20THE%20NORTHWEST%20TERRITORIES%201670.doc' },
      { text: 'Terra Nullius', url: 'https://www.terranullius.world/p/the-department-store-that-was-once' },
      { text: 'The Flatlander', url: 'https://theflatlander.ca/did-the-hudson-bay-company-sow-the-seeds-for-western-alienation/' },
    ],
  },
  {
    num: 35,
    title: 'Thanadelthur',
    authorOrPublisher: "The Canadian Encyclopedia; Canada's History",
    url: 'https://www.thecanadianencyclopedia.ca/en/article/thanadelthur',
    formatted: "The Canadian Encyclopedia, Thanadelthur; Canada's History, Thanadelthur",
    extraLinks: [
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/thanadelthur' },
      { text: "Canada's History", url: 'https://www.canadashistory.ca/explore/first-nations-inuit-metis/thanadelthur' },
    ],
  },
  {
    num: 36,
    title: 'Indian Migrations & Athabasca/Slave River Truce',
    authorOrPublisher: 'Manitoba Historical Society; ACFN; Indian Affairs (1964)',
    url: 'https://mhs.mb.ca/docs/transactions/3/indianmigrations.shtml',
    formatted: 'Manitoba Historical Society, Indian Migrations in Manitoba and the West; ACFN report on Chipewyan and Cree history; Indian Affairs, Indians of the Yukon and NWT (1964)',
    extraLinks: [
      { text: 'Manitoba Historical Society', url: 'https://mhs.mb.ca/docs/transactions/3/indianmigrations.shtml' },
      { text: 'ACFN Report (PDF)', url: 'https://landuse.alberta.ca/Forms%20and%20Applications/RFR_ACFN%20Reply%20to%20IR2%20Response%20Attach%20G%20McCormack_2014-10-21.pdf' },
      { text: 'Indian Affairs 1964 (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-326-1964-eng.pdf' },
    ],
  },
  {
    num: 37,
    title: 'Charting a Course; War and Peace',
    authorOrPublisher: "Canada's History; NWT Timeline",
    url: 'https://www.canadashistory.ca/explore/business-industry/charting-a-course',
    formatted: "Canada's History, Charting a Course; NWT Timeline, War and Peace",
    extraLinks: [
      { text: "Canada's History", url: 'https://www.canadashistory.ca/explore/business-industry/charting-a-course' },
      { text: 'NWT Timeline', url: 'https://www.nwttimeline.ca/stories/war-and-peace/' },
    ],
  },
  {
    num: 38,
    title: 'Tlicho (Dogrib) & Yellowknives Peace',
    authorOrPublisher: 'The Canadian Encyclopedia; NWT Timeline; Borders of Time',
    url: 'https://www.thecanadianencyclopedia.ca/en/article/tlicho-dogrib',
    formatted: 'The Canadian Encyclopedia, Tlicho (Dogrib); NWT Timeline, War and Peace; Borders of Time, Yellowknives',
    extraLinks: [
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/tlicho-dogrib' },
      { text: 'NWT Timeline', url: 'https://www.nwttimeline.ca/stories/war-and-peace/' },
      { text: 'Borders of Time', url: 'https://www.bordersoftime.com/place/yellowknives' },
    ],
  },
  {
    num: 39,
    title: 'Smallpox Mortality & Denesuline History',
    authorOrPublisher: 'Indian Affairs; Vanstone; Carlos & Lewis; The Canadian Encyclopedia',
    url: 'https://thecanadianencyclopedia.ca/en/article/chipewyan',
    formatted: 'Indian Affairs (1964); Vanstone, The Snowdrift Chipewyan; Carlos and Lewis, Mortality from Smallpox; The Canadian Encyclopedia, Denesuline',
    extraLinks: [
      { text: 'Indian Affairs 1964 (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-326-1964-eng.pdf' },
      { text: 'Snowdrift Chipewyan (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R42-3-1963-4-eng.pdf' },
      { text: 'Carlos & Lewis (SSRN)', url: 'https://papers.ssrn.com/sol3/Delivery.cfm/SSRN_ID1998301_code895770.pdf?abstractid=1998301&mirid=1' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/article/chipewyan' },
    ],
  },
  {
    num: 40,
    title: 'The Inuit and Northern Experience; The Oblates and the Northwest',
    authorOrPublisher: 'TRC; Indian Affairs; Carrière',
    url: 'https://cchahistory.ca/journal/CCHA1970/Carriere.html',
    formatted: 'TRC, The Inuit and Northern Experience; Indians of Yukon and NWT (1970); Carrière, The Oblates and the Northwest',
    extraLinks: [
      { text: 'TRC Vol. 2 (PDF)', url: 'https://www.publicsafety.gc.ca/lbrr/archives/cn000043947884-vol.2-eng.pdf' },
      { text: 'Indians of Yukon & NWT (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/aanc-inac/R5-326-1970-eng.pdf' },
      { text: 'CCHA Journal', url: 'https://cchahistory.ca/journal/CCHA1970/Carriere.html' },
    ],
  },
  {
    num: 41,
    title: 'They Came for the Children & History of NWT Educational Facilities',
    authorOrPublisher: 'TRC; NWT ECE; The Canadian Encyclopedia; CanLII',
    url: 'https://thecanadianencyclopedia.ca/en/timeline/residential-schools',
    formatted: 'TRC, They Came for the Children; NWT ECE, History of NWT Educational Facilities; The Canadian Encyclopedia, Residential Schools timeline; CanLII, The Inuit and Northern Experience',
    extraLinks: [
      { text: 'TRC (PDF)', url: 'https://publications.gc.ca/collections/collection_2012/cvrc-trcc/IR4-4-2012-eng.pdf' },
      { text: 'NWT ECE (PDF)', url: 'https://www.ece.gov.nt.ca/sites/ece/files/resources/report-on-history-of-nwt-educational-facilities.pdf' },
      { text: 'The Canadian Encyclopedia', url: 'https://thecanadianencyclopedia.ca/en/timeline/residential-schools' },
      { text: 'CanLII Commentary', url: 'https://www.canlii.org/en/commentary/doc/2015CanLIIDocs5500' },
    ],
  },
  {
    num: 42,
    title: 'Residential School Directory (Yukon & Lejac)',
    authorOrPublisher: 'Aboriginal Healing Foundation; Government of Yukon; Rocky Mountain Outlook',
    url: 'https://www.ahf.ca/files/ahf/residential-school-directory.pdf',
    formatted: 'Aboriginal Healing Foundation, Residential School Directory; Government of Yukon, Residential Schools Bibliography; Rocky Mountain Outlook, Lejac',
    extraLinks: [
      { text: 'AHF Directory (PDF)', url: 'https://www.ahf.ca/files/ahf/residential-school-directory.pdf' },
      { text: 'Yukon Bibliography (PDF)', url: 'https://yukon.ca/sites/default/files/tc-yukon-residential-schools-bibliography.pdf' },
      { text: 'Rocky Mountain Outlook', url: 'https://www.rmoutlook.com/indigenous/potential-unmarked-graves-identified-at-former-residential-school-in-central-bc-9888394' },
    ],
  },
  {
    num: 43,
    title: 'Canadian Indian residential school gravesites',
    authorOrPublisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Canadian_Indian_residential_school_gravesites',
    formatted: 'Wikipedia, Canadian Indian residential school gravesites',
    extraLinks: [{ text: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Canadian_Indian_residential_school_gravesites' }],
  },
  {
    num: 44,
    title: 'The White Paper 1969',
    authorOrPublisher: 'UBC Indigenous Foundations; AU Press',
    url: 'https://indigenousfoundations.arts.ubc.ca/the_white_paper_1969/',
    formatted: 'UBC Indigenous Foundations, The White Paper 1969; AU Press, The White Paper',
    extraLinks: [
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/the_white_paper_1969/' },
      { text: 'AU Press', url: 'https://read.aupress.ca/read/c56ad4e3-39f9-4fe6-8fb7-e2f420597260/section/730ea956-6c73-4a6e-afbf-3689947c26c9' },
    ],
  },
  {
    num: 45,
    title: 'Dene Nation: An Analysis',
    authorOrPublisher: 'RCAP; Up Here',
    url: 'https://publications.gc.ca/collections/collection_2017/bcp-pco/Z1-1991-1-41-158-eng.pdf',
    formatted: 'RCAP, Dene Nation: An Analysis; Up Here, Our Life, Our Land, Our Voice',
    extraLinks: [
      { text: 'RCAP Analysis (PDF)', url: 'https://publications.gc.ca/collections/collection_2017/bcp-pco/Z1-1991-1-41-158-eng.pdf' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/our-life-our-land-our-voice' },
    ],
  },
  {
    num: 46,
    title: 'Paulette Caveat',
    authorOrPublisher: 'CBC News; Dene Nation; Wikipedia; UBC Indigenous Foundations',
    url: 'https://en.wikipedia.org/wiki/Paulette_Caveat',
    formatted: 'CBC, Road to West Point; Dene Nation, History; Wikipedia, Paulette Caveat; UBC Indigenous Foundations, Berger Inquiry',
    extraLinks: [
      { text: 'CBC News', url: 'https://www.cbc.ca/news/canada/north/dene-nation-history-1.4789202' },
      { text: 'Dene Nation History', url: 'https://denenation.com/history/' },
      { text: 'Wikipedia — Paulette Caveat', url: 'https://en.wikipedia.org/wiki/Paulette_Caveat' },
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/berger_inquiry/' },
    ],
  },
  {
    num: 47,
    title: 'The Berger Inquiry',
    authorOrPublisher: 'NWT Timeline; UBC Indigenous Foundations; Up Here',
    url: 'https://www.nwttimeline.ca/stories/the-berger-inquiry/',
    formatted: 'NWT Timeline, The Berger Inquiry; UBC Indigenous Foundations, Berger Inquiry; Up Here, Our Life, Our Land, Our Voice',
    extraLinks: [
      { text: 'NWT Timeline', url: 'https://www.nwttimeline.ca/stories/the-berger-inquiry/' },
      { text: 'UBC Indigenous Foundations', url: 'https://indigenousfoundations.arts.ubc.ca/berger_inquiry/' },
      { text: 'Up Here', url: 'https://uphere.ca/articles/our-life-our-land-our-voice' },
    ],
  },
  {
    num: 48,
    title: 'Dene Nation History',
    authorOrPublisher: 'CBC; The Canadian Encyclopedia',
    url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation',
    formatted: 'CBC, Road to West Point; The Canadian Encyclopedia, Dene Nation',
    extraLinks: [
      { text: 'CBC News', url: 'https://www.cbc.ca/news/canada/north/dene-nation-history-1.4789202' },
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
    ],
  },
  {
    num: 49,
    title: 'Negotiations about land, resources and self-government in the NWT',
    authorOrPublisher: 'INAC',
    date: '2007',
    url: 'https://publications.gc.ca/collections/collection_2014/aadnc-aandc/R34-9-20-2007-eng.pdf',
    formatted: 'Negotiations about land, resources and self-government in the NWT (2007); Comprehensive Claims Policy and Status of Claims (2000)',
    extraLinks: [
      { text: 'INAC 2007 (PDF)', url: 'https://publications.gc.ca/collections/collection_2014/aadnc-aandc/R34-9-20-2007-eng.pdf' },
      { text: 'INAC 2000 (PDF)', url: 'https://publications.gc.ca/collections/Collection/R32-221-2000E.pdf' },
    ],
  },
  {
    num: 50,
    title: 'Dene & Dene Nation',
    authorOrPublisher: 'Wikipedia; The Canadian Encyclopedia',
    url: 'https://en.wikipedia.org/wiki/Dene',
    formatted: 'Wikipedia, Dene; The Canadian Encyclopedia, Dene Nation',
    extraLinks: [
      { text: 'Wikipedia — Dene', url: 'https://en.wikipedia.org/wiki/Dene' },
      { text: 'The Canadian Encyclopedia', url: 'https://www.thecanadianencyclopedia.ca/en/article/dene-nation' },
    ],
  },
  {
    num: 51,
    title: 'Atlas data: countriesMetadata.ts and the Denendeh KML placemark names',
    authorOrPublisher: 'First Countries Atlas',
    formatted: 'Atlas data: countriesMetadata.ts and the Denendeh KML placemark names',
    extraLinks: [],
  },
];

export function buildDenendehSeedDocument(): ArticleDocument {
  const now = new Date().toISOString();
  return {
    key: 'macro-Denendeh',
    kind: 'macro',
    title: 'Denendeh',
    sections: [
      {
        id: 'intro',
        kind: 'intro',
        title: 'Intro',
        body: `Denendeh ("Land of the People") spans the boreal forests, cordilleran valleys and barren-ground caribou ranges of northwestern North America. It runs from Bouclier Bay (Hudson Bay) across the [https://en.wikipedia.org/wiki/Mackenzie_River Dehcho (Mackenzie River)] basin into the Yukon, northern Boreal Cascadia (northern British Columbia) and interior Alaska.{{cite:1}}{{cite:5}} It is the name for the homelands of the Dene nations, and it is in active use today by the Dene Nation, the Government of the Northwest Territories and Dene educators.{{cite:1}}{{cite:2}}{{cite:3}}

In practice, "Denendeh" mostly refers to the Dene lands of the Northwest Territories: those of the [[fc-77|Gwich'in]], [[fc-74|Sahtú]], [[fc-69|Dehcho]], [[fc-70|Tłı̨chǫ]] and [[fc-71|Akaitcho]].{{cite:1}}{{cite:7}} People often extend it to the Yukon, and sometimes to northern Boreal Cascadia, northern Alberta and the Alaskan interior.{{cite:3}}{{cite:4}} Outside the NWT, Dene nations mostly name their homelands in their own words, such as *[[fc-65|Kaska Dena Kayeh]]*, *[[fc-66|Tāłtān Konelīne]]* and *[[fc-47|Dakelh Keyoh]]*. Inside the NWT the same is true: *[[fc-70|Tłı̨chǫ Ndè]]*, *[[fc-69|Dehcho Dené Ndéh]]* and *[[fc-72|Dënësųłinë́ Nëné]]* are used far more often than "Denendeh" for a single nation's land.{{cite:51}}

<!-- fold -->

The Denendeh shown here is neither the widest nor the narrowest definition. *[[fc-41|Tŝilhqot'in Nen]]* and *[[fc-15|Tsúùt'ínà Nìsk'ā]]* sit on its edges, related to Denendeh but not contained by it. At its widest, the name is sometimes read to reach [https://en.wikipedia.org/wiki/Din%C3%A9tah Dinétah], the Navajo country, and the Apache homelands of [https://en.wikipedia.org/wiki/Apache Apachería]. Those peoples speak Southern Athabaskan languages and are close relatives of the northern Dene.{{cite:6}}`,
      },
      {
        id: 'treaties',
        kind: 'standard',
        title: 'Treaties & Title',
        body: `Dene lands fall under three kinds of arrangement. The first is the historic numbered treaties: [[HT14|Treaties 8]] and [[GP0010a|11]], plus [[HT13|Treaty 7]] for Tsuut'ina. The second is modern land claim and self-government agreements, which cover most of the NWT and much of the Yukon. The third is land where title remains unceded and is pursued through negotiation or the courts, which describes much of northern Boreal Cascadia and the Dene countries of Alaska.

The numbered treaties were Canada's way of opening northern land to settlement and industry. [[HT14|Treaty 8]] was first signed on June 21, 1899, at Lesser Slave Lake in what is now northern Alberta. Commissioners David Laird, J.A.J. McKenna and J.H. Ross negotiated it with Cree, [[fc-72|Denesuline (Chipewyan)]], [[fc-68|Dane-zaa (Beaver)]] and other peoples. It became the largest treaty in Canada by area, at roughly 841,000 km².{{cite:17}}

<!-- fold -->

[[HT14|Treaty 8]] reached Dene lands through adhesions, which are later signings by other groups. In July 1900 an Indian Affairs inspector, J.A. Macrae, took adhesions at Fort Resolution, a trading post on the south shore of [https://en.wikipedia.org/wiki/Great_Slave_Lake Great Slave Lake] near the mouth of the Slave River. The [[fc-70|Tłı̨chǫ (Dogrib)]], [[fc-71|Yellowknives]], Denesuline and Slavey ([[fc-69|Dehcho Dene]]) who gathered there signed.{{cite:17}} Macrae also took the adhesion of part of the [[fc-68|Dane-zaa]] at Fort St. John in northeastern BC, where 46 people signed on May 30, 1900.{{cite:17}} The Fort Nelson bands (mostly Dehcho Dene, with some [[fc-49|Tsek'ehne]], or Sekani) signed on August 15, 1910.{{cite:17}} Some bands inside the treaty boundary in BC never signed, including those of the Liard River, Fort Grahame and the Finlay River.{{cite:17}}

Canada showed little interest in a treaty north of the 60th parallel until oil came in at Norman Wells on August 25, 1920. Norman Wells sits on the [https://en.wikipedia.org/wiki/Mackenzie_River Mackenzie River] beside Fort Norman, now Tulita, where the Great Bear River joins the Mackenzie.{{cite:19}} Imperial Oil's strike made a treaty urgent. [[GP0010a|Treaty 11]] covered about 620,000 km² and an expected 3,400 people.{{cite:19}} Commissioner Henry Conroy travelled north in the summer of 1921 with Bishop Gabriel Breynat, who had worked in the Mackenzie region for years.{{cite:19}} Their stops were Fort Providence (where the Mackenzie River leaves Great Slave Lake), Fort Simpson, Fort Wrigley, Fort Norman, Fort Good Hope, Arctic Red River, Fort McPherson and Fort Rae (Behchokǫ̀), between June 27 and August 22. Fort Liard was missed.{{cite:19}}

At Fort Simpson, the mission diary records that the people had "no desire to accept the treaty" on July 8, yet by July 11 all had.{{cite:19}} Treaty 11 elders later gave testimony in the [https://en.wikipedia.org/wiki/Paulette_Caveat Paulette case]. They said the commissioner never mentioned land and described only protection and peace.{{cite:19}}

Further south, the [[fc-15|Tsuut'ina]] signed [[HT13|Treaty 7]] in 1877 (see the Tsuut'ina section below).{{cite:31}}

Finally, many people read these treaties as land surrenders. The government's text does say "cede, release, surrender and yield up".{{cite:18}} Dene Elders have consistently said they understood them as peace and sharing agreements.{{cite:17}}{{cite:19}}

### Northwest Territories

Four modern agreements now cover much of the NWT:

- The [[GP0013a|Gwich'in Comprehensive Land Claim Agreement]] was signed April 22, 1992, and took effect on December 22, 1992.{{cite:20}}
- The [[GP0014a|Sahtú Dene and Métis]] agreement was signed September 6, 1993, and took effect June 23, 1994. It gave title to 41,437 km² within a settlement area of about 280,000 km².{{cite:21}}
- The [[CL1601a|Tłı̨chǫ Land Claims and Self-Government Agreement]] was signed August 25, 2003, 82 years after Chief Monfwi signed Treaty 11 at Fort Rae. It took effect in 2005 and created a government that owns about 39,000 km² including subsurface resources.{{cite:22}}
- The [[SG1601a|Délı̨nę Final Self-Government Agreement]] took effect on September 1, 2016.{{cite:23}}

They differ in how they treat the older treaties. The Sahtú text includes a clause ceding aboriginal claims in exchange for the agreement's rights.{{cite:21}} In the Dehcho Process, the negotiating table launched under a 2001 framework agreement, the Dehcho First Nations say the new treaty will build on Treaties 8 and 11, which remain in effect and are celebrated every year.{{cite:24}} As of September 2024, the Dehcho Agreement-in-Principle was still a rolling draft with chapters unfinished.{{cite:24}}

### Yukon

The Yukon's path began in 1973, when Canada accepted the Council for Yukon Indians' claim, titled *Together Today for Our Children Tomorrow*, for negotiation. After about two decades, the [https://en.wikipedia.org/wiki/Umbrella_Final_Agreement Umbrella Final Agreement (UFA)] was signed on May 29, 1993, by Canada, the Yukon and the Council.{{cite:25}} The UFA is a framework and creates no rights by itself. Each of the 14 Yukon First Nations negotiates its own final agreement, which must include all UFA provisions and gets constitutional protection under section 35 of the *Constitution Act, 1982*.{{cite:25}} The UFA also sets territory-wide rules for land and resource management, water, fish and wildlife, compensation and royalty sharing.{{cite:25}}

The first four final agreements were signed the same day: [[YT02|Champagne and Aishihik]], [[GP0029a|Nacho Nyak Dun]], [[YT10|Teslin Tlingit]] and [[YT14|Vuntut Gwitchin]].{{cite:25}} By 2005, eleven First Nations had final agreements, and many also have self-government agreements.{{cite:25}} The Dene nations covered by these include [[fc-63|Northern]] and [[fc-64|Southern Tutchone]], [[fc-62|Tagish]], Hän ([[fc-60|Tr'ondëk Hwëch'in]]) and Gwich'in (Vuntut).{{cite:51}} The [[fc-65|Kaska]] (Ross River Dena Council and Liard First Nation) and the [[fc-61|White River First Nation]] (Upper Tanana) have not settled and remain bands under the *Indian Act*.{{cite:25}}{{cite:26}}

### Boreal Cascadia (unceded)

With minor exceptions, treaties were not made in BC, so Dene nations here hold unresolved claims.{{cite:28}} The BC Treaty Commission was created in 1993 to oversee a six-stage negotiating process, but several Dene nations have taken other routes.{{cite:27}} Among those in the process, the [[fc-65|Kaska Dena Council]] (Kwadacha, Daylu Dena Council and Dease River) and [[fc-49|Tsay Keh Dene]] are at stage 4, and Yekooche is at stage 5, as of the Commission's 2022 report.{{cite:27}} The Carrier Sekani Tribal Council left the treaty process and signed the *Pathway Forward* agreements with BC in 2017 and 2019. A $200 million reconciliation agreement followed in 2020.{{cite:27}} The [[fc-41|Tsilhqot'in]] are not in the process at all.{{cite:27}}

The courts have shaped this ground. In 1984 the [[fc-53|Gitxsan]] and [[fc-46|Wet'suwet'en]] hereditary chiefs filed [https://en.wikipedia.org/wiki/Delgamuukw_v_British_Columbia *Delgamuukw*], claiming 58,000 km² in northwestern BC. In 1997 the Supreme Court of Canada ruled that Aboriginal title is a right to the land itself, protected by section 35, and was not extinguished when BC joined Confederation.{{cite:28}} To prove it, a nation must show occupation before the Crown asserted sovereignty. That occupation must have continued and been exclusive. The Court also ruled that oral histories count as evidence on equal footing with documents.{{cite:28}} It ordered a new trial, which has never been held. This joint Gitxsan and Wet'suwet'en case clarified the third path to title, alongside historic and modern treaties.{{cite:28}} In 2014 the Tsilhqot'in won the [https://en.wikipedia.org/wiki/Tsilhqot%27in_Nation_v_British_Columbia first declaration of Aboriginal title] in Canadian history, after a 339-day trial that began with a 1983 logging licence. It covers about 1,700 km² of a claim area of about 4,400 km².{{cite:28}}

### Alaska

No treaties cover the Dene countries of Alaska, such as Ahtna, Dena'ina, Koyukon (*Doogh Hit'an*) and Gwich'in. In 1971 the U.S. Congress passed the [https://en.wikipedia.org/wiki/Alaska_Native_Claims_Settlement_Act Alaska Native Claims Settlement Act (ANCSA)], which extinguished all aboriginal title and claims based on use and occupancy, including aboriginal hunting and fishing rights.{{cite:29}} In return, Alaska Natives received 44 million acres and about $962.5 million, delivered through twelve regional corporations (a thirteenth for non-residents) and more than 200 village corporations.{{cite:29}} Doyon, Limited, the Interior regional corporation, is the largest private landholder in Alaska, with about 12 million acres.{{cite:29}} A corporation, not a government or tribe, holds the land. In 1998 the U.S. Supreme Court ruled in the [https://en.wikipedia.org/wiki/Alaska_v._Native_Village_of_Venetie_Tribal_Government Venetie case] that the 1.8-million-acre former reserve of the Neets'aii Gwich'in, which the community had chosen to keep in place of cash and land, is not "Indian country". Tribal governments there are, in the Court's phrase, "sovereigns without territorial reach".{{cite:30}}

ANCSA enrolled only Natives born before December 18, 1971, though Doyon now issues shares to descendants.{{cite:29}} Tanana Chiefs Conference, a consortium serving 42 Interior villages, has described fighting repeated infringements on tribal jurisdiction. A Gwich'in educator notes that young people now answer "what tribe are you from?" by naming their corporation.{{cite:29}}

### Tsuut'ina

The [[fc-15|Tsuut'ina Nation]] lives far south of the rest of Denendeh, beside Calgary on the northern Plains. It is a Dene nation that moved south long ago, and it speaks an Athabaskan language.{{cite:31}} The Tsuut'ina have long been allied with the Blackfoot (Siksika, Kainai, Piikani). Parks Canada counts them as the fifth nation of the [[fc-14|Blackfoot Confederacy]], though the Blackfoot core is three nations.{{cite:31}} Tsuut'ina leaders signed [[HT13|Treaty 7]] at Blackfoot Crossing on September 22, 1877, with the Blackfoot, Kainai, Piikani and Stoney Nakoda.{{cite:31}} Canada's text speaks of surrender, while the Nation calls it a Peace and Friendship Treaty under which it never relinquished any inherent right.{{cite:31}}

Why it matters: Tsuut'ina is the only Dene-speaking group in Treaty 7, and its answer to the 1985 *Indian Act* amendments ([https://en.wikipedia.org/wiki/Indian_Act#Bill_C-31 Bill C-31]) was to write its own law. C-31 restored status to women who lost it by marrying non-status men and abolished enfranchisement. It also separated Indian status from band membership, so Ottawa kept control of status while bands could take over membership.{{cite:32}} Tsuut'ina was one of two reserves to decline that adaptation and adopt its own Citizenship Code.{{cite:31}} That makes it a leading Dene example of a nation deciding for itself who belongs.`,
      },
      {
        id: 'governance',
        kind: 'standard',
        title: 'Governance',
        body: `Dene law is old, but it has no code. Rather than being written down like the Civil Code or the Common Law, it runs through stories and Elders. It is understood to have been set by the Great Lawmakers, Yamǫ́rıa and Yamǫǫ̀zha. Its foundations are equality, sharing, reciprocity and interdependence with human and nonhuman life.{{cite:15}} Dene law does not separate people from ravens, caribou, trees, lakes or mountains. Travellers pay for passage by gifting waterways and landforms.{{cite:15}}

Every nation names it differently. The Tłı̨chǫ call it *Dǫ Nàowoòdeè*, the Kaska call it *Dena Á'Nezen*, and the Dene Zhatıé (South Slavey) call their laws and stories *Mek'ı̨́ı̨́ Dene Ts'elı̨* and *Megǫndıé*.{{cite:15}} In 1975 the [https://en.wikipedia.org/wiki/Dene_Declaration Dene Declaration] framed one aim as re-establishing control of the "independent Dene confederacy", a reminder that these laws once governed whole nations.{{cite:16}}

<!-- fold -->

Indeed, Dene law still clashes with colonial laws, such as territorial wildlife rules. As an example, when a territorial directive tells hunters to take only male caribou, colonial law sees stewardship of the herd. Dene law sees the killing of all the men of a community, with their knowledge and leadership lost. Losing the herd's Elders risks the collapse of the herd's own structures of knowledge, and the practice also runs against Dene legal principles. In Dene law, animals give themselves to hunters, and hunters owe them respect and gratitude.{{cite:15}}

Traditionally, governance rested on extended-family hunting bands, seasonal gatherings and consensus leadership guided by this law. Today it is carried across overlapping layers:

- Indian Act band councils in each Dene community. The Dene Nation covers 27 communities in the NWT.{{cite:2}}
- Regional and political organizations: the Dene Nation, the Gwich'in Tribal Council, Dehcho First Nations and the Council of Yukon First Nations.{{cite:1}}{{cite:20}}{{cite:24}}
- Self-governments such as the [[fc-70#country-sec-governance|Tłı̨chǫ Government]], which can pass laws that courts must take notice of, and Délı̨nę.{{cite:22}}{{cite:23}}
- Hereditary house systems, such as the [[fc-46|Wet'suwet'en]], where Canada and BC recognized in 2020 that rights and title are held by the houses.{{cite:15}}
- The NWT's territorial consensus government, which sits over all of this.{{cite:5}}

Further south, the Navajo Nation's government draws on Diné bi beehaz'áanii (Navajo law) in all its branches, and the Apache peoples organize as separate tribes.{{cite:31}}`,
      },
      {
        id: 'history',
        kind: 'standard',
        title: 'History',
        body: `Yamǫ́rıa (Dehcho and Sahtú) and Yamǫǫ̀zha (Tłı̨chǫ and Yellowknives) are the culture heroes and lawgivers of the Dene. Yamǫ́rıa's name is translated as "The One Who Travels", and Yamǫǫ̀zha is glossed as "Walks Around the World".{{cite:13}} Every Dene language has its own name for the figure: *Atachuukaii* for the Gwich'in, *Zhamba Deja* for the South Slavey and *Hachoghe* for the Chipewyan.{{cite:13}} Some tellings, including George Blondin's, make them two brothers, while others treat them as one figure under different names.{{cite:13}} One Tłı̨chǫ telling gives Yamǫǫ̀zha a brother, Sazea ("Little Bear"), who went to the Arctic coast.{{cite:13}}

In the stories they travelled Denendeh, putting everything in its rightful place and separating animals from people. They killed the giant beavers and other monsters that preyed on the Dene, and set the laws that people and animals still follow.{{cite:13}} Their journeys left a map on the land.{{cite:13}}

<!-- fold -->

Culture heroes appear in many traditions, as figures credited with bringing law, fire or other foundations of civilization.{{cite:14}} [https://en.wikipedia.org/wiki/Romulus_and_Remus Romulus and Remus] were twin brothers whose story ends with the founding of Rome, after Romulus killed Remus.{{cite:14}} [https://en.wikipedia.org/wiki/Odin Odin] hung himself on the world tree to win the runes.{{cite:14}} [https://en.wikipedia.org/wiki/Nanabozho Nanabozho], the Ojibwe trickster and culture hero, protects and creates life and also breaks the rules.{{cite:14}} [https://en.wikipedia.org/wiki/Fionn_mac_Cumhaill Finn McCool] leads Ireland's warrior band, the Fianna.{{cite:14}} Yamǫ́rıa and Yamǫǫ̀zha belong in that company as the lawmakers of a nation that still follows laws they are said to have set.

Before contact, at least seven northern Dene groups held the north (with their older names in parentheses): the [[fc-72|Denesuline (Chipewyan)]], [[fc-70|Tłı̨chǫ (Dogrib)]], [[fc-71|T'atsąot'ınę (Yellowknives, "Copper people")]], [[fc-69|Dehcho Dene (Slavey)]], [[fc-74|Sahtúot'ı̨nę (Bear Lake people)]], K'áshogot'ı̨nę (Hare) and [[fc-77|Dinjii Zhuh (Gwich'in)]].{{cite:50}}

### The fur trade, 1715 to 1830

King Charles II granted the Hudson's Bay Company (HBC) the Hudson Bay watershed in 1670, and that charter covered only land draining into the bay. The company reached the Dene lands of the Mackenzie basin by licence in 1821, when it absorbed the North West Company.{{cite:33}} [https://en.wikipedia.org/wiki/Thanadelthur Thanadelthur], a Denesuline woman captured by the Cree in 1713, guided HBC servant William Stuart and about 150 Cree in 1715 to find her people. She talked the Denesuline into returning with her, and the peace was sealed. They reached York Factory on May 7, 1716, and the HBC built Churchill in 1717.{{cite:35}} That peace did not hold in the west. A separate truce in the Athabasca and Slave river country came around 1760.{{cite:36}}

The Coppermine River, which flows north into the Arctic Ocean, is where [https://en.wikipedia.org/wiki/Samuel_Hearne Samuel Hearne] reached the sea in 1771 with the Denesuline leader [https://en.wikipedia.org/wiki/Matonabbee Matonabbee]. His journal records Matonabbee's Dene party attacking a group of Inuit camped there.{{cite:37}} A smallpox epidemic in 1781 devastated the Denesuline Nation. Hearne estimated as many as nine in ten died, though later reassessments put the regional toll far lower.{{cite:39}}

The Yellowknives and Tłı̨chǫ, both Dene and neighbours north of Great Slave Lake, were enemies for roughly fifty years from the 1770s. The Tłı̨chǫ killed 34 Yellowknives in 1823. Their chief [https://en.wikipedia.org/wiki/Edzo Edzo] made peace with the Yellowknives leader [https://en.wikipedia.org/wiki/Akaitcho Akaitcho] in the 1820s, and the two nations sealed it with a two-day dance and agreed that their peoples should intermarry.{{cite:38}}

### Missions

Catholic Oblate missionaries reached the Mackenzie in 1852 and set up St. Joseph's Mission at Fort Resolution. Father Henri Grollier founded missions at Fort Rae, Fort Providence, Fort Simpson, Fort Norman, Fort Good Hope and Fort McPherson between 1858 and 1860.{{cite:40}} Anglican missionaries arrived the same year, and the two churches matched each other post by post. Oblate priests even rebaptized Dene already baptized by the Anglicans.{{cite:40}} By the 1890s most people in the Athabasca-Mackenzie region were at least nominally Catholic, while the Yukon was largely Anglican.{{cite:40}} The missions became the base for residential schools, such as the Grey Nuns' school at Fort Providence.{{cite:40}}

### When Denendeh stopped being its own country

Canada dates its authority from 1870, when it bought Rupert's Land and the North-Western Territory from the HBC through the Deed of Surrender. The deal took effect July 15, 1870, with £300,000 paid to the company.{{cite:34}} Then came Treaties 8 and 11, described above. The Dene did not read these as surrenders, and Dene Elders testified that they never gave up the land.{{cite:17}}{{cite:19}} The Yukon, Alaska and BC Dene never signed numbered treaties at all.

### Residential schools

Sacred Heart Mission School at Fort Providence opened in 1867 and ran until 1960. It was the first residential school in the NWT.{{cite:41}} Attendance was compulsory for First Nations children, and in 1913 police were called when a mother took her daughter from the Fort Resolution school.{{cite:41}} Children were forcibly removed from their families and sent to schools that were often hundreds of kilometres away.{{cite:41}}

"Hostels" were the large boarding residences attached to the new federal day schools of the 1950s and 1960s. Grollier Hall (Catholic) and Stringer Hall (Anglican) at Inuvik opened in 1959. Staff at Grollier Hall were later convicted of abuse, and the hall closed in 1996.{{cite:41}} In the Yukon, the Anglican Chooutla school at Carcross, in the southern Yukon, ran from 1911 to 1969.{{cite:42}} Dakelh and Sekani children went to Lejac at Fraser Lake in BC, from 1922 to 1976.{{cite:42}} In 2022 the Dene Nation proposed investigating 15 school locations in the NWT for unmarked graves.{{cite:43}}

### 1969: the White Paper

On June 25, 1969, Prime Minister Pierre Trudeau's government and Indian Affairs Minister Jean Chrétien proposed abolishing Indian status, repealing the *Indian Act* and treating Indigenous people as ordinary citizens.{{cite:44}} Across Canada the response was outrage. [https://en.wikipedia.org/wiki/Harold_Cardinal Harold Cardinal] of the Indian Association of Alberta called it "a thinly disguised programme of extermination through assimilation".{{cite:44}} His group's 1970 reply, [https://en.wikipedia.org/wiki/Citizens_Plus *Citizens Plus*], known as the Red Paper, demanded that treaties be honoured. The government withdrew the policy in March 1971.{{cite:44}}

In Denendeh the shock was personal. In 1969, sixteen Dene chiefs at Fort Smith were told that Indian Affairs would close its NWT branch and hand responsibility to the new territorial government. They formed a temporary council of their own, and on October 3, 1969, became the Indian Brotherhood of the Northwest Territories.{{cite:45}} The Brotherhood lobbied successfully for Indian Affairs to return. Dene leaders argue that the [https://en.wikipedia.org/wiki/1969_White_Paper White Paper] was nonetheless carried out in the NWT, because federal funding for treaty people was routed through the territorial administration.{{cite:45}}

### The 1970s

In 1973, Chief François Paulette and other chiefs filed a caveat in Yellowknife. A caveat is a notice of prior interest in land, and theirs asserted Dene title to lands covered by Treaties 8 and 11.{{cite:46}} Canada argued that the treaties had extinguished Dene title. Justice William Morrow took his court to the communities, heard elders say the treaties were peace agreements, and ruled that the chiefs had shown enough of a claim to file.{{cite:46}} The Supreme Court of Canada overturned the order in 1977 on a technicality, since the Land Titles Act did not allow a caveat on Crown land with no title issued. It did not overturn Morrow's findings on Aboriginal rights.{{cite:46}}

The federal government then appointed [https://en.wikipedia.org/wiki/Mackenzie_Valley_Pipeline_Inquiry Justice Thomas Berger] to examine the pipeline. His inquiry (1974 to 1977) heard from Dene, Métis and Inuvialuit in more than 30 communities, and his report of May 9, 1977, recommended delaying the pipeline for ten years so land claims could be settled first.{{cite:47}} At Fort Good Hope, 25-year-old chief Frank T'Seleie called the pipeline company's president a "20th Century General Custer".{{cite:47}}

On July 19, 1975, more than 300 delegates from all Denendeh communities met at Fort Simpson. The meeting was the Second Joint General Assembly of the Indian Brotherhood and the Métis Association. It passed the [https://en.wikipedia.org/wiki/Dene_Declaration Dene Declaration], which asserts "the right to be regarded by ourselves and the world as a nation". It called for independence and self-determination within Canada.{{cite:16}} The Brotherhood became the Dene Nation in 1978.{{cite:48}} A joint Dene and Métis claim negotiated from 1981 was never ratified, and Canada and regional groups turned to regional claims, producing the Gwich'in (1992), Sahtú (1993) and Tłı̨chǫ (2003) agreements.{{cite:49}}`,
      },
      {
        id: 'culture',
        kind: 'standard',
        title: 'Culture',
        body: `Across Denendeh, Na-Dené (Athabaskan) languages carry shared kinship terms, place-naming traditions, and oral legal philosophies even across thousands of kilometres of boreal forest, tundra, and mountain passes. Languages spoken across the Dene countries include *Dëne Sųłıné*, *Dene Zhatıé*, *Dene Kǝdǝ́*, *Tłı̨chǫ Yatıì*, *Gwich'in*, *Dane-zaa*, *Kaska*, *Tāłtān*, *Dākeł*, *Tŝilhqot'in*, *Witsuwit'en*, and *Tsuut'ina*.{{cite:6}}{{cite:50}}

Cultural continuity rests on seasonal harvests, hand games, drum songs, caribou and salmon stewardship, and stories of the culture heroes Yamǫ́rıa and Yamǫǫ̀zha whose travels inscribed Dene ethics onto the landscape itself.{{cite:13}}{{cite:15}}`,
      },
      {
        id: 'geography',
        kind: 'standard',
        title: 'Geography',
        body: `Denendeh is a country of big lands and big waters. The 27 Denendeh polygons in this atlas cover roughly 2.64 million km² (calculated from the atlas data), about the size of Argentina. About 1.93 million km² of that lies in Canada, close to a fifth of the country. Adding the edge territories of [[fc-15|Tsuut'ina]], [[fc-41|Tsilhqot'in]], [[fc-47|Dakelh]], [[fc-46|Wet'suwet'en]] and Nedut'en brings the widest reading to about 2.79 million km², of which about 2.08 million lies in Canada.{{cite:7}} The five NWT regions alone cover about 1.35 million km², almost exactly the area of the territory.{{cite:7}}

Dene say the land was shaped by a traveller. Stories of the hero Yamǫ́rıa (or Yamǫǫ̀zha) explain much of the country's landscape, from a beaver lodge island at Whatì to the three beaver pelts stretched on Bear Rock at Tulita.{{cite:13}} Researchers note that almost every Yamoria or Yamozha tale takes place at a place important to the Dene. They describe the stories as signs that help travellers navigate the land.{{cite:13}}

<!-- fold -->

[https://en.wikipedia.org/wiki/Great_Bear_Lake *Great Bear Lake (Sahtú)*] covers 31,328 km². It is the largest lake entirely within Canada, the eighth largest in the world and the fourth largest in North America.{{cite:8}} Its Dene name, *Sahtú*, means "bear water", and the [[fc-74|Sahtú]] people are named after it.{{cite:8}} Délı̨nę Got'ı̨nę describe the lake as *Sahtu K'aowé*, "the Lake is the Boss".{{cite:9}} It is part of the Yamoria legends.{{cite:8}}

[https://en.wikipedia.org/wiki/Great_Slave_Lake *Great Slave Lake*] covers about 27,200 km², making it the tenth largest lake in the world. At 614 m it is the deepest lake in North America.{{cite:10}} Its Indigenous names include *Tıdeè* (Tłı̨chǫ), *Tinde'e* (Yellowknives), *Tu Nedhé* (Denesuline) and *Tucho* (Dehcho Dene), and in several of these languages the name simply means "big lake" or "big water".{{cite:10}} The English name comes from "Slavey", an exonym applied to Dene people west of the lake that traders took from Cree usage.{{cite:10}} Dene have proposed *Tu Nedhé* and *Tucho* as replacement names.{{cite:10}}

[https://en.wikipedia.org/wiki/Mackenzie_River *The Dehcho (Mackenzie River)*] is the largest river flowing into the Arctic from North America. Its main stem is 1,738 km long, and with its tributaries it reaches 4,241 km. Its basin of about 1.8 million km² drains a fifth of Canada, and it supplies roughly 11% of the freshwater entering the Arctic Ocean.{{cite:11}} Its Gwich'in name is *Nagwichoonjik*, and Dene fish camps still line it.{{cite:11}} In summer, tug-pushed barge trains of up to fifteen vessels carry goods from the rail hub at Hay River to Tuktoyaktuk. In winter, thick ice becomes a road to communities such as Fort Good Hope, Norman Wells and Tulita.{{cite:11}} The HBC's SS *Distributor* made trips from 1920 until the late 1940s carrying goods, personnel and children bound for northern residential schools. Dene broke trail and guided survey crews for the wartime Canol project.{{cite:11}}

[https://en.wikipedia.org/wiki/Yukon_River *The Yukon River*] is 3,185 km long, of which 1,149 km lie in Canada, and it runs through the territories of the [[fc-60|Tr'ondëk Hwëch'in]], [[fc-63|Tutchone]], [[fc-62|Tagish]] and [[fc-58|Tlingit]] before crossing Alaska.{{cite:12}} Its name comes from the Gwich'in word for "great river", and Dene nations call it by their own names, such as *Chu Kon'dëk* (Hän) and *Tagé Cho* (Northern Tutchone).{{cite:12}} It carries one of the longest salmon runs in the world.{{cite:12}} Yukon First Nations have fished and travelled it for countless generations.{{cite:12}} During the Klondike era more than 250 sternwheelers worked the system, and Tr'ondëk Hwëch'in and other First Nations people worked as deckhands, longshoremen and woodcutters.{{cite:12}} The Athapaskan hero Tachokaii ("the Traveller") is said to have made the river and time itself.{{cite:12}}`,
      },
    ],
    sectionOrder: ['treaties', 'governance', 'history', 'culture', 'geography'],
    citations: DENENDEH_CITATIONS_SEED,
    news: [],
    updatedAt: now,
    versionNumber: 1,
  };
}

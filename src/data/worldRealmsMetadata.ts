export interface GlyphBreakdownItem {
  imageUrl: string;
  label: string;
  sublabel?: string;
  url?: string;
  width?: number;
  height?: number;
}

export interface WordNotePart {
  text: string;
  url?: string;
  inlineGlyphLayout?: 'kemet';
}

export interface PronunciationRow {
  language: string;
  /** Optional romanization/script system shown on hover (e.g. Pinyin, Jyutping, POJ) */
  system?: string;
  first: string;
  second: string;
}

export interface SyllableBreakdownItem {
  glyph: string;
  label: string;
  meaning?: string;
  parts: { glyph: string; label: string }[];
}

export interface MapGlyphLayoutCell {
  glyph: string;
  /** 1-based grid coordinates, in logical reading order. */
  row: number;
  column: number;
  rowSpan?: number;
  fontScale?: number;
  alignSelf?: 'start' | 'center' | 'end';
  fontWeight?: number;
  strokeWidthEm?: number;
}

export interface MapGlyphGroup {
  label: string;
  cells: MapGlyphLayoutCell[];
  offsetYEm?: number;
}

export interface RealmNativeAnchor {
  text: string;
  script: string;
  transliteration: string;
  lon: number;
  lat: number;
  /** Optional grouped glyph clusters for scripts that need precise stacked layouts. */
  glyphGroups?: MapGlyphGroup[];
  /** Proper vertical layout mode per script family */
  verticalKind?: 'mongolian' | 'phagspa' | 'ogham' | 'cjk-vertical' | 'old-uyghur';
  /** Optional explicit reading direction override */
  direction?: 'ltr' | 'rtl' | 'ttb';
  /** Optional font class override */
  fontClass?: string;
  /** Optional script name shown only in the map hover tooltip */
  tooltipScriptName?: string;
  /** Optional horizontal screen-space offset while keeping the geographic anchor fixed */
  labelOffsetX?: number;
  /** Optional vertical screen-space offset while keeping the geographic anchor fixed */
  labelOffsetY?: number;
  /** Optional short etymology nugget for this specific word/form */
  wordNote?: string;
  /** Optional rich word note with inline links */
  wordNoteParts?: WordNotePart[];
  /** Optional short history note for this specific script */
  scriptHistory?: string;
  /** Optional explicit glyph-by-glyph breakdown (e.g. "С : S | и : i") */
  breakdown?: string;
  /** Optional visual glyph-by-glyph breakdown items (e.g. split Maya / Hand Talk / Ńdébé / Ditema signs) */
  breakdownItems?: GlyphBreakdownItem[];
  /** Optional short caption shown below visual breakdown items */
  breakdownNote?: string;
  /** Optional line-break chunks for vertical display inside the explainer popup (e.g. ['とう', 'しゅう']) */
  breakParts?: string[];
  /** Optional transparent monochrome mask image path for pictorial scripts (e.g. Maya, Hand Talk, Ńdébé, Ditema) */
  imageUrl?: string;
  /** Optional custom rendered height in px for image glyph on map */
  imageHeight?: number;
  /** Optional custom rendered height in px for image glyph inside popup card header */
  popupImageHeight?: number;
  /** Optional width/height ratio for image glyph on map and popup */
  imageAspect?: number;
  /** Optional inline monochrome mask image displayed under the word etymology note */
  noteImageUrl?: string;
  noteImageAspect?: number;
  noteImageHeight?: number;
  noteImageLabel?: string;
  /** Optional aligned 2-column pronunciation rows for Hanzi / logographic scripts */
  pronunciationRows?: PronunciationRow[];
  /** Optional syllable-to-jamo/radical breakdown for composite scripts like Hangul */
  syllableBreakdown?: SyllableBreakdownItem[];
  /** Optional minimum effective zoom required before displaying this anchor on the map */
  minZoom?: number;
}

export interface RealmSubtitlePart {
  text: string;
  fontClass?: string;
  italic?: boolean;
}

export interface RealmLabelMeta {
  id: string;
  basicName: string;
  /** Name displayed when the Simplified toggle is enabled */
  simplifiedName: string;
  /** Optional multi-line display when Simplified is active (e.g. Turtle / Island) */
  simplifiedLines?: string[];
  hanzi: string;
  englishNames: string[];
  /** Hide subtitle when Simplified mode is active */
  hideSubtitleInSimplified?: boolean;
  /** Optional label placed to the left of the subtitle (e.g. Australia left of Dreamingsia) */
  leftSubtitle?: string;
  /** Render englishNames stacked vertically instead of dot-separated */
  stackEnglishNames?: boolean;
  /** Optional rich subtitle parts for mixed scripts/fonts (e.g. Dōngzhōu) */
  subtitleParts?: RealmSubtitlePart[];
  /** Primary display center [lon, lat] for the bold Realm title */
  center: [number, number];
  /** Optional center [lon, lat] override for the flat Equal Earth atlas view */
  atlasCenter?: [number, number];
  /** Optional custom uppercase display casing override (e.g., oMZANSI, EVROPA) */
  displayLabel?: string;
  /** Geolocalized native scripts placed where each script is written */
  nativeAnchors: RealmNativeAnchor[];
  /** Concise synthesized etymology breakdown for the info card */
  etymology: string;
  /** Explanation of the hanzi character choice */
  hanziNote: string;
}

export interface MacroRealmLabelMeta {
  id: string;
  hanzi: string;
  title: string;
  subtitle?: string;
  simplifiedTitle?: string;
  simplifiedSubtitle?: string;
  lines: string[];
  center: [number, number];
  realmIds: string[];
  description: string;
  /** Optional explanation of the hanzi character choice */
  hanziNote?: string;
}

export const MACRO_REALM_LABELS: MacroRealmLabelMeta[] = [
  {
    id: 'macro-americas',
    hanzi: '美洲',
    title: 'Abya Yala',
    subtitle: 'Americas',
    simplifiedTitle: 'Americas',
    simplifiedSubtitle: 'Abya Yala',
    lines: ['Abya Yala', 'Americas'],
    center: [-84.5, 8.6],
    realmIds: ['realm-16', 'realm-17', 'realm-18'],
    description:
      'Umbrella label uniting Ayotlān (North America), Caribbea (La Taína), and Pachasy (South America). Abya Yala ("land in its full maturity") comes from the [Guna](https://en.wikipedia.org/wiki/Guna_language) language of Panama and Colombia and is widely used by Indigenous peoples across the hemisphere to refer to the Americas.',
    hanziNote:
      '美洲 (*Měizhōu*, "America / Beautiful Continent"): the standard term currently used in Chinese to mean the Americas, derived from *Yàměilìjiā* (亞美利加, a phonetic rendering of "America" via 美 *měi*, "beautiful").',
  },
  {
    id: 'macro-asia',
    hanzi: '亞洲',
    title: 'Asia',
    lines: ['Asia'],
    center: [91.5, 52.0],
    realmIds: ['realm-6', 'realm-8', 'realm-9', 'realm-10', 'realm-11', 'realm-12', 'realm-13'],
    description:
      'Traditional macro-continental umbrella spanning the eastern realms of the World Island—from the Merkaz (Markasia) and Türstan through Siberia, Dōngzhōu, Dvīpak, Suvana, and Pulantara. The name traces to [Ancient Greek](https://en.wikipedia.org/wiki/Ancient_Greek) Ἀσία (*Asía*), originally applied to western Anatolia before expanding eastward. Etymologically, it is from [Mycenaean Greek](https://en.wikipedia.org/wiki/Mycenaean_Greek) 𐀀𐀯𐀹𐀊 (*a-si-wi-ja* /aswijaː/), in turn probably from [Hittite](https://en.wikipedia.org/wiki/Hittite_language) 𒀸𒋗𒉿 (*aš-šu-wa* /Aššuwa/, “northwest Anatolia”) of uncertain origin.',
    hanziNote:
      '亞洲 (*Yàzhōu*, "Asia Continent"): the standard Chinese name for Asia. The character 亞 (*yà*, literally "second," "subordinate," or "next to" on its own) is used purely for sound, abbreviating *Yàxìyà* (亞細亞)—the early modern Chinese phonetic transliteration of "Asia" popularized by Matteo Ricci’s 1602 world map *Kunyu Wanguo Quantu*—and paired with 洲 (*zhōu*, originally depicting a river sandbar or islet, extended to mean "continent / realm").',
  },
  {
    id: 'macro-africa',
    hanzi: '非洲',
    title: 'Africa',
    subtitle: 'Alkebulan',
    lines: ['Africa', 'Alkebulan'],
    center: [24.0, 7.8],
    realmIds: ['realm-0', 'realm-1', 'realm-2', 'realm-3', 'realm-4', 'realm-5'],
    description:
      'Macro-continental umbrella spanning Tinariwen, Farafina, Bênzere, oMzansi, Umashariki, and Nosy Bahari. Pairs Roman-era Africa (originally the province around Carthage/Tunisia) with Alkebulan, a modern pan-African revival name popularized as "mother of mankind."',
    hanziNote:
      '非洲 (*Fēizhōu*, "Africa Continent"): the standard Chinese name for Africa. The character 非 (*fēi*, literally "not," "non-," or "wrong" on its own) is used purely for sound, abbreviating *Āfēilìjiā* (阿非利加)—the early modern Chinese phonetic transliteration of "Africa" popularized by Matteo Ricci’s 1602 world map *Kunyu Wanguo Quantu*—and paired with 洲 (*zhōu*, originally depicting a river sandbar or islet, extended to mean "continent / realm").',
  },
  {
    id: 'macro-world-island',
    hanzi: '大洲',
    title: 'World Island',
    subtitle: 'Afroeurasia',
    lines: ['World Island', 'Afroeurasia'],
    center: [64.5, 22.5],
    realmIds: [
      'realm-0',
      'realm-1',
      'realm-2',
      'realm-3',
      'realm-4',
      'realm-5',
      'realm-6',
      'realm-7',
      'realm-8',
      'realm-9',
      'realm-10',
      'realm-11',
      'realm-12',
      'realm-13',
    ],
    description:
      'Umbrella label uniting the contiguous continental landmass of Afroeurasia—the Old World equivalent of the "Americas"—spanning Africa, Europe, and Asia from Tinariwen and Farafina through the Mediterranean, Merkaz, and Siberia to Dōngzhōu, Dvīpak, Suvana, and Pulantara. Also known as Megagaea, the Heartland, and the Ecumene.',
    hanziNote:
      '大洲 (*Dàzhōu*, "Great Continent / Great Realm"): pairs 大 (*dà*, "great / vast") with 洲 (*zhōu*, "continent / realm"), reflecting Afroeurasia’s status as Earth’s largest contiguous landmass.',
  },
];

/** Concise script-history lookup keyed by script label for click-to-read script popups */
export const SCRIPT_HISTORY_NOTES: Record<string, string> = {
  Tifinagh:
    'Descended from the ancient [Libyco-Berber alphabet](https://en.wikipedia.org/wiki/Libyco-Berber_script) attested across [North Africa](https://en.wikipedia.org/wiki/North_Africa) from the 1st millennium BCE; preserved by the [Tuareg](https://en.wikipedia.org/wiki/Tuareg_people) and revived as Neo-Tifinagh for [Tamazight](https://en.wikipedia.org/wiki/Berber_languages).',
  Arabic:
    'An abjad evolved from [Nabataean Aramaic](https://en.wikipedia.org/wiki/Nabataean_alphabet) in the 4th–6th centuries CE. Spread across Afro-Eurasia with Islam and adapted for dozens of non-[Semitic](https://en.wikipedia.org/wiki/Semitic_languages) languages.',
  'Ajami (Arabic)':
    '[Arabic script](https://en.wikipedia.org/wiki/Arabic_script) adapted with extra diacritics to write West African languages such as [Hausa](https://en.wikipedia.org/wiki/Hausa_language), [Fulfulde](https://en.wikipedia.org/wiki/Fula_language), [Manding](https://en.wikipedia.org/wiki/Manding_languages), and [Wolof](https://en.wikipedia.org/wiki/Wolof_language) since the medieval [trans-Saharan trade](https://en.wikipedia.org/wiki/Trans-Saharan_trade) era.',
  'Urdu / Arabic':
    'Perso-Arabic abjad written in flowing [Nastaʿlīq](https://en.wikipedia.org/wiki/Nastaliq) tradition in [South Asia](https://en.wikipedia.org/wiki/South_Asia), enriched with extra letters for retroflex and aspirated sounds.',
  'Uyghur Arabic':
    'Modernized Arabic-derived alphabet for [Uyghur](https://en.wikipedia.org/wiki/Uyghur_language) that marks all vowels explicitly, replacing the earlier [Old Uyghur](https://en.wikipedia.org/wiki/Old_Uyghur_alphabet) vertical script in [Xinjiang](https://en.wikipedia.org/wiki/Xinjiang).',
  'Arabic/Persian':
    'The Arabic abjad extended with [Persian](https://en.wikipedia.org/wiki/Persian_language) letters (p, č, ž, g), long a literary prestige script across [Iran](https://en.wikipedia.org/wiki/Iran), [Central Asia](https://en.wikipedia.org/wiki/Central_Asia), and [South Asia](https://en.wikipedia.org/wiki/South_Asia).',
  'Jawi (Arabic)':
    'Arabic-based script adapted for [Malay](https://en.wikipedia.org/wiki/Malay_language) from the 14th century onward, adding extra consonant letters to record maritime Southeast Asian literature and treaties.',
  'Jawi (Malay)':
    'Arabic-based script adapted for [Malay](https://en.wikipedia.org/wiki/Malay_language) from the 14th century onward, adding extra consonant letters to record maritime Southeast Asian literature and treaties.',
  'Sorabe / Arabic':
    '[Malagasy](https://en.wikipedia.org/wiki/Malagasy_language) adapted into Arabic script from around the 15th century by [Antemoro](https://en.wikipedia.org/wiki/Antemoro_people) scribes in southeastern [Madagascar](https://en.wikipedia.org/wiki/Madagascar) for genealogies, astrology, and royal records.',
  Coptic:
    'The final stage of the written [Egyptian language](https://en.wikipedia.org/wiki/Egyptian_language), pairing the [Greek alphabet](https://en.wikipedia.org/wiki/Greek_alphabet) with extra [Demotic](https://en.wikipedia.org/wiki/Demotic_(Egyptian)) signs (from the 1st–3rd centuries CE) and still used liturgically.',
  'Egyptian Hieroglyphs':
    'The monumental writing system of ancient [Egypt](https://en.wikipedia.org/wiki/Egyptian_hieroglyphs), used for religious, royal, and administrative texts for over three millennia.',
  'Meroitic Cursive':
    'An indigenous alphasyllabary of the [Kingdom of Kush](https://en.wikipedia.org/wiki/Kingdom_of_Kush) ([Nubia](https://en.wikipedia.org/wiki/Nubia), ~3rd century BCE–4th century CE), derived from Egyptian [Demotic](https://en.wikipedia.org/wiki/Demotic_(Egyptian)) signs along the middle [Nile](https://en.wikipedia.org/wiki/Nile).',
  'Meroitic Hieroglyphs':
    'The monumental hieroglyphic form of the [Meroitic script](https://en.wikipedia.org/wiki/Meroitic_script), used for royal and temple inscriptions in [Kush](https://en.wikipedia.org/wiki/Kingdom_of_Kush) alongside the cursive form.',
  "N'Ko":
    'Created in 1949 by [Solomana Kante](https://en.wikipedia.org/wiki/Solomana_Kante) in [Guinea](https://en.wikipedia.org/wiki/Guinea) as a right-to-left alphabet with tone marks specifically suited to [Manding languages](https://en.wikipedia.org/wiki/Manding_languages).',
  Adlam:
    'Devised in the late 1980s by brothers [Ibrahima and Abdoulaye Barry](https://en.wikipedia.org/wiki/Ibrahima_and_Abdoulaye_Barry) in [Guinea](https://en.wikipedia.org/wiki/Guinea) to write [Fulfulde](https://en.wikipedia.org/wiki/Fula_language) (Pulaar/Pular) with full vowel and consonant fidelity.',
  Vai:
    'An indigenous syllabary invented around 1833 by [Mɔmɔlu Duwalu Bukɛlɛ](https://en.wikipedia.org/wiki/Momolu_Duwalu_Bukele) in modern [Liberia](https://en.wikipedia.org/wiki/Liberia) for the [Vai language](https://en.wikipedia.org/wiki/Vai_language), still actively taught and published.',
  'Bassa Vah':
    'A native alphabet formalized in the early 20th century by [Thomas Flo Lewis](https://en.wikipedia.org/wiki/Thomas_Flo_Lewis) from traditional [Bassa](https://en.wikipedia.org/wiki/Bassa_language) signs in [Liberia](https://en.wikipedia.org/wiki/Liberia), marking both vowels and tones.',
  'Mende Kikakui':
    'A right-to-left syllabary created around 1921 by [Kisimi Kamara](https://en.wikipedia.org/wiki/Kisimi_Kamara) in [Sierra Leone](https://en.wikipedia.org/wiki/Sierra_Leone) for [Mende](https://en.wikipedia.org/wiki/Mende_language), influenced by older local symbols and [Arabic](https://en.wikipedia.org/wiki/Arabic_script).',
  "Ge'ez":
    'An abugida developed in the [Kingdom of Aksum](https://en.wikipedia.org/wiki/Kingdom_of_Aksum) ([Ethiopia](https://en.wikipedia.org/wiki/Ethiopia)/[Eritrea](https://en.wikipedia.org/wiki/Eritrea)) from [Ancient South Arabian](https://en.wikipedia.org/wiki/Ancient_South_Arabian_script) by the 4th century CE, adding vowel marks to each consonant.',
  Osmanya:
    'An alphabetic script created around 1920–1922 by [Osman Yusuf Kenadid](https://en.wikipedia.org/wiki/Osman_Yusuf_Kenadid) in [Somalia](https://en.wikipedia.org/wiki/Somalia) to represent [Somali](https://en.wikipedia.org/wiki/Somali_language) consonants and long/short vowels.',
  Persian:
    'The Arabic-based alphabet adapted for [Persian](https://en.wikipedia.org/wiki/Persian_language) (adding پ چ ژ گ), used for over a millennium across [Iran](https://en.wikipedia.org/wiki/Iran), [Afghanistan](https://en.wikipedia.org/wiki/Afghanistan), and [Tajikistan](https://en.wikipedia.org/wiki/Tajikistan).',
  Syriac:
    'A cursive [Aramaic](https://en.wikipedia.org/wiki/Aramaic_alphabet)-descended script flourishing from the 1st century CE onward across [Upper Mesopotamia](https://en.wikipedia.org/wiki/Upper_Mesopotamia), the [Levant](https://en.wikipedia.org/wiki/Levant), and along the [Silk Road](https://en.wikipedia.org/wiki/Silk_Road).',
  'Samaritan Hebrew':
    'A direct living descendant of the ancient [Paleo-Hebrew alphabet](https://en.wikipedia.org/wiki/Paleo-Hebrew_alphabet) (10th century BCE), preserved by the [Samaritan](https://en.wikipedia.org/wiki/Samaritans) community near [Mount Gerizim](https://en.wikipedia.org/wiki/Mount_Gerizim).',
  Hebrew:
    'The square (Ashuri) abjad adopted from [Imperial Aramaic](https://en.wikipedia.org/wiki/Aramaic_alphabet) during the [Second Temple period](https://en.wikipedia.org/wiki/Second_Temple_period) (~5th century BCE) and revived for modern [Hebrew](https://en.wikipedia.org/wiki/Hebrew_language).',
  'Ancient South Arabian':
    'A monumental geometric abjad (Musnad) used across [Yemen](https://en.wikipedia.org/wiki/Yemen) and southern [Arabia](https://en.wikipedia.org/wiki/Arabian_Peninsula) from ~9th century BCE to the 6th century CE.',
  Phoenician:
    'A landmark consonantal alphabet developed along the [Levantine coast](https://en.wikipedia.org/wiki/Phoenicia) (~1050 BCE), ancestor to [Greek](https://en.wikipedia.org/wiki/Greek_alphabet), [Latin](https://en.wikipedia.org/wiki/Latin_alphabet), [Cyrillic](https://en.wikipedia.org/wiki/Cyrillic_script), [Hebrew](https://en.wikipedia.org/wiki/Hebrew_alphabet), and [Arabic](https://en.wikipedia.org/wiki/Arabic_script) scripts.',
  Yezidi:
    'A distinctive right-to-left alphabet historically used for [Kurdish](https://en.wikipedia.org/wiki/Kurdish_languages) sacred manuscripts in northern [Iraq](https://en.wikipedia.org/wiki/Iraq) and recently revived in digital typography.',
  Nabataean:
    'A late Aramaic script used by the [Nabataean Kingdom](https://en.wikipedia.org/wiki/Nabataean_Kingdom) ([Petra](https://en.wikipedia.org/wiki/Petra)) between the 2nd century BCE and 4th century CE; its cursive forms birthed the [Arabic script](https://en.wikipedia.org/wiki/Arabic_script).',
  'Imperial Aramaic':
    'The standardized administrative script of the [Achaemenid Empire](https://en.wikipedia.org/wiki/Achaemenid_Empire) (6th–4th centuries BCE), ancestor to [Hebrew](https://en.wikipedia.org/wiki/Hebrew_alphabet), [Syriac](https://en.wikipedia.org/wiki/Syriac_alphabet), [Nabataean](https://en.wikipedia.org/wiki/Nabataean_alphabet), and [Brahmi](https://en.wikipedia.org/wiki/Brahmi_script).',
  Palmyrene:
    'A graceful cursive Aramaic script used in the caravan oasis city of [Palmyra](https://en.wikipedia.org/wiki/Palmyra) ([Syria](https://en.wikipedia.org/wiki/Syria)) from the 1st century BCE to the 3rd century CE.',
  'Ancient North Arabian':
    'A family of oasis and desert inscriptions ([Dadanitic](https://en.wikipedia.org/wiki/Dadanitic), [Safaitic](https://en.wikipedia.org/wiki/Safaitic), [Thamudic](https://en.wikipedia.org/wiki/Thamudic)) carved across northern [Arabia](https://en.wikipedia.org/wiki/Arabian_Peninsula), [Jordan](https://en.wikipedia.org/wiki/Jordan), and [Syria](https://en.wikipedia.org/wiki/Syria) in antiquity.',
  Mandaic:
    'A flowing Aramaic-derived alphabet with explicit vowel letters, preserved by the [Mandaean](https://en.wikipedia.org/wiki/Mandaeans) community of southern [Iraq](https://en.wikipedia.org/wiki/Iraq) and [Khuzestan](https://en.wikipedia.org/wiki/Khuzestan_province).',
  Ugaritic:
    'A 14th–12th century BCE cuneiform alphabet found at [Ugarit](https://en.wikipedia.org/wiki/Ugarit) (coastal [Syria](https://en.wikipedia.org/wiki/Syria))—one of the oldest known alphabetic systems.',
  'Old Persian':
    'A semi-alphabetic cuneiform script commissioned by [Darius I](https://en.wikipedia.org/wiki/Darius_the_Great) (~520 BCE) for monumental [Achaemenid](https://en.wikipedia.org/wiki/Achaemenid_Empire) royal inscriptions such as [Behistun](https://en.wikipedia.org/wiki/Behistun_Inscription).',
  Avestan:
    'A richly phonetic alphabet invented during the [Sasanian era](https://en.wikipedia.org/wiki/Sasanian_Empire) (3rd–6th centuries CE) to preserve the ancient oral hymns of the [Avesta](https://en.wikipedia.org/wiki/Avesta) with exact pronunciation.',
  'Inscriptional Pahlavi':
    'An Aramaic-derived abjad carved on [Sasanian](https://en.wikipedia.org/wiki/Sasanian_Empire) rock reliefs, seals, and coins (3rd–7th centuries CE) across the [Iranian plateau](https://en.wikipedia.org/wiki/Iranian_Plateau).',
  'Psalter Pahlavi':
    'A cursive [Middle Persian](https://en.wikipedia.org/wiki/Middle_Persian) book script preserved chiefly in a 6th–7th century Christian psalter manuscript discovered along the [Silk Road](https://en.wikipedia.org/wiki/Silk_Road) in [Turpan](https://en.wikipedia.org/wiki/Turpan).',
  Armenian:
    'An original alphabet created around 405 CE by [Mesrop Mashtots](https://en.wikipedia.org/wiki/Mesrop_Mashtots) to translate sacred texts and record [Classical Armenian](https://en.wikipedia.org/wiki/Classical_Armenian).',
  'Georgian (Mkhedruli)':
    'The modern rounded [Georgian](https://en.wikipedia.org/wiki/Georgian_language) alphabet, emerging from earlier church scripts by the 10th–11th centuries and used exclusively for [Kartvelian languages](https://en.wikipedia.org/wiki/Kartvelian_languages).',
  'Georgian (Asomtavruli)':
    'The oldest monumental [Georgian](https://en.wikipedia.org/wiki/Georgian_language) alphabet (5th century CE), characterized by tall, stately geometric capitals used in early inscriptions and icons.',
  Cuneiform:
    'The wedge-shaped writing system pressed into clay tablets in [Sumer](https://en.wikipedia.org/wiki/Sumer) (~3200 BCE) and later adapted across [Akkadian](https://en.wikipedia.org/wiki/Akkadian_language), [Hittite](https://en.wikipedia.org/wiki/Hittite_language), [Elamite](https://en.wikipedia.org/wiki/Elamite_language), and [Urartian](https://en.wikipedia.org/wiki/Urartian_language).',
  Cyrillic:
    'Created in the [First Bulgarian Empire](https://en.wikipedia.org/wiki/First_Bulgarian_Empire) in the late 9th–10th centuries, blending [Greek](https://en.wikipedia.org/wiki/Greek_alphabet) letters with [Glagolitic](https://en.wikipedia.org/wiki/Glagolitic_script) shapes for [Slavic](https://en.wikipedia.org/wiki/Slavic_languages) sounds.',
  'Cyrillic (Kazakh/Kyrgyz)':
    'Extended Cyrillic alphabets tailored in the 20th century with extra vowels (ү, ө, etc.) for [Turkic languages](https://en.wikipedia.org/wiki/Turkic_languages) of the [steppe](https://en.wikipedia.org/wiki/Eurasian_Steppe).',
  'Cyrillic (Russian/Tatar)':
    'Standardized Eastern European Cyrillic used across [Russian](https://en.wikipedia.org/wiki/Russian_language) and neighbouring [Volga-Ural](https://en.wikipedia.org/wiki/Idel-Ural) languages.',
  'Tajik Cyrillic':
    'Cyrillic adapted for [Tajik](https://en.wikipedia.org/wiki/Tajik_language) Persian in [Central Asia](https://en.wikipedia.org/wiki/Central_Asia) during the 20th century, marking Persian sounds like ҷ, ғ, қ, and ӣ.',
  Greek:
    'Adapted from [Phoenician](https://en.wikipedia.org/wiki/Phoenician_alphabet) around the 8th century BCE, adding dedicated vowel letters and becoming the parent of [Latin](https://en.wikipedia.org/wiki/Latin_alphabet), [Cyrillic](https://en.wikipedia.org/wiki/Cyrillic_script), and [Coptic](https://en.wikipedia.org/wiki/Coptic_alphabet).',
  'Fraktur / Blackletter':
    'A calligraphic broken-stroke Latin book hand born in medieval [Europe](https://en.wikipedia.org/wiki/Europe) and widely printed across German-speaking lands from the 16th to 20th centuries.',
  'Linear B':
    'A Bronze Age [Aegean](https://en.wikipedia.org/wiki/Aegean_civilization) syllabary (~1450–1200 BCE) deciphered in 1952 as the earliest written record of [Greek](https://en.wikipedia.org/wiki/Mycenaean_Greek), found at [Knossos](https://en.wikipedia.org/wiki/Knossos), [Mycenae](https://en.wikipedia.org/wiki/Mycenae), and [Pylos](https://en.wikipedia.org/wiki/Pylos).',
  'Cypriot Syllabary':
    'A related Aegean-derived syllabary used on [Cyprus](https://en.wikipedia.org/wiki/Cyprus) from the 11th to 4th centuries BCE to write [Greek](https://en.wikipedia.org/wiki/Arcadocypriot_Greek) and [Eteocypriot](https://en.wikipedia.org/wiki/Eteocypriot_language).',
  'Yiddish (Hebrew)':
    '[Hebrew script](https://en.wikipedia.org/wiki/Hebrew_alphabet) repurposed as a full alphabet (using vowel letters like א, י, ע) to write [Ashkenazi](https://en.wikipedia.org/wiki/Ashkenazi_Jews) [Yiddish](https://en.wikipedia.org/wiki/Yiddish) for nearly a thousand years.',
  'Ladino (Hebrew)':
    '[Hebrew script](https://en.wikipedia.org/wiki/Hebrew_alphabet) (historically in [Rashi](https://en.wikipedia.org/wiki/Rashi_script) style) used by [Sephardi Jewish](https://en.wikipedia.org/wiki/Sephardi_Jews) communities across the Mediterranean to write [Judaeo-Spanish](https://en.wikipedia.org/wiki/Judaeo-Spanish).',
  'Old Italic':
    'A family of ancient Italian alphabets derived from Western Greek (~700 BCE) for [Etruscan](https://en.wikipedia.org/wiki/Etruscan_language), [Oscan](https://en.wikipedia.org/wiki/Oscan_language), and [Umbrian](https://en.wikipedia.org/wiki/Umbrian_language)—and direct ancestor of [Latin](https://en.wikipedia.org/wiki/Latin_alphabet). Archaic inscriptions were commonly right-to-left with mirrored letters, while Unicode encodes Old Italic left-to-right.',
  Gothic:
    'An alphabet devised by the bishop [Ulfilas](https://en.wikipedia.org/wiki/Ulfilas) in the 4th century CE, combining Greek, Latin, and runic forms to translate the Bible into [Gothic](https://en.wikipedia.org/wiki/Gothic_language).',
  'Elder Futhark (Runic)':
    'The oldest [Germanic](https://en.wikipedia.org/wiki/Germanic_languages) runic alphabet (~2nd–8th centuries CE), carved on stones, weapons, and amulets across Northern and Central Europe.',
  'Younger Futhark (Runic)':
    'A streamlined 16-rune [Viking Age](https://en.wikipedia.org/wiki/Viking_Age) alphabet (~8th–12th centuries CE) carved across Scandinavian [runestones](https://en.wikipedia.org/wiki/Runestone).',
  Ogham:
    'An early medieval [Irish](https://en.wikipedia.org/wiki/Old_Irish) alphabet (4th–9th centuries CE) notched vertically along the edges of standing stones to record Old Irish names.',
  'Old Hungarian':
    'The [Székely](https://en.wikipedia.org/wiki/Sz%C3%A9kelys)-Hungarian runic script (rovásírás), traditionally written right-to-left on wood and stone in the [Carpathian Basin](https://en.wikipedia.org/wiki/Carpathian_Basin).',
  Glagolitic:
    'The oldest known [Slavic](https://en.wikipedia.org/wiki/Slavic_languages) alphabet, created by [Saints Cyril and Methodius](https://en.wikipedia.org/wiki/Cyril_and_Methodius) in the 9th century for [Great Moravia](https://en.wikipedia.org/wiki/Great_Moravia) and preserved in [Croatia](https://en.wikipedia.org/wiki/Croatia).',
  'Caucasian Albanian':
    'An ancient 5th-century alphabet created for the [Lezgic](https://en.wikipedia.org/wiki/Lezgic_languages)-speaking people of the eastern [Caucasus](https://en.wikipedia.org/wiki/Caucasus) (modern [Azerbaijan](https://en.wikipedia.org/wiki/Azerbaijan)), rediscovered in [Sinai](https://en.wikipedia.org/wiki/Saint_Catherine%27s_Monastery) palimpsests.',
  'Old Permic':
    'A medieval alphabet invented in 1372 by [Stephen of Perm](https://en.wikipedia.org/wiki/Stephen_of_Perm) to write [Komi](https://en.wikipedia.org/wiki/Komi_language), combining Cyrillic, Greek, and indigenous Komi tamga signs.',
  'Old Turkic':
    'Also called Orkhon-Yenisei script (8th century CE), the earliest known [Turkic](https://en.wikipedia.org/wiki/Turkic_languages) alphabet, famously carved on monumental steles in [Mongolia](https://en.wikipedia.org/wiki/Mongolia) and [Siberia](https://en.wikipedia.org/wiki/Siberia).',
  Manichaean:
    'A graceful Aramaic-derived alphabet developed by [Mani](https://en.wikipedia.org/wiki/Mani_(prophet)) in the 3rd century CE and carried across the [Silk Road](https://en.wikipedia.org/wiki/Silk_Road) to write [Sogdian](https://en.wikipedia.org/wiki/Sogdian_language), [Uyghur](https://en.wikipedia.org/wiki/Old_Uyghur), and [Persian](https://en.wikipedia.org/wiki/Middle_Persian).',
  'Traditional Mongolian':
    'Adapted from [Old Uyghur](https://en.wikipedia.org/wiki/Old_Uyghur_alphabet) in the early 13th century, written top-to-bottom in columns progressing left-to-right.',
  Manchu:
    'Adapted from [Traditional Mongolian](https://en.wikipedia.org/wiki/Mongolian_script) in 1599–1632 with diacritic dots and circles to mark exact [Manchu](https://en.wikipedia.org/wiki/Manchu_language) consonants and vowels.',
  Hangul:
    'A featural alphabet promulgated by [King Sejong](https://en.wikipedia.org/wiki/Sejong_the_Great) in 1443–1446, whose letter shapes mimic speech-organ positions and stack into syllable blocks.',
  'Katakana (Japanese)':
    'An angular [Japanese](https://en.wikipedia.org/wiki/Japanese_language) syllabary formed in the 9th century from shorthand fragments of [Chinese characters](https://en.wikipedia.org/wiki/Chinese_characters), now used especially for foreign names and loanwords.',
  'Hiragana (Japanese)':
    'A flowing [Japanese](https://en.wikipedia.org/wiki/Japanese_language) syllabary evolved in the 9th century from cursive forms of Chinese characters ([man’yōgana](https://en.wikipedia.org/wiki/Man%27y%C5%8Dgana)), widely used for native words, grammar, and poetic prose.',
  Yi:
    'An indigenous syllabary of the [Yi (Nuosu)](https://en.wikipedia.org/wiki/Yi_people) peoples of southwestern [China](https://en.wikipedia.org/wiki/China), standardized from centuries-old classical ritual manuscripts.',
  Tibetan:
    'An Indic abugida derived from [Gupta](https://en.wikipedia.org/wiki/Gupta_script)/[Brahmi](https://en.wikipedia.org/wiki/Brahmi_script) in the 7th century CE under [Songtsen Gampo](https://en.wikipedia.org/wiki/Songtsen_Gampo) for translating Buddhist texts and writing [Tibetan](https://en.wikipedia.org/wiki/Tibetan_language).',
  'Tai Nüa':
    'A Southeast Asian Brahmi-derived abugida used by the [Tai Nüa](https://en.wikipedia.org/wiki/Tai_N%C3%BCa_people) people of [Yunnan](https://en.wikipedia.org/wiki/Yunnan) and neighbouring [Shan State](https://en.wikipedia.org/wiki/Shan_State).',
  'New Tai Lue':
    'A streamlined modern form of the traditional [Tai Tham](https://en.wikipedia.org/wiki/Tai_Tham_script) script introduced in the 1950s in [Xishuangbanna](https://en.wikipedia.org/wiki/Xishuangbanna_Dai_Autonomous_Prefecture), [Yunnan](https://en.wikipedia.org/wiki/Yunnan).',
  'Phags-pa':
    'A vertical square-proportioned script designed by [Drogön Chögyal Phagpa](https://en.wikipedia.org/wiki/Drog%C3%B6n_Ch%C3%B6gyal_Phagpa) in 1269 for [Kublai Khan](https://en.wikipedia.org/wiki/Kublai_Khan) to write Mongolian, Chinese, and Tibetan uniformly.',
  Devanagari:
    'The best-known northern Nagari abugida (mature by ~10th century CE), characterized by its crisp horizontal headline (shirorekha) linking letters.',
  Bengali:
    'An eastern Indic abugida descended from [Siddham](https://en.wikipedia.org/wiki/Siddha%E1%B9%83_script) and Gaudi scripts (~11th century CE), used for [Bengali](https://en.wikipedia.org/wiki/Bengali_language), [Assamese](https://en.wikipedia.org/wiki/Assamese_language), and neighbouring languages.',
  Gujarati:
    'A western Nagari-descended abugida distinguished by dropping the upper headline bar, used for [Gujarati](https://en.wikipedia.org/wiki/Gujarati_language) and [Kutchi](https://en.wikipedia.org/wiki/Kutchi_language).',
  Gurmukhi:
    'Standardized in the 16th century by [Guru Angad Dev](https://en.wikipedia.org/wiki/Guru_Angad) for [Punjabi](https://en.wikipedia.org/wiki/Punjabi_language), drawing on earlier [Laṇḍā](https://en.wikipedia.org/wiki/La%E1%B9%87%E1%B8%8D%C4%81_scripts) mercantile scripts of the [Punjab](https://en.wikipedia.org/wiki/Punjab).',
  Odia:
    'An eastern Indic abugida whose rounded arches evolved to avoid splitting dried palm leaves when written with an iron stylus.',
  Tamil:
    'An ancient southern abugida descended from [Tamil-Brahmi](https://en.wikipedia.org/wiki/Tamil-Brahmi) (~3rd century BCE), retaining compact angular-rounded forms ideal for palm-leaf writing.',
  Telugu:
    'A curved southern abugida descended from [Bhattiprolu](https://en.wikipedia.org/wiki/Bhattiprolu_script)/[Kadamba](https://en.wikipedia.org/wiki/Kadamba_script) scripts, closely paired with [Kannada](https://en.wikipedia.org/wiki/Kannada_script).',
  Kannada:
    'A southern Indic abugida evolving alongside [Telugu](https://en.wikipedia.org/wiki/Telugu_script) from the Kadamba-Chalukya script (5th–14th centuries CE).',
  Malayalam:
    'A rounded southern abugida evolving from [Grantha](https://en.wikipedia.org/wiki/Grantha_script) and [Vatteluttu](https://en.wikipedia.org/wiki/Vatteluttu) scripts on the [Malabar Coast](https://en.wikipedia.org/wiki/Malabar_Coast) for [Malayalam](https://en.wikipedia.org/wiki/Malayalam).',
  Sinhala:
    'An island abugida descended from [Brahmi](https://en.wikipedia.org/wiki/Brahmi_script) and [Pallava](https://en.wikipedia.org/wiki/Pallava_script) scripts, known for its graceful circular letterforms.',
  Brahmi:
    'The foundational Indic abugida attested from the 3rd century BCE (notably [Ashokan edicts](https://en.wikipedia.org/wiki/Edicts_of_Ashoka)), ancestor to nearly all South and Southeast Asian scripts.',
  Grantha:
    'A historical southern [Pallava](https://en.wikipedia.org/wiki/Pallava_dynasty)-era script (6th–20th centuries CE) used in [Tamil Nadu](https://en.wikipedia.org/wiki/Tamil_Nadu) to write [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) alongside [Tamil](https://en.wikipedia.org/wiki/Tamil_language).',
  Sharada:
    'A classical northwestern Indic script flourishing in [Kashmir](https://en.wikipedia.org/wiki/Kashmir) from the 8th century CE for [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) and [Kashmiri](https://en.wikipedia.org/wiki/Kashmiri_language) manuscripts.',
  Modi:
    'A cursive shorthand script of [Maharashtra](https://en.wikipedia.org/wiki/Maharashtra) (used especially under the [Marathas](https://en.wikipedia.org/wiki/Maratha_Empire)) designed for rapid drafting of administrative records.',
  Tirhuta:
    'The traditional eastern abugida of the [Mithila](https://en.wikipedia.org/wiki/Mithila_(region)) region ([Bihar](https://en.wikipedia.org/wiki/Bihar)/[Nepal](https://en.wikipedia.org/wiki/Nepal)) for writing [Maithili](https://en.wikipedia.org/wiki/Maithili_language), closely related to Bengali-Assamese.',
  Thai:
    'Adapted from Old [Khmer](https://en.wikipedia.org/wiki/Khmer_script) script under [King Ramkhamhaeng](https://en.wikipedia.org/wiki/Ram_Khamhaeng) (late 13th century CE), adding tone marks suited to Tai phonology.',
  Burmese:
    'Derived from [Mon](https://en.wikipedia.org/wiki/Mon_script) and [Pyu](https://en.wikipedia.org/wiki/Pyu_script) Brahmi scripts by the 11th century CE; its circular curves kept palm leaves from tearing.',
  Khmer:
    'Evolved from South Indian [Pallava](https://en.wikipedia.org/wiki/Pallava_script) script by the 6th–7th centuries CE; one of the oldest living Southeast Asian scripts and model for [Thai](https://en.wikipedia.org/wiki/Thai_script) and [Lao](https://en.wikipedia.org/wiki/Lao_script).',
  Lao:
    'Closely related to [Thai](https://en.wikipedia.org/wiki/Thai_script) and adapted from Khmer-Tai scripts in the [Lan Xang](https://en.wikipedia.org/wiki/Lan_Xang) era (14th century CE) with softer, looping letterforms.',
  'Kayah Li':
    'An indigenous alphabet devised in 1962 by Htae Bu Phae in [Kayah State](https://en.wikipedia.org/wiki/Kayah_State) ([Myanmar](https://en.wikipedia.org/wiki/Myanmar)) for the [Karenni/Kayah](https://en.wikipedia.org/wiki/Kayah_languages) languages.',
  Chakma:
    'A Brahmic script (Ajhā Pāṭh) preserved by the [Chakma people](https://en.wikipedia.org/wiki/Chakma_people) of the [Chittagong Hill Tracts](https://en.wikipedia.org/wiki/Chittagong_Hill_Tracts) and northeastern [India](https://en.wikipedia.org/wiki/Northeast_India).',
  'Tai Tham (Lanna)':
    'A historic rounded Brahmic script (Lanna script) long used for Buddhist palm-leaf texts across northern [Thailand](https://en.wikipedia.org/wiki/Thailand), [Laos](https://en.wikipedia.org/wiki/Laos), and [Shan State](https://en.wikipedia.org/wiki/Shan_State).',
  Baybayin:
    'A precolonial Philippine abugida derived via [Kawi](https://en.wikipedia.org/wiki/Kawi_script)/[Brahmi](https://en.wikipedia.org/wiki/Brahmi_script), widely used in [Luzon](https://en.wikipedia.org/wiki/Luzon) and neighbouring islands by the 16th century.',
  Buhid:
    'A living indigenous [Mindoro](https://en.wikipedia.org/wiki/Mindoro) syllabary preserved by the [Buhid](https://en.wikipedia.org/wiki/Buhid_people) [Mangyan](https://en.wikipedia.org/wiki/Mangyan) people on carved bamboo tubes.',
  Hanunoo:
    'A living [Mangyan](https://en.wikipedia.org/wiki/Mangyan) script from southern [Mindoro](https://en.wikipedia.org/wiki/Mindoro), traditionally inscribed on bamboo to preserve [ambahan](https://en.wikipedia.org/wiki/Ambahan) poetry.',
  Rejang:
    'A traditional [Sumatran](https://en.wikipedia.org/wiki/Sumatra) surat-ulu script carved on bamboo and tree bark by the [Rejang people](https://en.wikipedia.org/wiki/Rejang_people).',
  Cham:
    'One of the earliest Brahmi-derived scripts in Southeast Asia (~4th–5th centuries CE), created for the [Cham](https://en.wikipedia.org/wiki/Champa) kingdoms of central [Vietnam](https://en.wikipedia.org/wiki/Vietnam).',
  Javanese:
    'An ornate abugida (Aksara Jawa / Hanacaraka) descended from Old Javanese [Kawi](https://en.wikipedia.org/wiki/Kawi_script) script, long used for court literature and [wayang](https://en.wikipedia.org/wiki/Wayang).',
  Balinese:
    'A sister script to [Javanese](https://en.wikipedia.org/wiki/Javanese_script) derived from [Kawi](https://en.wikipedia.org/wiki/Kawi_script), actively used in [Bali](https://en.wikipedia.org/wiki/Bali) for palm-leaf [lontar](https://en.wikipedia.org/wiki/Lontar) manuscripts and ceremonial signage.',
  Sundanese:
    'A West Javanese Brahmi-derived script attested from the 14th–18th centuries and modernized for contemporary [Sundanese](https://en.wikipedia.org/wiki/Sundanese_language).',
  'Lontara (Bugis)':
    'A compact diamond-angled script of [South Sulawesi](https://en.wikipedia.org/wiki/South_Sulawesi) used by [Bugis](https://en.wikipedia.org/wiki/Bugis), [Makassarese](https://en.wikipedia.org/wiki/Makassarese_people), and [Mandar](https://en.wikipedia.org/wiki/Mandar_people) scribes for epic chronicles and maritime law.',
  Syllabics:
    'A family of geometric abugidas introduced in the 1840s by [James Evans](https://en.wikipedia.org/wiki/James_Evans_(linguist)) and [Cree](https://en.wikipedia.org/wiki/Cree) Elders, where rotating a consonant shape marks its vowel.',
  'Inuit Syllabics':
    'Also called [Inuktitut syllabics](https://en.wikipedia.org/wiki/Inuktitut_syllabics) (*Qaniujaaqpait*), adapted from Cree syllabics in the late 19th century and widely used across [Nunavut](https://en.wikipedia.org/wiki/Nunavut) and [Nunavik](https://en.wikipedia.org/wiki/Nunavik).',
  'Dënësuliné Syllabics':
    'A [Dene](https://en.wikipedia.org/wiki/Athabaskan_languages) adaptation of [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) historically used to write [Dënësuliné](https://en.wikipedia.org/wiki/Chipewyan_language) (Chipewyan) across northern Saskatchewan, Alberta, Manitoba, and the Northwest Territories.',
  'Sahtu Syllabics':
    'A northern [Dene](https://en.wikipedia.org/wiki/Athabaskan_languages) adaptation of [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) used for [Sahtúot’įnę Yatı̨́](https://en.wikipedia.org/wiki/Slavey_language) (North Slavey) in the Great Bear Lake region of the Northwest Territories.',
  "Dulkw'ahke Syllabics":
    "Dakelh (Carrier) syllabics are called *Dulkw'ahke* (ᑐᑊᘁᗕᑋᗸ; *Dʌlk'ʷahke*) 'frog feet'. Adapted from [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) in the late 19th century by Father Adrien-Gabriel Morice for [Dakelh](https://en.wikipedia.org/wiki/Carrier_syllabics) in central [British Columbia](https://en.wikipedia.org/wiki/British_Columbia).",
  'Dakelh Dene':
    "Dakelh (Carrier) syllabics are called *Dulkw'ahke* (ᑐᑊᘁᗕᑋᗸ; *Dʌlk'ʷahke*) 'frog feet'. A [Dene](https://en.wikipedia.org/wiki/Athabaskan_languages) adaptation of [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) used across central [British Columbia](https://en.wikipedia.org/wiki/British_Columbia).",
  'Ojibwe & Oji-Cree Syllabics':
    'Western [Ojibwe](https://en.wikipedia.org/wiki/Ojibwe_language) (*Anishinaabemowin*) and [Oji-Cree](https://en.wikipedia.org/wiki/Oji-Cree_language) (*Anishininimowin*) varieties of [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics), spoken across northern Ontario and Manitoba.',
  'E Ojibwe Syllabics':
    'The eastern [Ojibwe](https://en.wikipedia.org/wiki/Ojibwe_language) tradition of [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics), featuring compact final consonants (*finals*) across Georgian Bay and the upper Great Lakes.',
  'East Cree Syllabics':
    'Used throughout [Eeyou Istchee](https://en.wikipedia.org/wiki/Eeyou_Istchee) on the eastern shore of James Bay to write Northern and Southern [East Cree](https://en.wikipedia.org/wiki/East_Cree) in [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics).',
  'Moose & Swampy Cree Syllabics':
    'Eastern Algonquian syllabic traditions used for [Moose Cree](https://en.wikipedia.org/wiki/Moose_Cree) (*ililîmowin*, l-dialect) and [Swampy Cree](https://en.wikipedia.org/wiki/Swampy_Cree) (*nêhinawêwin*, n-dialect) around western James Bay and southern Hudson Bay.',
  'Woods Cree Syllabics':
    'Used for [Woods Cree](https://en.wikipedia.org/wiki/Woods_Cree) (*nîhithawîwin*, th-dialect) across northern Manitoba and Saskatchewan, distinguished by its *th* series (ᖠ, ᖢ, ᖤ, ᖦ, ᖨ).',
  'Plains Cree Syllabics':
    'The western [y-dialect Cree](https://en.wikipedia.org/wiki/Plains_Cree) (*nêhiyawêwin*) tradition of [Canadian Aboriginal syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics), widely used across Alberta, Saskatchewan, and Manitoba.',
  'Blackfoot Syllabics':
    'A distinct [Blackfoot (Siksiká)](https://en.wikipedia.org/wiki/Blackfoot_language) syllabic system adapted in the late 19th century across the northern Plains, centered around [Blackfoot Crossing](https://en.wikipedia.org/wiki/Blackfoot_Crossing) on the Bow River.',
  'Heavyrunner Syllabics':
    "An alternative [Blackfoot](https://en.wikipedia.org/wiki/Blackfoot_language) syllabary devised by T.F. Heavyrunner in the late 20th century, rooted in Kainai (Blood) communities around [Stand Off](https://en.wikipedia.org/wiki/Stand_Off,_Alberta), Alberta.",
  Blackfoot:
    'A distinct [Blackfoot (Siksiká)](https://en.wikipedia.org/wiki/Blackfoot_language) syllabic system adapted in the late 19th century across the northern Plains around [Mohkínstsis](https://en.wikipedia.org/wiki/Calgary) (Calgary).',
  'Simplified Chinese':
    'Standardized in the mid-20th century from cursive and popular variants of [Chinese characters](https://en.wikipedia.org/wiki/Simplified_Chinese_characters) to raise literacy, and today the official script of Mainland China and Singapore.',
  'Traditional Chinese':
    'The orthodox [Han script](https://en.wikipedia.org/wiki/Traditional_Chinese_characters) preserving full historical character structure since the Han dynasty (*kǎishū* regular script), widely used in Taiwan, Hong Kong, Macau, and classical scholarship.',
  'Seal Script':
    'Ancient [Small Seal Script](https://en.wikipedia.org/wiki/Seal_script) (*xiǎozhuàn*), standardized under Emperor [Qin Shi Huang](https://en.wikipedia.org/wiki/Qin_Shi_Huang) near [Chang’an / Xi’an](https://en.wikipedia.org/wiki/Xi%27an) in the late 3rd century BCE as the empire’s unifying calligraphic script.',
  'Oracle Bone Script':
    'The earliest known corpus of [Chinese writing](https://en.wikipedia.org/wiki/Oracle_bone_script) (*jiǎgǔwén*, c. 1250–1050 BCE), incised onto ox scapulae and turtle plastrons for royal divinations at [Yinxu](https://en.wikipedia.org/wiki/Yinxu) near [Anyang](https://en.wikipedia.org/wiki/Anyang), Henan Province.',
  Cherokee:
    'An 85-character syllabary invented independently by [Sequoyah](https://en.wikipedia.org/wiki/Sequoyah) in the early 1820s, achieving rapid literacy in the [Cherokee Nation](https://en.wikipedia.org/wiki/Cherokee_Nation).',
  Osage:
    'A modern alphabet created in 2006 by [Herman Mongrain Lookout](https://en.wikipedia.org/wiki/Herman_Mongrain_Lookout) to faithfully record [Osage](https://en.wikipedia.org/wiki/Osage_language) vowel length, tone, and ejective consonants.',
  Deseret:
    'A phonetic English alphabet developed in the 1850s in [Utah Territory](https://en.wikipedia.org/wiki/Utah_Territory) by the [University of Deseret](https://en.wikipedia.org/wiki/University_of_Utah) regents.',
  'Old Uyghur':
    'Evolved from cursive [Sogdian](https://en.wikipedia.org/wiki/Sogdian_alphabet) (~8th–15th centuries CE) and written vertically in columns top-to-bottom; became the direct parent of [Traditional Mongolian](https://en.wikipedia.org/wiki/Mongolian_script) and [Manchu](https://en.wikipedia.org/wiki/Manchu_alphabet) scripts.',
  Sogdian:
    'The cursive Aramaic-derived merchant script of the [Silk Road](https://en.wikipedia.org/wiki/Silk_Road) (~4th–11th centuries CE), centred on [Samarkand](https://en.wikipedia.org/wiki/Samarkand) and [Bukhara](https://en.wikipedia.org/wiki/Bukhara) across Inner Asia.',
  'Old Sogdian':
    'An earlier non-joining form of the [Sogdian](https://en.wikipedia.org/wiki/Sogdian_alphabet) alphabet (1st–4th centuries CE), famously preserved in the [Ancient Letters](https://en.wikipedia.org/wiki/Sogdian_Ancient_Letters) found near [Dunhuang](https://en.wikipedia.org/wiki/Dunhuang).',
  Chorasmian:
    'An Aramaic-derived abjad used in ancient [Khwarezm](https://en.wikipedia.org/wiki/Khwarazm) (lower [Amu Darya](https://en.wikipedia.org/wiki/Amu_Darya) basin) from the 2nd century BCE through the 8th century CE.',
  'Zanabazar Square':
    'A horizontal geometric abugida designed by the scholar-monk [Zanabazar](https://en.wikipedia.org/wiki/Zanabazar) in 1686 in [Mongolia](https://en.wikipedia.org/wiki/Mongolia) to write Mongolian, Tibetan, and Sanskrit uniformly.',
  Soyombo:
    'An intricate sacred abugida devised by [Zanabazar](https://en.wikipedia.org/wiki/Zanabazar) in 1686 alongside the Square script; its opening emblem remains the national symbol of [Mongolia](https://en.wikipedia.org/wiki/Mongolia).',
  Kawi:
    'The foundational [Old Javanese](https://en.wikipedia.org/wiki/Old_Javanese) Brahmi-derived script (~8th–16th centuries CE) from which [Javanese](https://en.wikipedia.org/wiki/Javanese_script), [Balinese](https://en.wikipedia.org/wiki/Balinese_script), [Sundanese](https://en.wikipedia.org/wiki/Sundanese_script), [Baybayin](https://en.wikipedia.org/wiki/Baybayin), and other archipelago scripts evolved.',
  Vithkuqi:
    'An original 33-letter [Albanian](https://en.wikipedia.org/wiki/Albanian_language) alphabet devised by [Naum Veqilharxhi](https://en.wikipedia.org/wiki/Naum_Veqilharxhi) in 1844 (also called Büthakukye) to give Albanian a distinct, non-sectarian script.',
  Todhri:
    'An ingenious 18th-century [Albanian](https://en.wikipedia.org/wiki/Albanian_language) alphabet created by [Theodhor Haxhifilipi](https://en.wikipedia.org/wiki/Theodhor_Haxhifilipi) (Dhaskal Todhri) of [Elbasan](https://en.wikipedia.org/wiki/Elbasan) for liturgical and literary texts.',
  Elbasan:
    'The oldest known original [Albanian](https://en.wikipedia.org/wiki/Albanian_language) alphabet (~1761), preserved in the [Elbasan Gospel Manuscript](https://en.wikipedia.org/wiki/Elbasan_Gospel_Manuscript) from central [Albania](https://en.wikipedia.org/wiki/Albania).',
  Elymaic:
    'A late Aramaic-derived script used in the ancient kingdom of [Elymais](https://en.wikipedia.org/wiki/Elymais) ([Khuzestan](https://en.wikipedia.org/wiki/Khuzestan_province), southwestern [Iran](https://en.wikipedia.org/wiki/Iran)) from the 2nd century BCE to the 3rd century CE.',
  Sidetic:
    'A deciphered Anatolian alphabet used in the ancient Mediterranean port city of [Side](https://en.wikipedia.org/wiki/Side,_Turkey) ([Pamphylia](https://en.wikipedia.org/wiki/Pamphylia), southern [Turkey](https://en.wikipedia.org/wiki/Turkey)) during the 5th–2nd centuries BCE.',
  Garay:
    'An indigenous right-to-left alphabet devised in 1961 by Assane Faye in [Senegal](https://en.wikipedia.org/wiki/Senegal) for [Wolof](https://en.wikipedia.org/wiki/Wolof_language), encoded in Unicode 16.0.',
  Medefaidrin:
    'A constructed alphabet created in the 1930s by leaders of the [Obɛri Ɔkaimɛ](https://en.wikipedia.org/wiki/Oberi_Okaime) church in [Akwa Ibom](https://en.wikipedia.org/wiki/Akwa_Ibom_State) (southeastern [Nigeria](https://en.wikipedia.org/wiki/Nigeria)) for religious writings and [Ibibio](https://en.wikipedia.org/wiki/Ibibio_language).',
  'Pīʻāpā Hou':
    'A modern neography created for writing [Hawaiian](https://en.wikipedia.org/wiki/Hawaiian_language) (ʻŌlelo Hawaiʻi), giving Hawaiian sounds a rounded, flowing native glyph aesthetic.',
  'New Māori':
    'A modern artistic script inspired by [Māori](https://en.wikipedia.org/wiki/M%C4%81ori_language) carving and *kōwhaiwhai* motifs, combining vertical stems and sweeping spirals into ligature blocks.',
  'Ka Hakalama Hou':
    'A contemporary [Hawaiian](https://en.wikipedia.org/wiki/Hawaiian_language) writing system styled after the geometric rhythm of the *hakalama* syllabary, grouping syllable pairs alongside simple vowel and consonant marks.',
  'Māui':
    'A modern Polynesian writing system shaped through a [Māori](https://en.wikipedia.org/wiki/M%C4%81ori_language) lens as a broader pan-Polynesian script, echoing oceanic curves and traditional carving silhouettes.',
  'Beria Erfe':
    'An indigenous alphabet (also called [Zaghawa](https://en.wikipedia.org/wiki/Zaghawa_people) Beria) adapted in the late 20th century from traditional camel-brand symbols (wasms) across [Darfur](https://en.wikipedia.org/wiki/Darfur) and eastern [Chad](https://en.wikipedia.org/wiki/Chad).',
  Sunuwar:
    'An indigenous alphabet (Kõits / Jẽtichā) revived and expanded by Karna Bahadur Sunuwar in the 1940s for the [Sunuwar language](https://en.wikipedia.org/wiki/Sunuwar_language) of eastern [Nepal](https://en.wikipedia.org/wiki/Nepal).',
  'Kirat Rai':
    'An abugida (also called [Bantawa](https://en.wikipedia.org/wiki/Bantawa_language) / Kirat Rai script) used by [Kirat Rai](https://en.wikipedia.org/wiki/Rai_people) communities in eastern [Nepal](https://en.wikipedia.org/wiki/Nepal) and [Sikkim](https://en.wikipedia.org/wiki/Sikkim), codified in Unicode 16.0.',
  'Gurung Khema':
    'An abugida (Khema Lipi) created in the late 20th century for the [Tamu (Gurung)](https://en.wikipedia.org/wiki/Gurung_language) language of central-west [Nepal](https://en.wikipedia.org/wiki/Nepal), encoded in Unicode 16.0.',
  'Ol Onal':
    'An indigenous alphabet invented in the late 20th century by Mahendra Nath Sardar for the [Bhumij language](https://en.wikipedia.org/wiki/Bhumij_language) of eastern [India](https://en.wikipedia.org/wiki/India) ([Odisha](https://en.wikipedia.org/wiki/Odisha), [Jharkhand](https://en.wikipedia.org/wiki/Jharkhand), [West Bengal](https://en.wikipedia.org/wiki/West_Bengal)).',
  'Nag Mundari':
    'An alphabet devised by Rohidas Singh Nag in the 20th century to write the [Mundari language](https://en.wikipedia.org/wiki/Mundari_language) across the [Chota Nagpur Plateau](https://en.wikipedia.org/wiki/Chota_Nagpur_Plateau) ([Jharkhand](https://en.wikipedia.org/wiki/Jharkhand)).',
  'Tolong Siki':
    'An indigenous alphabet created by Narayan Oraon in the 1980s–1990s for the [Kurukh (Oraon)](https://en.wikipedia.org/wiki/Kurukh_language) language of [Jharkhand](https://en.wikipedia.org/wiki/Jharkhand) and neighbouring states.',
  'Tulu-Tigalari':
    'A classical southern Brahmic script (~11th–20th centuries CE) rooted in coastal [Karnataka](https://en.wikipedia.org/wiki/Karnataka) ([Tulunadu](https://en.wikipedia.org/wiki/Tulu_Nadu)) and northern [Kerala](https://en.wikipedia.org/wiki/Kerala) for [Tulu](https://en.wikipedia.org/wiki/Tulu_language), [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit), and [Kannada](https://en.wikipedia.org/wiki/Kannada) manuscripts.',
  'Tai Yo':
    'A traditional Tai Brahmi-derived script (Lai Tay) preserved by [Tai Yo](https://en.wikipedia.org/wiki/Tai_Yo_people) communities in [Nghệ An](https://en.wikipedia.org/wiki/Ngh%E1%BB%87_An_province), north-central [Vietnam](https://en.wikipedia.org/wiki/Vietnam), encoded in Unicode 17.0.',
  'Linear A':
    'An undeciphered Bronze Age [Cretan](https://en.wikipedia.org/wiki/Crete) syllabary (~1800–1450 BCE) used by the [Minoan civilization](https://en.wikipedia.org/wiki/Minoan_civilization) across [Knossos](https://en.wikipedia.org/wiki/Knossos), [Phaistos](https://en.wikipedia.org/wiki/Phaistos), and [Hagia Triada](https://en.wikipedia.org/wiki/Hagia_Triada); ancestor of Mycenaean [Linear B](https://en.wikipedia.org/wiki/Linear_B).',
  'Anglo-Saxon Futhorc':
    'An expanded runic alphabet (26–33 runes) used by [Anglo-Saxon England](https://en.wikipedia.org/wiki/Anglo-Saxon_England) and [Frisia](https://en.wikipedia.org/wiki/Frisia) from the 5th to 11th centuries CE to record [Old English](https://en.wikipedia.org/wiki/Old_English) on coins, crosses, and manuscripts.',
  'Anatolian Hieroglyphs':
    'An indigenous logo-syllabic script of Bronze and Iron Age [Anatolia](https://en.wikipedia.org/wiki/Anatolia) (~14th–7th centuries BCE) used to write [Luwian](https://en.wikipedia.org/wiki/Luwian_language) on monumental stone reliefs and royal seals.',
  Lycian:
    'An Anatolian alphabet derived from West Greek (5th–4th centuries BCE) and carved on cliff tombs and steles in southwestern [Turkey](https://en.wikipedia.org/wiki/Turkey) (ancient [Lycia](https://en.wikipedia.org/wiki/Lycia)).',
  Lydian:
    'An alphabetic script used in ancient [Lydia](https://en.wikipedia.org/wiki/Lydia) (western [Anatolia](https://en.wikipedia.org/wiki/Anatolia), ~7th–4th centuries BCE) to write the [Indo-European](https://en.wikipedia.org/wiki/Indo-European_languages) [Lydian language](https://en.wikipedia.org/wiki/Lydian_language), an Anatolian language of the Indo-European family.',
  Tangut:
    'A monumental logographic script of over 6,000 intricate characters decreed in 1036 CE by [Emperor Jingzong of Western Xia](https://en.wikipedia.org/wiki/Emperor_Jingzong_of_Western_Xia) to write the [Tangut language](https://en.wikipedia.org/wiki/Tangut_language).',
  'Nüshu':
    'A unique slender syllabic script created and passed down by women in [Jiangyong County](https://en.wikipedia.org/wiki/Jiangyong_County), southern [Hunan](https://en.wikipedia.org/wiki/Hunan), [China](https://en.wikipedia.org/wiki/China), to write the local [Xiangnan Tuhua](https://en.wikipedia.org/wiki/Xiangnan_Tuhua) dialect in letters, poetry, and embroidery.',
  Maya:
    'The logo-syllabic writing system of the [Classic Maya civilization](https://en.wikipedia.org/wiki/Maya_civilization) (~3rd century BCE–16th century CE), combining pictorial logograms and phonetic syllable blocks carved on steles and painted in codices.',
  'Hand Talk':
    'An international signed language and visual communication tradition widely used across the [Great Plains](https://en.wikipedia.org/wiki/Great_Plains) and beyond for diplomacy, trade, storytelling, and ceremonies across dozens of spoken languages, alongside pictographic conventions on hides, birchbark scrolls, ledger art, and rock panels.',
  Bamum:
    'A writing system developed around 1896 by [King Ibrahim Njoya](https://en.wikipedia.org/wiki/Ibrahim_Njoya) of the [Kingdom of Bamum](https://en.wikipedia.org/wiki/Kingdom_of_Bamum) (western [Cameroon](https://en.wikipedia.org/wiki/Cameroon)), evolving from pictograms into a compact phonetic syllabary.',
  'Ńdébé':
    'A modern [Igbo](https://en.wikipedia.org/wiki/Igbo_language) writing system created in 2009 by Lotanna Igwe-Odunze and written left-to-right; it blends geometric consonant stems with tone and vowel marks inspired by West African visual traditions.',
  'Ditema tsi Dinoko':
    'A featural syllabary created for [Southern Bantu](https://en.wikipedia.org/wiki/Southern_Bantu_languages) languages (including [Sesotho](https://en.wikipedia.org/wiki/Sotho_language), [isiZulu](https://en.wikipedia.org/wiki/Zulu_language), [isiXhosa](https://en.wikipedia.org/wiki/Xhosa_language), and [siSwati](https://en.wikipedia.org/wiki/Swazi_language)), rooted in the geometric [litema](https://en.wikipedia.org/wiki/Litema) mural patterns of [Southern Africa](https://en.wikipedia.org/wiki/Southern_Africa).',
  Mwangwego:
    'A Brahmic-inspired abugida created in 1979 by Nolence Mwangwego in [Malawi](https://en.wikipedia.org/wiki/Malawi) for [Chewa](https://en.wikipedia.org/wiki/Chewa_language), [Tumbuka](https://en.wikipedia.org/wiki/Tumbuka_language), [Yao](https://en.wikipedia.org/wiki/Yao_language), [Ngoni](https://en.wikipedia.org/wiki/Ngoni_people), and neighbouring [Bantu languages](https://en.wikipedia.org/wiki/Bantu_languages), written left-to-right.',
  Oduduwa:
    'A modern right-to-left alphabetic writing system devised in 2016–2017 by Tolúlàṣẹ Ògúntósìn in [Benin](https://en.wikipedia.org/wiki/Benin) for [Yoruba](https://en.wikipedia.org/wiki/Yoruba_language), inspired by traditional geometric Yoruba visual motifs.',
  'Ndiko Jonam':
    'An indigenous writing system created for [Dholuo](https://en.wikipedia.org/wiki/Luo_dialect) ([Luo](https://en.wikipedia.org/wiki/Luo_people)) around the [Lake Victoria](https://en.wikipedia.org/wiki/Lake_Victoria) basin in western [Kenya](https://en.wikipedia.org/wiki/Kenya), [Uganda](https://en.wikipedia.org/wiki/Uganda), and northern [Tanzania](https://en.wikipedia.org/wiki/Tanzania).',
  Mandombe:
    'A geometric abugida invented in 1978 by [Wabeladio Payi](https://en.wikipedia.org/wiki/Wabeladio_Payi) in the [Democratic Republic of the Congo](https://en.wikipedia.org/wiki/Democratic_Republic_of_the_Congo) for [Kikongo](https://en.wikipedia.org/wiki/Kongo_language), [Lingala](https://en.wikipedia.org/wiki/Lingala), [Tshiluba](https://en.wikipedia.org/wiki/Luba-Kasai_language), [Swahili](https://en.wikipedia.org/wiki/Swahili_language), and other Bantu languages.',
  Kpelle:
    'An indigenous syllabary developed in the 1930s by Chief Gbili of Sanoyie in [Liberia](https://en.wikipedia.org/wiki/Liberia) for the [Kpelle language](https://en.wikipedia.org/wiki/Kpelle_language), written left-to-right in horizontal rows.',
  'Borama / Gadabuursi':
    'An alphabetic script devised around 1933 by [Sheikh Abdurahman Sheikh Nuur](https://en.wikipedia.org/wiki/Abdurahman_Sheikh_Nuur) in [Borama](https://en.wikipedia.org/wiki/Borama) (northwestern [Somalia](https://en.wikipedia.org/wiki/Somalia)) for writing [Somali](https://en.wikipedia.org/wiki/Somali_language).',
  Kaddare:
    'An indigenous alphabet invented in 1952 by [Hussein Sheikh Ahmed Kaddare](https://en.wikipedia.org/wiki/Hussein_Sheikh_Ahmed_Kaddare) for [Somali](https://en.wikipedia.org/wiki/Somali_language), featuring distinctive curved and looped letterforms.',
  'Sheek Bakrii Saphaloo':
    'An indigenous syllabary created in the 1950s by [Oromo](https://en.wikipedia.org/wiki/Oromo_people) scholar and poet [Sheikh Bakri Sapalo](https://en.wikipedia.org/wiki/Bakri_Sapalo) for writing [Afaan Oromo](https://en.wikipedia.org/wiki/Oromo_language) across [Oromia](https://en.wikipedia.org/wiki/Oromia).',
  'Nkyea / Adinkra':
    'A modern geometric alphabetic script inspired by traditional [Akan](https://en.wikipedia.org/wiki/Akan_people) [Adinkra](https://en.wikipedia.org/wiki/Adinkra_symbols) visual symbols from [Ghana](https://en.wikipedia.org/wiki/Ghana) and [Côte d’Ivoire](https://en.wikipedia.org/wiki/Ivory_Coast), adapted for [Akan](https://en.wikipedia.org/wiki/Akan_language)/[Twi](https://en.wikipedia.org/wiki/Twi), [Ewe](https://en.wikipedia.org/wiki/Ewe_language), [Fon](https://en.wikipedia.org/wiki/Fon_language), and neighbouring languages.',
  Carian:
    'An ancient Anatolian alphabet used in [Caria](https://en.wikipedia.org/wiki/Caria) (southwestern [Turkey](https://en.wikipedia.org/wiki/Turkey)) from the 7th to 3rd centuries BCE, famously attested in [Egypt](https://en.wikipedia.org/wiki/Egypt) by Carian mercenaries alongside Greek and Egyptian inscriptions.',
  Hatran:
    'A right-to-left Aramaic-derived script used in the caravan kingdom of [Hatra](https://en.wikipedia.org/wiki/Hatra) (northern [Iraq](https://en.wikipedia.org/wiki/Iraq)) between the 1st and 3rd centuries CE for monumental temple and civic inscriptions.',
  'Pollard (Miao)':
    'A unique abugida devised around 1905 by [Sam Pollard](https://en.wikipedia.org/wiki/Sam_Pollard_(missionary)) and [Miao](https://en.wikipedia.org/wiki/Miao_people) collaborators in [Yunnan](https://en.wikipedia.org/wiki/Yunnan) and [Guizhou](https://en.wikipedia.org/wiki/Guizhou), placing vowel signs above, beside, or below large consonant letters to encode tones.',
  Kharosthi:
    'An ancient right-to-left Indic abugida derived from [Imperial Aramaic](https://en.wikipedia.org/wiki/Aramaic_alphabet) (~3rd century BCE–3rd century CE), used across [Gandhara](https://en.wikipedia.org/wiki/Gandhara), [Punjab](https://en.wikipedia.org/wiki/Punjab), and [Silk Road](https://en.wikipedia.org/wiki/Silk_Road) oasis cities.',
  Thaana:
    'The modern right-to-left abugida of [Maldivian (Dhivehi)](https://en.wikipedia.org/wiki/Maldivian_language), developed in the 16th–18th centuries by combining Arabic and Indic numerals with Arabic-style vowel diacritics.',
  'Meitei Mayek':
    'The revived indigenous abugida of [Manipur](https://en.wikipedia.org/wiki/Manipur) ([Meitei / Manipuri](https://en.wikipedia.org/wiki/Meitei_language)), attested historically and restored for official, educational, and literary use across northeastern [India](https://en.wikipedia.org/wiki/Northeast_India).',
  'Ol Chiki':
    'A modern alphabetic script invented in 1925 by [Pandit Raghunath Murmu](https://en.wikipedia.org/wiki/Raghunath_Murmu) for [Santali](https://en.wikipedia.org/wiki/Santali_language), with letter shapes inspired by everyday natural forms and [Santal](https://en.wikipedia.org/wiki/Santal_people) cultural objects.',
  Lepcha:
    'An indigenous abugida (Róng) credited to King Chakdor Namgyal in the 18th century for the [Lepcha language](https://en.wikipedia.org/wiki/Lepcha_language) of [Sikkim](https://en.wikipedia.org/wiki/Sikkim), [Darjeeling](https://en.wikipedia.org/wiki/Darjeeling), and western [Bhutan](https://en.wikipedia.org/wiki/Bhutan).',
  Limbu:
    'An abugida ([Sirijonga script](https://en.wikipedia.org/wiki/Limbu_script)) revived in the 18th century by [Te-ongsi Sirijunga](https://en.wikipedia.org/wiki/Te-ongsi_Sirijunga) for the [Limbu (Yakthung)](https://en.wikipedia.org/wiki/Limbu_language) language of eastern [Nepal](https://en.wikipedia.org/wiki/Nepal) and [Sikkim](https://en.wikipedia.org/wiki/Sikkim).',
  Kaithi:
    'A historic rounded administrative script widely used across northern [India](https://en.wikipedia.org/wiki/North_India) ([Bihar](https://en.wikipedia.org/wiki/Bihar), [Uttar Pradesh](https://en.wikipedia.org/wiki/Uttar_Pradesh), and [Awadh](https://en.wikipedia.org/wiki/Awadh)) from the [Mughal period](https://en.wikipedia.org/wiki/Mughal_Empire) into the early 20th century for [Bhojpuri](https://en.wikipedia.org/wiki/Bhojpuri_language), [Maithili](https://en.wikipedia.org/wiki/Maithili_language), [Magahi](https://en.wikipedia.org/wiki/Magahi_language), and [Hindi](https://en.wikipedia.org/wiki/Hindi).',
  Siddham:
    'A graceful medieval northern Brahmic script (~6th–12th centuries CE) famous for transmitting [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) Buddhist mantras and sutras across [China](https://en.wikipedia.org/wiki/China), [Korea](https://en.wikipedia.org/wiki/Korea), and [Japan](https://en.wikipedia.org/wiki/Japan).',
  Newar:
    'The classical [Prachalit Nepal Lipi](https://en.wikipedia.org/wiki/Prachalit_Nepal_alphabet) abugida of the [Kathmandu Valley](https://en.wikipedia.org/wiki/Kathmandu_Valley), long used for [Newar (Nepal Bhasa)](https://en.wikipedia.org/wiki/Newar_language) and [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) manuscripts, inscriptions, and ritual texts.',
  'Pahawh Hmong':
    'An ingenious semi-syllabary revealed in 1959 by [Shong Lue Yang](https://en.wikipedia.org/wiki/Shong_Lue_Yang) in [Laos](https://en.wikipedia.org/wiki/Laos) for [Hmong Daw](https://en.wikipedia.org/wiki/White_Hmong_language) and [Hmong Njua](https://en.wikipedia.org/wiki/Green_Hmong_language), distinctive for writing the vowel rime before the initial consonant.',
  'Nyiakeng Puachue Hmong':
    'A left-to-right [Hmong](https://en.wikipedia.org/wiki/Hmong_language) alphabet devised in the 1980s by Reverend Chervang Kong Vue for White and Green Hmong communities across Southeast Asia and the diaspora.',
  Mro:
    'An indigenous left-to-right alphabet created in the 1980s by Menlay Murang (Manley Mro) for the [Mru/Mro language](https://en.wikipedia.org/wiki/Mru_language) of the [Chittagong Hill Tracts](https://en.wikipedia.org/wiki/Chittagong_Hill_Tracts) and [Arakan](https://en.wikipedia.org/wiki/Rakhine_State) borderlands.',
  Batak:
    'A historic Brahmi-derived abugida (Surat Batak) traditionally inscribed on bamboo and folded tree-bark books ([pustaha](https://en.wikipedia.org/wiki/Pustaha)) by [Batak](https://en.wikipedia.org/wiki/Batak) communities around [Lake Toba](https://en.wikipedia.org/wiki/Lake_Toba) in [North Sumatra](https://en.wikipedia.org/wiki/North_Sumatra).',
  Tagbanwa:
    'An indigenous [Palawan](https://en.wikipedia.org/wiki/Palawan) abugida (Apurahuano) descended from [Baybayin](https://en.wikipedia.org/wiki/Baybayin)/[Kawi](https://en.wikipedia.org/wiki/Kawi_script), traditionally inscribed on bamboo strips by [Tagbanwa](https://en.wikipedia.org/wiki/Tagbanwa_people) communities in the western [Philippines](https://en.wikipedia.org/wiki/Philippines).',
  Makasar:
    'The older cursive [Makassar](https://en.wikipedia.org/wiki/Makasar_script) script (Jangang-jangang / Ukiri’ Jangang-jangang, “bird script”) used in [South Sulawesi](https://en.wikipedia.org/wiki/South_Sulawesi) prior to the spread of Bugis-Makassar [Lontara](https://en.wikipedia.org/wiki/Lontara_script).',
  SignWriting:
    'A visual movement-writing system developed by [Valerie Sutton](https://en.wikipedia.org/wiki/Valerie_Sutton) in 1974 for transcribing signed languages directly via handshape, orientation, movement, facial expression, and spatial location.',
  ASLwrite:
    'An alphabetic-style writing system created by Adrean Clark and community contributors to record [American Sign Language](https://en.wikipedia.org/wiki/American_Sign_Language) directly using handshape, location, movement, and non-manual markers.',
};

export const WORLD_REALM_METADATA: Record<string, RealmLabelMeta> = {
  'realm-0': {
    id: 'realm-0',
    basicName: 'Tinariwen',
    simplifiedName: 'Sahara',
    hanzi: '風州',
    englishNames: ['Sahara Deserts'],
    hideSubtitleInSimplified: true,
    center: [9.5, 24.5],
    nativeAnchors: [
      {
        text: 'ⵜⵏⵔⵓⵏ',
        script: 'Tifinagh',
        transliteration: 'Tinariwen',
        lon: -2.0,
        lat: 23.2,
        wordNote:
          'Traditional consonantal [Tifinagh](https://en.wikipedia.org/wiki/Tifinagh) spelling of *tinariwen*, the [Tamasheq](https://en.wikipedia.org/wiki/Tamasheq_language) plural of *ténéré* ("deserts / open wildernesses"). Written with vowels, it is spelled ⵜⵉⵏⴰⵔⵉⵡⵉⵏ.',
      },
      {
        text: 'صَحَارَى',
        script: 'Arabic',
        transliteration: 'Ṣaḥārā',
        lon: 18.0,
        lat: 23.5,
        fontClass: 'font-arabic',
        wordNote:
          'Uses the [Arabic](https://en.wikipedia.org/wiki/Arabic) plural صَحَارَى (ṣaḥārā, "deserts") instead of the [Tuareg](https://en.wikipedia.org/wiki/Tuareg_people) Tinariwen (تيناريوين).',
      },
      {
        text: 'Ⲧⲟϣⲉⲣⲧ',
        script: 'Coptic',
        transliteration: 'Tošert',
        lon: 31.2,
        lat: 29.9,
        wordNote:
          'Tošert written in [Coptic](https://en.wikipedia.org/wiki/Coptic_language), derived from Ancient Egyptian [tꜣ dšrt](https://en.wikipedia.org/wiki/Deshret) ("Red Land" or desert), used for the lower [Nile](https://en.wikipedia.org/wiki/Nile) valley alongside [Tuareg](https://en.wikipedia.org/wiki/Tuareg_people) Tinariwen (Ⲧⲓⲛⲁⲣⲓⲟⲩⲉⲛ).',
      },
      {
        text: '𓇾𓈇𓅟𓂋𓏏𓈉',
        script: 'Egyptian Hieroglyphs',
        transliteration: 'tꜣ dšrt',
        lon: 31.4,
        lat: 27.6,
        fontClass: 'font-egyptian-hieroglyphs',
        glyphGroups: [
          {
            label: 'tꜣ',
            offsetYEm: -0.2,
            cells: [
              { glyph: '𓇾', row: 1, column: 1, fontWeight: 700 },
              { glyph: '𓈇', row: 2, column: 1, fontWeight: 700 },
            ],
          },
          {
            label: 'dšrt',
            cells: [
              {
                glyph: '𓅟',
                row: 1,
                column: 1,
                rowSpan: 2,
                fontScale: 1.5,
                alignSelf: 'end',
                fontWeight: 600,
              },
              { glyph: '𓂋', row: 1, column: 2, fontWeight: 700, strokeWidthEm: 0.012 },
              { glyph: '𓏏', row: 2, column: 2, fontWeight: 700, strokeWidthEm: 0.012 },
              {
                glyph: '𓈉',
                row: 1,
                column: 3,
                rowSpan: 2,
                fontScale: 1.08,
                fontWeight: 700,
                strokeWidthEm: 0.012,
              },
            ],
          },
        ],
        breakdown: '𓇾𓈇 : tꜣ | 𓅟𓂋𓏏𓈉 : dšrt',
        wordNoteParts: [
          { text: 'Ancient Egyptian ' },
          { text: '*tꜣ dšrt*', url: 'https://en.wikipedia.org/wiki/Deshret' },
          {
            text: ' means “Red Land,” the desert beyond the fertile Nile valley, contrasted with ',
          },
          { text: '𓇋𓄿𓏏𓊖', inlineGlyphLayout: 'kemet' },
          { text: ' ' },
          { text: '*Kmt* (*Kemet*)', url: 'https://en.wikipedia.org/wiki/Kemet' },
          {
            text: ', “Black Land,” referring to the dark, fertile Nile floodplain. The *kem-* root has been proposed as a source for Greek *khēmeia* and Arabic *al-kīmiyāʾ* (behind *alchemy* and, ultimately, *chemistry*), though that etymological link is disputed.',
          },
        ],
      },
      {
        text: '𐦘𐦕𐦏𐦁𐦘',
        script: 'Meroitic Hieroglyphs',
        transliteration: 'Tasereta',
        lon: 33.7489,
        lat: 16.9381,
        fontClass: 'font-meroitic',
        direction: 'rtl',
        wordNote:
          'The monumental hieroglyphic Meroitic equivalent of Coptic Tošert (Ancient Egyptian *tꜣ dšrt*, “Red Land” or desert), used here alongside the realm’s Tuareg name, Tinariwen.',
      },
      {
        text: '𐦴𐦱𐦫𐦡𐦴',
        script: 'Meroitic Cursive',
        transliteration: 'Tasereta',
        lon: 33.4,
        lat: 18.2,
        fontClass: 'font-meroitic',
        direction: 'rtl',
        wordNote:
          'Meroitic equivalent of Coptic Tošert (Ancient Egyptian *tꜣ dšrt*, “Red Land” or desert), used here alongside the realm’s Tuareg name, Tinariwen. This cursive form was used in [Nubia](https://en.wikipedia.org/wiki/Nubia)/[Kush](https://en.wikipedia.org/wiki/Kingdom_of_Kush).',
      },
      {
        text: '\u{16EB3}\u{16EBB}\u{16EC1}\u{16EBB}\u{16ECC}\u{16EBB}',
        script: 'Beria Erfe',
        transliteration: 'Sahara',
        lon: 22.8,
        lat: 15.8,
        fontClass: 'font-beria-erfe',
        wordNote:
          'Sahara written in [Beria Erfe](https://en.wikipedia.org/wiki/Zaghawa_script) ([Zaghawa](https://en.wikipedia.org/wiki/Zaghawa_people) Beria) rather than Tinariwen (\u{16EB5}\u{16EC2}\u{16EC7}\u{16EBB}\u{16ECC}\u{16EC2}\u{16ED2}\u{16EBE}\u{16EC7}); used in eastern [Chad](https://en.wikipedia.org/wiki/Chad) and [Darfur](https://en.wikipedia.org/wiki/Darfur).',
      },
    ],
    etymology:
      'From [Tamasheq](https://en.wikipedia.org/wiki/Tamasheq_language) *tinariwen* (spelled consonantly ⵜⵏⵔⵓⵏ, or ⵜⵉⵏⴰⵔⵉⵡⵉⵏ with vowels in Tifinagh), the plural of *ténéré* ("desert" or "open wilderness"), referring to the distinct desert landscapes—[ergs](https://en.wikipedia.org/wiki/Erg_(landform)), [regs](https://en.wikipedia.org/wiki/Desert_pavement), and [hamadas](https://en.wikipedia.org/wiki/Desert_pavement)—that make up the Sahara (from Arabic *ṣaḥrāʾ*, "great desert"). The name is also widely known through the Tuareg band Tinariwen.',
    hanziNote:
      'A coined name, 風州 (*Fēngzhōu*, "Wind Realm") combines 風 (*fēng*, "wind") with 州 (*zhōu*, "realm/province"), evoking the Sahara’s characteristic winds. It replaces the earlier 亢州 (*Kàngzhōu*, "High / Parched Realm"), which emphasized the desert’s heat and aridity.',
  },
  'realm-1': {
    id: 'realm-1',
    basicName: 'Farafina',
    simplifiedName: 'Farafina',
    hanzi: '川州',
    englishNames: ['Guinea'],
    center: [-1.8, 10.6],
    nativeAnchors: [
      { text: 'ߝߊߙߊߝߌߣ', script: "N'Ko", transliteration: 'Farafina', lon: -8.6, lat: 10.6 },
      { text: '𞤊𞤢𞤪𞤢𞤬𞤭𞤲𞤢', script: 'Adlam', tooltipScriptName: 'Adlam (Fulfulde)', transliteration: 'Farafina', lon: -12.0, lat: 12.2 },
      { text: 'ꕘꕟꔱꕯ', script: 'Vai', transliteration: 'Farafina', lon: -11.3, lat: 6.2 },
      { text: '𖫓𖫧𖫞𖫧𖫓𖫭𖫐𖫧', script: 'Bassa Vah', transliteration: 'Farafina', lon: -7.5, lat: 5.1, breakdownNote: 'Bassa Vah has no letter for r; 𖫞 (do) stands in as a placeholder.' },
      { text: '𞡛𞠷𞡚𞡤', script: 'Mende Kikakui', transliteration: 'Farafina', lon: -11.9, lat: 8.6 },
      { text: 'فَارَفِنَا', script: 'Ajami (Arabic)', transliteration: 'Farafina', lon: 7.2, lat: 11.4, fontClass: 'font-arabic' },
      { text: '\u{10D60}\u{10D4A}\u{10D7E}\u{10D4A}\u{10D80}\u{10D4B}\u{10D81}\u{10D4A}', script: 'Garay', transliteration: 'Farafina', lon: -15.4, lat: 14.7, fontClass: 'font-garay' },
      { text: '𖹊𖹍𖹜𖹍𖹊𖹋𖹛𖹍', script: 'Medefaidrin', tooltipScriptName: 'Medefaidrin (Ibibio)', transliteration: 'Farafina', lon: 8.1, lat: 4.4, fontClass: 'font-medefaidrin' },
      {
        text: 'ꛭꛑꛋꛛ',
        script: 'Bamum',
        transliteration: 'Farafina',
        lon: 10.9,
        lat: 5.9,
        fontClass: 'font-bamum',
        wordNote:
          'Farafina written in the [Bamum](https://en.wikipedia.org/wiki/Bamum_script) syllabary from western [Cameroon](https://en.wikipedia.org/wiki/Cameroon).',
      },
      {
        text: 'Farafina',
        script: 'Ńdébé',
        tooltipScriptName: 'Ńdébé (Igbo)',
        transliteration: 'Farafina',
        lon: 6.4,
        lat: 6.9,
        imageUrl: '/assets/ndebe-farafina.png?v=2',
        imageHeight: 14,
        imageAspect: 3.33,
        wordNote:
          'Farafina written in the [Ńdébé](https://ndebe.org) script for [Igbo](https://en.wikipedia.org/wiki/Igbo_language), from southeastern [Nigeria](https://en.wikipedia.org/wiki/Nigeria).',
        breakdownItems: [
          { imageUrl: '/assets/ndebe-2.png', label: 'fa', width: 28, height: 34 },
          { imageUrl: '/assets/ndebe-3.png', label: 'ra', width: 28, height: 34 },
          { imageUrl: '/assets/ndebe-4.png', label: 'fi', width: 28, height: 34 },
          { imageUrl: '/assets/ndebe-5.png', label: 'na', width: 28, height: 34 },
        ],
      },
      {
        text: 'Farafina',
        script: 'Kpelle',
        transliteration: 'Farafina',
        lon: -9.5,
        lat: 7.7,
        imageUrl: '/assets/script-kpelle.png?v=2',
        imageHeight: 13,
        imageAspect: 4.35,
        wordNote:
          'Farafina written in the [Kpelle](https://en.wikipedia.org/wiki/Kpelle_syllabary) syllabary from [Liberia](https://en.wikipedia.org/wiki/Liberia) and southern [Guinea](https://en.wikipedia.org/wiki/Guinea).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-kpelle-0.png?v=3', label: 'fa', width: 25, height: 28 },
          { imageUrl: '/assets/glyph-kpelle-1.png?v=3', label: 'ra', width: 31, height: 28 },
          { imageUrl: '/assets/glyph-kpelle-2.png?v=3', label: 'fi', width: 31, height: 28 },
          { imageUrl: '/assets/glyph-kpelle-3.png?v=3', label: 'na', width: 31, height: 28 },
        ],
      },
      {
        text: 'Farafina',
        script: 'Nkyea / Adinkra',
        transliteration: 'Farafina',
        lon: -0.5,
        lat: 6.9,
        imageUrl: '/assets/script-adinkra.png?v=2',
        imageHeight: 10,
        imageAspect: 7.37,
        wordNote:
          'Farafina written in Nkyea / [Adinkra](https://en.wikipedia.org/wiki/Adinkra_symbols), used for [Akan](https://en.wikipedia.org/wiki/Akan_language) / [Twi](https://en.wikipedia.org/wiki/Twi), [Ewe](https://en.wikipedia.org/wiki/Ewe_language), and [Fon](https://en.wikipedia.org/wiki/Fon_language) in [Ghana](https://en.wikipedia.org/wiki/Ghana), [Togo](https://en.wikipedia.org/wiki/Togo), and [Benin](https://en.wikipedia.org/wiki/Benin).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-adinkra-0.png', label: 'F', width: 24, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-1.png', label: 'a', width: 27, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-2.png', label: 'r', width: 25, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-3.png', label: 'a', width: 27, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-4.png', label: 'f', width: 24, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-5.png', label: 'i', width: 28, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-6.png', label: 'n', width: 28, height: 28 },
          { imageUrl: '/assets/glyph-adinkra-7.png', label: 'a', width: 28, height: 28 },
        ],
      },
      {
        text: 'Farafina',
        script: 'Oduduwa',
        tooltipScriptName: 'Oduduwa (Yorùbá)',
        transliteration: 'Farafina',
        direction: 'rtl',
        lon: 3.8,
        lat: 8.0,
        imageUrl: '/assets/script-oduduwa.png?v=2',
        imageHeight: 14,
        popupImageHeight: 20,
        imageAspect: 3.49,
        wordNote:
          'Farafina written in the right-to-left [Oduduwa](https://en.wikipedia.org/wiki/Oduduwa_script) script for [Yoruba](https://en.wikipedia.org/wiki/Yoruba_language), from southwestern [Nigeria](https://en.wikipedia.org/wiki/Nigeria).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-oduduwa-5.png', label: 'f', width: 18, height: 28 },
          { imageUrl: '/assets/glyph-oduduwa-4.png', label: 'ra', width: 18, height: 28 },
          { imageUrl: '/assets/glyph-oduduwa-3.png', label: 'f', width: 18, height: 28 },
          { imageUrl: '/assets/glyph-oduduwa-2.png', label: 'i', width: 10, height: 28 },
          { imageUrl: '/assets/glyph-oduduwa-1.png', label: 'n', width: 18, height: 28 },
          { imageUrl: '/assets/glyph-oduduwa-0.png', label: 'a', width: 18, height: 28 },
        ],
      },
      {
        text: 'Farafina',
        script: 'Neo-Nsibidi',
        transliteration: 'Farafina',
        lon: 8.8,
        lat: 5.6,
        imageUrl: '/assets/glyph-nsibidi-farafina.png',
        imageHeight: 24,
        imageAspect: 0.833,
        wordNote:
          'Neo-Nsibidi compound glyph pairing a T-ended crossroads (bounded territory) pierced through a grounded earth bar (land) with a solid-filled quadrant dot (blackness / deep soil) to render “Farafina” (“Black Land”).',
        scriptHistory:
          'An ancient semasiographic writing system of ideograms and pictograms originating in the Cross River region of southeastern Nigeria and southwestern Cameroon, shared across Ejagham, Efik, Igbo, and Ibibio communities for civic records, diplomacy, and Ekpe society traditions, here adapted into a modern logographic compound for continental edaphic geography.',
        breakdownItems: [
          { imageUrl: '/assets/glyph-nsibidi-bd-0.png', label: 'territory', width: 28, height: 34 },
          { imageUrl: '/assets/glyph-nsibidi-bd-1.png', label: 'earth / land', width: 62, height: 6 },
          { imageUrl: '/assets/glyph-nsibidi-bd-2.png', label: 'black', width: 16, height: 16 },
        ],
        breakdownNote: 'Compound elements from left to right: territory · earth / land · black.',
      },
    ],
    etymology:
      'Draws on [Manding](https://en.wikipedia.org/wiki/Manding_languages) *Farafina*, a widely used West African endonym for the continent as a whole. It combines *fara* ("skin," "body," "surface," or "land") with *fin* ("black") to form *farafin* ("Black person"), plus the locative suffix *-la / -na* ("land / place of")—literally "land of Black people," reclaiming Africa’s own geographic vocabulary in place of a colonial coastal exonym.\n\n"Guinea" is believed to be a Portuguese borrowing from the [Berber](https://en.wikipedia.org/wiki/Berber_languages) term *Ghinawen* (sometimes Arabized as غِنَاوَة *Ghinawah* or *Ghinewah*) meaning "the burnt people" (analogous to the [Classical Greek](https://en.wikipedia.org/wiki/Ancient_Greek) Αἰθίοψ *Aithiops*, "of the burned face"). The Tamazight terms *aginaw* and *Akal n-Iguinawen* mean "black" and "land of the black folks," respectively.',
    hanziNote:
      '川州 ("River Realm"): reflects West Africa’s defining great river basins—the Niger, Senegal, Gambia, and Volta.',
  },
  'realm-2': {
    id: 'realm-2',
    basicName: 'Bênzere',
    simplifiedName: 'Zaire',
    hanzi: '心州',
    englishNames: ['Zaïre'],
    center: [20.5, -2.5],
    atlasCenter: [20.5, -6.5],
    nativeAnchors: [
      {
        text: 'Bênzere',
        script: 'Mandombe',
        transliteration: 'Bênzere',
        lon: 15.6,
        lat: -5.2,
        imageUrl: '/assets/script-mandombe.png',
        imageHeight: 18,
        imageAspect: 2.7,
        wordNote:
          'Bênzere written in [Mandombe](https://en.wikipedia.org/wiki/Mandombe_script), used for [Kikongo](https://en.wikipedia.org/wiki/Kongo_language), [Lingala](https://en.wikipedia.org/wiki/Lingala), [Tshiluba](https://en.wikipedia.org/wiki/Luba-Kasai_language), and [Swahili](https://en.wikipedia.org/wiki/Swahili_language) in the [Congo Basin](https://en.wikipedia.org/wiki/Congo_Basin).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-mandombe-0.png?v=2', label: 'Bê', width: 26, height: 30 },
          { imageUrl: '/assets/glyph-mandombe-1.png?v=2', label: 'nze', width: 24, height: 30 },
          { imageUrl: '/assets/glyph-mandombe-2.png?v=2', label: 're', width: 24, height: 30 },
        ],
      },
    ],
    etymology:
      'Combines the [Sango](https://en.wikipedia.org/wiki/Sango_language) prefix *bê-* ("heart," "center," or "core"—used geographically to denote the interior or central homeland, as in the Central African Republic’s Sango name *Bêafrîka*, *Ködörösêse tî Bêafrîka*, literally "heart of Africa") with [Kikongo](https://en.wikipedia.org/wiki/Kongo_language) *nzere*, from the phrase [*nzere o nzadi* / *nzadi o nzere*](https://en.wikipedia.org/wiki/Congo_River) ("the river that swallows all rivers"), the same historic root behind both *Zaïre* and the Congo basin. The *bê-* prefix is also meant to recall the country- and place-forming prefixes found across many languages in this realm—such as *u-*, *bu-*, *vu-*, *ko-*/*ku-*, and *o-*—as in *Uburundi*, *Bufransa* ("France"), or *KuKongo* (the "Kingdom of Kongo"). *Nzere o nzadi* is a beautiful name and phrase: the *nzadi* really is the core, defining geographic feature of this realm, even if it is not the sole watershed.\n\nThe inclusion of *Zaire* as the simplified English gloss carries conflicted feelings. Derived from the Portuguese rendering of *nzere o nzadi*, the name holds deep geographic beauty and historical weight, yet much of that weight is inseparable from the pain and suffering wrought by Mobutu Sese Seko’s regime. It is not my place to reclaim a name burdened by that history. It is intended for *Bênzere* to stand apart as a broader, newly formed regional name. Still, because *Zaire* is the direct historical Anglicization of the same *nzere* root, it remains the most logical simplified rendering on this map.',
    hanziNote:
      '心州 ("Heart Realm"): builds directly off Sango *bê* ("heart / centre / inner core") at the heart of the African continent.',
  },
  'realm-3': {
    id: 'realm-3',
    basicName: 'oMzansi',
    simplifiedName: 'Mzansia',
    hanzi: '南州',
    englishNames: ['Azania'],
    displayLabel: 'oMZANSI',
    center: [24.2, -23.8],
    nativeAnchors: [
      {
        text: 'oMzansi',
        script: 'Ditema tsi Dinoko',
        transliteration: 'oMzansi',
        lon: 27.6,
        lat: -29.2,
        imageUrl: '/assets/ditema-omzansi.png',
        imageHeight: 28,
        imageAspect: 1.96,
        wordNote:
          'oMzansi written as a [Ditema tsi Dinoko](https://en.wikipedia.org/wiki/Ditema_tsa_Dinoko) syllabic ligature (/o/, /m̩/, /za/, /nsi/) from [Lesotho](https://en.wikipedia.org/wiki/Lesotho) and [Southern Africa](https://en.wikipedia.org/wiki/Southern_Africa).',
        breakdownItems: [
          { imageUrl: '/assets/ditema-o.png', label: '/o/', width: 28, height: 32 },
          { imageUrl: '/assets/ditema-m.png', label: '/m\u0329/', width: 32, height: 32 },
          { imageUrl: '/assets/ditema-za.png', label: '/za/', width: 36, height: 30 },
          { imageUrl: '/assets/ditema-nsi.png', label: '/nsi/', width: 31, height: 36 },
        ],
      },
    ],
    etymology:
      'Built from [isiXhosa](https://en.wikipedia.org/wiki/Xhosa_language) *umzantsi* ("south"), widely embraced as an endonym for South Africa, prefixed with *o-*, evoking the place-forming *o-* prefix prominent across Namibian Bantu languages—such as [Oshiwambo](https://en.wikipedia.org/wiki/Ovambo_language) and [Otjiherero](https://en.wikipedia.org/wiki/Herero_language)—in well-known place names like [Okahandja](https://en.wikipedia.org/wiki/Okahandja), [Otjiwarongo](https://en.wikipedia.org/wiki/Otjiwarongo), [Oshakati](https://en.wikipedia.org/wiki/Oshakati), [Ondangwa](https://en.wikipedia.org/wiki/Ondangwa), [Omaruru](https://en.wikipedia.org/wiki/Omaruru), [Oshikoto](https://en.wikipedia.org/wiki/Oshikoto_Region), [Omusati](https://en.wikipedia.org/wiki/Omusati_Region), [Oshana](https://en.wikipedia.org/wiki/Oshana_Region), and [Otjomuise](https://en.wikipedia.org/wiki/Windhoek) (Windhoek). It sits alongside Namibia’s broader linguistic landscape, notably [Khoekhoegowab](https://en.wikipedia.org/wiki/Khoekhoe_language) (also called *Nama-Damara* or *Nama/Damara/Haiǁom*, Namibia’s most widely spoken Khoe-Kwadi click language, which marks places with suffixes like *-b* and *-s* rather than *o-* prefixes). Keeping the leading *o* lowercase follows Bantu—especially abeNguni—capitalization conventions, while the round shape of *o* nods to the variety of place-forming prefixes across Southern Africa.',
    hanziNote:
      '南州 ("Southern Realm"): reflects *umzantsi* ("south") at the southern tip of Africa.',
  },
  'realm-4': {
    id: 'realm-4',
    basicName: 'Umashariki',
    simplifiedName: 'Masharikia',
    hanzi: '日州',
    englishNames: ['Azania'],
    center: [40.0, 2.5],
    nativeAnchors: [
      { text: 'ኡማሻሪኪ', script: "Ge'ez", transliteration: 'Umashariki', lon: 39.2, lat: 9.4 },
      { text: '𐒚𐒑𐒖𐒉𐒖𐒇𐒘𐒏𐒘', script: 'Osmanya', tooltipScriptName: 'Osmanya (Somali)', transliteration: 'Umashariki', lon: 45.6, lat: 6.4 },
      { text: 'أُمَشَرِيكِي', script: 'Arabic', transliteration: 'Umashariki', lon: 39.8, lat: -3.8, fontClass: 'font-arabic' },
      {
        text: 'Umashariki',
        script: 'Borama / Gadabuursi',
        tooltipScriptName: 'Borama (Gadabuursi)',
        transliteration: 'Umashariki',
        lon: 43.8,
        lat: 10.2,
        imageUrl: '/assets/script-borama.png?v=2',
        imageHeight: 11,
        imageAspect: 5.25,
        wordNote:
          'Umashariki written in the [Borama](https://en.wikipedia.org/wiki/Borama_alphabet) (Gadabuursi) script for [Somali](https://en.wikipedia.org/wiki/Somali_language), developed in northwestern [Somalia](https://en.wikipedia.org/wiki/Somalia).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-borama-0.png', label: 'U', width: 25, height: 28 },
          { imageUrl: '/assets/glyph-borama-1.png', label: 'm', width: 24, height: 28 },
          { imageUrl: '/assets/glyph-borama-2.png', label: 'a', width: 23, height: 28 },
          { imageUrl: '/assets/glyph-borama-3.png', label: 'sh', width: 21, height: 28 },
          { imageUrl: '/assets/glyph-borama-4.png', label: 'a', width: 23, height: 28 },
          { imageUrl: '/assets/glyph-borama-5.png', label: 'r', width: 15, height: 28 },
          { imageUrl: '/assets/glyph-borama-6.png', label: 'i', width: 8, height: 28 },
          { imageUrl: '/assets/glyph-borama-7.png', label: 'k', width: 24, height: 28 },
          { imageUrl: '/assets/glyph-borama-8.png', label: 'i', width: 8, height: 28 },
        ],
      },
      {
        text: 'Umashariki',
        script: 'Kaddare',
        tooltipScriptName: 'Kaddare (Somali)',
        transliteration: 'Umashariki',
        lon: 47.2,
        lat: 3.8,
        imageUrl: '/assets/script-kaddare.png?v=2',
        imageHeight: 11,
        imageAspect: 5.32,
        wordNote:
          'Umashariki written in the [Kaddare](https://en.wikipedia.org/wiki/Kaddare_script) script for [Somali](https://en.wikipedia.org/wiki/Somali_language), developed in central [Somalia](https://en.wikipedia.org/wiki/Somalia).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-kaddare-0.png', label: 'U', width: 22, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-1.png', label: 'm', width: 23, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-2.png', label: 'a', width: 22, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-3.png', label: 'sh', width: 20, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-4.png', label: 'a', width: 22, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-5.png', label: 'r', width: 16, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-6.png', label: 'i', width: 8, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-7.png', label: 'k', width: 14, height: 28 },
          { imageUrl: '/assets/glyph-kaddare-8.png', label: 'i', width: 8, height: 28 },
        ],
      },
      {
        text: 'Umashariki',
        script: 'Sheek Bakrii Saphaloo',
        tooltipScriptName: 'Saphaloo (Oromo)',
        transliteration: 'Umashariki',
        lon: 40.4,
        lat: 6.5,
        imageUrl: '/assets/script-saphaloo.png',
        imageHeight: 12,
        imageAspect: 4.86,
        wordNote:
          'Umashariki written in [Sheek Bakrii Saphaloo](https://en.wikipedia.org/wiki/Bakri_Sapalo)’s syllabary for [Oromo](https://en.wikipedia.org/wiki/Oromo_language), developed in [Oromia](https://en.wikipedia.org/wiki/Oromia).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-saphaloo-0.png?v=2', label: 'U', width: 31, height: 30 },
          { imageUrl: '/assets/glyph-saphaloo-1.png?v=2', label: 'ma', width: 27, height: 30 },
          { imageUrl: '/assets/glyph-saphaloo-2.png?v=2', label: 'sha', width: 24, height: 30 },
          { imageUrl: '/assets/glyph-saphaloo-3.png?v=2', label: 'ri', width: 24, height: 30 },
          { imageUrl: '/assets/glyph-saphaloo-4.png?v=2', label: 'ki', width: 26, height: 30 },
        ],
      },
      {
        text: 'Umashariki',
        script: 'Ndiko Jonam',
        transliteration: 'Umashariki',
        lon: 34.2,
        lat: -0.4,
        imageUrl: '/assets/script-ndiko-jonam.png?v=2',
        imageHeight: 14,
        imageAspect: 3.44,
        wordNote:
          'Umashariki written in [Ndiko Jonam](https://omniglot.com/writing/luo.htm) for [Dholuo](https://en.wikipedia.org/wiki/Luo_dialect) ([Luo](https://en.wikipedia.org/wiki/Luo_people)), spoken around [Lake Victoria](https://en.wikipedia.org/wiki/Lake_Victoria).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-ndiko-0.png?v=2', label: 'U', width: 15, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-1.png?v=2', label: 'm', width: 12, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-2.png?v=2', label: 'a', width: 11, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-3.png?v=2', label: 'sh', width: 12, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-4.png?v=2', label: 'a', width: 11, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-5.png?v=2', label: 'r', width: 12, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-6.png?v=2', label: 'i', width: 10, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-7.png?v=2', label: 'k', width: 10, height: 30 },
          { imageUrl: '/assets/glyph-ndiko-8.png?v=2', label: 'i', width: 11, height: 30 },
        ],
      },
      {
        text: 'Umashariki',
        script: 'Mwangwego',
        transliteration: 'Umashariki',
        lon: 34.0,
        lat: -12.6,
        imageUrl: '/assets/script-mwangwego.png',
        imageHeight: 14,
        imageAspect: 3.64,
        wordNote:
          'Umashariki written in the [Mwangwego](https://en.wikipedia.org/wiki/Mwangwego_script) script for [Chewa](https://en.wikipedia.org/wiki/Chewa_language), [Tumbuka](https://en.wikipedia.org/wiki/Tumbuka_language), [Yao](https://en.wikipedia.org/wiki/Yao_language), and [Ngoni](https://en.wikipedia.org/wiki/Ngoni_people), developed in [Malawi](https://en.wikipedia.org/wiki/Malawi).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-mwangwego-0.png', label: 'U', width: 27, height: 28 },
          { imageUrl: '/assets/glyph-mwangwego-1.png', label: 'ma', width: 16, height: 28 },
          { imageUrl: '/assets/glyph-mwangwego-2.png', label: 'sha', width: 16, height: 28 },
          { imageUrl: '/assets/glyph-mwangwego-3.png', label: 'ri', width: 22, height: 28 },
          { imageUrl: '/assets/glyph-mwangwego-4.png', label: 'ki', width: 19, height: 28 },
        ],
      },
    ],
    etymology:
      'Combines [Swahili](https://en.wikipedia.org/wiki/Swahili_language) *U-* (a country/place-forming prefix) with *mashariki* ("the East," ultimately from Arabic *sharq*, with cognates like Ethiopian Ge’ez/Amharic ምሥራቃዊ *misraqawi*). The root is echoed today in the [East African Community](https://en.wikipedia.org/wiki/East_African_Community) (*Jumuiya ya Afrika Mashariki*), whose Swahili name uses *Mashariki* to anchor the region. Paired with Azania, a classical Indian Ocean name recorded in the 1st-century [*Periplus of the Erythraean Sea*](https://en.wikipedia.org/wiki/Periplus_of_the_Erythraean_Sea) for the East African coast.',
    hanziNote:
      '日州 ("Sun / Sunrise Realm"): refers to the east and sunrise, paired with 月州 (Nosy Bahari). An alternative hanzi is 旦 (*dàn*, "dawn / daybreak"), depicting the sun (日) rising above the horizon (一).',
  },
  'realm-5': {
    id: 'realm-5',
    basicName: 'Nosy Bahari',
    simplifiedName: 'Baharia',
    hanzi: '月州',
    englishNames: ['Qumr', 'Wāqwāq'],
    center: [49.6, -19.2],
    nativeAnchors: [
      { text: 'نُسِبَهارِي', script: 'Sorabe / Arabic', transliteration: 'Nosy Bahari', lon: 49.8, lat: -21.2, fontClass: 'font-arabic' },
    ],
    etymology:
      'Pairs [Malagasy](https://en.wikipedia.org/wiki/Malagasy_language) *nosy* ("island," cognate with Austronesian *nusa*) and *bahari* ("sea/ocean," borrowed from Arabic *baḥr* via Swahili and Comorian trade routes). Accompanied by medieval Indian Ocean names *Qumr* (tied to the Comoros) and *Wāqwāq*, used by Arab and Persian geographers for Madagascar and distant eastern islands.',
    hanziNote:
      '月州 ("Moon Realm"): derived from the Arabic/historic name of the Comoros, *al-Qumr* ("the Moon"), paired with 日州 (Umashariki).',
  },
  'realm-6': {
    id: 'realm-6',
    basicName: 'The Merkaz',
    simplifiedName: 'Markasia',
    hanzi: '門州',
    englishNames: ['Markasia'],
    center: [50.0, 31.5],
    atlasCenter: [50.0, 36.0],
    nativeAnchors: [
      { text: 'المركز', script: 'Arabic', transliteration: 'al-Markaz', lon: 44.5, lat: 23.6, fontClass: 'font-arabic' },
      { text: 'مرکز', script: 'Persian', transliteration: 'Markaz', lon: 51.4, lat: 35.68, fontClass: 'font-arabic' },
      { text: 'ܡܪܟܙܐ', script: 'Syriac', transliteration: 'Markzā', lon: 41.2, lat: 36.2 },
      { text: 'ࠄࠌࠓࠊࠆ', script: 'Samaritan Hebrew', transliteration: 'ha-Merkaz', lon: 35.25, lat: 32.22, labelOffsetY: -12 },
      { text: 'המרכז', script: 'Hebrew', transliteration: 'ha-Merkaz', lon: 35.21, lat: 31.78, fontClass: 'font-hebrew', labelOffsetY: 12 },
      { text: '𐩣𐩧𐩫𐩸𐩬', script: 'Ancient South Arabian', transliteration: 'Mrkzn', lon: 45.8, lat: 15.2 },
      { text: '𐤄𐤌𐤓𐤊𐤆', script: 'Phoenician', transliteration: 'h-Mrkz', lon: 35.62, lat: 33.92 },
      { text: '𐺡𐺀𐺎𐺝𐺀𐺏', script: 'Yezidi', transliteration: 'Markaz', lon: 42.6, lat: 37.3 },
      {
        text: '𐢎𐢛𐢏𐢈𐢀',
        script: 'Nabataean',
        transliteration: 'Markazā',
        lon: 36.4,
        lat: 28.6,
        fontClass: 'font-nabataean',
        wordNote:
          'The final 𐢀 is Nabataean’s distinct final form of aleph (ʾālep), unlike the ordinary 𐢁. In Aramaic, final -ʾ marks the emphatic state—the equivalent of “the”—so *markaz* becomes *markazā*, “the center.” This spelling also has 𐢈 (wawation) before final aleph; wawation often appears in Arabic-origin names, though the emphatic state usually ends directly in -ʾ.',
      },
      { text: '𐡌𐡓𐡊𐡆𐡀', script: 'Imperial Aramaic', transliteration: 'Mrkzʾ', lon: 38.8, lat: 34.2 },
      {
        text: '𐡬𐡴𐡪𐡦𐡠',
        script: 'Palmyrene',
        transliteration: 'Markazā',
        lon: 38.9,
        lat: 32.8,
        fontClass: 'font-palmyrene',
        direction: 'rtl',
        wordNote:
          'Final aleph (𐡠) marks the Aramaic emphatic state, the equivalent of “the”: *markaz* becomes *markazā*, “the center.” Palmyrene writes the ordinary aleph at the end of this word; unlike the Nabataean form, this spelling has no preceding wawation.',
      },
      { text: '𐣬𐣣𐣪𐣦𐣠', script: 'Hatran', transliteration: 'Markazā', lon: 42.7, lat: 35.6, fontClass: 'font-hatran', direction: 'rtl', wordNote: 'Markazā written in [Hatran Aramaic](https://en.wikipedia.org/wiki/Hatran_alphabet), historically used at [Hatra](https://en.wikipedia.org/wiki/Hatra) in northern [Iraq](https://en.wikipedia.org/wiki/Iraq).' },
      { text: '𐪀𐪃𐪇𐪋𐪘', script: 'Ancient North Arabian', transliteration: 'ham-Markaz', lon: 41.2, lat: 27.6, fontClass: 'font-old-north-arabian', direction: 'rtl' },
      { text: 'ࡂࡌࡀࡓࡊࡀࡆࡀ', script: 'Mandaic', transliteration: 'Markazā', lon: 47.0, lat: 31.3 },
      { text: '𐎎𐎗𐎋𐎇', script: 'Ugaritic', transliteration: 'Mrkz', lon: 35.8, lat: 35.8 },
      { text: '𐎶𐎼𐎣𐏀', script: 'Old Persian', transliteration: 'Markaz', lon: 52.8, lat: 28.4 },
      { text: '𐬨𐬀𐬭𐬐𐬀𐬰', script: 'Avestan', transliteration: 'Markaz', lon: 59.5, lat: 34.2 },
      { text: '𐭬𐭫𐭪𐭦', script: 'Inscriptional Pahlavi', transliteration: 'Markaz', lon: 51.8, lat: 33.4 },
      { text: '𐭌𐭓𐭊𐭆', script: 'Inscriptional Parthian', transliteration: 'Markaz', lon: 54.3481, lat: 36.1683, fontClass: 'font-inscriptional-parthian', direction: 'rtl' },
      { text: '𐮋𐮊𐮈𐮅', script: 'Psalter Pahlavi', transliteration: 'Markaz', lon: 56.8, lat: 30.8 },
      { text: 'Մերկազ', script: 'Armenian', transliteration: 'Merkaz', lon: 44.8, lat: 40.3 },
      { text: 'მერქაზი', script: 'Georgian (Mkhedruli)', transliteration: 'Merkazi', lon: 43.3, lat: 42.2 },
      { text: 'ႫႤႰႵႠႦႨ', script: 'Georgian (Asomtavruli)', transliteration: 'Merkazi', lon: 41.5, lat: 43.0 },
      {
        text: '𒆳𒊮𒆠',
        script: 'Cuneiform',
        transliteration: 'KUR-ŠÀ-KI',
        lon: 44.4,
        lat: 33.0,
        fontClass: 'font-cuneiform',
        wordNote:
          '[Sumerian](https://en.wikipedia.org/wiki/Sumerian_language)/[Akkadian](https://en.wikipedia.org/wiki/Akkadian_language)-style logogram cluster placing 𒊮 (ŠÀ, "heart / interior") between KUR (𒆳, "land/mountain") and KI (𒆠, "place/earth") to represent "heartland" or "centre of lands".',
        breakdownNote: 'Alternative: 𒆳𒌘𒆠, using 𒌘 MURUB₄ (\'middle\').',
      },
      {
        text: '𐿬𐿳𐿪𐿦',
        script: 'Elymaic',
        transliteration: 'Mrkz',
        lon: 48.9,
        lat: 31.8,
        fontClass: 'font-elymaic',
        wordNote:
          'Markaz written in the [Elymaic](https://en.wikipedia.org/wiki/Elymaic_script) script of ancient [Elymais](https://en.wikipedia.org/wiki/Elymais) ([Khuzestan](https://en.wikipedia.org/wiki/Khuzestan_province)).',
      },
      {
        text: '\u{10949}\u{10940}\u{10954}\u{10956}\u{10940}\u{10959}',
        script: 'Sidetic',
        transliteration: 'Markaz',
        lon: 31.4,
        lat: 36.75,
        fontClass: 'font-sidetic',
        wordNote:
          'Markaz written in the ancient Anatolian script of [Side](https://en.wikipedia.org/wiki/Side,_Turkey) ([Pamphylia](https://en.wikipedia.org/wiki/Pamphylia)).',
      },
      {
        text: '𐠔𐠣𐠊𐠼',
        script: 'Cypriot Syllabary',
        transliteration: 'ma-ra-ka-za',
        lon: 33.3,
        lat: 35.1,
        fontClass: 'font-cypriot',
        wordNote:
          'Markaz (ma-ra-ka-za) written in the [Cypriot syllabary](https://en.wikipedia.org/wiki/Cypriot_syllabary) from [Cyprus](https://en.wikipedia.org/wiki/Cyprus).',
      },
      {
        text: '𔓤𔒅𔗷𔕪𔖩',
        script: 'Anatolian Hieroglyphs',
        transliteration: 'ma-ra/i-ka-za',
        lon: 33.4,
        lat: 38.6,
        fontClass: 'font-anatolian',
        wordNote:
          'Anatolian hieroglyphic spelling of *Markaz*. The opening REGIO sign is a silent determinative meaning “country / land”; the following signs spell *ma-ra/i-ka-za*. REGIO marks the name as a territory and is not part of its pronunciation.',
      },
      {
        text: '𐊎𐊀𐊕𐊋𐊀𐊈',
        script: 'Lycian',
        transliteration: 'Markaz',
        lon: 29.4,
        lat: 36.4,
        fontClass: 'font-lycian',
        wordNote:
          'Markaz written in the [Lycian](https://en.wikipedia.org/wiki/Lycian_alphabet) alphabet from ancient [Lycia](https://en.wikipedia.org/wiki/Lycia) (southwestern [Anatolia](https://en.wikipedia.org/wiki/Anatolia)).',
      },
      {
        text: '𐤪𐤠𐤭𐤨𐤠𐤹',
        script: 'Lydian',
        transliteration: 'Markac',
        lon: 28.0,
        lat: 38.65,
        fontClass: 'font-lydian',
        wordNote:
          'Markac written in the [Lydian](https://en.wikipedia.org/wiki/Lydian_alphabet) alphabet from ancient [Lydia](https://en.wikipedia.org/wiki/Lydia) (western [Anatolia](https://en.wikipedia.org/wiki/Anatolia)). There is no Z in Lydian, so C (𐤹) is chosen because it represents /ts/~/dz/.',
      },
      {
        text: '𐊪𐊠𐊥𐊼𐊠𐊰',
        script: 'Carian',
        transliteration: 'Markaz',
        lon: 28.3,
        lat: 37.25,
        fontClass: 'font-carian',
        direction: 'rtl',
        wordNote:
          'Markaz written in the [Carian](https://en.wikipedia.org/wiki/Carian_alphabets) alphabet (using s/ś for z) from ancient [Caria](https://en.wikipedia.org/wiki/Caria) (southwestern [Anatolia](https://en.wikipedia.org/wiki/Anatolia)).',
      },
    ],
    etymology:
      'From the [Semitic](https://en.wikipedia.org/wiki/Semitic_languages) root *r-k-z* ("to plant/centre"), yielding *markaz* ("centre, hub") across Arabic, Hebrew, Syriac, Persian, Armenian, and Georgian. Shown in its definite-article forms (*al-markaz*, *ha-merkaz*), it reflects Southwest Asia’s historic role as the crossroads linking three continents. The alternate name Markasia shifts the more Hebraic *merkaz* toward the *markaz* used in Arabic, Farsi, and most other regional languages, while also playing on *mark* (as in the Welsh Marches or Denmark, denoting a borderland) + Asia.',
    hanziNote:
      '門州 ("Gate / Doorway Realm"): marks the geographic gates and crossroads between continents. The character 門 (*mén*, simplified 门) can also denote a "school," "sect," "school of thought," or "tradition"—as in 佛門／佛门 ― *fómén* ("Buddhism") and 門生／门生 ― *ménshēng* ("disciple of a particular tradition")—referring to the religious and philosophical traditions originating in the region.',
  },
  'realm-7': {
    id: 'realm-7',
    basicName: 'Europa',
    simplifiedName: 'Europe',
    hanzi: '西州',
    englishNames: ['Europe'],
    displayLabel: 'EVROPA',
    center: [15.0, 49.8],
    atlasCenter: [15.0, 46.2],
    nativeAnchors: [
      { text: 'Европа', script: 'Cyrillic', transliteration: 'Evropa', lon: 28.5, lat: 49.0 },
      { text: 'Ευρώπη', script: 'Greek', transliteration: 'Eurṓpē', lon: 23.0, lat: 38.2 },
      { text: '𝔈𝔲𝔯𝔬𝔭𝔞', script: 'Fraktur / Blackletter', transliteration: 'Europa', lon: 10.4, lat: 51.1 },
      { text: '𐀁𐀄𐀫𐀞', script: 'Linear B', transliteration: 'E-u-ro-pa', lon: 22.8, lat: 37.1, fontClass: 'font-linearb' },
      { text: 'אייראָפּע', script: 'Yiddish (Hebrew)', transliteration: 'Eyrope', lon: 21.1, lat: 52.2 },
      { text: 'איברופה', script: 'Ladino (Hebrew)', transliteration: 'Evropa', lon: -3.7, lat: 40.3 },
      { text: '𐌄𐌖𐌛𐌏𐌐𐌀', script: 'Old Italic', transliteration: 'Europa', lon: 12.2, lat: 42.8 },
      { text: '𐌴𐌿𐍂𐍉𐍀𐌰', script: 'Gothic', transliteration: 'Europa', lon: 26.2, lat: 44.8 },
      { text: 'ᛖᚢᚱᛟᛈᚨ', script: 'Elder Futhark (Runic)', transliteration: 'Europa', lon: 14.8, lat: 60.5 },
      {
        text: 'ᛁᚢᚱᚢᛒᛅ',
        script: 'Younger Futhark (Runic)',
        transliteration: 'Europa',
        lon: 10.2,
        lat: 63.2,
        breakdownNote: 'Younger Futhark has no separate runes for e, o or p, so ᛁ, ᚢ and ᛒ stand in for them.',
      },
      { text: '᚛ᚓᚒᚏᚑᚚᚐ᚜', script: 'Ogham', transliteration: 'Europa', lon: -7.9, lat: 53.3, verticalKind: 'ogham' },
      { text: '𐲉𐳢𐳛𐳠𐳀', script: 'Old Hungarian', transliteration: 'Europa', lon: 19.6, lat: 47.1 },
      { text: 'ⰅⰖⰓⰑⰒⰀ', script: 'Glagolitic', transliteration: 'Europa', lon: 16.0, lat: 44.5 },
      { text: '𐕸𐖷𐖱𐖮𐖯𐖗', script: 'Vithkuqi', transliteration: 'Europa', lon: 21.2, lat: 40.2, fontClass: 'font-vithkuqi' },
      { text: '𐗊𐗤𐗝𐗚𐗛𐗀', script: 'Todhri', transliteration: 'Europa', lon: 19.1, lat: 42.2, fontClass: 'font-todhri' },
      { text: '𐔈𐔟𐔙𐔖𐔗𐔀', script: 'Elbasan', transliteration: 'Europa', lon: 20.2, lat: 41.2, fontClass: 'font-elbasan' },
      {
        text: '*𐘡𐘉𐘁𐘂',
        script: 'Linear A',
        transliteration: '*e-u-ro-pa',
        lon: 24.9,
        lat: 35.25,
        fontClass: 'font-lineara',
        wordNote:
          'Hypothetical [Minoan](https://en.wikipedia.org/wiki/Minoan_civilization) [Linear A](https://en.wikipedia.org/wiki/Linear_A) spelling (*e-u-ro-pa; the leading asterisk * marks a reconstructed form) using tentative sound values: 𐘡 (U+10621, AB038) = e, 𐘉 (U+10609, AB010) = u, 𐘁 (U+10601, AB002) = ro, 𐘂 (U+10602, AB003) = pa.',
      },
      { text: 'ᛖᚢᚱᚩᛈᚪ', script: 'Anglo-Saxon Futhorc', transliteration: 'Europa', lon: -1.6, lat: 52.4, fontClass: 'font-runic' },
      { text: '𐔴𐕞𐕙𐕒𐕢𐔰', script: 'Caucasian Albanian', transliteration: 'Europa', lon: 47.2, lat: 41.0 },
      { text: '𐍔𐍣𐍠𐍩𐍟𐍐', script: 'Old Permic', transliteration: 'Europa', lon: 50.8, lat: 61.5 },
      {
        text: 'E⭮ – Europe',
        script: 'SignWriting',
        transliteration: 'E⭮ – Europe',
        lon: 8.2,
        lat: 46.8,
        imageUrl: '/assets/script-signwriting-europe.png',
        imageHeight: 17,
        imageAspect: 1.64,
        wordNote:
          'The [International Sign](https://en.wikipedia.org/wiki/International_Sign) (IS) sign for [Europe](https://signdict.org/entry/1561-europa)—widely used across European sign languages—written in [SignWriting](https://en.wikipedia.org/wiki/SignWriting). The attached link for Europe comes from DGS, or German Sign Language, which is the same sign used for "Europe" in IS. DGS was chosen because its dictionary included SignWriting, and because Germany is fairly central in Europe.',
        breakdownItems: [
          {
            imageUrl: '/assets/script-signwriting-europe.png',
            label: 'E⭮',
            sublabel: 'Europe',
            width: 56,
            height: 34,
          },
        ],
      },
    ],
    etymology:
      'From [Ancient Greek](https://en.wikipedia.org/wiki/Ancient_Greek) Εὐρώπη (*Eurṓpē*)—sometimes linked to *eurýs* ("broad") + *ṓps* ("face/eye") or to a [Semitic](https://en.wikipedia.org/wiki/Semitic_languages) root *ʿereb* ("sunset/west")—first used in archaic Greek geography for the mainland west of the Aegean before encompassing the whole peninsula. Displayed on-map as EVROPA in classical Roman lapidary style.',
    hanziNote:
      '西州 ("Western Realm"): denotes the western edge of Eurasia in parallel with 東州 (East) and 北州 (North).',
  },
  'realm-8': {
    id: 'realm-8',
    basicName: 'Türstan',
    simplifiedName: 'Turstan',
    hanzi: '土州',
    englishNames: ['Turan', 'Tartary'],
    center: [68.0, 47.0],
    atlasCenter: [72.5, 47.0],
    nativeAnchors: [
      { text: '𐱅𐰇𐰼𐰾𐱃𐰣', script: 'Old Turkic', transliteration: 'Türstan', lon: 77.2, lat: 44.8 },
      { text: 'Түрстан', script: 'Cyrillic (Kazakh/Kyrgyz)', transliteration: 'Türstan', lon: 65.5, lat: 49.2 },
      { text: 'Тюрстан', script: 'Cyrillic (Russian/Tatar)', transliteration: 'Tyurstan', lon: 56.5, lat: 53.4 },
      { text: '𐾀𐽳𐽶𐽾𐽻𐾀𐽰𐽺', script: 'Old Uyghur', transliteration: 'Türstan', lon: 84.5, lat: 42.4, verticalKind: 'old-uyghur', fontClass: 'vertical-old-uyghur' },
      { text: 'تۈرستان', script: 'Uyghur Arabic', transliteration: 'Türstan', lon: 79.6, lat: 40.2, fontClass: 'font-arabic' },
      { text: '𐼷𐼴𐼸𐼼𐼷𐼰𐼻', script: 'Sogdian', transliteration: 'Türstan', lon: 66.9, lat: 39.7, fontClass: 'font-sogdian' },
      { text: '𐼚𐼇𐼘𐼙𐼚𐼀𐼎', script: 'Old Sogdian', transliteration: 'Türstan', lon: 64.4, lat: 40.9, fontClass: 'font-old-sogdian' },
      { text: '𐿄𐾶𐿂𐿃𐿄𐾰𐾾', script: 'Chorasmian', transliteration: 'Türstan', lon: 59.5, lat: 42.5, fontClass: 'font-chorasmian' },
      { text: '𑨙𑨂𑨫𑨳𑨰𑨳𑨙𑨝𑨳', script: 'Zanabazar Square', transliteration: 'Türstan', lon: 88.5, lat: 48.2, fontClass: 'font-zanabazar' },
      { text: '𑩫𑩒𑩼𑪁𑩫𑩙𑩵', script: 'Soyombo', transliteration: 'Türstan', lon: 92.8, lat: 45.8, fontClass: 'font-soyombo' },
      { text: 'تۇرستان', script: 'Arabic/Persian', transliteration: 'Tūristān', lon: 61.8, lat: 39.2, fontClass: 'font-arabic' },
      { text: 'Турстон', script: 'Tajik Cyrillic', transliteration: 'Turston', lon: 69.2, lat: 38.5 },
      { text: '𐫤𐫇𐫡𐫘𐫤𐫀𐫗', script: 'Manichaean', transliteration: 'Twrstan', lon: 88.2, lat: 42.8 },
    ],
    etymology:
      'Blends the ancient Iranic/Persianate name [Turan](https://en.wikipedia.org/wiki/Turan) (land of the *Tūr* peoples in the [Avesta](https://en.wikipedia.org/wiki/Avesta) and [*Shāhnāmeh*](https://en.wikipedia.org/wiki/Shahnameh)) with the shared suffix *-stan* ("land of"). Nudging *Tur-* slightly closer to *Türk* acknowledges Turkic-Iranic coexistence across Inner Asia without making the realm narrowly ethnocentric.\n\nIts historical alternative name, [Tartary](https://en.wikipedia.org/wiki/Tartary) (*Tartaria*), was used on European maps from the Middle Ages through the 19th century as a broad designation for much of Inner, Central, and Northern Asia—from the Caspian Sea and the Urals across the steppe to Mongolia and Siberia—as well as parts of eastern Europe north of the Black Sea. It derives from the ethnonym *Tatar* (a medieval Mongolic/Turkic confederation whose name Europeans attached to the Mongol Empire), altered by folk etymology in Latin and French to echo *Tartarus*, the Greek underworld, producing the extra *r* in *Tartar* and *Tartary*.',
    hanziNote:
      '土州 ("Earth / Soil Realm"): denotes the interior of Eurasia and roughly approximates the initial syllable of *Tür-* via Mandarin *tǔ* (土).',
  },
  'realm-9': {
    id: 'realm-9',
    basicName: 'Sibir',
    simplifiedName: 'Siberia',
    hanzi: '北州',
    englishNames: ['Siberia'],
    center: [101.0, 62.5],
    nativeAnchors: [
      { text: 'Сибир', script: 'Cyrillic', transliteration: 'Sibir', lon: 85.0, lat: 62.0 },
      { text: 'ᠰᠢᠪᠢᠷ', script: 'Traditional Mongolian', transliteration: 'Sibir', lon: 106.5, lat: 55.5, verticalKind: 'mongolian' },
      { text: 'ᠰᡳᠪᡳᡵ', script: 'Manchu', transliteration: 'Sibir', lon: 132.5, lat: 58.5, verticalKind: 'mongolian' },
      { text: '𐰾𐰃𐰋𐰃𐰼', script: 'Old Turkic', transliteration: 'Sibir', lon: 96.0, lat: 55.0 },
      { text: '𐍡𐍙𐍑𐍙𐍠', script: 'Old Permic', transliteration: 'Sibir', lon: 68.5, lat: 61.2 },
    ],
    etymology:
      'Traces to the medieval [Khanate of Sibir](https://en.wikipedia.org/wiki/Khanate_of_Sibir) (Qashliq) on the Irtysh River. Scholars link the name variously to Turkic words for "marshland/clearing," a Mongolic root *šiber* ("dense thicket / pure"), or the early medieval Sabir confederation.',
    hanziNote:
      '北州 ("Northern Realm"): directly names the northernmost realm across the Eurasian taiga and tundra.',
  },
  'realm-10': {
    id: 'realm-10',
    basicName: 'Dōngzhōu',
    simplifiedName: 'Dongzholia',
    hanzi: '東州',
    englishNames: ['Dōngfāng', '東方', 'Tōhō', '동방', 'Dongbang'],
    subtitleParts: [
      { text: 'Dōngfāng', italic: true },
      { text: '東方', fontClass: 'font-songti' },
      { text: 'Tōhō', italic: true },
      { text: '동방', fontClass: 'font-batang' },
      { text: 'Dongbang', italic: true },
    ],
    center: [115.2, 38.2],
    nativeAnchors: [
      {
        text: '东州',
        script: 'Simplified Chinese',
        transliteration: 'dōng zhōu',
        lon: 116.4074,
        lat: 39.9042,
        verticalKind: 'cjk-vertical',
        fontClass: 'font-songti',
        wordNote:
          'Modern simplified form of 東州 (*dōng zhōu*, “Eastern Realm”), pinned at [Beijing](https://en.wikipedia.org/wiki/Beijing). Simplification reduces the sun-behind-tree form 東 to 东 while keeping 州 (“realm/province”) unchanged.',
        pronunciationRows: [
          { language: 'Mandarin', system: 'Pinyin', first: 'dōng', second: 'zhōu' },
          { language: 'Cantonese', system: 'Jyutping', first: 'dung1', second: 'zau1' },
          { language: 'Shanghainese / Wu', system: 'Wugniu', first: 'ton1', second: 'tseu1' },
          { language: 'Hokkien / Min Nan', system: 'POJ', first: 'tang', second: 'chiu' },
          { language: 'Hakka', system: 'Sixian', first: 'tûng', second: 'chû' },
          { language: 'Sichuanese', first: 'dong1', second: 'zou1' },
          { language: 'Teochew', system: 'Peng’im', first: 'dang1', second: 'ziu1' },
        ],
      },
      {
        text: 'ㄉㄨㄥ\u2002ㄓㄡ',
        script: 'Bopomofo',
        transliteration: 'dōng zhōu',
        lon: 116.4074,
        lat: 39.9042,
        labelOffsetX: -44,
        verticalKind: 'cjk-vertical',
        breakParts: ['ㄉㄨㄥ', 'ㄓㄡ'],
        wordNote:
          'Mandarin *dōng zhōu* written in Bopomofo (Zhuyin), pinned at [Beijing](https://en.wikipedia.org/wiki/Beijing), to the left of the Simplified Chinese 東州 label.',
      },
      {
        text: '東州',
        script: 'Traditional Chinese',
        transliteration: 'tuwng tsyuw',
        lon: 119.0,
        lat: 31.8,
        verticalKind: 'cjk-vertical',
        fontClass: 'font-songti',
        wordNote:
          'Traditional regular-script form (*kǎishū*) of 東州 (“Eastern Realm”) with its [Middle Chinese](https://en.wikipedia.org/wiki/Middle_Chinese) (Baxter) reading *tuwng tsyuw*, pinned at [Nanjing](https://en.wikipedia.org/wiki/Nanjing). Preserves 東 (sun behind a tree, “east”) paired with 州 (land between rivers, “realm/province”).',
        pronunciationRows: [
          { language: 'Middle Chinese', system: 'Baxter', first: 'tuwng', second: 'tsyuw' },
          { language: 'Cantonese', system: 'Jyutping', first: 'dung1', second: 'zau1' },
          { language: 'Hokkien / Taiwanese', system: 'POJ', first: 'tang', second: 'chiu' },
          { language: 'Hakka', system: 'Sixian', first: 'tûng', second: 'chû' },
          { language: 'Shanghainese / Wu', system: 'Wugniu', first: 'ton1', second: 'tseu1' },
          { language: 'Teochew', system: 'Peng’im', first: 'dang1', second: 'ziu1' },
          { language: 'Sino-Japanese', system: 'Hiragana', first: 'Tō (とう)', second: 'shū (しゅう)' },
          { language: 'Sino-Korean', system: 'Hangul', first: 'Dong (동)', second: 'ju (주)' },
          { language: 'Sino-Vietnamese', first: 'Đông', second: 'Châu' },
        ],
      },
      {
        text: '東州',
        script: 'Seal Script',
        transliteration: '*toŋ tju',
        lon: 108.9,
        lat: 33.8,
        verticalKind: 'cjk-vertical',
        imageUrl: '/assets/script-seal-dongzhou-v.png',
        imageHeight: 30,
        imageAspect: 0.351,
        wordNote:
          '東州 (“Eastern Realm”) in [Small Seal Script](https://en.wikipedia.org/wiki/Seal_script) (*xiǎozhuàn*) with its late Old Chinese reading *toŋ tju, pinned near ancient [Chang’an](https://en.wikipedia.org/wiki/Chang%27an) / [Xi’an](https://en.wikipedia.org/wiki/Xi%27an). The uniform, symmetrical curves typify Qin–Han script standardization.',
        breakdownItems: [
          {
            imageUrl: '/assets/glyph-seal-0.png',
            label: '東',
            sublabel: '“east”',
            width: 17,
            height: 24,
          },
          {
            imageUrl: '/assets/glyph-seal-1.png',
            label: '州',
            sublabel: '“realm/province”',
            width: 17,
            height: 24,
          },
        ],
        pronunciationRows: [
          { language: 'Late Old Chinese', system: 'Qin–Han', first: '*toŋ', second: 'tju' },
        ],
      },
      {
        text: '東州',
        script: 'Oracle Bone Script',
        transliteration: '*tˤoŋ tu',
        lon: 114.4,
        lat: 34.4,
        verticalKind: 'cjk-vertical',
        imageUrl: '/assets/script-oracle-dongzhou-v.png',
        imageHeight: 30,
        imageAspect: 0.356,
        wordNote:
          '東州 (“Eastern Realm”) in late Shang [Oracle Bone Script](https://en.wikipedia.org/wiki/Oracle_bone_script) (*jiǎgǔwén*) with its Old Chinese (Baxter–Sagart) reading *tˤoŋ tu, positioned by [Anyang](https://en.wikipedia.org/wiki/Anyang) (Yinxu), Henan Province. The original pictographs show a bound bundle/sack for 東 and sandbars between wavy river channels for 州.',
        breakdownItems: [
          {
            imageUrl: '/assets/glyph-oracle-0.png',
            label: '東',
            sublabel: '“east”',
            width: 17,
            height: 24,
          },
          {
            imageUrl: '/assets/glyph-oracle-1.png',
            label: '州',
            sublabel: '“realm/province”',
            width: 17,
            height: 24,
          },
        ],
        pronunciationRows: [
          { language: 'Old Chinese', system: 'Shang, Baxter–Sagart', first: '*tˤoŋ', second: 'tu' },
        ],
      },
      {
        text: '동주',
        script: 'Hangul',
        transliteration: 'Dongju',
        lon: 127.8,
        lat: 36.6,
        verticalKind: 'cjk-vertical',
        fontClass: 'vertical-kr',
        syllableBreakdown: [
          {
            glyph: '동',
            label: 'Dong',
            meaning: '“east”',
            parts: [
              { glyph: 'ㄷ', label: 'd' },
              { glyph: 'ㅗ', label: 'o' },
              { glyph: 'ㅇ', label: 'ng' },
            ],
          },
          {
            glyph: '주',
            label: 'ju',
            meaning: '“realm / province”',
            parts: [
              { glyph: 'ㅈ', label: 'j' },
              { glyph: 'ㅜ', label: 'u' },
            ],
          },
        ],
      },
      {
        text: 'とうしゅう',
        script: 'Hiragana (Japanese)',
        transliteration: 'Tōshū',
        lon: 137.8,
        lat: 36.2,
        verticalKind: 'cjk-vertical',
        fontClass: 'vertical-jp',
        breakParts: ['とう', 'しゅう'],
        wordNote:
          'The [Sino-Japanese](https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary) reading Tōshū (東州, “Eastern Realm”) written in [hiragana](https://en.wikipedia.org/wiki/Hiragana).',
      },
      { text: 'ᡩᠣᠩᠵᠣ', script: 'Manchu', transliteration: 'Dongjo', lon: 124.5, lat: 44.8, verticalKind: 'mongolian' },
      { text: 'ᠳ᠋ᠦᠩᠵᠧᠦ', script: 'Traditional Mongolian', transliteration: 'Düngjeü', lon: 104.2, lat: 46.8, verticalKind: 'mongolian' },
      {
        text: 'ꀜꁧꃅ',
        script: 'Yi',
        transliteration: 'bie-bbo mu',
        lon: 101.6,
        lat: 28.1,
        verticalKind: 'cjk-vertical',
        fontClass: 'vertical-yi',
        wordNote:
          'A semantic Yi rendering of “East Realm”: ꀜ (*bie*, sun / light / daybreak) + ꁧ (*bbo*, to come out / emerge) + ꃅ (*mu*, land / territory / place / world). ꄔꍏ (*dot-zho*) is the phonetic equivalent representing Mandarin *dōng-zhōu*.',
      },
      { text: '𖼋𖽰 𖼵𖽼', script: 'Pollard (Miao)', transliteration: 'Dōngzhōu', lon: 104.2, lat: 26.6, fontClass: 'font-miao', wordNote: 'Dōngzhōu written in the [Pollard script](https://en.wikipedia.org/wiki/Pollard_script) for [Miao](https://en.wikipedia.org/wiki/Miao_people) / [A-Hmao](https://en.wikipedia.org/wiki/A-Hmao_language), used in [Yunnan](https://en.wikipedia.org/wiki/Yunnan) and [Guizhou](https://en.wikipedia.org/wiki/Guizhou).' },
      { text: 'ཏུང་ཀྲོའུ།', script: 'Tibetan', transliteration: 'Tung-kro’u (Dōngzhōu)', lon: 88.2, lat: 33.4, fontClass: 'font-tibetan' },
      { text: '𑱺𑲲𑱵𑱱𑱲𑲊𑲴𑲈𑲲𑱱', script: 'Marchen', transliteration: 'Tung-kro’u (Dōngzhōu)', lon: 81.3119, lat: 31.0675, fontClass: 'font-marchen', wordNote: 'Marchen, an ancient Zhang-Zhung / Bon script from western Tibet, reflecting the Tibetan form ཏུང་ཀྲོའུ།.' },
      { text: 'ᥖᥨᥒ ᥓᥨᥝ', script: 'Tai Nüa', transliteration: 'Tong Chow', lon: 98.4, lat: 24.4 },
      { text: 'ᦷᦡᧂᦋᦴ', script: 'New Tai Lue', transliteration: 'dong chū', lon: 100.8, lat: 22.0 },
      { text: 'ꡊꡟꡃ ꡆꡞꡓ', script: "Phags-pa", transliteration: 'Dung-jiw', lon: 112.5, lat: 42.5, verticalKind: 'phagspa' },
      { text: '𗼇𘝞', script: 'Tangut', transliteration: 'Dōngzhōu', lon: 106.2, lat: 38.6, verticalKind: 'cjk-vertical', fontClass: 'vertical-tangut' },
      {
        text: '\u{1B29A}\u{1B19D}',
        script: 'Nüshu',
        transliteration: 'lai⁴⁴ tciou⁴⁴',
        lon: 111.3,
        lat: 25.3,
        verticalKind: 'cjk-vertical',
        fontClass: 'vertical-nushu',
        wordNote:
          '[Nüshu](https://en.wikipedia.org/wiki/N%C3%BCshu) rendering of 東州 from southern [Hunan](https://en.wikipedia.org/wiki/Hunan). Because Nüshu is a phonetic syllabary based on the local [Xiangnan Tuhua](https://en.wikipedia.org/wiki/Xiangnan_Tuhua) dialect of [Jiangyong County](https://en.wikipedia.org/wiki/Jiangyong_County), 東 (“east”) is pronounced *lai⁴⁴* and written 𛊚, while 州 (“province/continent”) is pronounced *tciou⁴⁴* and written 𛆝.',
      },
    ],
    etymology:
      'Sino-xenic for "Eastern Realm" (東 *dōng*, "east" + 州 *zhōu*, "realm/province"). Paired with regional cognates "Eastern Quarter" 東方 (*Dōngfāng* / *Tōhō*) and 동방 (*Dongbang*), it serves as a directional name shared across East Asian literary traditions.\n\nIts simplified name, Dongzholia, is not unlike Basuria\'s latinate form from Sichuanese 巴蜀 [*Bāshǔ* (Ba–Shu culture)](https://en.wikipedia.org/wiki/Ba%E2%80%93Shu_culture), the combination of the [Shu](https://en.wikipedia.org/wiki/Shu_(state)) and [Ba](https://en.wikipedia.org/wiki/Ba_(state)) states following their conquest by [Qin](https://en.wikipedia.org/wiki/Qin_(state)) in 316 BC, and a name used by Ba–Shu nationalists for a proposed state. The use of *-lia* is also fuelled in part by Mongolia\'s *-olia* ending, both for phonetic harmony and to more explicitly include Mongolia itself.',
    hanziNote:
      '洲 (*zhōu*) is the familiar character for continents, but its 氵 water radical can suggest land encircled by water—a narrower fit for these realms. This map deliberately uses the simpler 州 (*zhōu*), with fewer radicals, for a smaller-scale realm. Though 州 is also used for prefectures and provinces, that association suits the intended scale and distinguishes these realms from continents written 洲.',
  },
  'realm-11': {
    id: 'realm-11',
    basicName: 'Dvīpak',
    simplifiedName: 'Tivakam',
    hanzi: '天州',
    englishNames: ['Jambudvīpa', 'Nāvalantīvakam'],
    stackEnglishNames: true,
    center: [79.5, 26.8],
    atlasCenter: [79.5, 28.5],
    nativeAnchors: [
      { text: 'द्वीपक', script: 'Devanagari', transliteration: 'Dvīpak', lon: 78.2, lat: 25.8 },
      { text: 'দ্বীপক', script: 'Bengali', transliteration: 'Dvīpak', lon: 89.8, lat: 23.6 },
      { text: 'દ્વીપક', script: 'Gujarati', transliteration: 'Dvīpak', lon: 71.5, lat: 22.5 },
      { text: 'ਦ੍ਵੀਪਕ', script: 'Gurmukhi', transliteration: 'Dvīpak', lon: 75.4, lat: 30.8 },
      { text: 'ଦ୍ୱୀପକ', script: 'Odia', transliteration: 'Dvīpak', lon: 84.4, lat: 20.1, fontClass: 'font-odia' },
      { text: 'தீவகம்', script: 'Tamil', transliteration: 'Tīvakam', lon: 79.1, lat: 10.6, fontClass: 'font-tamil', wordNote: 'Native [Tamil](https://en.wikipedia.org/wiki/Tamil_language) cognate Tīvakam ("island / peninsula") of [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) dvīpaka.' },
      { text: 'దీవిక', script: 'Telugu', transliteration: 'Dīvika', lon: 79.8, lat: 16.2, wordNote: 'Native [Telugu](https://en.wikipedia.org/wiki/Telugu_language) cognate Dīvika ("island / peninsula") of [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) dvīpaka.' },
      { text: 'ದೀವಕ', script: 'Kannada', transliteration: 'Dīvaka', lon: 76.6, lat: 14.3, wordNote: 'Native [Kannada](https://en.wikipedia.org/wiki/Kannada) cognate Dīvaka ("island / peninsula") of [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) dvīpaka.' },
      { text: 'തീവകം', script: 'Malayalam', transliteration: 'Tīvakam', lon: 76.0, lat: 9.7, fontClass: 'font-malayalam', wordNote: 'Native [Malayalam](https://en.wikipedia.org/wiki/Malayalam) cognate Tīvakam ("island / peninsula") of [Sanskrit](https://en.wikipedia.org/wiki/Sanskrit) dvīpaka.' },
      { text: '𑎡𑎺𑎮𑎒𑎪𑏎', script: 'Tulu-Tigalari', transliteration: 'Tīvakam', lon: 74.6, lat: 12.6, fontClass: 'font-tulu-tigalari', wordNote: 'Tīvakam written with Tulu-Tigalari Ta + long ī + Va + Ka + Ma; the final virama suppresses Ma’s inherent vowel to yield word-final -m.' },
      { text: 'දීපක', script: 'Sinhala', transliteration: 'Dīpaka', lon: 80.8, lat: 7.5, fontClass: 'font-sinhala', wordNote: 'Native [Sinhala](https://en.wikipedia.org/wiki/Sinhala_language)/[Pali](https://en.wikipedia.org/wiki/Pali)-rooted cognate Dīpaka ("island / isle").' },
      { text: 'دویپک', script: 'Urdu / Arabic', transliteration: 'Dvīpak', lon: 70.2, lat: 29.2, fontClass: 'font-arabic' },
      { text: 'དྭཱི་པཀ།', script: 'Tibetan', transliteration: 'Dvīpak', lon: 88.2, lat: 29.5, fontClass: 'font-tibetan' },
      {
        text: '𑯀𑯓𑯃𑯉𑯈𑯆',
        script: 'Sunuwar',
        transliteration: 'Dvīpak',
        lon: 86.3,
        lat: 27.1,
        fontClass: 'font-sunuwar',
        wordNote:
          'Alphabetic (Nepal-style) spelling writes every vowel explicitly: 𑯀𑯓𑯃𑯉𑯈𑯆 (or 𑯀𑯓𑯃:𑯉𑯈𑯆, where the colon marks long ī). The Sikkim-style abugida form 𑯀̱𑯓𑯃𑯉𑯆̱ uses subjoined macrons to suppress inherent vowels in the initial cluster and final consonant.',
      },
      { text: '𖵕𖵩𖵣𖵚𖵂', script: 'Kirat Rai', transliteration: 'Dvīpak', lon: 87.2, lat: 26.5, fontClass: 'font-kirat-rai' },
      { text: '𖄒𖄫𖄠𖄕𖄁𖄯', script: 'Gurung Khema', transliteration: 'Dvīpak', lon: 83.6, lat: 28.6, fontClass: 'font-gurung-khema' },
      { text: '𞗠𞗯𞗜𞗞𞗖𞗣', script: 'Ol Onal', transliteration: 'dwipāk', lon: 86.6, lat: 21.1, fontClass: 'font-ol-onal' },
      { text: '𞓡𞓮𞓚𞓭𞓑𞓕𞓢', script: 'Nag Mundari', transliteration: 'dwīpak', lon: 84.8, lat: 22.8, fontClass: 'font-nag-mundari' },
      { text: '\u{11DBD}\u{11DD2}\u{11DB0}\u{11DB6}\u{11DB5}\u{11DCA}', script: 'Tolong Siki', transliteration: 'Dvīpak', lon: 83.6, lat: 23.4, fontClass: 'font-tolong-siki' },
      { text: '𑀤𑀻𑀧𑀓', script: 'Brahmi', transliteration: 'Dīpaka', lon: 81.8, lat: 24.7, fontClass: 'font-brahmi' },
      { text: '𑌦𑍍𑌵𑍀𑌪𑌕', script: 'Grantha', transliteration: 'Dvīpaka', lon: 79.0, lat: 13.0, fontClass: 'font-grantha' },
      { text: '𑆢𑇀𑆮𑆵𑆥𑆑', script: 'Sharada', transliteration: 'Dvīpaka', lon: 74.8, lat: 34.1, fontClass: 'font-sharada' },
      { text: '𑘟𑘿𑘪𑘲𑘢𑘎', script: 'Modi', transliteration: 'Dvīpaka', lon: 74.5, lat: 18.8 },
      { text: '𑒠𑓂𑒫𑒲𑒣𑒏', script: 'Tirhuta', transliteration: 'Dvīpaka', lon: 85.2, lat: 25.8 },
      { text: '𐨡𐨁𐨤𐨐', script: 'Kharosthi', transliteration: 'Dīpaka', lon: 72.4, lat: 33.7, fontClass: 'font-kharoshthi', direction: 'rtl', wordNote: 'Dīpaka written in the right-to-left [Kharosthi](https://en.wikipedia.org/wiki/Kharosthi) script used for [Gandhari](https://en.wikipedia.org/wiki/Gandhari_language) around ancient [Taxila](https://en.wikipedia.org/wiki/Taxila).' },
      { text: 'ދީޕަކް', script: 'Thaana', transliteration: 'Dīpak', lon: 73.5, lat: 4.2, fontClass: 'font-thaana', direction: 'rtl', wordNote: 'Dīpak written in the right-to-left [Thaana](https://en.wikipedia.org/wiki/Thaana) script from the [Maldives](https://en.wikipedia.org/wiki/Maldives).' },
      { text: 'ꯗ꯭ꯋꯤꯄꯛ', script: 'Meitei Mayek', transliteration: 'Dvīpak', lon: 93.9, lat: 24.8, fontClass: 'font-meetei-mayek', wordNote: 'Dvīpak written in the [Meitei Mayek](https://en.wikipedia.org/wiki/Meitei_script) script from [Manipur](https://en.wikipedia.org/wiki/Manipur).' },
      { text: 'ᱫᱣᱤᱯᱚᱠ', script: 'Ol Chiki', transliteration: 'Dvīpak', lon: 86.4, lat: 22.9, fontClass: 'font-ol-chiki', wordNote: 'Dvīpak written in [Ol Chiki](https://en.wikipedia.org/wiki/Ol_Chiki_script), the [Santali](https://en.wikipedia.org/wiki/Santali_language) alphabet from the [Santal Parganas](https://en.wikipedia.org/wiki/Santhal_Pargana_division).' },
      { text: 'ᰌᰟᰧᰎᰭ', script: 'Lepcha', transliteration: 'Dvīpak', lon: 89.1, lat: 27.1, fontClass: 'font-lepcha', wordNote: 'Dvīpak written in the [Lepcha](https://en.wikipedia.org/wiki/Lepcha_script) (Róng) script from [Sikkim](https://en.wikipedia.org/wiki/Sikkim) and [Darjeeling](https://en.wikipedia.org/wiki/Darjeeling), using the final-k consonant sign to close *pak* without a trailing vowel.' },
      { text: 'ᤍᤫᤡᤐᤰ', script: 'Limbu', transliteration: 'Dvīpak', lon: 88.1, lat: 27.6, fontClass: 'font-limbu', wordNote: 'Dvīpak written in the [Limbu](https://en.wikipedia.org/wiki/Limbu_script) (Sirijonga) script from eastern [Nepal](https://en.wikipedia.org/wiki/Nepal) ([Limbuwan](https://en.wikipedia.org/wiki/Limbuwan)).' },
      { text: '𑂠𑂹𑂫𑂲𑂣𑂍', script: 'Kaithi', transliteration: 'Dvīpaka', lon: 83.2, lat: 25.9, fontClass: 'font-kaithi', wordNote: 'Dvīpaka written in the [Kaithi](https://en.wikipedia.org/wiki/Kaithi) script, historically used in western [Bihar](https://en.wikipedia.org/wiki/Bihar) and [Bhojpur](https://en.wikipedia.org/wiki/Bhojpur_region).' },
      { text: '𑖟𑖿𑖪𑖱𑖢𑖎', script: 'Siddham', transliteration: 'Dvīpaka', lon: 80.0, lat: 27.4, fontClass: 'font-siddham', wordNote: 'Dvīpaka written in the classical [Siddham](https://en.wikipedia.org/wiki/Siddha%E1%B9%83_script) script of the [Gangetic plain](https://en.wikipedia.org/wiki/Indo-Gangetic_Plain).' },
      { text: '𑐡𑑂𑐰𑐷𑐥𑐎', script: 'Newar', transliteration: 'Dvīpaka', lon: 85.1, lat: 27.8, fontClass: 'font-newa', wordNote: 'Dvīpaka written in [Prachalit Nepal Lipi](https://en.wikipedia.org/wiki/Prachalit_Nepal_alphabet) ([Newar](https://en.wikipedia.org/wiki/Newar_language)) from the [Kathmandu Valley](https://en.wikipedia.org/wiki/Kathmandu_Valley).' },
      { text: 'ꠖꠤꠙꠇ', script: 'Syloti Nagri', transliteration: 'Dipok', lon: 91.8687, lat: 24.8949, breakdown: 'ꠖꠤ : di | ꠙ : po | ꠇ : k', wordNote: 'Sylheti *Dipok* without the dv- conjunct, matching Eastern Indo-Aryan phonology and Syloti Nagri’s non-conjunct orthography.' },
      { text: '𑢴𑣓𑣆𑣘𑣌', script: 'Warang Citi', transliteration: 'Dvīpak', lon: 85.8042, lat: 22.5513, fontClass: 'font-warang-citi', breakdown: '𑢴 : D | 𑣓 : va/wa | 𑣆 : ī | 𑣘 : pa | 𑣌 : ka', wordNote: 'Warang Citi spelling with capital Da followed by va/wa, long ī, pa, and ka.' },
      { text: '𑴝𑵅𑴨𑴳𑴠𑴌', script: 'Masaram Gondi', transliteration: 'Dvīpak', lon: 80.3714, lat: 22.5982, fontClass: 'font-masaram-gondi', breakdown: '𑴝𑵅𑴨𑴳 : dvī | 𑴠 : pa | 𑴌 : ka' },
      { text: '𑵸𑶗𑵭𑶌𑶅𑵱', script: 'Gunjala Gondi', transliteration: 'Dvīpak', lon: 78.532, lat: 19.6641, fontClass: 'font-gunjala-gondi', breakdown: '𑵸𑶗𑵭𑶌 : dvī | 𑶅 : pa | 𑵱 : ka' },
      { text: '𑚛𑚶𑚦𑚯𑚞𑚊', script: 'Takri', transliteration: 'Dvīpak', lon: 76.1258, lat: 32.5534, fontClass: 'font-takri', breakdown: '𑚛𑚶𑚦𑚯 : dvī | 𑚞 : pa | 𑚊 : ka' },
      { text: '𑠛𑠹𑠦𑠮𑠞𑠊', script: 'Dogra', transliteration: 'Dvīpak', lon: 74.857, lat: 32.7266, fontClass: 'font-unifont-upper', breakdown: '𑠛𑠹𑠦𑠮 : dvī | 𑠞 : pa | 𑠊 : ka' },
      { text: '𑈏𑈺𑈦𑈢𑈞𑈊', script: 'Khojki', transliteration: 'Dvīpak', lon: 68.3578, lat: 25.396, fontClass: 'font-khojki', breakdown: '𑈏𑈺𑈦𑈢 : dvī | 𑈞 : pa | 𑈊 : ka' },
      { text: '𑋏𑋪𑋛𑋢𑋒𑊺', script: 'Khudawadi', transliteration: 'Dvīpak', lon: 68.38, lat: 25.43, fontClass: 'font-unifont-upper', breakdown: '𑋏𑋪𑋛𑋢 : dvī | 𑋒 : pa | 𑊺 : ka', wordNote: 'Khudawadi spelling, in the distinct Sindhi mercantile and literary Unicode script.' },
      { text: '𑊘𑊤𑊛𑊄', script: 'Multani', transliteration: 'Dvīpak (d-v-p-k)', lon: 71.5249, lat: 30.1575, fontClass: 'font-multani', breakdown: '𑊘 : d | 𑊤 : v | 𑊛 : p | 𑊄 : k', wordNote: 'Multani is an abjad-like mercantile script that omits medial vowel signs in traditional orthography.' },
      { text: '𑅢𑅯𑅨𑅕', script: 'Mahajani', transliteration: 'Dvīpak (d-v-p-k)', lon: 73.3119, lat: 28.0229, fontClass: 'font-mahajani', breakdown: '𑅢 : d | 𑅯 : v | 𑅨 : p | 𑅕 : k', wordNote: 'Mahajani, like Multani, omits internal vowel diacritics in standard mercantile usage.' },
      { text: 'ꢣ꣄ꢮꢷꢥꢒ', script: 'Saurashtra', transliteration: 'Dvīpak', lon: 78.1198, lat: 9.9252, breakdown: 'ꢣ꣄ꢮꢷ : dvī | ꢥ : pa | ꢒ : ka', wordNote: 'Living Brahmic script of the Saurashtra community in Tamil Nadu.' },
      { text: '𑦿𑧠𑧊𑧓𑧂𑦮', script: 'Nandinagari', transliteration: 'Dvīpaka', lon: 76.46, lat: 15.335, fontClass: 'font-nandinagari', breakdown: '𑦿𑧠𑧊𑧓 : dvī | 𑧂 : pa | 𑦮 : ka', wordNote: 'Historical southern Brahmic script used across the Deccan and Vijayanagara Empire.' },
      { text: '𑰟𑰿𑰪𑰱𑰢𑰎', script: 'Bhaiksuki', transliteration: 'Dvīpaka', lon: 85.443, lat: 25.1357, fontClass: 'font-bhaiksuki', breakdown: '𑰟𑰿𑰪𑰱 : dvī | 𑰢 : pa | 𑰎 : ka', wordNote: '11th–12th century Buddhist script of Bihar and Bengal.' },
      { text: '𑤝𑤱𑤠𑤌', script: 'Dives Akuru', transliteration: 'Dīpaka', lon: 73.2207, lat: 3.2028, fontClass: 'font-unifont-upper', breakdown: '𑤝𑤱 : dī | 𑤠 : pa | 𑤌 : ka', wordNote: 'Pre-Thaana indigenous Maldivian Brahmic script using the native Dhivehi/Pali form Dīpaka.' },
      { text: '𑃔𑃚𑃤𑃛𑃟', script: 'Sora Sompeng', transliteration: 'Dvīpak', lon: 83.82, lat: 19.08, fontClass: 'font-sora-sompeng', breakdown: '𑃔 : d | 𑃚 : v | 𑃤 : ī | 𑃛 : p | 𑃟 : k', wordNote: 'Living indigenous Munda script invented in 1936 by Mangei Gomango for the Sora language.' },
      { text: '𞊓𞊜𞊡𞊐𞊔', script: 'Toto', transliteration: 'Dvīpak', lon: 89.315, lat: 26.835, fontClass: 'font-unifont-upper', breakdown: '𞊓 : d | 𞊜 : w/v | 𞊡 : ī | 𞊐 : p | 𞊔 : k', wordNote: 'Living Tibeto-Burman alphabet devised in 2015 for the Toto people on the West Bengal–Bhutan border.' },
      { text: '𞋄𞋓𞋥𞋊𞋔', script: 'Wancho', transliteration: 'Dvīpak', lon: 95.32, lat: 26.86, fontClass: 'font-wancho', breakdown: '𞋄 : d | 𞋓 : v | 𞋥 : ī | 𞋊 : p | 𞋔 : k', wordNote: 'Living indigenous alphabet created in 2001 by Banwang Losu for the Wancho language.' },
      { text: '𖪽𖪺𖪀𖪢𖪠', script: 'Tangsa', transliteration: 'Dvīpak', lon: 95.74, lat: 27.13, fontClass: 'font-unifont-upper', breakdown: '𖪽 : d | 𖪺 : v | 𖪀 : i | 𖪢 : p | 𖪠 : k', wordNote: 'Indigenous alphabet created in 1990 by Lakhum Mossang for the Tangsa language.' },
    ],
    etymology:
      'Clips Sanskrit [Jambudvīpa](https://en.wikipedia.org/wiki/Jambudvipa) ("[rose-apple](https://en.wikipedia.org/wiki/Syzygium_cumini) continent") to *dvīpa* ("island / continent") with the suffix *-ka* (-क) and the [final -a removed](https://en.wikipedia.org/wiki/Schwa_deletion_in_Indo-Aryan_languages), yielding *dvīpak*. In Sanskrit and Hindi, *-ka* is a versatile noun-forming suffix (often agentive or occupational in Hindi, and widely used to derive new nouns), and it also serves as a diminutive. In that diminutive sense, *dvīpak* denotes not just a "continental island" (*dvīpa*) but a small one—echoing how this part of South Asia is often called the Indian "subcontinent."\n\nPaired with its classical Tamil equivalent *Nāvalan\u00adtīvakam* (நாவலந்தீவகம், "isle of the [nāval / jamun tree](https://en.wikipedia.org/wiki/Syzygium_cumini)"). Jambudvīpa was an ancient cosmological name used from the 1st millennium BCE across Vedic, Purāṇic, Buddhist, and Jain traditions—and in Emperor [Ashoka’s](https://en.wikipedia.org/wiki/Ashoka) 3rd-century BCE edicts—to refer to the inhabited terrestrial world of South Asia and its surrounding lands, later travelling with Buddhism throughout Southeast and East Asia.',
    hanziNote:
      '天州 ("Heaven / Celestial Realm"): chosen because 天 (*tiān*) was classically linked with India in East Asian geography (as in [*Tiānzhú* 天竺](https://en.wikipedia.org/wiki/Tianzhu_(India))).',
  },
  'realm-12': {
    id: 'realm-12',
    basicName: 'Suvana',
    simplifiedName: 'Suvana',
    hanzi: '金州',
    englishNames: ['Suvarṇabhūmi'],
    center: [101.5, 16.5],
    nativeAnchors: [
      { text: 'สุวรรณา', script: 'Thai', transliteration: 'Suwannā', lon: 100.8, lat: 14.6 },
      { text: 'သုဝဏ္ဏ', script: 'Burmese', transliteration: 'Suvaṇṇa', lon: 96.2, lat: 20.6 },
      { text: 'សុវណ្ណា', script: 'Khmer', transliteration: 'Sovan', lon: 104.8, lat: 12.6 },
      { text: 'ສຸວັນນາ', script: 'Lao', transliteration: 'Suvannā', lon: 103.0, lat: 18.6 },
      { text: 'ꨧꨭꨥꨘꨩ', script: 'Cham', transliteration: 'Suvana', lon: 108.8, lat: 11.4, fontClass: 'font-cham', wordNote: 'Suvana written in the [Cham](https://en.wikipedia.org/wiki/Cham_script) script, used by the Cham people of central and southern [Vietnam](https://en.wikipedia.org/wiki/Vietnam) and [Cambodia](https://en.wikipedia.org/wiki/Cambodia).' },
      { text: 'ꤎꤢꤨꤠꤢꤔꤢ', script: 'Kayah Li', transliteration: 'Suvana', lon: 97.4, lat: 19.2 },
      { text: '𑄥𑄪𑅇𑄚𑄧', script: 'Chakma', transliteration: 'Suvana', lon: 92.2, lat: 23.0, fontClass: 'font-chakma', wordNote: 'Uses Chakma Vaa for /v/ and the final vowel sign to write short *a* in *na*.' },
      { text: 'ᨔᩩᩅᨱ᩠ᨱᩣ', script: 'Tai Tham (Lanna)', transliteration: 'Suvaṇṇā', lon: 98.8, lat: 18.7 },
      { text: '\u{1E6C7}\u{1E6E4}\u{1E6D9}\u{1E6E0}\u{1E6CF}\u{1E6E0}', script: 'Tai Yo', transliteration: 'Suvana', lon: 105.0, lat: 19.6, fontClass: 'font-tai-yo' },
      { text: '𖬆𖬮 𖬖𖬜 𖬖𖬬', script: 'Pahawh Hmong', transliteration: 'Suvana', lon: 102.6, lat: 20.4, fontClass: 'font-pahawh-hmong', wordNote: 'Suvana written in [Pahawh Hmong](https://en.wikipedia.org/wiki/Pahawh_Hmong), with each syllable written vowel-before-consonant (u+s · a+v · a+n).' },
      { text: '𞄊𞄧𞄒𞄤𞄅𞄤', script: 'Nyiakeng Puachue Hmong', transliteration: 'Suvana', lon: 100.8, lat: 19.8, fontClass: 'font-nyiakeng-hmong', wordNote: 'Suvana written in the [Nyiakeng Puachue Hmong](https://en.wikipedia.org/wiki/Nyiakeng_Puachue_Hmong) script from the northern [Thailand](https://en.wikipedia.org/wiki/Thailand)–[Laos](https://en.wikipedia.org/wiki/Laos) border region.' },
      { text: '𖩔𖩑𖩗𖩆𖩏𖩆', script: 'Mro', transliteration: 'šuwana', lon: 92.4, lat: 21.7, fontClass: 'font-mro', wordNote: 'Šuwana written in the [Mro](https://en.wikipedia.org/wiki/Mro_language) script from the southern [Chittagong Hill Tracts](https://en.wikipedia.org/wiki/Chittagong_Hill_Tracts) ([Bandarban](https://en.wikipedia.org/wiki/Bandarban_District)).' },
      { text: 'ꪎꪴꪺꪙꪱ', script: 'Tai Viet', transliteration: 'Suvanā', lon: 103.9188, lat: 21.3256, fontClass: 'font-tai-viet', wordNote: 'Native Tai Dam / Tai Dón spelling reflecting Suvanā, from Suvarṇabhūmi.' },
      { text: '𑜏𑜤𑜈𑜃𑜡', script: 'Ahom', transliteration: 'Suvanā', lon: 94.6425, lat: 26.9826, fontClass: 'font-unifont-upper', wordNote: 'Classical Tai Ahom spelling; traditional Ahom uses 𑜈 (ba) for Sanskrit/Pali *va*.' },
      { text: '𐴏𐴟𐴖𐴝𐴕𐴝', script: 'Hanifi Rohingya', transliteration: 'Suvanā', lon: 92.3667, lat: 20.8167, fontClass: 'font-hanifi-rohingya', direction: 'rtl', wordNote: 'Right-to-left alphabet created in the 1980s by Maulana Mohammed Hanif.' },
      { text: '𑫆𑫙𑫍𑫕𑫐𑫕', script: 'Pau Cin Hau', transliteration: 'Suvanā', lon: 93.65, lat: 23.3667, fontClass: 'font-pau-cin-hau', wordNote: 'Indigenous Tedim Chin alphabet created around 1902 by Pau Cin Hau.' },
    ],
    etymology:
      'Shortened from [Suvarṇabhūmi](https://en.wikipedia.org/wiki/Suvarnabhumi) ("Golden Land"), the classical Sanskrit and Pali name shared across Mainland Southeast Asian royal chronicles, maritime trade accounts, and early Buddhist missions from at least the 3rd century BCE.',
    hanziNote:
      '金州 ("Golden Realm"): directly translates *suvarṇa* ("gold") from Suvarṇabhūmi.',
  },
  'realm-13': {
    id: 'realm-13',
    basicName: 'Pulantara',
    simplifiedName: 'Pulantara',
    hanzi: '火州',
    englishNames: ['Suvarṇadvīpa', 'Maphilindo'],
    center: [115.5, 1.5],
    nativeAnchors: [
      { text: 'ᜉᜓᜎᜈ᜔ᜆᜍ', script: 'Baybayin', transliteration: 'Pulantara', lon: 121.4, lat: 14.6 },
      { text: 'ᝉᝓᝎᝆᝍ', script: 'Buhid', transliteration: 'Pulatara', lon: 121.0, lat: 12.6, breakdownNote: 'Final n is not written in this script.' },
      { text: 'ᜩᜳᜮᜨ᜴ᜦᜭ', script: 'Hanunoo', transliteration: 'Pulantara', lon: 121.6, lat: 10.6 },
      { text: 'ꤶꥈꤾꥋꥐꤳꤽ', script: 'Rejang', transliteration: 'Pulantara', lon: 102.2, lat: -3.6 },
      { text: 'ꦥꦸꦭꦤ꧀ꦠꦫ', script: 'Javanese', transliteration: 'Pulantara', lon: 110.2, lat: -7.2 },
      { text: 'ᬧᬸᬮᬦ᭄ᬢᬭ', script: 'Balinese', transliteration: 'Pulantara', lon: 115.4, lat: -8.4 },
      { text: 'ᮕᮥᮜᮔ᮪ᮒᮛ', script: 'Sundanese', transliteration: 'Pulantara', lon: 107.4, lat: -6.9 },
      { text: 'ᨄᨘᨒᨈᨑ', script: 'Lontara (Bugis)', transliteration: 'Pulatara', lon: 119.8, lat: -3.9, breakdownNote: 'Final n is not written in this script.' },
      { text: '𑼦𑼸𑼭𑼥𑽂𑼡𑼬', script: 'Kawi', transliteration: 'Pulantara', lon: 112.4, lat: -5.4, fontClass: 'font-kawi' },
      { text: 'ڤولنتارا', script: 'Jawi (Malay)', transliteration: 'Pulantara', lon: 102.2, lat: 3.6, fontClass: 'font-arabic' },
      { text: 'ᯇᯮᯞᯉ᯲ᯖᯒ', script: 'Batak', transliteration: 'Pulantara', lon: 99.0, lat: 2.3, fontClass: 'font-batak', wordNote: 'Pulantara written in [Batak](https://en.wikipedia.org/wiki/Batak_script) (Surat Batak), from the [Lake Toba](https://en.wikipedia.org/wiki/Lake_Toba) region of [North Sumatra](https://en.wikipedia.org/wiki/North_Sumatra).' },
      { text: 'ᝩᝳᝮᝦᝧ', script: 'Tagbanwa', transliteration: 'Pulatara', lon: 118.9, lat: 9.8, fontClass: 'font-tagbanwa', wordNote: 'Pulatara written in the [Tagbanwa](https://en.wikipedia.org/wiki/Tagbanwa_script) script from [Palawan](https://en.wikipedia.org/wiki/Palawan), using ᝧ (da/ra) for r.', breakdownNote: 'Final n is not written in this script.' },
      { text: '𑻣𑻴𑻮𑻦𑻭', script: 'Makasar', transliteration: 'Pulatara', lon: 119.5, lat: -5.5, fontClass: 'font-makasar', wordNote: 'Pulatara written in the [Makasar](https://en.wikipedia.org/wiki/Makasar_script) (Jangang-jangang) script from [South Sulawesi](https://en.wikipedia.org/wiki/South_Sulawesi).', breakdownNote: 'Final n is not written in this script.' },
    ],
    etymology:
      'Blends [Tagalog](https://en.wikipedia.org/wiki/Tagalog_language)/[Malay](https://en.wikipedia.org/wiki/Malay_language) *pulo* ("island") with [*Nusantara*](https://en.wikipedia.org/wiki/Nusantara_(term)), an Old Javanese compound of *nusa* ("island") and *antara* ("outer / other / in-between") famously used in the 14th-century [Majapahit](https://en.wikipedia.org/wiki/Majapahit) era for the outer islands beyond Java and later broadened to the whole archipelago. Paired with classical *Suvarṇadvīpa* ("Golden Island(s)") and the 1963 confederation name *Maphilindo* (Malaya–Philippines–Indonesia).',
    hanziNote:
      '火州 ("Fire Realm"): references the Pacific Ring of Fire volcanic arc that chains together the archipelago.',
  },
  'realm-14': {
    id: 'realm-14',
    basicName: 'Alcheringa',
    simplifiedName: 'Dreamingsia',
    hanzi: '永州',
    englishNames: ['Dreamingsia'],
    leftSubtitle: 'Australia',
    center: [134.0, -25.2],
    nativeAnchors: [],
    etymology:
      'Reinterprets the Arandic-derived word *alcheringa* ([Arrernte](https://en.wikipedia.org/wiki/Arrernte_people) *Altyerrenge*)—popularized and loosely translated by early anthropologists as "Dreamtime"—redefining it as a continental realm name (Dreamingsia), paired alongside Australia. Chosen in part for the geographic centrality of Arrernte Country near [Uluṟu](https://en.wikipedia.org/wiki/Uluru).',
    hanziNote:
      '永州 ("Eternal / Everwhen Realm"): reflects the deeper sense of the Dreaming as the "everywhen"—timeless, ongoing creation.',
  },
  'realm-15': {
    id: 'realm-15',
    basicName: 'Moana',
    simplifiedName: 'Moana',
    hanzi: '太州',
    englishNames: ['Oceania'],
    leftSubtitle: 'Pasifika',
    center: [-160.0, -10.0],
    atlasCenter: [-131.0, -9.5],
    nativeAnchors: [
      {
        text: 'Moana',
        script: 'Pīʻāpā Hou',
        transliteration: 'Moana',
        lon: -159.3711,
        lat: 21.9811,
        imageUrl: '/assets/script-piapa-hou.png',
        imageHeight: 14,
        imageAspect: 2.98,
        wordNote:
          'Moana (“deep sea / expansive ocean”) written in the proposed Pīʻāpā Hou script, pinned at [Līhuʻe](https://en.wikipedia.org/wiki/Lihue,_Hawaii), [Kauaʻi](https://en.wikipedia.org/wiki/Kauai).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-piapa-0.png', label: 'M', width: 22, height: 34 },
          { imageUrl: '/assets/glyph-piapa-1.png', label: 'o', width: 16, height: 16 },
          { imageUrl: '/assets/glyph-piapa-2.png', label: 'a', width: 29, height: 16 },
          { imageUrl: '/assets/glyph-piapa-3.png', label: 'n', width: 16, height: 16 },
          { imageUrl: '/assets/glyph-piapa-4.png', label: 'a', width: 29, height: 16 },
        ],
      },
      {
        text: 'Moana',
        script: 'New Māori',
        transliteration: 'Moana',
        lon: 174.1,
        lat: -41.2,
        imageUrl: '/assets/script-new-maori.png',
        imageHeight: 15,
        imageAspect: 2.38,
        wordNote:
          'Moana (“deep sea / expansive ocean”) written in the proposed New Māori script, centred between Aotearoa’s two main islands ([Te Ika-a-Māui](https://en.wikipedia.org/wiki/North_Island) and [Te Waipounamu](https://en.wikipedia.org/wiki/South_Island)) at [Cook Strait](https://en.wikipedia.org/wiki/Cook_Strait).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-new-maori-0.png', label: 'M', width: 24, height: 34 },
          { imageUrl: '/assets/glyph-new-maori-1.png', label: 'OA', width: 28, height: 34 },
          { imageUrl: '/assets/glyph-new-maori-2.png', label: 'N', width: 24, height: 34 },
          { imageUrl: '/assets/glyph-new-maori-3.png', label: 'A', width: 28, height: 34 },
        ],
      },
      {
        text: 'Moana',
        script: 'Ka Hakalama Hou',
        transliteration: 'Moana',
        lon: -155.09,
        lat: 19.7297,
        imageUrl: '/assets/script-ka-hakalama-hou.png',
        imageHeight: 14,
        imageAspect: 2.17,
        wordNote:
          'Moana (“deep sea / expansive ocean”) written in the proposed Ka Hakalama Hou script, pinned at [Hilo](https://en.wikipedia.org/wiki/Hilo,_Hawaii), [Hawaiʻi Island](https://en.wikipedia.org/wiki/Hawaii_(island)).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-hakalama-0.png', label: 'MO', width: 24, height: 35 },
          { imageUrl: '/assets/glyph-hakalama-1.png', label: 'a', width: 32, height: 30 },
          { imageUrl: '/assets/glyph-hakalama-2.png', label: 'na', width: 33, height: 30 },
        ],
      },
      {
        text: 'Moana',
        script: 'Māui',
        transliteration: 'Moana',
        lon: -149.5665,
        lat: -17.535,
        imageUrl: '/assets/script-maui.png',
        imageHeight: 14,
        imageAspect: 2.62,
        wordNote:
          'Moana (“deep sea / expansive ocean”) written in the proposed Māui script, pinned at [Papeʻete](https://en.wikipedia.org/wiki/Papeete), [Tahiti](https://en.wikipedia.org/wiki/Tahiti)—the geographic centre of Polynesia—because the script, though created from a Māori lens, is meant to be a Polynesian script.',
        breakdownItems: [
          { imageUrl: '/assets/glyph-maui-0.png', label: 'MOA', width: 46, height: 37 },
          { imageUrl: '/assets/glyph-maui-1.png', label: 'NA', width: 45, height: 37 },
        ],
      },
    ],
    etymology:
      'Shared across Polynesian and broader Oceanic languages, *moana* means "deep sea" or "expansive ocean." The focus of this continental realm is *moana*—the sea itself. Paired with the restricted regional term Oceania, alongside Pasifika (widely used by Pacific Islander communities, though most often as a people rather than place marker).',
    hanziNote:
      '太州 (*Tàizhōu*, "Great / Supreme Ocean Realm"): echoes *Tàipíngyáng* (太平洋, the Pacific Ocean), pairing 太 (*tài*, "supreme / vast") with 州 (*zhōu*, "realm") to center this continental realm on the immense ocean (*moana*) that forms its core geography.',
  },
  'realm-16': {
    id: 'realm-16',
    basicName: 'Ayotlān',
    simplifiedName: 'Turtle Island',
    simplifiedLines: ['TURTLE', 'ISLAND'],
    hanzi: '甲州',
    englishNames: ['Turtle Island'],
    center: [-98.5, 45.0],
    nativeAnchors: [
      {
        text: 'ᐊᔪᑦᖤᓐ',
        script: 'Inuit Syllabics',
        transliteration: 'Ayotlaan',
        lon: -83.5,
        lat: 63.0,
        wordNote:
          'Nahuatl *Ayotlān* borrowed into [Inuktitut](https://en.wikipedia.org/wiki/Inuktitut) [syllabics](https://en.wikipedia.org/wiki/Inuktitut_syllabics), placed at the top of Hudson Bay. *Ayotlān* is borrowed into languages like Inuktitut, Dënësuliné, Sahtu, and Dakelh that tend not to traditionally have "turtle" as a word in their languages. By contrast, Algonquian languages use translated endonyms because "Turtle Island" comes from eastern Woodland languages.',
      },
      {
        text: 'ᐊᔪᕳᕍᐣ',
        script: 'Dënësuliné Syllabics',
        transliteration: 'Ayotalan',
        lon: -108.5,
        lat: 61.0,
        wordNote:
          'Nahuatl *Ayotlān* borrowed into [Dënësuliné](https://en.wikipedia.org/wiki/Chipewyan_language) (Chipewyan) [syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics). Because Dënësuliné and neighboring northern Dene and Inuit languages tend not to traditionally have "turtle" as a word in their languages, *Ayotlān* is borrowed directly rather than translated.',
      },
      {
        text: 'ᐊᔪᐟᕍᐣ',
        script: 'Sahtu Syllabics',
        transliteration: 'Ayotlān',
        lon: -121.0,
        lat: 65.5,
        wordNote:
          'Nahuatl *Ayotlān* borrowed into [Sahtu](https://en.wikipedia.org/wiki/Slavey_language) (North Slavey) [syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics). *Ayotlān* is borrowed into languages like Sahtu that tend not to traditionally have "turtle" as a word in their languages.',
      },
      {
        text: 'ᐊᘏᘹᐣ',
        script: "Dulkw'ahke Syllabics",
        transliteration: 'Ayotlaan',
        lon: -124.2,
        lat: 54.6,
        wordNote:
          "Nahuatl *Ayotlān* adapted into [Dakelh](https://en.wikipedia.org/wiki/Carrier_language) (Carrier) syllabics, which are called *Dulkw'ahke* (ᑐᑊᘁᗕᑋᗸ; *Dʌlk'ʷahke*) 'frog feet'. The Nahuatl term is borrowed because Dakelh tends not to traditionally have \"turtle\" as a word in the language.",
      },
      {
        text: 'ᒥᑭᓈᒃ ᒥᓂᔅ',
        script: 'Ojibwe & Oji-Cree Syllabics',
        transliteration: 'Mikinaak Minis',
        lon: -91.5,
        lat: 50.8,
        wordNote:
          'Translated endonym for "Turtle Island" in [Anishinaabemowin](https://en.wikipedia.org/wiki/Ojibwe_language) and [Anishininimowin](https://en.wikipedia.org/wiki/Oji-Cree_language) (Oji-Cree). Algonquian languages use their own translations because "Turtle Island" comes from eastern Woodland languages. Spelled phonetically in syllabics, Ayotlān ᐊᔪᑦᓛᓐ *ayotlaan*.',
      },
      {
        text: 'ᒥᑭᓈᐠ ᒥᓂᐢ',
        script: 'E Ojibwe Syllabics',
        transliteration: 'Mikinaak Minis',
        lon: -82.0,
        lat: 45.8,
        wordNote:
          'Eastern [Ojibwemowin](https://en.wikipedia.org/wiki/Ojibwe_language) endonym for "Turtle Island" written in final-short [syllabics](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics). Algonquian languages use translations rather than borrowing *Ayotlān* because "Turtle Island" comes from eastern Woodland languages. Spelled phonetically in syllabics, Ayotlān ᐊᔪᑦᓛᓐ *ayotlaan*.',
      },
      {
        text: 'ᒥᒋᓈᐦᒡ ᒥᓂᔅᑎᒄ',
        script: 'East Cree Syllabics',
        transliteration: 'Michinaahch Ministikw',
        lon: -74.6,
        lat: 53.6,
        wordNote:
          '[East Cree](https://en.wikipedia.org/wiki/East_Cree) (Eeyou Istchee) translated endonym for "Turtle Island." Algonquian languages use their own endonyms because "Turtle Island" comes from eastern Woodland languages. Spelled phonetically in syllabics, Ayotlān ᐊᔪᑦᓛᓐ *ayotlaan*.',
      },
      {
        text: 'ᒥᑭᓈᐠ ᒥᓂᐢᑎᐠ',
        script: 'Moose & Swampy Cree Syllabics',
        transliteration: 'Mikinaak Ministik',
        lon: -85.2,
        lat: 54.1,
        wordNote:
          'Translated endonym for "Turtle Island" in Swampy Cree (*nêhinawêwin*, n-dialect) and Moose Cree (*ililîmowin*, l-dialect). Algonquian languages use translations because "Turtle Island" comes from eastern Woodland languages. Spelled phonetically in syllabics, Ayotlān ᐊᔪᑦᓛᓐ *ayotlaan*.',
      },
      {
        text: 'ᒥᐦᑭᓈᕁ ᒥᓂᐢᖨᐠ',
        script: 'Woods Cree Syllabics',
        transliteration: 'Mihkinaahk Ministhik',
        lon: -101.5,
        lat: 56.3,
        wordNote:
          'Translated endonym for "Turtle Island" in Woods Cree ([*nîhithawîwin*](https://en.wikipedia.org/wiki/Woods_Cree), th-dialect). Algonquian languages use their own endonyms because "Turtle Island" comes from eastern Woodland languages. Spelled phonetically in syllabics, Ayotlān ᐊᔪᑦᓛᓐ *ayotlaan*.',
      },
      {
        text: 'ᒥᐦᑭᓈᕁ ᒥᓂᐢᑎᐠ',
        script: 'Plains Cree Syllabics',
        transliteration: 'Mihkinaahk Ministik',
        lon: -106.5,
        lat: 52.2,
        wordNote:
          'Translated endonym for "Turtle Island" in Plains Cree ([*nêhiyawêwin*](https://en.wikipedia.org/wiki/Plains_Cree), y-dialect). Algonquian languages use their own endonyms because "Turtle Island" comes from eastern Woodland languages. Spelled phonetically in syllabics, Ayotlān ᐊᔪᑦᓛᓐ *ayotlaan*.',
      },
      {
        text: 'ᖳᔭᒣᐡ',
        script: 'Blackfoot Syllabics',
        transliteration: 'Ayotlān',
        lon: -112.8781,
        lat: 50.7936,
        wordNote:
          'Blackfoot translation of "Turtle Island": Sspopííminii (ᔈᑲᑯᒍᖹ) in standard syllabics. The equivalent shown here is Ayotlān ᖳᔭᒣᐡ (*ayotaan*), pinned at [Blackfoot Crossing](https://en.wikipedia.org/wiki/Blackfoot_Crossing) (Siksika), Alberta. Algonquian languages use translated endonyms because "Turtle Island" comes from eastern Woodland languages.',
      },
      {
        text: 'Ayotlān',
        script: 'Heavyrunner Syllabics',
        transliteration: 'Ayotlān',
        lon: -113.3075,
        lat: 49.6874,
        imageUrl: '/assets/script-heavyrunner-ayotaan.png',
        imageHeight: 9,
        popupImageHeight: 16,
        imageAspect: 3.85,
        noteImageUrl: '/assets/script-heavyrunner.png',
        noteImageAspect: 3.47,
        noteImageHeight: 9,
        noteImageLabel: 'Sspopííminii',
        minZoom: 4.8,
        wordNote:
          "Blackfoot translation of \"Turtle Island\": Sspopííminii (ᔈᑲᑯᒍᖹ in standard syllabics; its Heavyrunner rendering appears below). The equivalent shown here is Ayotlān ᖳᔭᒣᐡ (*ayotaan*), in T.F. Heavyrunner's syllabics near [Stand Off](https://en.wikipedia.org/wiki/Stand_Off,_Alberta) (Standoff), Alberta. Algonquian languages use translated endonyms because \"Turtle Island\" comes from eastern Woodland languages.",
        breakdownItems: [
          {
            imageUrl: '/assets/script-heavyrunner-ayotaan.png',
            label: 'Ayotlān',
            width: 38,
            height: 10,
          },
        ],
      },
      { text: 'ᎠᏲᏝᎾ', script: 'Cherokee', transliteration: 'Ayotlāna', lon: -83.2, lat: 35.4 },
      {
        text: '𐒰𐓪𐓰𐓧𐓘̄𐓩',
        script: 'Osage',
        transliteration: 'Ayotlān',
        lon: -97.0,
        lat: 36.8,
        wordNote:
          'Ayotlān written in the [Osage](https://en.wikipedia.org/wiki/Osage_script) alphabet. Alternative: 𐒼𐒷 𐓁𐒻𐓂 (Keh níôhta), meaning literally "Turtle Island".',
        breakdownNote: 'Osage has no letter for y, so the y of Ayotlān is not written.',
      },
      {
        text: '𐐌𐐷𐐬𐐻𐑊𐐪𐑌',
        script: 'Deseret',
        transliteration: 'Ayotlān',
        lon: -112.2,
        lat: 39.6,
        wordNote:
          'Ayotlān written in the [Deseret](https://en.wikipedia.org/wiki/Deseret_alphabet) alphabet. Phonetic rendering of "Turtle Island": 𐐓𐑉𐐻𐑊 𐐌𐑊𐐲𐑌𐐼 (T · ur · t · l / I (ay) · l · ə · n · d).',
      },
      {
        text: 'TURTLE + ISLAND',
        script: 'Hand Talk',
        transliteration: 'TURTLE + ISLAND',
        lon: -104.0,
        lat: 39.0,
        imageUrl: '/assets/hand-talk-turtle-island.png',
        imageHeight: 28,
        imageAspect: 1.38,
        wordNote:
          'Pictographic [Hand Talk](https://en.wikipedia.org/wiki/Plains_Indian_Sign_Language) compound placing the turtle sign above the island sign (two peaks rising from a horizon/water line) to render “Turtle Island.”',
        breakdownItems: [
          { imageUrl: '/assets/hand-talk-turtle.png', label: 'Turtle', width: 32, height: 34 },
          { imageUrl: '/assets/hand-talk-island.png', label: 'Island', width: 66, height: 14 },
        ],
      },
      {
        text: 'TURTLE ISLAND',
        script: 'ASLwrite',
        transliteration: 'TURTLE ISLAND',
        lon: -82.8,
        lat: 40.3,
        imageUrl: '/assets/script-aslwrite-turtle-island-v3.png',
        imageHeight: 18,
        imageAspect: 2.74,
        wordNote:
          '[American Sign Language](https://en.wikipedia.org/wiki/American_Sign_Language) compound (TURTLE + ISLAND) written in [ASLwrite](https://en.wikipedia.org/wiki/ASLwrite).',
        breakdownItems: [
          { imageUrl: '/assets/glyph-aslwrite-turtle-v3.png', label: 'TURTLE', width: 46, height: 32 },
          { imageUrl: '/assets/glyph-aslwrite-island-v3.png', label: 'ISLAND', width: 45, height: 32 },
        ],
        breakdownNote: 'ASL gloss: TURTLE + ISLAND.',
      },
      {
        text: 'Ahk Peten',
        script: 'Maya',
        transliteration: 'Ahk Peten',
        lon: -89.6,
        lat: 19.6,
        imageUrl: '/assets/maya-ahk-peten.png',
        imageHeight: 28,
        imageAspect: 0.91,
        wordNote:
          'Classic Maya compound glyph pairing Upper Shell (AHK, “turtle”) with Lower disc (Pet-ni, “island / province / region”) to render “Turtle Island.”',
        wordNoteParts: [
          { text: 'Classic Maya compound glyph pairing ' },
          { text: 'Upper Shell (AHK)', url: 'https://mayaglyphs.org/CWLhtml/AHKlogo.html' },
          { text: ' (“turtle”) with ' },
          { text: 'Lower disc (Pet-ni)', url: 'https://mayaglyphs.org/CWLhtml/PETENlogo.html' },
          { text: ' (“island / province / region”) to render “Turtle Island.”' },
        ],
        breakdownItems: [
          {
            imageUrl: '/assets/maya-ahk.png',
            label: 'Ahk',
            sublabel: 'turtle',
            url: 'https://mayaglyphs.org/CWLhtml/AHKlogo.html',
            width: 52,
            height: 31,
          },
          {
            imageUrl: '/assets/maya-peten.png',
            label: 'Pet-ni',
            sublabel: 'island / province / region',
            url: 'https://mayaglyphs.org/CWLhtml/PETENlogo.html',
            width: 48,
            height: 32,
          },
        ],
      },
    ],
    etymology:
      'Translates "Turtle Island" into [Nahuatl](https://en.wikipedia.org/wiki/Nahuatl) (*āyōtl*, "turtle" + *-tlān*, "place / land of"), pairing northern continental tradition with the literary weight of classical Mesoamerican *Cemānāhuac*.\n\nThe name draws on a creation story shared in related forms among [Haudenosaunee](https://en.wikipedia.org/wiki/Iroquois), [Anishinaabe](https://en.wikipedia.org/wiki/Anishinaabe), [Lenape](https://en.wikipedia.org/wiki/Lenape), and other Northeastern Woodlands nations, in which Sky Woman or an Earth-Diver like Muskrat gathers mud from the primordial sea onto a giant turtle’s back so the land can grow. Through pan-Indigenous activism, scholarship, and poetry in the later 20th century, the term spread widely across Canada and the United States as a way of naming the continent beyond colonial borders. Today its use at a continental scale is also deeply contested: Countless nations across the Plains, Pacific Northwest, Arctic, Southwest, and Mesoamerica hold distinct creation stories and homelands unrelated to turtle cosmology, and critics warn against flattening hundreds of traditions into a single regional image.\n\nHere *Ayotlān* / Turtle Island is applied in the same way large place names generally grow outward from one, often frontier, element: as India and Hinduism both take their names from the [Indus River](https://en.wikipedia.org/wiki/Indus_River) (Sanskrit *Sindhu*), as Denendeh extends from the *Deh Cho* Dene heartland, or as *Kalaallit Nunaat* in Greenland uses the name of the west-coast [Kalaallit](https://en.wikipedia.org/wiki/Kalaallit) as shorthand for all Greenlandic Inuit—including the [Tunumiit / Iiviit](https://en.wikipedia.org/wiki/Tunumiit) of East Greenland and the [Inughuit](https://en.wikipedia.org/wiki/Inughuit) of the far north, not just the Kalaallit.',
    hanziNote:
      '甲州 ("Shell / Carapace Realm"): refers to the turtle shell in the name Turtle Island (Ayotlān).',
  },
  'realm-17': {
    id: 'realm-17',
    basicName: 'Caribbea',
    simplifiedName: 'Caribbea',
    hanzi: '小州',
    englishNames: ['La Taína'],
    center: [-73.0, 21.3],
    nativeAnchors: [],
    etymology:
      'Chosen primarily for its widespread use across the region, *Caribbea* derives from the name of the Caribs—known in their own languages as [Kalinago](https://en.wikipedia.org/wiki/Kalinago) (island) and [Kalina / Kari’ña](https://en.wikipedia.org/wiki/Kalina_people) (mainland). The ethnonym entered European maps via Spanish *caribe* (a Taíno/Arawakan rendering *cariba* / *caniba*, also the source of the English word *cannibal*).\n\nHistorically, Kalinago seafaring societies inhabited the Lesser Antilles—including Dominica (*Waitukubuli*), Saint Vincent (*Yurumein*), Saint Lucia, and Grenada—as well as the northern coast of South America. Kalinago communities remain in the Lesser Antilles today, notably in Dominica’s Kalinago Territory.\n\nOn Saint Vincent, Kalinago communities intermarried with shipwrecked and escaped Africans to form the [Garifuna](https://en.wikipedia.org/wiki/Garifuna) (Black Caribs). Following deportation by British forces in 1797, Garifuna people established enduring homelands along the Caribbean coast of Central America in Belize, Guatemala, Honduras, and Nicaragua.\n\n*La Taína* is an alternative name for the realm, drawn from the [Taíno](https://en.wikipedia.org/wiki/Ta%C3%ADno)—Arawakan-speaking peoples whose name comes from *taíno* ("good," "noble," or "peaceful"), used to distinguish their communities from neighbours. Before European conquest, Taíno societies spanned the Greater Antilles (Cuba, Hispaniola/*Ayiti*/*Quisqueya*, Jamaica/*Xaymaca*, and Puerto Rico/*Borikén*), the Lucayan archipelago (the Bahamas and Turks & Caicos), and the northern Leeward Islands. Although colonial violence and disease devastated Taíno polities, Taíno ancestry, vocabulary, agriculture, and cultural revival persist across the Greater Antilles and diaspora.',
    hanziNote:
      '小州 ("Small Realm"): reflects the compact island scale of the Caribbean sea-realm.',
  },
  'realm-18': {
    id: 'realm-18',
    basicName: 'Pachasy',
    simplifiedName: 'Pachasía',
    hanzi: '木州',
    englishNames: ['Pachamama'],
    center: [-55.5, -13.5],
    atlasCenter: [-55.5, -13.5],
    nativeAnchors: [],
    etymology:
      'The former spelling *Pachasí* is a Hispanicized variant; this map uses *Pachasy* as the primary name and *Pachasía* as its simplified form. The name combines Andean [Quechua](https://en.wikipedia.org/wiki/Quechua_languages)/[Aymara](https://en.wikipedia.org/wiki/Aymara_language) *pacha* ("earth, world, space-time") with [Guarani](https://en.wikipedia.org/wiki/Guarani_language) *-sy* ("mother"), paralleling the widely known Andean concept of [*Pachamama*](https://en.wikipedia.org/wiki/Pachamama) ("Earth Mother" or "World Mother").\n\n*Pachamama* is referenced here because it is one of the most widely recognized Indigenous geographic and ecological concepts across South America. Rooted in Quechua and Aymara cosmology across Peru, Bolivia, Ecuador, northern Chile, and northwestern Argentina, *Pachamama* is revered in annual observances such as *Día de la Pachamama* (1 August), cited in everyday Andean life and agriculture, and formally enshrined in the modern constitutions of Ecuador (2008) and Bolivia (2009) as the basis for the rights of nature. Pairing *pacha* with Guarani *-sy* links the Andes to the lowlands, rainforests, and river basins of the eastern half of the continent.',
    hanziNote:
      '木州 ("Wood / Forest Realm"): named for South America’s rainforests.',
  },
  'realm-19': {
    id: 'realm-19',
    basicName: 'Hukaroa',
    simplifiedName: 'Hukaroa',
    hanzi: '氷州',
    englishNames: ['Antarctica'],
    center: [12.0, -76.0],
    atlasCenter: [12.0, -67.8],
    nativeAnchors: [],
    etymology:
      'Formed from Māori *huka* ("snow / frost / foam") and *roa* ("long / vast"). The name was coined in August 2025 by Māori astronomer Professor [Rangi Mātāmua](https://en.wikipedia.org/wiki/Rangi_M%C4%81t%C4%81mua) and PhD researcher Mataia Keepa during a winter research expedition supported by the Antarctic Science Platform. It was chosen in part because Māori in Aotearoa are geographically closer to Antarctica than Europeans are, and as a positive name in contrast with the negating description of Antarctica as "where the bears are *not*."',
    hanziNote:
      '氷州 ("Ice Realm"): uses 氷 ("ice") rather than 白 ("white") for Antarctica.',
  },
  'realm-20': {
    id: 'realm-20',
    basicName: 'Atlantica',
    simplifiedName: 'Atlantica',
    hanzi: '水州',
    englishNames: ['Macaronesia'],
    center: [-22.5, 0.5],
    atlasCenter: [-15.5, 0.0],
    nativeAnchors: [],
    etymology:
      '"Atlantic" comes from [Ancient Greek](https://en.wikipedia.org/wiki/Ancient_Greek) Ἀτλαντικός (*Atlantikós*, "of Atlas"), attested in [Herodotus](https://en.wikipedia.org/wiki/Herodotus) (*Histories*, c. 440 BCE) as Ἀτλαντικὸν πέλαγος (*Atlantikòn pélagos*, "Sea of Atlas") and later Ἀτλαντὶς θάλασσα (*Atlantìs thálassa*). The name honours the Titan [Atlas](https://en.wikipedia.org/wiki/Atlas_(mythology)), who held up the heavens at the western edge of the known world—linked to the Atlas Mountains of Northwest Africa (possibly from Greek *atlā-* / "to bear, endure," or suggested by some scholars to echo Amazigh *adrar*, "mountain").\n\nFor much of antiquity and the Middle Ages, "Atlantic" denoted specifically the ocean waters beyond the Pillars of Heracles (Strait of Gibraltar) along Iberia and West Africa—also called the "Western Ocean" (*Oceanus Occidentalis*) in Latin and *Baḥr al-Ẓulumāt* ("Sea of Darkness") in medieval Arabic geography. After the transatlantic voyages of the 15th and 16th centuries tied Europe, Africa, and the Americas into a single maritime network of trade, empire, forced migration, and diaspora, European cartographers extended "Atlantic Ocean" across the whole basin. Today it names both that ocean and the wider interconnected Atlantic world, paired here with [Macaronesia](https://en.wikipedia.org/wiki/Macaronesia) ("Fortunate Isles," from Ancient Greek *makárōn nēsoi*), the volcanic archipelagos of the eastern Atlantic (the Azores, Madeira, Canary Islands, and Cabo Verde), alongside the central and southern oceanic islands (Ascension, Saint Helena, Tristan da Cunha, and South Georgia).',
    hanziNote:
      '水州 (*Shuǐzhōu*, "Water Realm"): pairs 水 (*shuǐ*, "water") with 州 (*zhōu*, "realm"), referencing the Atlantic (*Dàxīyáng* 大西洋) and its far-flung oceanic island realm.',
  },
};

export function filterAfroeurasiaRealmGeometry(
  geom: GeoJSON.Geometry
): GeoJSON.Geometry {
  if (geom.type !== 'MultiPolygon') return geom;
  const kept = geom.coordinates.filter((poly) => {
    const ring = poly[0];
    if (!ring || ring.length === 0) return false;
    let minLon = Infinity;
    let maxLon = -Infinity;
    for (const pt of ring) {
      if (pt[0] < minLon) minLon = pt[0];
      if (pt[0] > maxLon) maxLon = pt[0];
    }
    // Exclude the island of New Guinea (maxLon > 140.5) and islands east of it (minLon > 137.5)
    if (maxLon > 140.5 || minLon > 137.5) return false;
    return true;
  });
  return { type: 'MultiPolygon', coordinates: kept };
}

export function getRealmMeta(
  id: string,
  fallbackBasic: string,
  fallbackHanzi: string,
  fallbackCenter: [number, number]
): RealmLabelMeta {
  return (
    WORLD_REALM_METADATA[id] ?? {
      id,
      basicName: fallbackBasic,
      hanzi: fallbackHanzi,
      englishNames: [],
      center: fallbackCenter,
      nativeAnchors: [],
      etymology: '',
      hanziNote: '',
    }
  );
}

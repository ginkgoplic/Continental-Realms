import type { Language } from '../contexts/LanguageContext';
import type {
  GlyphBreakdownItem,
  MacroRealmLabelMeta,
  PronunciationRow,
  RealmLabelMeta,
  RealmNativeAnchor,
  SyllableBreakdownItem,
  WordNotePart,
} from '../data/worldRealmsMetadata';
import { SCRIPT_HISTORY_NOTES } from '../data/worldRealmsMetadata';
import { buildGlyphBreakdown } from '../data/scriptBreakdowns';
import { SCRIPT_HISTORY_NOTES_FR } from './frScriptNotes';
import { EXPLICIT_GLYPH_BREAKDOWNS_FR } from './frBreakdowns';
import { SCRIPT_HISTORY_NOTES_ES } from './esScriptNotes';
import { EXPLICIT_GLYPH_BREAKDOWNS_ES } from './esBreakdowns';
import { MACRO_REALMS_ES, REALMS_ES } from './esRealmData';

export interface MacroRealmFrOverride {
  title: string;
  subtitle?: string;
  simplifiedTitle?: string;
  simplifiedSubtitle?: string;
  lines: string[];
  description: string;
  hanziNote?: string;
}

export interface AnchorFrOverride {
  wordNote?: string;
  wordNoteParts?: WordNotePart[];
  scriptHistory?: string;
  breakdown?: string;
  breakdownNote?: string;
  /** Positional overrides for breakdownItems label / sublabel */
  breakdownItemLabels?: { label?: string; sublabel?: string }[];
  /** Positional overrides for pronunciationRows language / system */
  pronunciationRowLabels?: { language?: string; system?: string }[];
  /** Positional overrides for syllableBreakdown meaning */
  syllableMeanings?: (string | undefined)[];
  noteImageLabel?: string;
}

export interface RealmFrOverride {
  englishNames?: string[];
  leftSubtitle?: string;
  simplifiedName?: string;
  simplifiedLines?: string[];
  etymology: string;
  hanziNote: string;
  anchorOverrides?: Record<string, AnchorFrOverride>;
}

export const MACRO_REALMS_FR: Record<string, MacroRealmFrOverride> = {
  'macro-americas': {
    title: 'Abya Yala',
    subtitle: 'Amériques',
    simplifiedTitle: 'Amériques',
    simplifiedSubtitle: 'Abya Yala',
    lines: ['Abya Yala', 'Amériques'],
    description:
      'Nom parapluie qui regroupe Ayotlān (Amérique du Nord), Caribbea (La Taína) et Pachasy (Amérique du Sud). Abya Yala (« terre dans sa pleine maturité ») vient de la langue [guna](https://en.wikipedia.org/wiki/Guna_language) du Panama et de la Colombie, et pas mal de peuples autochtones à travers tout l’hémisphère l’emploient pour désigner les Amériques.',
    hanziNote:
      '美洲 (*Měizhōu*, « Amérique / Beau Continent ») : le terme courant en chinois aujourd’hui pour parler des Amériques. Ça vient de *Yàměilìjiā* (亞美利加), une transcription phonétique de « America » qui passe par 美 (*měi*, « beau »).',
  },
  'macro-asia': {
    title: 'Asie',
    lines: ['Asie'],
    description:
      'Grand nom macro-continental traditionnel qui couvre les contrées de l’est de l’Île-Monde — du Merkaz (Markasia) et du Türstan jusqu’à Sibir, Dōngzhōu, Dvīpak, Suvana et Pulantara. Le mot remonte au [grec ancien](https://en.wikipedia.org/wiki/Ancient_Greek) Ἀσία (*Asía*), qui désignait d’abord l’ouest de l’Anatolie avant de s’étendre vers l’est. Étymologiquement, ça vient du [grec mycénien](https://en.wikipedia.org/wiki/Mycenaean_Greek) 𐀀𐀯𐀹𐀊 (*a-si-wi-ja* /aswijaː/), lui-même probablement issu du [hittite](https://en.wikipedia.org/wiki/Hittite_language) 𒀸𒋗𒉿 (*aš-šu-wa* /Aššuwa/, « nord-ouest de l’Anatolie »), d’origine incertaine.',
    hanziNote:
      '亞洲 (*Yàzhōu*, « Continent d’Asie ») : le nom chinois standard pour l’Asie. Tout seul, 亞 (*yà*) veut dire « second », « subordonné » ou « à côté de », mais ici il sert uniquement pour le son : c’est un raccourci de *Yàxìyà* (亞細亞), la transcription phonétique d’« Asia » popularisée par la carte du monde *Kunyu Wanguo Quantu* de Matteo Ricci en 1602. Il est jumelé à 洲 (*zhōu*), qui représentait au départ un banc de sable ou un îlot dans une rivière avant de prendre le sens de « continent / contrée ».',
  },
  'macro-africa': {
    title: 'Afrique',
    subtitle: 'Alkebulan',
    lines: ['Afrique', 'Alkebulan'],
    description:
      'Nom macro-continental qui rassemble Tinariwen, Farafina, Bênzere, oMzansi, Umashariki et Nosy Bahari. Il jumelle l’Afrique romaine (qui désignait au départ la province autour de Carthage et de la Tunisie) à Alkebulan, un nom panafricain moderne remis de l’avant avec le sens de « mère de l’humanité ».',
    hanziNote:
      '非洲 (*Fēizhōu*, « Continent d’Afrique ») : le nom chinois standard pour l’Afrique. Tout seul, 非 (*fēi*) veut dire « non », « pas » ou « faux », mais il ne sert ici que pour le son, en abrégé de *Āfēilìjiā* (阿非利加) — la transcription phonétique d’« Africa » popularisée par la carte du monde de Matteo Ricci en 1602 (*Kunyu Wanguo Quantu*). Il est accompagné de 洲 (*zhōu*), d’abord un banc de sable en rivière, puis « continent / contrée ».',
  },
  'macro-world-island': {
    title: 'Île-Monde',
    subtitle: 'Afro-Eurasie',
    lines: ['Île-Monde', 'Afro-Eurasie'],
    description:
      'Nom parapluie qui réunit la masse continentale continue de l’Afro-Eurasie — un peu l’équivalent de l’Ancien Monde pour les « Amériques ». Ça va de l’Afrique à l’Asie en passant par l’Europe : de Tinariwen et Farafina jusqu’à Dōngzhōu, Dvīpak, Suvana et Pulantara, en traversant la Méditerranée, le Merkaz et la Sibérie. On l’appelle aussi Mégagée, le Cœur du monde (*Heartland*) ou l’Écoumène.',
    hanziNote:
      '大洲 (*Dàzhōu*, « Grand Continent / Grande Contrée ») : combine 大 (*dà*, « grand / vaste ») et 洲 (*zhōu*, « continent / contrée »), pour souligner que l’Afro-Eurasie est la plus vaste masse continentale d’un seul tenant sur Terre.',
  },
};

export const REALMS_FR: Record<string, RealmFrOverride> = {
  'realm-0': {
    englishNames: ['Déserts du Sahara'],
    etymology:
      'Vient du [tamasheq](https://en.wikipedia.org/wiki/Tamasheq_language) *tinariwen* (écrit ⵜⵏⵔⵓⵏ en consonnes seulement, ou ⵜⵉⵏⴰⵔⵉⵡⵉⵏ avec les voyelles en tifinagh), le pluriel de *ténéré* (« désert » ou « grande étendue sauvage »). Ça rappelle les différents paysages désertiques — [ergs](https://en.wikipedia.org/wiki/Erg_(landform)), [regs](https://en.wikipedia.org/wiki/Desert_pavement) et [hamadas](https://en.wikipedia.org/wiki/Desert_pavement) — qui forment le Sahara (de l’arabe *ṣaḥrāʾ*, « grand désert »). Le nom est aussi bien connu grâce au groupe touareg Tinariwen.',
    hanziNote:
      'Un nom forgé pour la carte : 風州 (*Fēngzhōu*, « Contrée du Vent ») combine 風 (*fēng*, « vent ») et 州 (*zhōu*, « contrée / province »), en évoquant les grands vents typiques du Sahara. Il remplace l’ancien 亢州 (*Kàngzhōu*, « Contrée aride / brûlante »), qui mettait plutôt l’accent sur la chaleur et la sécheresse.',
    anchorOverrides: {
      'Tifinagh::ⵜⵏⵔⵓⵏ': {
        wordNote:
          'Orthographe consonantique traditionnelle en [tifinagh](https://en.wikipedia.org/wiki/Tifinagh) de *tinariwen*, pluriel [tamasheq](https://en.wikipedia.org/wiki/Tamasheq_language) de *ténéré* (« déserts / étendues sauvages »). Avec les voyelles écrites, ça donne ⵜⵉⵏⴰⵔⵉⵡⵉⵏ.',
      },
      'Arabic::صَحَارَى': {
        wordNote:
          'Utilise le pluriel [arabe](https://en.wikipedia.org/wiki/Arabic) صَحَارَى (*ṣaḥārā*, « déserts ») plutôt que le mot [touareg](https://en.wikipedia.org/wiki/Tuareg_people) *Tinariwen* (تيناريوين).',
      },
      'Coptic::Ⲧⲟϣⲉⲣⲧ': {
        wordNote:
          'Tošert écrit en [copte](https://en.wikipedia.org/wiki/Coptic_language), venu de l’égyptien ancien [tꜣ dšrt](https://en.wikipedia.org/wiki/Deshret) (« Terre rouge » ou désert), utilisé pour la basse vallée du [Nil](https://en.wikipedia.org/wiki/Nile) aux côtés du nom [touareg](https://en.wikipedia.org/wiki/Tuareg_people) Tinariwen (Ⲧⲓⲛⲁⲣⲓⲟⲩⲉⲛ).',
      },
      'Egyptian Hieroglyphs::𓇾𓈇𓅟𓂋𓏏𓈉': {
        wordNoteParts: [
          { text: 'En égyptien ancien, ' },
          { text: '*tꜣ dšrt*', url: 'https://en.wikipedia.org/wiki/Deshret' },
          {
            text: ' veut dire « Terre rouge », le désert au-delà de la vallée fertile du Nil, par opposition à ',
          },
          { text: '𓇋𓄿𓏏𓊖', inlineGlyphLayout: 'kemet' },
          { text: ' ' },
          { text: '*Kmt* (*Kemet*)', url: 'https://en.wikipedia.org/wiki/Kemet' },
          {
            text: ', la « Terre noire », soit la plaine alluviale sombre et fertile du Nil. On a parfois proposé la racine *kem-* comme origine du grec *khēmeia* et de l’arabe *al-kīmiyāʾ* (derrière *alchimie* et, au bout du compte, *chimie*), mais ce lien reste débattu.',
          },
        ],
      },
      'Meroitic Hieroglyphs::𐦘𐦕𐦏𐦁𐦘': {
        wordNote:
          'L’équivalent méroïtique hiéroglyphique monumental du copte Tošert (égyptien ancien *tꜣ dšrt*, « Terre rouge » ou désert), affiché ici aux côtés du nom touareg Tinariwen.',
      },
      'Meroitic Cursive::𐦴𐦱𐦫𐦡𐦴': {
        wordNote:
          'Équivalent méroïtique du copte Tošert (égyptien ancien *tꜣ dšrt*, « Terre rouge » ou désert), aux côtés du nom touareg Tinariwen. Cette version cursive servait en [Nubie](https://en.wikipedia.org/wiki/Nubia) / [Koush](https://en.wikipedia.org/wiki/Kingdom_of_Kush).',
      },
      'Beria Erfe::\u{16EB3}\u{16EBB}\u{16EC1}\u{16EBB}\u{16ECC}\u{16EBB}': {
        wordNote:
          'Sahara écrit en [beria erfe](https://en.wikipedia.org/wiki/Zaghawa_script) ([zaghawa](https://en.wikipedia.org/wiki/Zaghawa_people) Beria) plutôt que Tinariwen (\u{16EB5}\u{16EC2}\u{16EC7}\u{16EBB}\u{16ECC}\u{16EC2}\u{16ED2}\u{16EBE}\u{16EC7}) ; utilisé dans l’est du [Tchad](https://en.wikipedia.org/wiki/Chad) et au [Darfour](https://en.wikipedia.org/wiki/Darfur).',
      },
    },
  },
  'realm-1': {
    englishNames: ['Guinée'],
    etymology:
      'S’inspire du mot [mandingue](https://en.wikipedia.org/wiki/Manding_languages) *Farafina*, un endonyme ouest-africain très courant pour tout le continent. Il combine *fara* (« peau », « corps », « surface » ou « terre ») et *fin* (« noir ») pour donner *farafin* (« personne noire »), plus le suffixe locatif *-la / -na* (« terre / pays de ») — littéralement « la terre des Noirs ». En gros, ça reprend le vocabulaire géographique africain plutôt qu’un exonyme côtier colonial.\n\n« Guinée » viendrait d’un emprunt portugais au mot [berbère](https://en.wikipedia.org/wiki/Berber_languages) *Ghinawen* (parfois arabisé en غِنَاوَة *Ghinawah* ou *Ghinewah*), qui signifie « les gens brûlés » (un peu comme le [grec classique](https://en.wikipedia.org/wiki/Ancient_Greek) Αἰθίοψ *Aithiops*, « au visage brûlé »). En tamazight, *aginaw* et *Akal n-Iguinawen* veulent dire respectivement « noir » et « terre des gens noirs ».',
    hanziNote:
      '川州 (« Contrée des Fleuves ») : rappelle les grands bassins fluviaux qui structurent l’Afrique de l’Ouest — le Niger, le Sénégal, la Gambie et la Volta.',
    anchorOverrides: {
      'Bassa Vah::𖫓𖫧𖫞𖫧𖫓𖫭𖫐𖫧': {
        breakdownNote: 'Le bassa vah n’a pas de lettre pour r ; 𖫞 (do) sert donc de remplacement.',
      },
      'Bamum::ꛭꛑꛋꛛ': {
        wordNote:
          'Farafina écrit dans le syllabaire [bamoun](https://en.wikipedia.org/wiki/Bamum_script), originaire de l’ouest du [Cameroun](https://en.wikipedia.org/wiki/Cameroon).',
      },
      'Ńdébé::Farafina': {
        wordNote:
          'Farafina écrit en [ńdébé](https://ndebe.org), une écriture pour l’[igbo](https://en.wikipedia.org/wiki/Igbo_language) du sud-est du [Nigeria](https://en.wikipedia.org/wiki/Nigeria).',
      },
      'Kpelle::Farafina': {
        wordNote:
          'Farafina écrit dans le syllabaire [kpellé](https://en.wikipedia.org/wiki/Kpelle_syllabary) du [Libéria](https://en.wikipedia.org/wiki/Liberia) et du sud de la [Guinée](https://en.wikipedia.org/wiki/Guinea).',
      },
      'Nkyea / Adinkra::Farafina': {
        wordNote:
          'Farafina écrit en nkyea / [adinkra](https://en.wikipedia.org/wiki/Adinkra_symbols), utilisé pour l’[akan](https://en.wikipedia.org/wiki/Akan_language) / [twi](https://en.wikipedia.org/wiki/Twi), l’[éwé](https://en.wikipedia.org/wiki/Ewe_language) et le [fon](https://en.wikipedia.org/wiki/Fon_language) au [Ghana](https://en.wikipedia.org/wiki/Ghana), au [Togo](https://en.wikipedia.org/wiki/Togo) et au [Bénin](https://en.wikipedia.org/wiki/Benin).',
      },
      'Oduduwa::Farafina': {
        wordNote:
          'Farafina écrit en [oduduwa](https://en.wikipedia.org/wiki/Oduduwa_script) (de droite à gauche) pour le [yoruba](https://en.wikipedia.org/wiki/Yoruba_language), dans le sud-ouest du [Nigeria](https://en.wikipedia.org/wiki/Nigeria).',
      },
      'Neo-Nsibidi::Farafina': {
        wordNote:
          'Glyphe composé néo-nsibidi qui croise un carrefour à bouts en T (territoire délimité) planté dans une barre de terre (sol / pays) et un point plein dans le quadrant (noirceur / terre profonde) pour rendre « Farafina » (« Terre noire »).',
        scriptHistory:
          'Ancien système sémasiographique d’idéogrammes et de pictogrammes né dans la région de la Cross River (sud-est du Nigeria et sud-ouest du Cameroun), partagé entre les communautés ejagham, efik, igbo et ibibio pour la vie civique, la diplomatie et les traditions de la société Ekpe. Il est adapté ici en composé logographique moderne.',
        breakdownItemLabels: [
          { label: 'territoire' },
          { label: 'terre / sol' },
          { label: 'noir' },
        ],
        breakdownNote: 'Éléments composés de gauche à droite : territoire · terre / sol · noir.',
      },
    },
  },
  'realm-2': {
    englishNames: ['Zaïre'],
    simplifiedName: 'Zaïre',
    etymology:
      'Combine le préfixe [sango](https://en.wikipedia.org/wiki/Sango_language) *bê-* (« cœur », « centre », « noyau » — utilisé en géographie pour désigner l’intérieur d’un pays, comme dans le nom sango de la Centrafrique *Bêafrîka*, *Ködörösêse tî Bêafrîka*, littéralement « cœur de l’Afrique ») avec le [kikongo](https://en.wikipedia.org/wiki/Kongo_language) *nzere*, tiré de la formule [*nzere o nzadi* / *nzadi o nzere*](https://en.wikipedia.org/wiki/Congo_River) (« le fleuve qui avale tous les fleuves »), la même racine historique que *Zaïre* et le bassin du Congo. Le préfixe *bê-* fait aussi écho aux préfixes locatifs très présents dans les langues de la région — comme *u-*, *bu-*, *vu-*, *ko-*/*ku-* et *o-* — qu’on retrouve dans *Uburundi*, *Bufransa* (« France ») ou *KuKongo* (« royaume du Kongo »). *Nzere o nzadi*, c’est une expression magnifique : le *nzadi* est vraiment la colonne vertébrale géographique de cette contrée, même s’il n’en est pas le seul bassin versant.\n\nMettre *Zaïre* comme équivalent anglais simplifié suscite toutefois des sentiments partagés. Issu de l’adaptation portugaise de *nzere o nzadi*, le mot a une grande beauté géographique et un poids historique indéniable, mais ce poids est difficile à séparer des souffrances causées par le régime de Mobutu Sese Seko. Ce n’est pas à moi de réhabiliter un nom chargé d’une telle histoire, et *Bênzere* est justement pensé comme un nom régional neuf et plus large. Cela dit, comme *Zaïre* reste l’adaptation historique directe de la même racine *nzere*, c’est la forme simplifiée la plus logique sur cette carte.',
    hanziNote:
      '心州 (« Contrée du Cœur ») : reprend directement le sango *bê* (« cœur / centre / noyau »), au beau milieu du continent africain.',
    anchorOverrides: {
      'Mandombe::Bênzere': {
        wordNote:
          'Bênzere écrit en [mandombe](https://en.wikipedia.org/wiki/Mandombe_script), utilisé pour le [kikongo](https://en.wikipedia.org/wiki/Kongo_language), le [lingala](https://en.wikipedia.org/wiki/Lingala), le [tshiluba](https://en.wikipedia.org/wiki/Luba-Kasai_language) et le [swahili](https://en.wikipedia.org/wiki/Swahili_language) dans le [bassin du Congo](https://en.wikipedia.org/wiki/Congo_Basin).',
      },
    },
  },
  'realm-3': {
    englishNames: ['Azania'],
    etymology:
      'Construit à partir de l’[isixhosa](https://en.wikipedia.org/wiki/Xhosa_language) *umzantsi* (« sud »), très répandu comme endonyme pour l’Afrique du Sud, précédé du préfixe *o-*. Ce *o-* rappelle le préfixe de lieu très fréquent dans les langues bantoues de Namibie — comme l’[oshiwambo](https://en.wikipedia.org/wiki/Ovambo_language) et l’[otjiherero](https://en.wikipedia.org/wiki/Herero_language) — dans des noms connus comme [Okahandja](https://en.wikipedia.org/wiki/Okahandja), [Otjiwarongo](https://en.wikipedia.org/wiki/Otjiwarongo), [Oshakati](https://en.wikipedia.org/wiki/Oshakati), [Ondangwa](https://en.wikipedia.org/wiki/Ondangwa), [Omaruru](https://en.wikipedia.org/wiki/Omaruru), [Oshikoto](https://en.wikipedia.org/wiki/Oshikoto_Region), [Omusati](https://en.wikipedia.org/wiki/Omusati_Region), [Oshana](https://en.wikipedia.org/wiki/Oshana_Region) et [Otjomuise](https://en.wikipedia.org/wiki/Windhoek) (Windhoek). Il côtoie aussi le reste du paysage linguistique namibien, dont le [khoekhoegowab](https://en.wikipedia.org/wiki/Khoekhoe_language) (aussi appelé *nama-damara*, la langue à clics khoe-kwadi la plus parlée en Namibie, qui marque plutôt les lieux par des suffixes comme *-b* et *-s*). Garder le *o* initial en minuscule suit les conventions d’écriture bantoues (surtout abeNguni), et sa forme ronde fait un clin d’œil à la diversité des préfixes locatifs d’Afrique australe.',
    hanziNote:
      '南州 (« Contrée du Sud ») : traduit directement *umzantsi* (« sud »), à la pointe sud de l’Afrique.',
    anchorOverrides: {
      'Ditema tsi Dinoko::oMzansi': {
        wordNote:
          'oMzansi écrit sous forme de ligature syllabique [ditema tsi dinoko](https://en.wikipedia.org/wiki/Ditema_tsa_Dinoko) (/o/, /m̩/, /za/, /nsi/) du [Lesotho](https://en.wikipedia.org/wiki/Lesotho) et d’[Afrique australe](https://en.wikipedia.org/wiki/Southern_Africa).',
      },
    },
  },
  'realm-4': {
    englishNames: ['Azania'],
    etymology:
      'Jumelle le préfixe [swahili](https://en.wikipedia.org/wiki/Swahili_language) *U-* (qui forme des noms de pays ou de contrées) avec *mashariki* (« l’Est », venu à l’origine de l’arabe *sharq*, avec des cousins comme le guèze / amharique ምሥራቃዊ *misraqawi*). On retrouve d’ailleurs cette racine aujourd’hui dans le nom swahili de la [Communauté est-africaine](https://en.wikipedia.org/wiki/East_African_Community) (*Jumuiya ya Afrika Mashariki*). Elle est accompagnée d’Azania, un nom classique de l’océan Indien consigné au Ier siècle dans le [*Périple de la mer Érythrée*](https://en.wikipedia.org/wiki/Periplus_of_the_Erythraean_Sea) pour désigner la côte est-africaine.',
    hanziNote:
      '日州 (« Contrée du Soleil / du Levant ») : évoque l’est et le lever du soleil, en duo avec 月州 (Nosy Bahari). Une autre graphie possible est 旦 (*dàn*, « l’aube »), qui montre le soleil (日) se levant au-dessus de l’horizon (一).',
    anchorOverrides: {
      'Borama / Gadabuursi::Umashariki': {
        wordNote:
          'Umashariki écrit en [borama](https://en.wikipedia.org/wiki/Borama_alphabet) (gadabuursi) pour le [somali](https://en.wikipedia.org/wiki/Somali_language), créé dans le nord-ouest de la [Somalie](https://en.wikipedia.org/wiki/Somalia).',
      },
      'Kaddare::Umashariki': {
        wordNote:
          'Umashariki écrit en [kaddaré](https://en.wikipedia.org/wiki/Kaddare_script) pour le [somali](https://en.wikipedia.org/wiki/Somali_language), mis au point dans le centre de la [Somalie](https://en.wikipedia.org/wiki/Somalia).',
      },
      'Sheek Bakrii Saphaloo::Umashariki': {
        wordNote:
          'Umashariki écrit dans le syllabaire de [Sheek Bakrii Saphaloo](https://en.wikipedia.org/wiki/Bakri_Sapalo) pour l’[oromo](https://en.wikipedia.org/wiki/Oromo_language), conçu en [Oromia](https://en.wikipedia.org/wiki/Oromia).',
      },
      'Ndiko Jonam::Umashariki': {
        wordNote:
          'Umashariki écrit en [ndiko jonam](https://omniglot.com/writing/luo.htm) pour le [dholuo](https://en.wikipedia.org/wiki/Luo_dialect) ([luo](https://en.wikipedia.org/wiki/Luo_people)), parlé autour du [lac Victoria](https://en.wikipedia.org/wiki/Lake_Victoria).',
      },
      'Mwangwego::Umashariki': {
        wordNote:
          'Umashariki écrit en [mwangwego](https://en.wikipedia.org/wiki/Mwangwego_script) pour le [chewa](https://en.wikipedia.org/wiki/Chewa_language), le [tumbuka](https://en.wikipedia.org/wiki/Tumbuka_language), le [yao](https://en.wikipedia.org/wiki/Yao_language) et le [ngoni](https://en.wikipedia.org/wiki/Ngoni_people), développé au [Malawi](https://en.wikipedia.org/wiki/Malawi).',
      },
    },
  },
  'realm-5': {
    englishNames: ['Qumr', 'Wāqwāq'],
    etymology:
      'Marient le [malgache](https://en.wikipedia.org/wiki/Malagasy_language) *nosy* (« île », cousin de l’austronésien *nusa*) et *bahari* (« mer / océan », emprunté à l’arabe *baḥr* par le biais des routes commerciales swahilies et comoriennes). Accompagné de deux noms médiévaux de l’océan Indien : *Qumr* (lié aux Comores) et *Wāqwāq*, utilisé par les géographes arabes et persans pour désigner Madagascar et les îles lointaines de l’est.',
    hanziNote:
      '月州 (« Contrée de la Lune ») : tiré du nom arabe historique des Comores, *al-Qumr* (« la Lune »), en paire avec 日州 (Umashariki).',
  },
  'realm-6': {
    englishNames: ['Markasia'],
    etymology:
      'Vient de la racine [sémitique](https://en.wikipedia.org/wiki/Semitic_languages) *r-k-z* (« planter / centrer »), qui donne *markaz* (« centre, carrefour ») en arabe, hébreu, syriaque, persan, arménien et géorgien. Présenté avec son article défini (*al-markaz*, *ha-merkaz*), ça reflète bien le rôle historique de l’Asie du Sud-Ouest comme grand carrefour reliant trois continents. L’autre nom, *Markasia*, rapproche le *merkaz* plus hébraïque du *markaz* qu’on entend en arabe, en persan et dans la plupart des langues du coin, tout en jouant aussi sur *mark* (comme dans les Marches galloises ou *Denmark*, au sens de « terre frontière / marche ») + Asia.',
    hanziNote:
      '門州 (« Contrée de la Porte / du Passage ») : souligne le rôle de porte et de carrefour entre les continents. Le caractère 門 (*mén*, simplifié 门) peut aussi vouloir dire « école », « courant », « école de pensée » ou « tradition » — comme dans 佛門／佛门 (*fómén*, « le bouddhisme ») et 門生／门生 (*ménshēng*, « disciple d’une tradition ») — en clin d’œil aux traditions religieuses et philosophiques nées dans la région.',
    anchorOverrides: {
      'Nabataean::𐢎𐢛𐢏𐢈𐢀': {
        wordNote:
          'Le 𐢀 final est la forme finale distincte de l’aleph (*ʾālep*) en nabatéen, différente du 𐢁 ordinaire. En araméen, un -ʾ final marque l’état emphatique — l’équivalent de « le / la » — donc *markaz* devient *markazā*, « le centre ». Cette orthographe a aussi 𐢈 (la wawation) juste avant l’aleph final : la wawation apparaît souvent dans les noms d’origine arabe, même si l’état emphatique se termine d’habitude directement en -ʾ.',
      },
      'Palmyrene::𐡬𐡴𐡪𐡦𐡠': {
        wordNote:
          'L’aleph final (𐡠) marque l’état emphatique araméen, l’équivalent de « le / la » : *markaz* devient *markazā*, « le centre ». Le palmyrénien utilise l’aleph ordinaire à la fin de ce mot ; contrairement au nabatéen, il n’y a pas de wawation devant.',
      },
      'Hatran::𐣬𐣣𐣪𐣦𐣠': {
        wordNote:
          'Markazā écrit en [araméen hatrénien](https://en.wikipedia.org/wiki/Hatran_alphabet), autrefois utilisé à [Hatra](https://en.wikipedia.org/wiki/Hatra) dans le nord de l’[Irak](https://en.wikipedia.org/wiki/Iraq).',
      },
      'Cuneiform::𒆳𒊮𒆠': {
        wordNote:
          'Assemblage de logogrammes de style [sumérien](https://en.wikipedia.org/wiki/Sumerian_language) / [akkadien](https://en.wikipedia.org/wiki/Akkadian_language) qui place 𒊮 (ŠÀ, « cœur / intérieur ») entre KUR (𒆳, « pays / montagne ») et KI (𒆠, « lieu / terre ») pour dire « cœur du pays » ou « centre des terres ».',
        breakdownNote: 'Variante possible : 𒆳𒌘𒆠, avec 𒌘 MURUB₄ (« milieu »).',
      },
      'Elymaic::𐿬𐿳𐿪𐿦': {
        wordNote:
          'Markaz écrit en [élymaïque](https://en.wikipedia.org/wiki/Elymaic_script), l’écriture de l’ancienne [Élymaïde](https://en.wikipedia.org/wiki/Elymais) ([Khouzestan](https://en.wikipedia.org/wiki/Khuzestan_province)).',
      },
      'Sidetic::\u{10949}\u{10940}\u{10954}\u{10956}\u{10940}\u{10959}': {
        wordNote:
          'Markaz écrit dans l’ancienne écriture anatolienne de [Sidé](https://en.wikipedia.org/wiki/Side,_Turkey) ([Pamphylie](https://en.wikipedia.org/wiki/Pamphylia)).',
      },
      'Cypriot Syllabary::𐠔𐠣𐠊𐠼': {
        wordNote:
          'Markaz (*ma-ra-ka-za*) écrit dans le [syllabaire chypriote](https://en.wikipedia.org/wiki/Cypriot_syllabary) de [Chypre](https://en.wikipedia.org/wiki/Cyprus).',
      },
      'Anatolian Hieroglyphs::𔓤𔒅𔗷𔕪𔖩': {
        wordNote:
          'Graphie en hiéroglyphes anatoliens de *Markaz*. Le signe initial REGIO est un déterminatif muet qui veut dire « pays / territoire » ; les signes suivants épellent *ma-ra/i-ka-za*. REGIO indique simplement qu’il s’agit d’un territoire et ne se prononce pas.',
      },
      'Lycian::𐊎𐊀𐊕𐊋𐊀𐊈': {
        wordNote:
          'Markaz écrit dans l’alphabet [lycien](https://en.wikipedia.org/wiki/Lycian_alphabet) de l’ancienne [Lycie](https://en.wikipedia.org/wiki/Lycia) (sud-ouest de l’[Anatolie](https://en.wikipedia.org/wiki/Anatolia)).',
      },
      'Lydian::𐤪𐤠𐤭𐤨𐤠𐤹': {
        wordNote:
          'Markac écrit dans l’alphabet [lydien](https://en.wikipedia.org/wiki/Lydian_alphabet) de l’ancienne [Lydie](https://en.wikipedia.org/wiki/Lydia) (ouest de l’[Anatolie](https://en.wikipedia.org/wiki/Anatolia)). Comme il n’y a pas de Z en lydien, on a pris C (𐤹), qui rend /ts/~/dz/.',
      },
      'Carian::𐊪𐊠𐊥𐊼𐊠𐊰': {
        wordNote:
          'Markaz écrit dans l’alphabet [carien](https://en.wikipedia.org/wiki/Carian_alphabets) (en utilisant s/ś pour z) de l’ancienne [Carie](https://en.wikipedia.org/wiki/Caria) (sud-ouest de l’[Anatolie](https://en.wikipedia.org/wiki/Anatolia)).',
      },
    },
  },
  'realm-7': {
    englishNames: ['Europe'],
    etymology:
      'Vient du [grec ancien](https://en.wikipedia.org/wiki/Ancient_Greek) Εὐρώπη (*Eurṓpē*) — qu’on relie tantôt à *eurýs* (« large ») + *ṓps* (« visage / œil »), tantôt à une racine [sémitique](https://en.wikipedia.org/wiki/Semitic_languages) *ʿereb* (« coucher du soleil / ouest »). Dans la géographie grecque archaïque, ça désignait d’abord la terre ferme à l’ouest de la mer Égée avant de couvrir toute la péninsule. Affiché sur la carte sous la forme EVROPA, à la manière des inscriptions lapidaires romaines.',
    hanziNote:
      '西州 (« Contrée de l’Ouest ») : marque l’extrémité occidentale de l’Eurasie, en parallèle avec 東州 (l’Est) et 北州 (le Nord).',
    anchorOverrides: {
      'Younger Futhark (Runic)::ᛁᚢᚱᚢᛒᛅ': {
        breakdownNote:
          'Le futhark récent n’a pas de runes séparées pour e, o ou p, fait que ᛁ, ᚢ et ᛒ les remplacent.',
      },
      'Linear A::*𐘡𐘉𐘁𐘂': {
        wordNote:
          'Orthographe [minoenne](https://en.wikipedia.org/wiki/Minoan_civilization) hypothétique en [linéaire A](https://en.wikipedia.org/wiki/Linear_A) (*e-u-ro-pa* ; l’astérisque * devant marque une forme reconstituée) selon des valeurs phonétiques provisoires : 𐘡 (U+10621, AB038) = e, 𐘉 (U+10609, AB010) = u, 𐘁 (U+10601, AB002) = ro, 𐘂 (U+10602, AB003) = pa.',
      },
      'SignWriting::E⭮ – Europe': {
        wordNote:
          'Le signe [International Sign](https://en.wikipedia.org/wiki/International_Sign) (IS) pour [Europe](https://signdict.org/entry/1561-europa) — très utilisé dans les langues des signes européennes — transcrit en [SignWriting](https://en.wikipedia.org/wiki/SignWriting). Le lien vient de la DGS (langue des signes allemande), qui utilise le même signe que l’IS pour « Europe ». On a choisi la DGS parce que son dictionnaire incluait SignWriting, et puis l’Allemagne est pas mal au centre de l’Europe.',
      },
    },
  },
  'realm-8': {
    englishNames: ['Turan', 'Tartarie'],
    etymology:
      'Mélange l’ancien nom iranien / persan [Turan](https://en.wikipedia.org/wiki/Turan) (terre des peuples *Tūr* dans l’[Avesta](https://en.wikipedia.org/wiki/Avesta) et le [*Shāhnāmeh*](https://en.wikipedia.org/wiki/Shahnameh)) avec le suffixe partagé *-stan* (« pays de »). Tirer *Tur-* légèrement vers *Türk* reconnaît la longue coexistence turco-iranienne en Asie intérieure sans rendre la contrée trop étroitement ethnocentrique.\n\nSon autre nom historique, [Tartarie](https://en.wikipedia.org/wiki/Tartary) (*Tartaria*), apparaissait sur les cartes européennes du Moyen Âge jusqu’au XIXe siècle pour désigner en gros une immense partie de l’Asie intérieure, centrale et nordique — de la mer Caspienne et de l’Oural jusqu’à la Mongolie et à la Sibérie — plus certains coins d’Europe de l’Est au nord de la mer Noire. Ça vient de l’ethnonyme *Tatar* (une confédération mongolo-turque médiévale dont les Européens ont collé le nom à tout l’Empire mongol), déformé par étymologie populaire en latin et en français pour rappeler le *Tartare*, les enfers grecs — d’où le *r* de trop dans *Tartare* et *Tartarie*.',
    hanziNote:
      '土州 (« Contrée de la Terre / du Sol ») : désigne l’intérieur de l’Eurasie et se rapproche à peu près de la première syllabe de *Tür-* grâce au mandarin *tǔ* (土).',
  },
  'realm-9': {
    englishNames: ['Sibérie'],
    simplifiedName: 'Sibérie',
    etymology:
      'Remonte au [khanat de Sibir](https://en.wikipedia.org/wiki/Khanate_of_Sibir) (Qashliq) médiéval, sur la rivière Irtych. Selon les chercheurs, le nom vient de mots turciques voulant dire « marais / clairière », d’une racine mongolique *šiber* (« fourré dense / pur ») ou de la confédération médiévale des Sabirs.',
    hanziNote:
      '北州 (« Contrée du Nord ») : nomme tout simplement la contrée la plus nordique de la taïga et de la toundra eurasiennes.',
  },
  'realm-10': {
    englishNames: ['Dōngfāng', '東方', 'Tōhō', '동방', 'Dongbang'],
    etymology:
      'Terme sino-xénique pour « Contrée de l’Est » (東 *dōng*, « est » + 州 *zhōu*, « contrée / province »). Jumelé aux équivalents régionaux « Orient / Côté est » 東方 (*Dōngfāng* / *Tōhō*) et 동방 (*Dongbang*), c’est un nom directionnel partagé à travers les traditions littéraires d’Asie de l’Est.\n\nSon nom simplifié, Dongzholia, rappelle un peu la forme latinisée *Basuria* tirée du sichuanais 巴蜀 ([culture Ba-Shu](https://en.wikipedia.org/wiki/Ba%E2%80%93Shu_culture)), l’union des États de [Shu](https://en.wikipedia.org/wiki/Shu_(state)) et de [Ba](https://en.wikipedia.org/wiki/Ba_(state)) après leur conquête par [Qin](https://en.wikipedia.org/wiki/Qin_(state)) en 316 av. J.-C. La finale *-lia* joue aussi en partie sur le *-olia* de *Mongolia*, autant pour l’harmonie sonore que pour mieux y inclure la Mongolie elle-même.',
    hanziNote:
      '洲 (*zhōu*) est le sinogramme habituel pour les continents, mais son radical de l’eau 氵 fait surtout penser à une terre entourée d’eau — un peu moins juste pour nos contrées. Cette carte choisit exprès le caractère plus simple 州 (*zhōu*), avec moins de traits, pour une contrée d’échelle plus restreinte. Même si 州 sert aussi pour les préfectures et provinces, cette nuance convient bien à l’échelle voulue et le distingue des continents écrits 洲.',
    anchorOverrides: {
      'Simplified Chinese::东州': {
        wordNote:
          'Forme simplifiée moderne de 東州 (*dōng zhōu*, « Contrée de l’Est »), placée à [Pékin](https://en.wikipedia.org/wiki/Beijing). La simplification réduit le soleil derrière l’arbre 東 à 东, tout en gardant 州 (« contrée / province ») tel quel.',
        pronunciationRowLabels: [
          { language: 'Mandarin', system: 'Pinyin' },
          { language: 'Cantonais', system: 'Jyutping' },
          { language: 'Shanghaïen / wu', system: 'Wugniu' },
          { language: 'Hokkien / min nan', system: 'POJ' },
          { language: 'Hakka', system: 'Sixian' },
          { language: 'Sichuanais' },
          { language: 'Teochew', system: 'Peng’im' },
        ],
      },
      'Bopomofo::ㄉㄨㄥ\u2002ㄓㄡ': {
        wordNote:
          'Le mandarin *dōng zhōu* écrit en bopomofo (zhuyin), placé à [Pékin](https://en.wikipedia.org/wiki/Beijing), juste à gauche de l’étiquette 東州 en chinois simplifié.',
      },
      'Traditional Chinese::東州': {
        wordNote:
          'Forme traditionnelle en écriture régulière (*kǎishū*) de 東州 (« Contrée de l’Est ») avec sa prononciation en [chinois médiéval](https://en.wikipedia.org/wiki/Middle_Chinese) (Baxter) *tuwng tsyuw*, placée à [Nankin](https://en.wikipedia.org/wiki/Nanjing). Elle conserve 東 (le soleil derrière un arbre, « est ») avec 州 (terre entre des rivières, « contrée / province »).',
        pronunciationRowLabels: [
          { language: 'Chinois médiéval', system: 'Baxter' },
          { language: 'Cantonais', system: 'Jyutping' },
          { language: 'Hokkien / taïwanais', system: 'POJ' },
          { language: 'Hakka', system: 'Sixian' },
          { language: 'Shanghaïen / wu', system: 'Wugniu' },
          { language: 'Teochew', system: 'Peng’im' },
          { language: 'Sino-japonais', system: 'Hiragana' },
          { language: 'Sino-coréen', system: 'Hangeul' },
          { language: 'Sino-vietnamien' },
        ],
      },
      'Seal Script::東州': {
        wordNote:
          '東州 (« Contrée de l’Est ») en [petite écriture sigillaire](https://en.wikipedia.org/wiki/Seal_script) (*xiǎozhuàn*) avec sa lecture en chinois ancien tardif *toŋ tju*, placée près de l’ancienne [Chang’an](https://en.wikipedia.org/wiki/Chang%27an) / [Xi’an](https://en.wikipedia.org/wiki/Xi%27an). Ses courbes régulières et symétriques sont typiques de la standardisation Qin-Han.',
        breakdownItemLabels: [
          { sublabel: '« est »' },
          { sublabel: '« contrée / province »' },
        ],
        pronunciationRowLabels: [
          { language: 'Chinois ancien tardif', system: 'Qin–Han' },
        ],
      },
      'Oracle Bone Script::東州': {
        wordNote:
          '東州 (« Contrée de l’Est ») en [écriture ossécaille](https://en.wikipedia.org/wiki/Oracle_bone_script) de la fin des Shang (*jiǎgǔwén*) avec sa lecture en chinois ancien (Baxter–Sagart) *tˤoŋ tu*, placée près d’[Anyang](https://en.wikipedia.org/wiki/Anyang) (Yinxu), au Henan. Les pictogrammes d’origine montrent un baluchon attaché pour 東 et des bancs de sable entre deux cours d’eau ondulants pour 州.',
        breakdownItemLabels: [
          { sublabel: '« est »' },
          { sublabel: '« contrée / province »' },
        ],
        pronunciationRowLabels: [
          { language: 'Chinois ancien', system: 'Shang, Baxter–Sagart' },
        ],
      },
      'Hangul::동주': {
        syllableMeanings: ['« est »', '« contrée / province »'],
      },
      'Hiragana (Japanese)::とうしゅう': {
        wordNote:
          'La lecture [sino-japonaise](https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary) *Tōshū* (東州, « Contrée de l’Est ») écrite en [hiragana](https://en.wikipedia.org/wiki/Hiragana).',
      },
      'Yi::ꀜꁧꃅ': {
        wordNote:
          'Traduction sémantique en yi de « Contrée de l’Est » : ꀜ (*bie*, soleil / lumière / aube) + ꁧ (*bbo*, sortir / surgir) + ꃅ (*mu*, terre / territoire / lieu / monde). L’équivalent phonétique représentant le mandarin *dōng-zhōu* est ꄔꍏ (*dot-zho*).',
      },
      'Pollard (Miao)::𖼋𖽰 𖼵𖽼': {
        wordNote:
          'Dōngzhōu écrit en [écriture Pollard](https://en.wikipedia.org/wiki/Pollard_script) pour le [miao](https://en.wikipedia.org/wiki/Miao_people) / [a-hmao](https://en.wikipedia.org/wiki/A-Hmao_language), utilisé au [Yunnan](https://en.wikipedia.org/wiki/Yunnan) et au [Guizhou](https://en.wikipedia.org/wiki/Guizhou).',
      },
      'Marchen::𑱺𑲲𑱵𑱱𑱲𑲊𑲴𑲈𑲲𑱱': {
        wordNote:
          'Marchen, une ancienne écriture zhang-zhung / bön de l’ouest du Tibet, qui reflète la forme tibétaine ཏུང་ཀྲོའུ།.',
      },
      'Nüshu::\u{1B29A}\u{1B19D}': {
        wordNote:
          'Graphie en [nüshu](https://en.wikipedia.org/wiki/N%C3%BCshu) de 東州, du sud du [Hunan](https://en.wikipedia.org/wiki/Hunan). Comme le nüshu est un syllabaire phonétique basé sur le dialecte local [xiangnan tuhua](https://en.wikipedia.org/wiki/Xiangnan_Tuhua) du [comté de Jiangyong](https://en.wikipedia.org/wiki/Jiangyong_County), 東 (« est ») se prononce *lai⁴⁴* et s’écrit 𛊚, tandis que 州 (« province / continent ») se prononce *tciou⁴⁴* et s’écrit 𛆝.',
      },
    },
  },
  'realm-11': {
    etymology:
      'Raccourcit le sanskrit [Jambudvīpa](https://en.wikipedia.org/wiki/Jambudvipa) (« continent de la [pomme-rose / jamelonier](https://en.wikipedia.org/wiki/Syzygium_cumini) ») en *dvīpa* (« île / continent ») avec le suffixe *-ka* (-क) et le [*-a* final retranché](https://en.wikipedia.org/wiki/Schwa_deletion_in_Indo-Aryan_languages), ce qui donne *dvīpak*. En sanskrit et en hindi, *-ka* est un suffixe polyvalent qui crée des noms (souvent liés à une action ou à un métier en hindi), mais il sert aussi de diminutif. Pris dans ce sens diminutif, *dvīpak* désigne pas juste une « île continentale » (*dvīpa*), mais une petite — ce qui rappelle pas mal la façon dont on appelle cette partie de l’Asie du Sud le « sous-continent » indien.\n\nJumelé à son équivalent tamoul classique *Nāvalantīvakam* (நாவலந்தீவகம், « île du [jamelonier / nāval](https://en.wikipedia.org/wiki/Syzygium_cumini) »). Jambudvīpa était un ancien nom cosmologique employé dès le Ier millénaire av. J.-C. dans les traditions védiques, puraniques, bouddhistes et jaïnes — et jusque dans les édits d’[Ashoka](https://en.wikipedia.org/wiki/Ashoka) au IIIe siècle av. J.-C. — pour parler du monde habité d’Asie du Sud et des terres voisines, avant de voyager avec le bouddhisme en Asie du Sud-Est et de l’Est.',
    hanziNote:
      '天州 (« Contrée du Ciel / Céleste ») : choisi parce que 天 (*tiān*) a longtemps été associé à l’Inde dans la géographie est-asiatique (comme dans [*Tiānzhú* 天竺](https://en.wikipedia.org/wiki/Tianzhu_(India))).',
    anchorOverrides: {
      'Tamil::தீவகம்': {
        wordNote:
          'Cousin [tamoul](https://en.wikipedia.org/wiki/Tamil_language) *Tīvakam* (« île / péninsule ») du [sanskrit](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Telugu::దీవిక': {
        wordNote:
          'Cousin [télougou](https://en.wikipedia.org/wiki/Telugu_language) *Dīvika* (« île / péninsule ») du [sanskrit](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Kannada::ದೀವಕ': {
        wordNote:
          'Cousin [kannada](https://en.wikipedia.org/wiki/Kannada_language) *Dīvaka* (« île / péninsule ») du [sanskrit](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Malayalam::തീവകം': {
        wordNote:
          'Cousin [malayalam](https://en.wikipedia.org/wiki/Malayalam_language) *Tīvakam* (« île / péninsule ») du [sanskrit](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Tulu-Tigalari::𑎡𑎺𑎮𑎒𑎪𑏎': {
        wordNote:
          'Tīvakam écrit en toulou-tigalari : Ta + ī long + Va + Ka + Ma ; le virama final coupe la voyelle inhérente de Ma pour donner le -m en fin de mot.',
      },
      'Sinhala::දීපක': {
        wordNote:
          'Cousin [singhalais](https://en.wikipedia.org/wiki/Sinhala_language) / [pali](https://en.wikipedia.org/wiki/Pali) *Dīpaka* (« île / îlot »).',
      },
      'Sunuwar::𑯀𑯓𑯃𑯉𑯈𑯆': {
        wordNote:
          'L’orthographe alphabétique (style népalais) écrit chaque voyelle : 𑯀𑯓𑯃𑯉𑯈𑯆 (ou 𑯀𑯓𑯃:𑯉𑯈𑯆, où les deux-points marquent le ī long). La forme abugida de style sikkimais 𑯀̱𑯓𑯃𑯉𑯆̱ utilise des macrons souscrits pour couper les voyelles inhérentes dans le groupe initial et la consonne finale.',
      },
      'Kharosthi::𐨡𐨁𐨤𐨐': {
        wordNote:
          'Dīpaka écrit en [kharoshthî](https://en.wikipedia.org/wiki/Kharosthi) (de droite à gauche), utilisé pour le [gandhari](https://en.wikipedia.org/wiki/Gandhari_language) autour de l’ancienne [Taxila](https://en.wikipedia.org/wiki/Taxila).',
      },
      'Thaana::ދީޕަކް': {
        wordNote:
          'Dīpak écrit en [thâna](https://en.wikipedia.org/wiki/Thaana) (de droite à gauche), des [Maldives](https://en.wikipedia.org/wiki/Maldives).',
      },
      'Meitei Mayek::ꯗ꯭ꯋꯤꯄꯛ': {
        wordNote:
          'Dvīpak écrit en [meitei mayek](https://en.wikipedia.org/wiki/Meitei_script), du [Manipur](https://en.wikipedia.org/wiki/Manipur).',
      },
      'Ol Chiki::ᱫᱣᱤᱯᱚᱠ': {
        wordNote:
          'Dvīpak écrit en [ol chiki](https://en.wikipedia.org/wiki/Ol_Chiki_script), l’alphabet [santali](https://en.wikipedia.org/wiki/Santali_language) des [Santal Parganas](https://en.wikipedia.org/wiki/Santhal_Pargana_division).',
      },
      'Lepcha::ᰌᰟᰧᰎᰭ': {
        wordNote:
          'Dvīpak écrit en [lepcha](https://en.wikipedia.org/wiki/Lepcha_script) (róng), du [Sikkim](https://en.wikipedia.org/wiki/Sikkim) et de [Darjeeling](https://en.wikipedia.org/wiki/Darjeeling), avec le signe de -k final pour fermer *pak* sans voyelle après.',
      },
      'Limbu::ᤍᤫᤡᤐᤰ': {
        wordNote:
          'Dvīpak écrit en [limbou](https://en.wikipedia.org/wiki/Limbu_script) (sirijonga), de l’est du [Népal](https://en.wikipedia.org/wiki/Nepal) ([Limbuwan](https://en.wikipedia.org/wiki/Limbuwan)).',
      },
      'Kaithi::𑂠𑂹𑂫𑂲𑂣𑂍': {
        wordNote:
          'Dvīpaka écrit en [kaïthî](https://en.wikipedia.org/wiki/Kaithi), autrefois utilisé dans l’ouest du [Bihar](https://en.wikipedia.org/wiki/Bihar) et dans le [Bhojpur](https://en.wikipedia.org/wiki/Bhojpur_region).',
      },
      'Siddham::𑖟𑖿𑖪𑖱𑖢𑖎': {
        wordNote:
          'Dvīpaka écrit en [siddham](https://en.wikipedia.org/wiki/Siddha%E1%B9%83_script) classique de la [plaine gangétique](https://en.wikipedia.org/wiki/Indo-Gangetic_Plain).',
      },
      'Newar::𑐡𑑂𑐰𑐷𑐥𑐎': {
        wordNote:
          'Dvīpaka écrit en [prachalit nepal lipi](https://en.wikipedia.org/wiki/Prachalit_Nepal_alphabet) ([néwar](https://en.wikipedia.org/wiki/Newar_language)), de la [vallée de Katmandou](https://en.wikipedia.org/wiki/Kathmandu_Valley).',
      },
      'Syloti Nagri::ꠖꠤꠙꠇ': {
        wordNote:
          'Le sylheti *Dipok* sans le groupe dv-, fidèle à la phonologie indo-aryenne orientale et à l’orthographe sans ligatures du syloti nagri.',
      },
      'Warang Citi::𑢴𑣓𑣆𑣘𑣌': {
        wordNote:
          'Orthographe warang citi avec Da majuscule suivi de va/wa, ī long, pa et ka.',
      },
      'Khudawadi::𑋏𑋪𑋛𑋢𑋒𑊺': {
        wordNote:
          'Orthographe khudawadi, l’écriture marchande et littéraire sindhie encodée dans Unicode.',
      },
      'Multani::𑊘𑊤𑊛𑊄': {
        wordNote:
          'Le multani est une écriture marchande proche d’un abjad qui omet les voyelles intérieures dans l’usage traditionnel.',
      },
      'Mahajani::𑅢𑅯𑅨𑅕': {
        wordNote:
          'Tout comme le multani, le mahajani omet les voyelles internes dans la pratique marchande habituelle.',
      },
      'Saurashtra::ꢣ꣄ꢮꢷꢥꢒ': {
        wordNote:
          'Écriture brâhmique encore vivante de la communauté saurashtra au Tamil Nadu.',
      },
      'Nandinagari::𑦿𑧠𑧊𑧓𑧂𑦮': {
        wordNote:
          'Ancienne écriture brâhmique du Sud employée dans le Deccan et l’empire de Vijayanâgara.',
      },
      'Bhaiksuki::𑰟𑰿𑰪𑰱𑰢𑰎': {
        wordNote: 'Écriture bouddhiste des XIe–XIIe siècles au Bihar et au Bengale.',
      },
      'Dives Akuru::𑤝𑤱𑤠𑤌': {
        wordNote:
          'Ancienne écriture brâhmique autochtone des Maldives d’avant le thâna, avec la forme dhivehi/pali *Dīpaka*.',
      },
      'Sora Sompeng::𑃔𑃚𑃤𑃛𑃟': {
        wordNote:
          'Écriture munda vivante inventée en 1936 par Mangei Gomango pour la langue sora.',
      },
      'Toto::𞊓𞊜𞊡𞊐𞊔': {
        wordNote:
          'Alphabet tibéto-birman vivant créé en 2015 pour le peuple toto, à la frontière du Bengale-Occidental et du Bhoutan.',
      },
      'Wancho::𞋄𞋓𞋥𞋊𞋔': {
        wordNote:
          'Alphabet autochtone vivant créé en 2001 par Banwang Losu pour la langue wancho.',
      },
      'Tangsa::𖪽𖪺𖪀𖪢𖪠': {
        wordNote:
          'Alphabet autochtone créé en 1990 par Lakhum Mossang pour la langue tangsa.',
      },
    },
  },
  'realm-12': {
    etymology:
      'Abrégé de [Suvarṇabhūmi](https://en.wikipedia.org/wiki/Suvarnabhumi) (« Terre d’or »), le nom classique sanskrit et pali partagé dans les chroniques royales d’Asie du Sud-Est continentale, les récits de commerce maritime et les premières missions bouddhistes dès le IIIe siècle av. J.-C.',
    hanziNote:
      '金州 (« Contrée d’Or ») : traduit directement *suvarṇa* (« or ») tiré de *Suvarṇabhūmi*.',
    anchorOverrides: {
      'Cham::ꨧꨭꨥꨘꨩ': {
        wordNote:
          'Suvana écrit en [cham](https://en.wikipedia.org/wiki/Cham_script), utilisé par le peuple cham du centre et du sud du [Viêt Nam](https://en.wikipedia.org/wiki/Vietnam) et du [Cambodge](https://en.wikipedia.org/wiki/Cambodia).',
      },
      'Chakma::𑄥𑄪𑅇𑄚𑄧': {
        wordNote:
          'Utilise la lettre chakma *vaa* pour /v/ et le signe vocalique final pour noter le *a* court de *na*.',
      },
      'Pahawh Hmong::𖬆𖬮 𖬖𖬜 𖬖𖬬': {
        wordNote:
          'Suvana écrit en [pahawh hmong](https://en.wikipedia.org/wiki/Pahawh_Hmong), où chaque syllabe met la voyelle avant la consonne (u+s · a+v · a+n).',
      },
      'Nyiakeng Puachue Hmong::𞄊𞄧𞄒𞄤𞄅𞄤': {
        wordNote:
          'Suvana écrit en [nyiakeng puachue hmong](https://en.wikipedia.org/wiki/Nyiakeng_Puachue_Hmong), dans la région frontalière du nord de la [Thaïlande](https://en.wikipedia.org/wiki/Thailand) et du [Laos](https://en.wikipedia.org/wiki/Laos).',
      },
      'Mro::𖩔𖩑𖩗𖩆𖩏𖩆': {
        wordNote:
          'Šuwana écrit en [mro](https://en.wikipedia.org/wiki/Mro_language), dans le sud des [Chittagong Hill Tracts](https://en.wikipedia.org/wiki/Chittagong_Hill_Tracts) ([Bandarban](https://en.wikipedia.org/wiki/Bandarban_District)).',
      },
      'Tai Viet::ꪎꪴꪺꪙꪱ': {
        wordNote: 'Graphie taï dam / taï dón qui reflète *Suvanā*, de *Suvarṇabhūmi*.',
      },
      'Ahom::𑜏𑜤𑜈𑜃𑜡': {
        wordNote:
          'Graphie classique taï ahom ; l’ahom traditionnel emploie 𑜈 (ba) pour le *va* sanskrit/pali.',
      },
      'Hanifi Rohingya::𐴏𐴟𐴖𐴝𐴕𐴝': {
        wordNote:
          'Alphabet de droite à gauche créé dans les années 1980 par Maulana Mohammed Hanif.',
      },
      'Pau Cin Hau::𑫆𑫙𑫍𑫕𑫐𑫕': {
        wordNote: 'Alphabet autochtone tedim chin créé vers 1902 par Pau Cin Hau.',
      },
    },
  },
  'realm-13': {
    etymology:
      'Mélange le mot [tagalog](https://en.wikipedia.org/wiki/Tagalog_language) / [malais](https://en.wikipedia.org/wiki/Malay_language) *pulo* (« île ») avec [*Nusantara*](https://en.wikipedia.org/wiki/Nusantara_(term)), un composé en vieux javanais de *nusa* (« île ») et *antara* (« extérieur / autre / entre-deux »), célèbre dès l’époque [majapahit](https://en.wikipedia.org/wiki/Majapahit) au XIVe siècle pour les îles au-delà de Java avant de s’appliquer à tout l’archipel. Jumelé au classique *Suvarṇadvīpa* (« Île(s) d’or ») et au nom de confédération de 1963 *Maphilindo* (Malaisie–Philippines–Indonésie).',
    hanziNote:
      '火州 (« Contrée du Feu ») : rappelle l’arc volcanique de la ceinture de feu du Pacifique qui traverse tout l’archipel.',
    anchorOverrides: {
      'Buhid::ᝉᝓᝎᝆᝍ': {
        breakdownNote: 'Le n final n’est pas écrit dans cette écriture.',
      },
      'Lontara (Bugis)::ᨄᨘᨒᨈᨑ': {
        breakdownNote: 'Le n final n’est pas écrit dans cette écriture.',
      },
      'Batak::ᯇᯮᯞᯉ᯲ᯖᯒ': {
        wordNote:
          'Pulantara écrit en [batak](https://en.wikipedia.org/wiki/Batak_script) (*surat batak*), de la région du [lac Toba](https://en.wikipedia.org/wiki/Lake_Toba) au nord de [Sumatra](https://en.wikipedia.org/wiki/North_Sumatra).',
      },
      'Tagbanwa::ᝩᝳᝮᝦᝧ': {
        wordNote:
          'Pulatara écrit en [tagbanwa](https://en.wikipedia.org/wiki/Tagbanwa_script), de [Palawan](https://en.wikipedia.org/wiki/Palawan), en utilisant ᝧ (da/ra) pour r.',
        breakdownNote: 'Le n final n’est pas écrit dans cette écriture.',
      },
      'Makasar::𑻣𑻴𑻮𑻦𑻭': {
        wordNote:
          'Pulatara écrit en [makassar](https://en.wikipedia.org/wiki/Makasar_script) (*jangang-jangang*), du [Sulawesi du Sud](https://en.wikipedia.org/wiki/South_Sulawesi).',
        breakdownNote: 'Le n final n’est pas écrit dans cette écriture.',
      },
    },
  },
  'realm-14': {
    leftSubtitle: 'Australie',
    etymology:
      'Réinterprète le mot d’origine arandique *alcheringa* ([arrernte](https://en.wikipedia.org/wiki/Arrernte_people) *Altyerrenge*) — popularisé et traduit un peu librement par les premiers anthropologues comme le « Temps du rêve » — pour en faire un nom de contrée continentale (*Dreamingsia*), aux côtés d’Australie. Choisi en partie parce que le territoire arrernte est en plein cœur géographique du continent, près d’[Uluṟu](https://en.wikipedia.org/wiki/Uluru).',
    hanziNote:
      '永州 (« Contrée de l’Éternel / du Toujours ») : évoque le sens plus profond du *Dreaming*, un temps éternel et toujours vivant — le *everywhen*.',
  },
  'realm-15': {
    englishNames: ['Océanie'],
    etymology:
      'Partagé entre les langues polynésiennes et plus largement océaniennes, *moana* veut dire « haute mer » ou « vaste océan ». Le cœur de cette contrée continentale, c’est vraiment *moana* — la mer elle-même. Jumelé au terme régional plus restreint Océanie, ainsi qu’à Pasifika (très employé par les communautés du Pacifique, même si ça désigne surtout les gens plutôt que le lieu).',
    hanziNote:
      '太州 (*Tàizhōu*, « Grande / Suprême Contrée océanique ») : fait écho à *Tàipíngyáng* (太平洋, l’océan Pacifique), en combinant 太 (*tài*, « suprême / immense ») et 州 (*zhōu*, « contrée ») pour centrer cette contrée sur l’immense océan (*moana*) qui la définit.',
    anchorOverrides: {
      'Pīʻāpā Hou::Moana': {
        wordNote:
          'Moana (« haute mer / vaste océan ») écrit dans l’écriture proposée pīʻāpā hou, placée à [Līhuʻe](https://en.wikipedia.org/wiki/Lihue,_Hawaii), sur [Kauaʻi](https://en.wikipedia.org/wiki/Kauai).',
      },
      'New Māori::Moana': {
        wordNote:
          'Moana (« haute mer / vaste océan ») écrit dans l’écriture proposée nouveau māori, centrée entre les deux îles principales d’Aotearoa ([Te Ika-a-Māui](https://en.wikipedia.org/wiki/North_Island) et [Te Waipounamu](https://en.wikipedia.org/wiki/South_Island)) au [détroit de Cook](https://en.wikipedia.org/wiki/Cook_Strait).',
      },
      'Ka Hakalama Hou::Moana': {
        wordNote:
          'Moana (« haute mer / vaste océan ») écrit dans l’écriture proposée ka hakalama hou, placée à [Hilo](https://en.wikipedia.org/wiki/Hilo,_Hawaii), sur l’[île d’Hawaiʻi](https://en.wikipedia.org/wiki/Hawaii_(island)).',
      },
      'Māui::Moana': {
        wordNote:
          'Moana (« haute mer / vaste océan ») écrit dans l’écriture proposée māui, placée à [Papeʻete](https://en.wikipedia.org/wiki/Papeete), à [Tahiti](https://en.wikipedia.org/wiki/Tahiti) — le centre géographique de la Polynésie — parce que même si elle est née d’un regard māori, elle se veut une écriture polynésienne.',
      },
    },
  },
  'realm-16': {
    englishNames: ['Île de la Tortue'],
    simplifiedName: 'Île de la Tortue',
    simplifiedLines: ['ÎLE DE LA', 'TORTUE'],
    etymology:
      'Traduit « Île de la Tortue » en [nahuatl](https://en.wikipedia.org/wiki/Nahuatl) (*āyōtl*, « tortue » + *-tlān*, « pays / terre de »), en jumelant la tradition continentale du Nord au poids littéraire du mésoaméricain classique *Cemānāhuac*.\n\nLe nom renvoie à un récit de création partagé sous des formes proches chez les [Haudenosaunee](https://en.wikipedia.org/wiki/Iroquois), les [Anishinaabe](https://en.wikipedia.org/wiki/Anishinaabe), les [Lenapes](https://en.wikipedia.org/wiki/Lenape) et d’autres nations des forêts de l’Est : Femme du ciel ou un plongeur de la terre comme le rat musqué ramène de la boue du fond de la mer primordiale sur le dos d’une tortue géante pour faire pousser la terre. Avec le militantisme, la recherche et la poésie pan-autochtones de la fin du XXe siècle, le terme s’est largement répandu au Canada et aux États-Unis pour nommer le continent au-delà des frontières coloniales. Mais à l’échelle continentale, ça fait aussi débat : d’innombrables nations des Plaines, de la côte Nord-Ouest, de l’Arctique, du Sud-Ouest et de Mésoamérique ont leurs propres récits de création sans lien avec une tortue, et plusieurs critiques rappellent qu’on risque d’aplatir des centaines de traditions en une seule image régionale.\n\nIci, *Ayotlān* / Île de la Tortue est appliqué un peu comme tous les grands toponymes qui s’étendent à partir d’un seul élément souvent frontalier : tout comme *Inde* et *hindouisme* viennent du [fleuve Indus](https://en.wikipedia.org/wiki/Indus_River) (sanskrit *Sindhu*), comme *Denendeh* part du cœur déné *Deh Cho*, ou comme *Kalaallit Nunaat* au Groenland reprend le nom des [Kalaallit](https://en.wikipedia.org/wiki/Kalaallit) de la côte ouest pour englober tous les Inuit groenlandais — y compris les [Tunumiit / Iiviit](https://en.wikipedia.org/wiki/Tunumiit) de l’Est et les [Inughuit](https://en.wikipedia.org/wiki/Inughuit) du Grand Nord.',
    hanziNote:
      '甲州 (« Contrée de la Carapace ») : renvoie à la carapace de la tortue dans le nom Île de la Tortue (*Ayotlān*).',
    anchorOverrides: {
      'Inuit Syllabics::ᐊᔪᑦᖤᓐ': {
        wordNote:
          'Le mot nahuatl *Ayotlān* emprunté en [syllabaire](https://en.wikipedia.org/wiki/Inuktitut_syllabics) [inuktitut](https://en.wikipedia.org/wiki/Inuktitut), placé dans le haut de la baie d’Hudson. On emprunte *Ayotlān* dans les langues comme l’inuktitut, le dénësuliné, le sahtú et le dakelh qui n’ont pas traditionnellement de mot pour « tortue ». À l’inverse, les langues algonquiennes utilisent des endonymes traduits parce que « l’Île de la Tortue » vient des nations des forêts de l’Est.',
      },
      'Dënësuliné Syllabics::ᐊᔪᕳᕍᐣ': {
        wordNote:
          'Le nahuatl *Ayotlān* emprunté en [syllabaire](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) [dénësuliné](https://en.wikipedia.org/wiki/Chipewyan_language) (chipewyan). Comme le dénësuliné et les langues dénées et inuit voisines n’ont pas traditionnellement de mot pour « tortue », *Ayotlān* est emprunté tel quel plutôt que traduit.',
      },
      'Sahtu Syllabics::ᐊᔪᐟᕍᐣ': {
        wordNote:
          'Le nahuatl *Ayotlān* emprunté en [syllabaire](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) [sahtú](https://en.wikipedia.org/wiki/Slavey_language) (esclave du Nord). On emprunte *Ayotlān* dans les langues comme le sahtú qui n’ont pas traditionnellement de mot pour « tortue ».',
      },
      "Dulkw'ahke Syllabics::ᐊᘏᘹᐣ": {
        wordNote:
          'Le nahuatl *Ayotlān* adapté dans le syllabaire [dakelh](https://en.wikipedia.org/wiki/Carrier_language) (porteur), qu’on appelle *Dulkw’ahke* (ᑐᑊᘁᗕᑋᗸ; *Dʌlk’ʷahke*), « pattes de grenouille ». On emprunte le terme nahuatl parce que le dakelh n’a pas traditionnellement de mot pour « tortue ».',
      },
      'Ojibwe & Oji-Cree Syllabics::ᒥᑭᓈᒃ ᒥᓂᔅ': {
        wordNote:
          'Endonyme traduit pour « Île de la Tortue » en [anishinaabemowin](https://en.wikipedia.org/wiki/Ojibwe_language) et en [anishininimowin](https://en.wikipedia.org/wiki/Oji-Cree_language) (oji-cri). Les langues algonquiennes gardent leurs propres traductions puisque « l’Île de la Tortue » vient des forêts de l’Est. Épelé phonétiquement en syllabaire, Ayotlān donne ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'E Ojibwe Syllabics::ᒥᑭᓈᐠ ᒥᓂᐢ': {
        wordNote:
          'Endonyme de l’[ojibwemowin](https://en.wikipedia.org/wiki/Ojibwe_language) de l’Est pour « Île de la Tortue », en [syllabaire](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) à finales courtes. Les langues algonquiennes traduisent plutôt que d’emprunter *Ayotlān*, car « l’Île de la Tortue » vient des forêts de l’Est. Phonétiquement en syllabaire, Ayotlān donne ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'East Cree Syllabics::ᒥᒋᓈᐦᒡ ᒥᓂᔅᑎᒄ': {
        wordNote:
          'Endonyme traduit en [cri de l’Est](https://en.wikipedia.org/wiki/East_Cree) (Eeyou Istchee) pour « Île de la Tortue ». Les langues algonquiennes utilisent leurs propres endonymes parce que le concept vient des forêts de l’Est. Phonétiquement en syllabaire, Ayotlān donne ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Moose & Swampy Cree Syllabics::ᒥᑭᓈᐠ ᒥᓂᐢᑎᐠ': {
        wordNote:
          'Endonyme traduit pour « Île de la Tortue » en cri des marais (*nêhinawêwin*, dialecte en *n*) et en cri de Moose (*ililîmowin*, dialecte en *l*). Les langues algonquiennes traduisent plutôt que d’emprunter, car « l’Île de la Tortue » vient des forêts de l’Est. Phonétiquement en syllabaire, Ayotlān donne ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Woods Cree Syllabics::ᒥᐦᑭᓈᕁ ᒥᓂᐢᖨᐠ': {
        wordNote:
          'Endonyme traduit pour « Île de la Tortue » en cri des bois ([*nîhithawîwin*](https://en.wikipedia.org/wiki/Woods_Cree), dialecte en *th*). Les langues algonquiennes utilisent leurs propres noms puisque « l’Île de la Tortue » vient des forêts de l’Est. Phonétiquement en syllabaire, Ayotlān donne ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Plains Cree Syllabics::ᒥᐦᑭᓈᕁ ᒥᓂᐢᑎᐠ': {
        wordNote:
          'Endonyme traduit pour « Île de la Tortue » en cri des Plaines ([*nêhiyawêwin*](https://en.wikipedia.org/wiki/Plains_Cree), dialecte en *y*). Les langues algonquiennes gardent leurs propres endonymes parce que « l’Île de la Tortue » vient des forêts de l’Est. Phonétiquement en syllabaire, Ayotlān donne ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Blackfoot Syllabics::ᖳᔭᒣᐡ': {
        wordNote:
          'Traduction pied-noir de « l’Île de la Tortue » : *Sspopííminii* (ᔈᑲᑯᒍᖹ) en syllabaire standard. L’équivalent affiché ici est Ayotlān ᖳᔭᒣᐡ (*ayotaan*), placé à [Blackfoot Crossing](https://en.wikipedia.org/wiki/Blackfoot_Crossing) (Siksika), en Alberta. Les langues algonquiennes emploient leurs propres traductions puisque « l’Île de la Tortue » vient des forêts de l’Est.',
      },
      'Heavyrunner Syllabics::Ayotlān': {
        wordNote:
          'Traduction pied-noir de « l’Île de la Tortue » : *Sspopííminii* (ᔈᑲᑯᒍᖹ en syllabaire standard ; sa forme Heavyrunner est juste en dessous). L’équivalent affiché ici est Ayotlān ᖳᔭᒣᐡ (*ayotaan*), dans le syllabaire de T.F. Heavyrunner près de [Stand Off](https://en.wikipedia.org/wiki/Stand_Off,_Alberta) (Standoff), en Alberta. Les langues algonquiennes emploient des endonymes traduits puisque « l’Île de la Tortue » vient des forêts de l’Est.',
      },
      'Osage::𐒰𐓪𐓰𐓧𐓘̄𐓩': {
        wordNote:
          'Ayotlān écrit dans l’alphabet [osage](https://en.wikipedia.org/wiki/Osage_script). Variante : 𐒼𐒷 𐓁𐒻𐓂 (*Keh níôhta*), qui veut littéralement dire « Île de la Tortue ».',
        breakdownNote: 'L’osage n’a pas de lettre pour y, fait que le y d’Ayotlān n’est pas écrit.',
      },
      'Deseret::𐐌𐐷𐐬𐐻𐑊𐐪𐑌': {
        wordNote:
          'Ayotlān écrit dans l’alphabet [deseret](https://en.wikipedia.org/wiki/Deseret_alphabet). Rendu phonétique de « Turtle Island » : 𐐓𐑉𐐻𐑊 𐐌𐑊𐐲𐑌𐐼 (T · ur · t · l / I (ay) · l · ə · n · d).',
      },
      'Hand Talk::TURTLE + ISLAND': {
        wordNote:
          'Composé pictographique en [langue des signes des Plaines](https://en.wikipedia.org/wiki/Plains_Indian_Sign_Language) (*Hand Talk*) qui place le signe de la tortue au-dessus de celui de l’île (deux sommets qui émergent d’une ligne d’horizon / d’eau) pour rendre « Île de la Tortue ».',
        breakdownItemLabels: [{ label: 'Tortue' }, { label: 'Île' }],
      },
      'ASLwrite::TURTLE ISLAND': {
        wordNote:
          'Composé en [American Sign Language](https://en.wikipedia.org/wiki/American_Sign_Language) (TURTLE + ISLAND) écrit en [ASLwrite](https://en.wikipedia.org/wiki/ASLwrite).',
        breakdownItemLabels: [{ label: 'TORTUE' }, { label: 'ÎLE' }],
        breakdownNote: 'Glose ASL : TORTUE + ÎLE.',
      },
      'Maya::Ahk Peten': {
        wordNoteParts: [
          { text: 'Glyphe composé maya classique qui jumelle la ' },
          { text: 'carapace supérieure (AHK)', url: 'https://mayaglyphs.org/CWLhtml/AHKlogo.html' },
          { text: ' (« tortue ») au ' },
          { text: 'disque inférieur (Pet-ni)', url: 'https://mayaglyphs.org/CWLhtml/PETENlogo.html' },
          { text: ' (« île / province / région ») pour rendre « Île de la Tortue ».' },
        ],
        breakdownItemLabels: [
          { sublabel: 'tortue' },
          { sublabel: 'île / province / région' },
        ],
      },
    },
  },
  'realm-17': {
    englishNames: ['La Taína'],
    etymology:
      'Choisi surtout parce qu’il est super répandu dans la région, *Caribbea* vient du nom des Caraïbes — appelés dans leurs propres langues [Kalinago](https://en.wikipedia.org/wiki/Kalinago) (dans les îles) et [Kalina / Kari’ña](https://en.wikipedia.org/wiki/Kalina_people) (sur le continent). L’ethnonyme s’est retrouvé sur les cartes européennes via l’espagnol *caribe* (une forme taïno/arawak *cariba* / *caniba*, aussi à l’origine du mot *cannibale*).\n\nHistoriquement, les sociétés maritimes kalinago habitaient les Petites Antilles — dont la Dominique (*Waitukubuli*), Saint-Vincent (*Yurumein*), Sainte-Lucie et Grenade — ainsi que la côte nord de l’Amérique du Sud. Il y a toujours des communautés kalinago dans les Petites Antilles aujourd’hui, notamment dans le Territoire kalinago de la Dominique.\n\nÀ Saint-Vincent, les Kalinago se sont unis à des Africains naufragés et évadés pour former les [Garifunas](https://en.wikipedia.org/wiki/Garifuna) (Caraïbes noirs). Déportés par les Britanniques en 1797, les Garifunas ont rebâti des foyers durables sur la côte caraïbe de l’Amérique centrale, au Belize, au Guatemala, au Honduras et au Nicaragua.\n\n*La Taína* est un autre nom pour la contrée, tiré des [Taïnos](https://en.wikipedia.org/wiki/Ta%C3%ADno) — des peuples de langue arawak dont le nom vient de *taíno* (« bon », « noble » ou « pacifique »). Avant la conquête européenne, les sociétés taïnos s’étendaient sur les Grandes Antilles (Cuba, Hispaniola / *Ayiti* / *Quisqueya*, la Jamaïque / *Xaymaca* et Porto Rico / *Borikén*), l’archipel lucayen (Bahamas et îles Turques-et-Caïques) et le nord des îles Sous-le-Vent. Même si la violence coloniale et les maladies ont ravagé leurs États, l’héritage taïno — ascendance, vocabulaire, agriculture et renouveau culturel — est toujours bien présent dans les Grandes Antilles et la diaspora.',
    hanziNote:
      '小州 (« Petite Contrée ») : reflète l’échelle insulaire plus compacte de la mer des Caraïbes.',
  },
  'realm-18': {
    englishNames: ['Pachamama'],
    etymology:
      'L’ancienne orthographe *Pachasí* est une variante hispanisée ; cette carte utilise plutôt *Pachasy* comme nom principal et *Pachasía* comme forme simplifiée. Le nom marie le mot andin [quechua](https://en.wikipedia.org/wiki/Quechua_languages) / [aymara](https://en.wikipedia.org/wiki/Aymara_language) *pacha* (« terre, monde, espace-temps ») au [guarani](https://en.wikipedia.org/wiki/Guarani_language) *-sy* (« mère »), en parallèle avec le concept andin très connu de [*Pachamama*](https://en.wikipedia.org/wiki/Pachamama) (« Terre-Mère » ou « Mère du monde »).\n\nOn fait référence à *Pachamama* parce que c’est un des concepts géographiques et écologiques autochtones les plus reconnus en Amérique du Sud. Ancré dans la cosmologie quechua et aymara au Pérou, en Bolivie, en Équateur, dans le nord du Chili et le nord-ouest de l’Argentine, il est célébré chaque année lors du *Día de la Pachamama* (1er août), présent dans la vie et l’agriculture de tous les jours, et même inscrit dans les constitutions modernes de l’Équateur (2008) et de la Bolivie (2009) comme fondement des droits de la nature. Jumeler *pacha* au guarani *-sy* relie les Andes aux basses terres, aux forêts tropicales et aux bassins fluviaux de l’est du continent.',
    hanziNote:
      '木州 (« Contrée du Bois / de la Forêt ») : nommé d’après les grandes forêts tropicales d’Amérique du Sud.',
  },
  'realm-19': {
    englishNames: ['Antarctique'],
    etymology:
      'Formé à partir du māori *huka* (« neige / givre / écume ») et *roa* (« long / vaste »). Le nom a été inventé en août 2025 par l’astronome māori et professeur [Rangi Mātāmua](https://en.wikipedia.org/wiki/Rangi_M%C4%81t%C4%81mua) et la doctorante Mataia Keepa pendant une expédition scientifique d’hiver soutenue par l’Antarctic Science Platform. Il a été choisi en partie parce que les Māoris d’Aotearoa sont géographiquement plus proches de l’Antarctique que les Européens, et pour offrir un nom positif plutôt que de définir l’Antarctique par la négative comme « l’endroit où il n’y a *pas* d’ours ».',
    hanziNote:
      '氷州 (« Contrée de la Glace ») : choisit 氷 (« glace ») plutôt que 白 (« blanc ») pour désigner l’Antarctique.',
  },
  'realm-20': {
    englishNames: ['Macaronésie'],
    etymology:
      '« Atlantique » vient du [grec ancien](https://en.wikipedia.org/wiki/Ancient_Greek) Ἀτλαντικός (*Atlantikós*, « d’Atlas »), attesté chez [Hérodote](https://en.wikipedia.org/wiki/Herodotus) (*Histoires*, v. 440 av. J.-C.) sous la forme Ἀτλαντικὸν πέλαγος (*Atlantikòn pélagos*, « mer d’Atlas »), puis Ἀτλαντὶς θάλασσα (*Atlantìs thálassa*). Ça rend hommage au titan [Atlas](https://en.wikipedia.org/wiki/Atlas_(mythology)), qui portait la voûte céleste à l’extrême ouest du monde connu — relié aux montagnes de l’Atlas au nord-ouest de l’Afrique (peut-être du grec *atlā-* « porter, endurer », ou, selon certains chercheurs, un écho de l’amazigh *adrar*, « montagne »).\n\nPendant une bonne partie de l’Antiquité et du Moyen Âge, « Atlantique » désignait surtout les eaux au-delà des colonnes d’Hercule (détroit de Gibraltar), le long de la péninsule Ibérique et de l’Afrique de l’Ouest — aussi appelées « mer Occidentale » (*Oceanus Occidentalis*) en latin et *Baḥr al-Ẓulumāt* (« mer des Ténèbres ») en géographie arabe médiévale. Après les traversées transatlantiques des XVe et XVIe siècles qui ont relié l’Europe, l’Afrique et les Amériques dans un seul réseau maritime de commerce, d’empires, de migrations forcées et de diasporas, les cartographes européens ont étendu le nom à tout le bassin. Aujourd’hui il désigne autant l’océan que le vaste monde atlantique, jumelé ici à la [Macaronésie](https://en.wikipedia.org/wiki/Macaronesia) (« Îles Fortunées », du grec *makárōn nēsoi*), les archipels volcaniques de l’Atlantique Est (Açores, Madère, Canaries et Cap-Vert), ainsi que les îles océaniques du centre et du sud (Ascension, Sainte-Hélène, Tristan da Cunha et Géorgie du Sud).',
    hanziNote:
      '水州 (*Shuǐzhōu*, « Contrée de l’Eau ») : marie 水 (*shuǐ*, « eau ») et 州 (*zhōu*, « contrée »), en référence à l’océan Atlantique (*Dàxīyáng* 大西洋) et à sa constellation d’îles océaniques éloignées.',
  },
};

export function getLocalizedMacroRealm(macro: MacroRealmLabelMeta, lang: Language): MacroRealmLabelMeta {
  if (lang === 'en') return macro;
  const ov = lang === 'es' ? MACRO_REALMS_ES[macro.id] : MACRO_REALMS_FR[macro.id];
  if (!ov) return macro;
  return {
    ...macro,
    title: ov.title,
    subtitle: ov.subtitle,
    simplifiedTitle: ov.simplifiedTitle ?? macro.simplifiedTitle,
    simplifiedSubtitle: ov.simplifiedSubtitle ?? macro.simplifiedSubtitle,
    lines: ov.lines,
    description: ov.description,
    hanziNote: ov.hanziNote ?? macro.hanziNote,
  };
}

export function getLocalizedRealmFields(
  meta: RealmLabelMeta | undefined,
  lang: Language
): RealmLabelMeta | undefined {
  if (!meta || lang === 'en') return meta;
  const ov = lang === 'es' ? REALMS_ES[meta.id] : REALMS_FR[meta.id];
  if (!ov) return meta;
  return {
    ...meta,
    englishNames: ov.englishNames ?? meta.englishNames,
    leftSubtitle: ov.leftSubtitle ?? meta.leftSubtitle,
    simplifiedName: ov.simplifiedName ?? meta.simplifiedName,
    simplifiedLines: ov.simplifiedLines ?? meta.simplifiedLines,
    etymology: ov.etymology,
    hanziNote: ov.hanziNote,
  };
}

export function getLocalizedScriptHistory(
  scriptKey: string,
  realmName: string,
  lang: Language,
  explicitHistory?: string,
  realmId?: string,
  anchorKey?: string
): string {
  if (lang === 'fr') {
    const ov = realmId && anchorKey ? REALMS_FR[realmId]?.anchorOverrides?.[anchorKey] : undefined;
    if (ov?.scriptHistory) return ov.scriptHistory;
    if (SCRIPT_HISTORY_NOTES_FR[scriptKey]) return SCRIPT_HISTORY_NOTES_FR[scriptKey];
    if (explicitHistory) return explicitHistory;
    if (SCRIPT_HISTORY_NOTES[scriptKey]) return SCRIPT_HISTORY_NOTES[scriptKey];
    return `${scriptKey} est un système d’écriture historique ou encore vivant lié à la région de ${realmName}.`;
  }
  if (lang === 'es') {
    const ov = realmId && anchorKey ? REALMS_ES[realmId]?.anchorOverrides?.[anchorKey] : undefined;
    if (ov?.scriptHistory) return ov.scriptHistory;
    if (SCRIPT_HISTORY_NOTES_ES[scriptKey]) return SCRIPT_HISTORY_NOTES_ES[scriptKey];
    if (explicitHistory) return explicitHistory;
    if (SCRIPT_HISTORY_NOTES[scriptKey]) return SCRIPT_HISTORY_NOTES[scriptKey];
    return `${scriptKey} es un sistema de escritura histórico o vivo asociado con la región de ${realmName}.`;
  }
  return (
    explicitHistory ||
    SCRIPT_HISTORY_NOTES[scriptKey] ||
    `${scriptKey} is a historical or living writing system associated with the ${realmName} region.`
  );
}

export function getLocalizedAnchorContent(
  realmId: string | undefined,
  anchor: Pick<
    RealmNativeAnchor,
    | 'script'
    | 'text'
    | 'transliteration'
    | 'wordNote'
    | 'wordNoteParts'
    | 'scriptHistory'
    | 'breakdown'
    | 'breakdownItems'
    | 'breakdownNote'
    | 'pronunciationRows'
    | 'syllableBreakdown'
    | 'noteImageLabel'
  >,
  realmName: string,
  lang: Language
): {
  wordNote: string;
  wordNoteParts?: WordNotePart[];
  scriptHistory: string;
  breakdown: string;
  breakdownItems?: GlyphBreakdownItem[];
  breakdownNote?: string;
  pronunciationRows?: PronunciationRow[];
  syllableBreakdown?: SyllableBreakdownItem[];
  noteImageLabel?: string;
} {
  const anchorKey = `${anchor.script}::${anchor.text}`;
  const ov =
    lang === 'fr' && realmId
      ? REALMS_FR[realmId]?.anchorOverrides?.[anchorKey]
      : lang === 'es' && realmId
        ? REALMS_ES[realmId]?.anchorOverrides?.[anchorKey]
        : undefined;

  const breakdownItems = anchor.breakdownItems?.map((item, idx) => {
    const lOv = ov?.breakdownItemLabels?.[idx];
    if (!lOv) return item;
    return {
      ...item,
      label: lOv.label ?? item.label,
      sublabel: lOv.sublabel ?? item.sublabel,
    };
  });

  const pronunciationRows = anchor.pronunciationRows?.map((row, idx) => {
    const rOv = ov?.pronunciationRowLabels?.[idx];
    if (!rOv) return row;
    return {
      ...row,
      language: rOv.language ?? row.language,
      system: rOv.system ?? row.system,
    };
  });

  const syllableBreakdown = anchor.syllableBreakdown?.map((syl, idx) => {
    const mOv = ov?.syllableMeanings?.[idx];
    if (!mOv) return syl;
    return { ...syl, meaning: mOv };
  });

  const baseBreakdown = buildGlyphBreakdown(
    anchor.text,
    anchor.script,
    anchor.transliteration,
    anchor.breakdown
  );
  const breakdown =
    lang === 'fr'
      ? ov?.breakdown ?? EXPLICIT_GLYPH_BREAKDOWNS_FR[anchorKey] ?? baseBreakdown
      : lang === 'es'
        ? ov?.breakdown ?? EXPLICIT_GLYPH_BREAKDOWNS_ES[anchorKey] ?? baseBreakdown
        : baseBreakdown;

  const wordNote =
    lang === 'fr'
      ? ov?.wordNote ??
        anchor.wordNote ??
        `Le nom ${realmName} écrit en ${anchor.script}.`
      : lang === 'es'
        ? ov?.wordNote ??
          anchor.wordNote ??
          `El nombre ${realmName} escrito en ${anchor.script}.`
        : anchor.wordNote ?? `Renders the realm name ${realmName} in ${anchor.script}.`;

  const wordNoteParts =
    lang === 'fr' || lang === 'es'
      ? ov?.wordNoteParts ?? (ov?.wordNote ? undefined : anchor.wordNoteParts)
      : anchor.wordNoteParts;

  const scriptHistory = getLocalizedScriptHistory(
    anchor.script,
    realmName,
    lang,
    anchor.scriptHistory,
    realmId,
    anchorKey
  );

  return {
    wordNote,
    wordNoteParts,
    scriptHistory,
    breakdown,
    breakdownItems,
    breakdownNote:
      lang === 'fr' || lang === 'es'
        ? ov?.breakdownNote ?? anchor.breakdownNote
        : anchor.breakdownNote,
    pronunciationRows,
    syllableBreakdown,
    noteImageLabel:
      lang === 'fr' || lang === 'es'
        ? ov?.noteImageLabel ?? anchor.noteImageLabel
        : anchor.noteImageLabel,
  };
}

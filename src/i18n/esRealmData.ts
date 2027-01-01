import type {
  AnchorFrOverride,
  MacroRealmFrOverride,
  RealmFrOverride,
} from './frRealmData';

export const MACRO_REALMS_ES: Record<string, MacroRealmFrOverride> = {
  'macro-americas': {
    title: 'Abya Yala',
    subtitle: 'Américas',
    simplifiedTitle: 'Américas',
    simplifiedSubtitle: 'Abya Yala',
    lines: ['Abya Yala', 'Américas'],
    description:
      'Nombre general que agrupa a Ayotlān (América del Norte), Caribbea (La Taína) y Pachasy (América del Sur). Abya Yala («tierra en plena madurez») proviene de la lengua [guna](https://en.wikipedia.org/wiki/Guna_language) de Panamá y Colombia, y muchos pueblos indígenas de todo el hemisferio lo emplean para nombrar a las Américas.',
    hanziNote:
      '美洲 (*Měizhōu*, «América / Bello Continente»): el término habitual hoy en chino para referirse a las Américas. Proviene de *Yàměilìjiā* (亞美利加), una transcripción fonética de «America» que pasa por 美 (*měi*, «bello»).',
  },
  'macro-asia': {
    title: 'Asia',
    lines: ['Asia'],
    description:
      'Gran nombre macrocontinental tradicional que abarca las regiones orientales de la Isla-Mundo: desde Merkaz (Markasia) y Türstan hasta Sibir, Dōngzhōu, Dvīpak, Suvana y Pulantara. La palabra se remonta al [griego antiguo](https://en.wikipedia.org/wiki/Ancient_Greek) Ἀσία (*Asía*), que inicialmente designaba el oeste de Anatolia antes de extenderse hacia el este. Etimológicamente proviene del [griego micénico](https://en.wikipedia.org/wiki/Mycenaean_Greek) 𐀀𐀯𐀹𐀊 (*a-si-wi-ja* /aswijaː/), a su vez probablemente derivado del [hitita](https://en.wikipedia.org/wiki/Hittite_language) 𒀸𒋗𒉿 (*aš-šu-wa* /Aššuwa/, «noroeste de Anatolia»), de origen incierto.',
    hanziNote:
      '亞洲 (*Yàzhōu*, «Continente de Asia»): el nombre estándar chino para Asia. Por sí solo, 亞 (*yà*) significa «segundo», «subordinado» o «junto a», pero aquí se usa únicamente por su sonido: es una abreviación de *Yàxìyà* (亞細亞), la transcripción fonética de «Asia» popularizada por el mapamundi *Kunyu Wanguo Quantu* de Matteo Ricci en 1602. Se combina con 洲 (*zhōu*), que originalmente representaba un banco de arena o islote en un río antes de adquirir el sentido de «continente / región».',
  },
  'macro-africa': {
    title: 'África',
    subtitle: 'Alkebulan',
    lines: ['África', 'Alkebulan'],
    description:
      'Nombre macrocontinental que reúne a Tinariwen, Farafina, Bênzere, oMzansi, Umashariki y Nosy Bahari. Combina la África romana (que al principio designaba la provincia alrededor de Cartago y Túnez) con Alkebulan, un nombre panafricano moderno reivindicado con el significado de «madre de la humanidad».',
    hanziNote:
      '非洲 (*Fēizhōu*, «Continente de África»): el nombre estándar chino para África. Por sí solo, 非 (*fēi*) significa «no», «sin» o «falso», pero aquí solo cumple una función fonética como abreviatura de *Āfēilìjiā* (阿非利加), la transcripción de «Africa» popularizada por el mapamundi de Matteo Ricci en 1602 (*Kunyu Wanguo Quantu*). Se combina con 洲 (*zhōu*), primero un banco de arena en un río y luego «continente / región».',
  },
  'macro-world-island': {
    title: 'Isla-Mundo',
    subtitle: 'Afroeurasia',
    lines: ['Isla-Mundo', 'Afroeurasia'],
    description:
      'Nombre general que abarca la masa continental continua de Afroeurasia, equivalente en cierto modo al Viejo Mundo frente a las «Américas». Se extiende desde África hasta Asia pasando por Europa: desde Tinariwen y Farafina hasta Dōngzhōu, Dvīpak, Suvana y Pulantara, atravesando el Mediterráneo, Merkaz y Siberia. También recibe los nombres de Megagea, el Corazón del Mundo (*Heartland*) o la Ecúmene.',
    hanziNote:
      '大洲 (*Dàzhōu*, «Gran Continente / Gran Región»): combina 大 (*dà*, «grande / vasto») y 洲 (*zhōu*, «continente / región»), destacando que Afroeurasia es la masa continental contigua más grande de la Tierra.',
  },
};

export const REALMS_ES: Record<string, RealmFrOverride> = {
  'realm-0': {
    englishNames: ['Desiertos del Sahara'],
    etymology:
      'Proviene del [tamasheq](https://en.wikipedia.org/wiki/Tamasheq_language) *tinariwen* (escrito ⵜⵏⵔⵓⵏ solo con consonantes, o ⵜⵉⵏⴰⵔⵉⵡⵉⵏ con vocales en tifinagh), el plural de *ténéré* («desierto» o «gran extensión desierta»). Evoca los distintos paisajes desérticos —[ergs](https://en.wikipedia.org/wiki/Erg_(landform)), [regs](https://en.wikipedia.org/wiki/Desert_pavement) y [hamadas](https://en.wikipedia.org/wiki/Desert_pavement)— que forman el Sahara (del árabe *ṣaḥrāʾ*, «gran desierto»). El nombre también es muy conocido por la banda tuareg Tinariwen.',
    hanziNote:
      'Nombre acuñado para el mapa: 風州 (*Fēngzhōu*, «Región del Viento») combina 風 (*fēng*, «viento») y 州 (*zhōu*, «región / provincia»), evocando los grandes vientos característicos del Sahara. Sustituye al anterior 亢州 (*Kàngzhōu*, «Región árida / abrasadora»), que ponía el énfasis en el calor y la sequía.',
    anchorOverrides: {
      'Tifinagh::ⵜⵏⵔⵓⵏ': {
        wordNote:
          'Ortografía consonántica tradicional en [tifinagh](https://en.wikipedia.org/wiki/Tifinagh) de *tinariwen*, plural [tamasheq](https://en.wikipedia.org/wiki/Tamasheq_language) de *ténéré* («desiertos / tierras deshabitadas»). Con las vocales escritas queda ⵜⵉⵏⴰⵔⵉⵡⵉⵏ.',
      },
      'Arabic::صَحَارَى': {
        wordNote:
          'Usa el plural [árabe](https://en.wikipedia.org/wiki/Arabic) صَحَارَى (*ṣaḥārā*, «desiertos») en lugar de la palabra [tuareg](https://en.wikipedia.org/wiki/Tuareg_people) *Tinariwen* (تيناريوين).',
      },
      'Coptic::Ⲧⲟϣⲉⲣⲧ': {
        wordNote:
          'Tošert escrito en [copto](https://en.wikipedia.org/wiki/Coptic_language), derivado del egipcio antiguo [tꜣ dšrt](https://en.wikipedia.org/wiki/Deshret) («Tierra Roja» o desierto), usado para el bajo valle del [Nilo](https://en.wikipedia.org/wiki/Nile) junto con el nombre [tuareg](https://en.wikipedia.org/wiki/Tuareg_people) Tinariwen (Ⲧⲓⲛⲁⲣⲓⲟⲩⲉⲛ).',
      },
      'Egyptian Hieroglyphs::𓇾𓈇𓅟𓂋𓏏𓈉': {
        wordNoteParts: [
          { text: 'En egipcio antiguo, ' },
          { text: '*tꜣ dšrt*', url: 'https://en.wikipedia.org/wiki/Deshret' },
          {
            text: ' significa «Tierra Roja», el desierto más allá del fértil valle del Nilo, en contraste con ',
          },
          { text: '𓇋𓄿𓏏𓊖', inlineGlyphLayout: 'kemet' },
          { text: ' ' },
          { text: '*Kmt* (*Kemet*)', url: 'https://en.wikipedia.org/wiki/Kemet' },
          {
            text: ', la «Tierra Negra», la oscura y fértil llanura aluvial del Nilo. A veces se ha propuesto la raíz *kem-* como origen del griego *khēmeia* y el árabe *al-kīmiyāʾ* (detrás de *alquimia* y, en última instancia, *química*), pero esa relación sigue siendo debatida.',
          },
        ],
      },
      'Meroitic Hieroglyphs::𐦘𐦕𐦏𐦁𐦘': {
        wordNote:
          'El equivalente meroítico jeroglífico monumental del copto Tošert (egipcio antiguo *tꜣ dšrt*, «Tierra Roja» o desierto), mostrado aquí junto al nombre tuareg Tinariwen.',
      },
      'Meroitic Cursive::𐦴𐦱𐦫𐦡𐦴': {
        wordNote:
          'Equivalente meroítico del copto Tošert (egipcio antiguo *tꜣ dšrt*, «Tierra Roja» o desierto), junto al nombre tuareg Tinariwen. Esta forma cursiva se utilizaba en [Nubia](https://en.wikipedia.org/wiki/Nubia) / [Kush](https://en.wikipedia.org/wiki/Kingdom_of_Kush).',
      },
      'Beria Erfe::\u{16EB3}\u{16EBB}\u{16EC1}\u{16EBB}\u{16ECC}\u{16EBB}': {
        wordNote:
          'Sahara escrito en [beria erfe](https://en.wikipedia.org/wiki/Zaghawa_script) ([zaghawa](https://en.wikipedia.org/wiki/Zaghawa_people) Beria) en lugar de Tinariwen (\u{16EB5}\u{16EC2}\u{16EC7}\u{16EBB}\u{16ECC}\u{16EC2}\u{16ED2}\u{16EBE}\u{16EC7}); utilizado en el este de [Chad](https://en.wikipedia.org/wiki/Chad) y en [Darfur](https://en.wikipedia.org/wiki/Darfur).',
      },
    },
  },
  'realm-1': {
    englishNames: ['Guinea'],
    etymology:
      'Se inspira en la palabra [mandinga](https://en.wikipedia.org/wiki/Manding_languages) *Farafina*, un endónimo de África Occidental muy extendido para todo el continente. Combina *fara* («piel», «cuerpo», «superficie» o «tierra») y *fin* («negro») para formar *farafin* («persona negra»), más el sufijo locativo *-la / -na* («tierra / país de»): literalmente, «la tierra de las personas negras». En lugar de un exónimo costero colonial, retoma el propio vocabulario geográfico africano.\n\n«Guinea» procedería de un préstamo portugués del término [bereber](https://en.wikipedia.org/wiki/Berber_languages) *Ghinawen* (a veces arabizado como غِنَاوَة *Ghinawah* o *Ghinewah*), que significa «las gentes quemadas» (de forma parecida al [griego antiguo](https://en.wikipedia.org/wiki/Ancient_Greek) Αἰθίοψ *Aithiops*, «de rostro quemado»). En tamazight, *aginaw* y *Akal n-Iguinawen* significan respectivamente «negro» y «tierra de las personas negras».',
    hanziNote:
      '川州 («Región de los Ríos»): evoca las grandes cuencas fluviales que vertebran África Occidental: el Níger, el Senegal, el Gambia y el Volta.',
    anchorOverrides: {
      'Bassa Vah::𖫓𖫧𖫞𖫧𖫓𖫭𖫐𖫧': {
        breakdownNote: 'El bassa vah no tiene letra para r; por eso 𖫞 (do) se usa como sustituto.',
      },
      'Bamum::ꛭꛑꛋꛛ': {
        wordNote:
          'Farafina escrito en el silabario [bamum](https://en.wikipedia.org/wiki/Bamum_script), originario del oeste de [Camerún](https://en.wikipedia.org/wiki/Cameroon).',
      },
      'Ńdébé::Farafina': {
        wordNote:
          'Farafina escrito en [ńdébé](https://ndebe.org), una escritura para el [igbo](https://en.wikipedia.org/wiki/Igbo_language) del sureste de [Nigeria](https://en.wikipedia.org/wiki/Nigeria).',
      },
      'Kpelle::Farafina': {
        wordNote:
          'Farafina escrito en el silabario [kpelle](https://en.wikipedia.org/wiki/Kpelle_syllabary) de [Liberia](https://en.wikipedia.org/wiki/Liberia) y el sur de [Guinea](https://en.wikipedia.org/wiki/Guinea).',
      },
      'Nkyea / Adinkra::Farafina': {
        wordNote:
          'Farafina escrito en nkyea / [adinkra](https://en.wikipedia.org/wiki/Adinkra_symbols), utilizado para el [akan](https://en.wikipedia.org/wiki/Akan_language) / [twi](https://en.wikipedia.org/wiki/Twi), el [ewe](https://en.wikipedia.org/wiki/Ewe_language) y el [fon](https://en.wikipedia.org/wiki/Fon_language) en [Ghana](https://en.wikipedia.org/wiki/Ghana), [Togo](https://en.wikipedia.org/wiki/Togo) y [Benín](https://en.wikipedia.org/wiki/Benin).',
      },
      'Oduduwa::Farafina': {
        wordNote:
          'Farafina escrito en [oduduwa](https://en.wikipedia.org/wiki/Oduduwa_script) (de derecha a izquierda) para el [yoruba](https://en.wikipedia.org/wiki/Yoruba_language), en el suroeste de [Nigeria](https://en.wikipedia.org/wiki/Nigeria).',
      },
      'Neo-Nsibidi::Farafina': {
        wordNote:
          'Glifo compuesto neonsibidi que combina un cruce con remates en T (territorio delimitado) sobre una barra de tierra (suelo / país) y un punto relleno en el cuadrante (oscuridad / tierra profunda) para expresar «Farafina» («Tierra Negra»).',
        scriptHistory:
          'Antiguo sistema semasiográfico de ideogramas y pictogramas nacido en la región del río Cross (sureste de Nigeria y suroeste de Camerún), compartido por comunidades ejagham, efik, igbo e ibibio para la vida cívica, la diplomacia y las tradiciones de la sociedad Ekpe. Aquí se adapta como compuesto logográfico moderno.',
        breakdownItemLabels: [
          { label: 'territorio' },
          { label: 'tierra / suelo' },
          { label: 'negro' },
        ],
        breakdownNote: 'Elementos compuestos de izquierda a derecha: territorio · tierra / suelo · negro.',
      },
    },
  },
  'realm-2': {
    englishNames: ['Zaire'],
    simplifiedName: 'Zaire',
    etymology:
      'Combina el prefijo [sango](https://en.wikipedia.org/wiki/Sango_language) *bê-* («corazón», «centro», «núcleo», usado geográficamente para el interior de un país, como en el nombre sango de la República Centroafricana *Bêafrîka*, *Ködörösêse tî Bêafrîka*, literalmente «corazón de África») con el [kikongo](https://en.wikipedia.org/wiki/Kongo_language) *nzere*, de la expresión [*nzere o nzadi* / *nzadi o nzere*](https://en.wikipedia.org/wiki/Congo_River) («el río que se traga a todos los ríos»), la misma raíz histórica detrás de *Zaire* y la cuenca del Congo. El prefijo *bê-* también recuerda los prefijos locativos frecuentes en las lenguas de la región —como *u-*, *bu-*, *vu-*, *ko-*/*ku-* y *o-*— presentes en *Uburundi*, *Bufransa* («Francia») o *KuKongo* («reino del Kongo»). *Nzere o nzadi* es una expresión extraordinaria: el *nzadi* es realmente la columna vertebral geográfica de esta región, aunque no sea su única cuenca hidrográfica.\n\nIncluir *Zaire* como equivalente simplificado despierta sentimientos encontrados. Nacido de la adaptación portuguesa de *nzere o nzadi*, posee una gran belleza geográfica y un peso histórico innegable, aunque ese peso es difícil de separar del sufrimiento causado por el régimen de Mobutu Sese Seko. No pretende rehabilitar un nombre cargado con esa historia, y *Bênzere* se propone precisamente como un nombre regional nuevo y más amplio. Sin embargo, como *Zaire* sigue siendo la adaptación histórica directa de la misma raíz *nzere*, es la forma simplificada más coherente en este mapa.',
    hanziNote:
      '心州 («Región del Corazón»): refleja directamente el sango *bê* («corazón / centro / núcleo»), en pleno corazón del continente africano.',
    anchorOverrides: {
      'Mandombe::Bênzere': {
        wordNote:
          'Bênzere escrito en [mandombe](https://en.wikipedia.org/wiki/Mandombe_script), utilizado para el [kikongo](https://en.wikipedia.org/wiki/Kongo_language), el [lingala](https://en.wikipedia.org/wiki/Lingala), el [tshiluba](https://en.wikipedia.org/wiki/Luba-Kasai_language) y el [suajili](https://en.wikipedia.org/wiki/Swahili_language) en la [cuenca del Congo](https://en.wikipedia.org/wiki/Congo_Basin).',
      },
    },
  },
  'realm-3': {
    englishNames: ['Azania'],
    etymology:
      'Construido a partir del [isixhosa](https://en.wikipedia.org/wiki/Xhosa_language) *umzantsi* («sur»), muy usado como endónimo para Sudáfrica, precedido por el prefijo *o-*. Este *o-* recuerda al prefijo locativo común en lenguas bantúes de Namibia —como el [oshiwambo](https://en.wikipedia.org/wiki/Ovambo_language) y el [otjiherero](https://en.wikipedia.org/wiki/Herero_language)— presente en topónimos como [Okahandja](https://en.wikipedia.org/wiki/Okahandja), [Otjiwarongo](https://en.wikipedia.org/wiki/Otjiwarongo), [Oshakati](https://en.wikipedia.org/wiki/Oshakati), [Ondangwa](https://en.wikipedia.org/wiki/Ondangwa), [Omaruru](https://en.wikipedia.org/wiki/Omaruru), [Oshikoto](https://en.wikipedia.org/wiki/Oshikoto_Region), [Omusati](https://en.wikipedia.org/wiki/Omusati_Region), [Oshana](https://en.wikipedia.org/wiki/Oshana_Region) y [Otjomuise](https://en.wikipedia.org/wiki/Windhoek) (Windhoek). Convive también con el resto del paisaje lingüístico namibio, incluido el [khoekhoegowab](https://en.wikipedia.org/wiki/Khoekhoe_language) (también llamado *nama-damara*, la lengua con clics khoe-kwadi más hablada en Namibia, que marca los lugares mediante sufijos como *-b* y *-s*). Mantener la *o* inicial en minúscula sigue la convención ortográfica bantú (sobre todo abeNguni), y su forma redondeada guiña a la diversidad de prefijos locativos del sur de África.',
    hanziNote:
      '南州 («Región del Sur»): traduce directamente *umzantsi* («sur»), en el extremo meridional de África.',
    anchorOverrides: {
      'Ditema tsi Dinoko::oMzansi': {
        wordNote:
          'oMzansi escrito como ligadura silábica [ditema tsi dinoko](https://en.wikipedia.org/wiki/Ditema_tsa_Dinoko) (/o/, /m̩/, /za/, /nsi/) de [Lesoto](https://en.wikipedia.org/wiki/Lesotho) y el [sur de África](https://en.wikipedia.org/wiki/Southern_Africa).',
      },
    },
  },
  'realm-4': {
    englishNames: ['Azania'],
    etymology:
      'Combina el prefijo [suajili](https://en.wikipedia.org/wiki/Swahili_language) *U-* (que forma nombres de países o regiones) con *mashariki* («el Este», derivado originalmente del árabe *sharq*, con cognados como el ge’ez / amhárico ምሥራቃዊ *misraqawi*). La misma raíz aparece hoy en el nombre suajili de la [Comunidad Africana Oriental](https://en.wikipedia.org/wiki/East_African_Community) (*Jumuiya ya Afrika Mashariki*). Se acompaña de Azania, un antiguo nombre del océano Índico registrado en el siglo I en el [*Periplo del mar Eritreo*](https://en.wikipedia.org/wiki/Periplus_of_the_Erythraean_Sea) para referirse a la costa oriental africana.',
    hanziNote:
      '日州 («Región del Sol / del Levante»): evoca el este y el amanecer, en pareja con 月州 (Nosy Bahari). Otra grafía posible es 旦 (*dàn*, «alba»), que muestra el sol (日) saliendo sobre el horizonte (一).',
    anchorOverrides: {
      'Borama / Gadabuursi::Umashariki': {
        wordNote:
          'Umashariki escrito en [borama](https://en.wikipedia.org/wiki/Borama_alphabet) (gadabuursi) para el [somalí](https://en.wikipedia.org/wiki/Somali_language), creado en el noroeste de [Somalia](https://en.wikipedia.org/wiki/Somalia).',
      },
      'Kaddare::Umashariki': {
        wordNote:
          'Umashariki escrito en [kaddare](https://en.wikipedia.org/wiki/Kaddare_script) para el [somalí](https://en.wikipedia.org/wiki/Somali_language), desarrollado en el centro de [Somalia](https://en.wikipedia.org/wiki/Somalia).',
      },
      'Sheek Bakrii Saphaloo::Umashariki': {
        wordNote:
          'Umashariki escrito en el silabario de [Sheek Bakrii Saphaloo](https://en.wikipedia.org/wiki/Bakri_Sapalo) para el [oromo](https://en.wikipedia.org/wiki/Oromo_language), creado en [Oromia](https://en.wikipedia.org/wiki/Oromia).',
      },
      'Ndiko Jonam::Umashariki': {
        wordNote:
          'Umashariki escrito en [ndiko jonam](https://omniglot.com/writing/luo.htm) para el [dholuo](https://en.wikipedia.org/wiki/Luo_dialect) ([luo](https://en.wikipedia.org/wiki/Luo_people)), hablado en torno al [lago Victoria](https://en.wikipedia.org/wiki/Lake_Victoria).',
      },
      'Mwangwego::Umashariki': {
        wordNote:
          'Umashariki escrito en [mwangwego](https://en.wikipedia.org/wiki/Mwangwego_script) para el [chewa](https://en.wikipedia.org/wiki/Chewa_language), el [tumbuka](https://en.wikipedia.org/wiki/Tumbuka_language), el [yao](https://en.wikipedia.org/wiki/Yao_language) y el [ngoni](https://en.wikipedia.org/wiki/Ngoni_people), desarrollado en [Malaui](https://en.wikipedia.org/wiki/Malawi).',
      },
    },
  },
  'realm-5': {
    englishNames: ['Qumr', 'Wāqwāq'],
    etymology:
      'Une el [malgache](https://en.wikipedia.org/wiki/Malagasy_language) *nosy* («isla», cognado del austronesio *nusa*) y *bahari* («mar / océano», préstamo del árabe *baḥr* a través de las rutas comerciales suajilis y comorianas). Se acompaña de dos nombres medievales del océano Índico: *Qumr* (vinculado a las Comoras) y *Wāqwāq*, empleado por geógrafos árabes y persas para Madagascar y las islas lejanas del oriente.',
    hanziNote:
      '月州 («Región de la Luna»): tomado del nombre árabe histórico de las Comoras, *al-Qumr* («la Luna»), en pareja con 日州 (Umashariki).',
  },
  'realm-6': {
    englishNames: ['Markasia'],
    etymology:
      'Deriva de la raíz [semítica](https://en.wikipedia.org/wiki/Semitic_languages) *r-k-z* («clavar / centrar»), que da *markaz* («centro, encrucijada») en árabe, hebreo, siríaco, persa, armenio y georgiano. Presentado con su artículo definido (*al-markaz*, *ha-merkaz*), refleja el papel histórico del suroeste de Asia como gran cruce entre tres continentes. El nombre alternativo *Markasia* acerca el *merkaz* más hebreo al *markaz* que se oye en árabe, persa y buena parte de la región, jugando además con *mark* (como en las Marcas o *Denmark*, «tierra fronteriza») + Asia.',
    hanziNote:
      '門州 («Región de la Puerta / del Paso»): subraya su papel de umbral y encrucijada entre continentes. El carácter 門 (*mén*, simplificado 门) también puede significar «escuela», «corriente», «escuela de pensamiento» o «tradición» —como en 佛門／佛门 (*fómén*, «budismo») y 門生／门生 (*ménshēng*, «discípulo de una tradición»)— en referencia a las tradiciones religiosas y filosóficas surgidas en la región.',
    anchorOverrides: {
      'Nabataean::𐢎𐢛𐢏𐢈𐢀': {
        wordNote:
          'La 𐢀 final es la forma final propia del álef (*ʾālep*) nabateo, distinta de la ordinaria 𐢁. En arameo, un -ʾ final marca el estado enfático —equivalente a «el / la»—, de modo que *markaz* pasa a ser *markazā*, «el centro». Esta grafía también incluye 𐢈 (wawación) justo antes del álef final: la wawación suele aparecer en nombres de origen árabe, aunque el estado enfático normalmente termina directamente en -ʾ.',
      },
      'Palmyrene::𐡬𐡴𐡪𐡦𐡠': {
        wordNote:
          'El álef final (𐡠) marca el estado enfático arameo, equivalente a «el / la»: *markaz* se convierte en *markazā*, «el centro». El palmireno usa el álef ordinario al final de esta palabra; a diferencia del nabateo, no lleva wawación delante.',
      },
      'Hatran::𐣬𐣣𐣪𐣦𐣠': {
        wordNote:
          'Markazā escrito en [arameo hatreno](https://en.wikipedia.org/wiki/Hatran_alphabet), utilizado antiguamente en [Hatra](https://en.wikipedia.org/wiki/Hatra), en el norte de [Irak](https://en.wikipedia.org/wiki/Iraq).',
      },
      'Cuneiform::𒆳𒊮𒆠': {
        wordNote:
          'Compuesto de logogramas al estilo [sumerio](https://en.wikipedia.org/wiki/Sumerian_language) / [acadio](https://en.wikipedia.org/wiki/Akkadian_language) que sitúa 𒊮 (ŠÀ, «corazón / interior») entre KUR (𒆳, «país / montaña») y KI (𒆠, «lugar / tierra») para expresar «corazón del país» o «centro de las tierras».',
        breakdownNote: 'Variante posible: 𒆳𒌘𒆠, con 𒌘 MURUB₄ («medio»).',
      },
      'Elymaic::𐿬𐿳𐿪𐿦': {
        wordNote:
          'Markaz escrito en [elimaico](https://en.wikipedia.org/wiki/Elymaic_script), la escritura de la antigua [Elimaida](https://en.wikipedia.org/wiki/Elymais) ([Juzestán](https://en.wikipedia.org/wiki/Khuzestan_province)).',
      },
      'Sidetic::\u{10949}\u{10940}\u{10954}\u{10956}\u{10940}\u{10959}': {
        wordNote:
          'Markaz escrito en la antigua escritura anatolia de [Side](https://en.wikipedia.org/wiki/Side,_Turkey) ([Panfilia](https://en.wikipedia.org/wiki/Pamphylia)).',
      },
      'Cypriot Syllabary::𐠔𐠣𐠊𐠼': {
        wordNote:
          'Markaz (*ma-ra-ka-za*) escrito en el [silabario chipriota](https://en.wikipedia.org/wiki/Cypriot_syllabary) de [Chipre](https://en.wikipedia.org/wiki/Cyprus).',
      },
      'Anatolian Hieroglyphs::𔓤𔒅𔗷𔕪𔖩': {
        wordNote:
          'Grafía en jeroglíficos anatolios de *Markaz*. El signo inicial REGIO es un determinativo mudo que significa «país / territorio»; los signos siguientes deletrean *ma-ra/i-ka-za*. REGIO solo indica que el nombre designa un territorio y no se pronuncia.',
      },
      'Lycian::𐊎𐊀𐊕𐊋𐊀𐊈': {
        wordNote:
          'Markaz escrito en el alfabeto [licio](https://en.wikipedia.org/wiki/Lycian_alphabet) de la antigua [Licia](https://en.wikipedia.org/wiki/Lycia) (suroeste de [Anatolia](https://en.wikipedia.org/wiki/Anatolia)).',
      },
      'Lydian::𐤪𐤠𐤭𐤨𐤠𐤹': {
        wordNote:
          'Markac escrito en el alfabeto [lidio](https://en.wikipedia.org/wiki/Lydian_alphabet) de la antigua [Lidia](https://en.wikipedia.org/wiki/Lydia) (oeste de [Anatolia](https://en.wikipedia.org/wiki/Anatolia)). Como el lidio no tiene Z, se emplea C (𐤹), que representa /ts/~/dz/.',
      },
      'Carian::𐊪𐊠𐊥𐊼𐊠𐊰': {
        wordNote:
          'Markaz escrito en el alfabeto [cario](https://en.wikipedia.org/wiki/Carian_alphabets) (empleando s/ś para z) de la antigua [Caria](https://en.wikipedia.org/wiki/Caria) (suroeste de [Anatolia](https://en.wikipedia.org/wiki/Anatolia)).',
      },
    },
  },
  'realm-7': {
    englishNames: ['Europa'],
    etymology:
      'Proviene del [griego antiguo](https://en.wikipedia.org/wiki/Ancient_Greek) Εὐρώπη (*Eurṓpē*), vinculado unas veces a *eurýs* («ancho») + *ṓps* («rostro / ojo») y otras a una raíz [semítica](https://en.wikipedia.org/wiki/Semitic_languages) *ʿereb* («ocaso / oeste»). En la geografía griega arcaica designaba primero la tierra firme al oeste del Egeo antes de abarcar toda la península. En el mapa se muestra como EVROPA, al modo de las inscripciones lapidarias romanas.',
    hanziNote:
      '西州 («Región del Oeste»): marca el extremo occidental de Eurasia, en paralelo con 東州 (el Este) y 北州 (el Norte).',
    anchorOverrides: {
      'Younger Futhark (Runic)::ᛁᚢᚱᚢᛒᛅ': {
        breakdownNote:
          'El futhark joven no tiene runas separadas para e, o ni p, así que ᛁ, ᚢ y ᛒ hacen sus veces.',
      },
      'Linear A::*𐘡𐘉𐘁𐘂': {
        wordNote:
          'Ortografía [minoica](https://en.wikipedia.org/wiki/Minoan_civilization) hipotética en [lineal A](https://en.wikipedia.org/wiki/Linear_A) (*e-u-ro-pa*; el asterisco * delante indica forma reconstruida) con valores fonéticos tentativos: 𐘡 (U+10621, AB038) = e, 𐘉 (U+10609, AB010) = u, 𐘁 (U+10601, AB002) = ro, 𐘂 (U+10602, AB003) = pa.',
      },
      'SignWriting::E⭮ – Europe': {
        wordNote:
          'El signo en [Signos Internacionales](https://en.wikipedia.org/wiki/International_Sign) (IS) para [Europa](https://signdict.org/entry/1561-europa) —muy extendido en las lenguas de signos europeas— transcrito en [SignWriting](https://en.wikipedia.org/wiki/SignWriting). El enlace proviene de la DGS (lengua de signos alemana), que comparte el mismo signo que el IS para «Europa»; se eligió la DGS porque su diccionario incluía SignWriting y Alemania está situada aproximadamente en el centro de Europa.',
      },
    },
  },
  'realm-8': {
    englishNames: ['Turán', 'Tartaria'],
    etymology:
      'Combina el antiguo nombre iranio / persa [Turán](https://en.wikipedia.org/wiki/Turan) (tierra de los pueblos *Tūr* en el [Avesta](https://en.wikipedia.org/wiki/Avesta) y el [*Shāhnāmeh*](https://en.wikipedia.org/wiki/Shahnameh)) con el sufijo compartido *-stan* («país de»). Acercar *Tur-* ligeramente hacia *Türk* reconoce la prolongada coexistencia turco-irania en Asia Interior sin volver la región excesivamente etnocéntrica.\n\nSu otro nombre histórico, [Tartaria](https://en.wikipedia.org/wiki/Tartary) (*Tartaria*), figuraba en los mapas europeos desde la Edad Media hasta el siglo XIX para designar aproximadamente una vasta franja de Asia Interior, Central y Septentrional —desde el mar Caspio y los Urales hasta Mongolia y Siberia—, además de partes de Europa Oriental al norte del mar Negro. Proviene del etnónimo *tártaro* (una confederación mongolo-túrquica medieval cuyo nombre los europeos extendieron a todo el Imperio mongol), alterado por etimología popular en latín y lenguas europeas para evocar el *Tártaro*, el inframundo griego (de ahí la *r* extra en *Tartaria*).',
    hanziNote:
      '土州 («Región de la Tierra / del Suelo»): evoca el interior de Eurasia y se acerca aproximadamente a la primera sílaba de *Tür-* mediante el mandarín *tǔ* (土).',
  },
  'realm-9': {
    englishNames: ['Siberia'],
    simplifiedName: 'Siberia',
    etymology:
      'Se remonta al medieval [Kanato de Sibir](https://en.wikipedia.org/wiki/Khanate_of_Sibir) (Qashliq), a orillas del río Irtish. Los especialistas vinculan el nombre con palabras túrquicas que significan «ciénaga / claro», con una raíz mongólica *šiber* («matorral espeso / puro») o con la confederación medieval de los sabires.',
    hanziNote:
      '北州 («Región del Norte»): nombra de forma directa la región más septentrional de la taiga y la tundra euroasiáticas.',
  },
  'realm-10': {
    englishNames: ['Dōngfāng', '東方', 'Tōhō', '동방', 'Dongbang'],
    etymology:
      'Término sinoxénico para «Región del Este» (東 *dōng*, «este» + 州 *zhōu*, «región / provincia»). Junto a los equivalentes regionales «Oriente / Lado este» 東方 (*Dōngfāng* / *Tōhō*) y 동방 (*Dongbang*), forma un nombre direccional compartido por las tradiciones literarias de Asia Oriental.\n\nSu nombre simplificado, Dongzholia, recuerda en parte a la forma latinizada *Basuria*, inspirada en el sichuanés 巴蜀 ([cultura Ba-Shu](https://en.wikipedia.org/wiki/Ba%E2%80%93Shu_culture)), la unión de los estados de [Shu](https://en.wikipedia.org/wiki/Shu_(state)) y [Ba](https://en.wikipedia.org/wiki/Ba_(state)) tras su conquista por [Qin](https://en.wikipedia.org/wiki/Qin_(state)) en el 316 a. C. La terminación *-lia* también hace un guiño al *-olia* de *Mongolia*, tanto por armonía sonora como para incluir mejor a la propia Mongolia.',
    hanziNote:
      '洲 (*zhōu*) es el sinograma habitual para los continentes, pero su radical de agua 氵 sugiere sobre todo una masa de tierra rodeada de agua, algo menos preciso para estas regiones. Este mapa elige a propósito el carácter más simple 州 (*zhōu*), con menos trazos, para una región de menor escala. Aunque 州 también se usa para prefecturas y provincias, ese matiz encaja bien con la escala deseada y lo distingue de los continentes escritos 洲.',
    anchorOverrides: {
      'Simplified Chinese::东州': {
        wordNote:
          'Forma simplificada moderna de 東州 (*dōng zhōu*, «Región del Este»), ubicada en [Pekín](https://en.wikipedia.org/wiki/Beijing). La simplificación reduce el sol tras el árbol 東 a 东, conservando intacto 州 («región / provincia»).',
        pronunciationRowLabels: [
          { language: 'Mandarín', system: 'Pinyin' },
          { language: 'Cantonés', system: 'Jyutping' },
          { language: 'Shanghainés / wu', system: 'Wugniu' },
          { language: 'Hokkien / min nan', system: 'POJ' },
          { language: 'Hakka', system: 'Sixian' },
          { language: 'Sichuanés' },
          { language: 'Teochew', system: 'Peng’im' },
        ],
      },
      'Bopomofo::ㄉㄨㄥ\u2002ㄓㄡ': {
        wordNote:
          'El mandarín *dōng zhōu* escrito en bopomofo (zhuyin), ubicado en [Pekín](https://en.wikipedia.org/wiki/Beijing), justo a la izquierda de la etiqueta 東州 en chino simplificado.',
      },
      'Traditional Chinese::東州': {
        wordNote:
          'Forma tradicional en escritura regular (*kǎishū*) de 東州 («Región del Este») con su pronunciación en [chino medio](https://en.wikipedia.org/wiki/Middle_Chinese) (Baxter) *tuwng tsyuw*, ubicada en [Nankín](https://en.wikipedia.org/wiki/Nanjing). Conserva 東 (el sol tras un árbol, «este») junto a 州 (tierra entre ríos, «región / provincia»).',
        pronunciationRowLabels: [
          { language: 'Chino medio', system: 'Baxter' },
          { language: 'Cantonés', system: 'Jyutping' },
          { language: 'Hokkien / taiwanés', system: 'POJ' },
          { language: 'Hakka', system: 'Sixian' },
          { language: 'Shanghainés / wu', system: 'Wugniu' },
          { language: 'Teochew', system: 'Peng’im' },
          { language: 'Sino-japonés', system: 'Hiragana' },
          { language: 'Sino-coreano', system: 'Hangul' },
          { language: 'Sino-vietnamita' },
        ],
      },
      'Seal Script::東州': {
        wordNote:
          '東州 («Región del Este») en [escritura sigilar pequeña](https://en.wikipedia.org/wiki/Seal_script) (*xiǎozhuàn*) con su lectura en chino antiguo tardío *toŋ tju*, ubicada cerca de la antigua [Chang’an](https://en.wikipedia.org/wiki/Chang%27an) / [Xi’an](https://en.wikipedia.org/wiki/Xi%27an). Sus curvas regulares y simétricas son propias de la estandarización Qin–Han.',
        breakdownItemLabels: [
          { sublabel: '«este»' },
          { sublabel: '«región / provincia»' },
        ],
        pronunciationRowLabels: [
          { language: 'Chino antiguo tardío', system: 'Qin–Han' },
        ],
      },
      'Oracle Bone Script::東州': {
        wordNote:
          '東州 («Región del Este») en [escritura oracular en hueso](https://en.wikipedia.org/wiki/Oracle_bone_script) de finales de la dinastía Shang (*jiǎgǔwén*) con su lectura en chino antiguo (Baxter–Sagart) *tˤoŋ tu*, ubicada cerca de [Anyang](https://en.wikipedia.org/wiki/Anyang) (Yinxu), en Henan. Los pictogramas originales representan un hatillo atado para 東 y bancos de arena entre dos corrientes ondulantes para 州.',
        breakdownItemLabels: [
          { sublabel: '«este»' },
          { sublabel: '«región / provincia»' },
        ],
        pronunciationRowLabels: [
          { language: 'Chino antiguo', system: 'Shang, Baxter–Sagart' },
        ],
      },
      'Hangul::동주': {
        syllableMeanings: ['«este»', '«región / provincia»'],
      },
      'Hiragana (Japanese)::とうしゅう': {
        wordNote:
          'La lectura [sino-japonesa](https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary) *Tōshū* (東州, «Región del Este») escrita en [hiragana](https://en.wikipedia.org/wiki/Hiragana).',
      },
      'Yi::ꀜꁧꃅ': {
        wordNote:
          'Traducción semántica al yi de «Región del Este»: ꀜ (*bie*, sol / luz / alba) + ꁧ (*bbo*, salir / surgir) + ꃅ (*mu*, tierra / territorio / lugar / mundo). El equivalente fonético que refleja el mandarín *dōng-zhōu* es ꄔꍏ (*dot-zho*).',
      },
      'Pollard (Miao)::𖼋𖽰 𖼵𖽼': {
        wordNote:
          'Dōngzhōu escrito en [escritura Pollard](https://en.wikipedia.org/wiki/Pollard_script) para el [miao](https://en.wikipedia.org/wiki/Miao_people) / [a-hmao](https://en.wikipedia.org/wiki/A-Hmao_language), empleado en [Yunnan](https://en.wikipedia.org/wiki/Yunnan) y [Guizhou](https://en.wikipedia.org/wiki/Guizhou).',
      },
      'Marchen::𑱺𑲲𑱵𑱱𑱲𑲊𑲴𑲈𑲲𑱱': {
        wordNote:
          'Marchen, una antigua escritura zhang-zhung / bön del oeste del Tíbet, que refleja la forma tibetana ཏུང་ཀྲོའུ།.',
      },
      'Nüshu::\u{1B29A}\u{1B19D}': {
        wordNote:
          'Grafía en [nüshu](https://en.wikipedia.org/wiki/N%C3%BCshu) de 東州, del sur de [Hunan](https://en.wikipedia.org/wiki/Hunan). Como el nüshu es un silabario fonético basado en el dialecto local [xiangnan tuhua](https://en.wikipedia.org/wiki/Xiangnan_Tuhua) del [condado de Jiangyong](https://en.wikipedia.org/wiki/Jiangyong_County), 東 («este») se pronuncia *lai⁴⁴* y se escribe 𛊚, mientras que 州 («provincia / continente») se pronuncia *tciou⁴⁴* y se escribe 𛆝.',
      },
    },
  },
  'realm-11': {
    etymology:
      'Acorta el sánscrito [Jambudvīpa](https://en.wikipedia.org/wiki/Jambudvipa) («continente de la [pomarrosa / jambolán](https://en.wikipedia.org/wiki/Syzygium_cumini)») a *dvīpa* («isla / continente») con el sufijo *-ka* (-क) y la [*-a* final eliminada](https://en.wikipedia.org/wiki/Schwa_deletion_in_Indo-Aryan_languages), dando *dvīpak*. En sánscrito e hindi, *-ka* es un sufijo polivalente que forma sustantivos (a menudo vinculados en hindi a un agente u oficio), pero también funciona como diminutivo. Tomado en ese sentido diminutivo, *dvīpak* designa no solo una «isla continental» (*dvīpa*), sino una más pequeña, muy en consonancia con el uso habitual del término «subcontinente» indio.\n\nEmparejado con su equivalente tamil clásico *Nāvalantīvakam* (நாவலந்தீவகம், «isla del [jambolán / nāval](https://en.wikipedia.org/wiki/Syzygium_cumini)»). Jambudvīpa fue un antiguo nombre cosmológico usado desde el I milenio a. C. en las tradiciones védica, puránica, budista y jainista —e incluso en los edictos de [Aśoka](https://en.wikipedia.org/wiki/Ashoka) en el siglo III a. C.— para designar el mundo habitado del sur de Asia y las tierras vecinas, antes de viajar con el budismo por el Sudeste y el Este de Asia.',
    hanziNote:
      '天州 («Región del Cielo / Celestial»): elegido porque 天 (*tiān*) estuvo asociado durante siglos con la India en la geografía de Asia Oriental (como en [*Tiānzhú* 天竺](https://en.wikipedia.org/wiki/Tianzhu_(India))).',
    anchorOverrides: {
      'Tamil::தீவகம்': {
        wordNote:
          'Cognado [tamil](https://en.wikipedia.org/wiki/Tamil_language) *Tīvakam* («isla / península») del [sánscrito](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Telugu::దీవిక': {
        wordNote:
          'Cognado [telugu](https://en.wikipedia.org/wiki/Telugu_language) *Dīvika* («isla / península») del [sánscrito](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Kannada::ದೀವಕ': {
        wordNote:
          'Cognado [canarés](https://en.wikipedia.org/wiki/Kannada_language) *Dīvaka* («isla / península») del [sánscrito](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Malayalam::തീവകം': {
        wordNote:
          'Cognado [malayalam](https://en.wikipedia.org/wiki/Malayalam_language) *Tīvakam* («isla / península») del [sánscrito](https://en.wikipedia.org/wiki/Sanskrit) *dvīpaka*.',
      },
      'Tulu-Tigalari::𑎡𑎺𑎮𑎒𑎪𑏎': {
        wordNote:
          'Tīvakam escrito en tulu-tigalari: Ta + ī larga + Va + Ka + Ma; el virama final elimina la vocal inherente de Ma para producir la -m final.',
      },
      'Sinhala::දීපක': {
        wordNote:
          'Cognado [cingalés](https://en.wikipedia.org/wiki/Sinhala_language) / [pali](https://en.wikipedia.org/wiki/Pali) *Dīpaka* («isla / islote»).',
      },
      'Sunuwar::𑯀𑯓𑯃𑯉𑯈𑯆': {
        wordNote:
          'La ortografía alfabética (estilo nepalí) escribe cada vocal: 𑯀𑯓𑯃𑯉𑯈𑯆 (o 𑯀𑯓𑯃:𑯉𑯈𑯆, donde los dos puntos marcan la ī larga). La forma abugida de estilo sikkimés 𑯀̱𑯓𑯃𑯉𑯆̱ usa macrones suscritos para suprimir vocales inherentes en el grupo inicial y la consonante final.',
      },
      'Kharosthi::𐨡𐨁𐨤𐨐': {
        wordNote:
          'Dīpaka escrito en [kharosthi](https://en.wikipedia.org/wiki/Kharosthi) (de derecha a izquierda), utilizado para el [gandhari](https://en.wikipedia.org/wiki/Gandhari_language) en torno a la antigua [Taxila](https://en.wikipedia.org/wiki/Taxila).',
      },
      'Thaana::ދީޕަކް': {
        wordNote:
          'Dīpak escrito en [thaana](https://en.wikipedia.org/wiki/Thaana) (de derecha a izquierda), de las [Maldivas](https://en.wikipedia.org/wiki/Maldives).',
      },
      'Meitei Mayek::ꯗ꯭ꯋꯤꯄꯛ': {
        wordNote:
          'Dvīpak escrito en [meitei mayek](https://en.wikipedia.org/wiki/Meitei_script), de [Manipur](https://en.wikipedia.org/wiki/Manipur).',
      },
      'Ol Chiki::ᱫᱣᱤᱯᱚᱠ': {
        wordNote:
          'Dvīpak escrito en [ol chiki](https://en.wikipedia.org/wiki/Ol_Chiki_script), el alfabeto [santali](https://en.wikipedia.org/wiki/Santali_language) de [Santal Parganas](https://en.wikipedia.org/wiki/Santhal_Pargana_division).',
      },
      'Lepcha::ᰌᰟᰧᰎᰭ': {
        wordNote:
          'Dvīpak escrito en [lepcha](https://en.wikipedia.org/wiki/Lepcha_script) (róng), de [Sikkim](https://en.wikipedia.org/wiki/Sikkim) y [Darjeeling](https://en.wikipedia.org/wiki/Darjeeling), con el signo final -k para cerrar *pak* sin vocal posterior.',
      },
      'Limbu::ᤍᤫᤡᤐᤰ': {
        wordNote:
          'Dvīpak escrito en [limbu](https://en.wikipedia.org/wiki/Limbu_script) (sirijonga), del este de [Nepal](https://en.wikipedia.org/wiki/Nepal) ([Limbuwan](https://en.wikipedia.org/wiki/Limbuwan)).',
      },
      'Kaithi::𑂠𑂹𑂫𑂲𑂣𑂍': {
        wordNote:
          'Dvīpaka escrito en [kaithi](https://en.wikipedia.org/wiki/Kaithi), usado antiguamente en el oeste de [Bihar](https://en.wikipedia.org/wiki/Bihar) y en [Bhojpur](https://en.wikipedia.org/wiki/Bhojpur_region).',
      },
      'Siddham::𑖟𑖿𑖪𑖱𑖢𑖎': {
        wordNote:
          'Dvīpaka escrito en [siddham](https://en.wikipedia.org/wiki/Siddha%E1%B9%83_script) clásico de la [llanura gangética](https://en.wikipedia.org/wiki/Indo-Gangetic_Plain).',
      },
      'Newar::𑐡𑑂𑐰𑐷𑐥𑐎': {
        wordNote:
          'Dvīpaka escrito en [prachalit nepal lipi](https://en.wikipedia.org/wiki/Prachalit_Nepal_alphabet) ([newari](https://en.wikipedia.org/wiki/Newar_language)), del [valle de Katmandú](https://en.wikipedia.org/wiki/Kathmandu_Valley).',
      },
      'Syloti Nagri::ꠖꠤꠙꠇ': {
        wordNote:
          'El sylheti *Dipok* sin el grupo dv-, fiel a la fonología indoaria oriental y a la ortografía sin ligaduras del syloti nagri.',
      },
      'Warang Citi::𑢴𑣓𑣆𑣘𑣌': {
        wordNote:
          'Ortografía warang citi con Da mayúscula seguida de va/wa, ī larga, pa y ka.',
      },
      'Khudawadi::𑋏𑋪𑋛𑋢𑋒𑊺': {
        wordNote:
          'Ortografía khudawadi, la escritura comercial y literaria sindhi codificada en Unicode.',
      },
      'Multani::𑊘𑊤𑊛𑊄': {
        wordNote:
          'El multani es una escritura comercial cercana a un abyad que suele omitir las vocales interiores en su uso tradicional.',
      },
      'Mahajani::𑅢𑅯𑅨𑅕': {
        wordNote:
          'Al igual que el multani, el mahajani omite las vocales internas en la práctica comercial habitual.',
      },
      'Saurashtra::ꢣ꣄ꢮꢷꢥꢒ': {
        wordNote:
          'Escritura bráhmica aún viva de la comunidad saurashtra en Tamil Nadu.',
      },
      'Nandinagari::𑦿𑧠𑧊𑧓𑧂𑦮': {
        wordNote:
          'Antigua escritura bráhmica meridional empleada en el Decán y el Imperio vijayanagara.',
      },
      'Bhaiksuki::𑰟𑰿𑰪𑰱𑰢𑰎': {
        wordNote: 'Escritura budista de los siglos XI–XII en Bihar y Bengala.',
      },
      'Dives Akuru::𑤝𑤱𑤠𑤌': {
        wordNote:
          'Antigua escritura bráhmica autóctona de las Maldivas anterior al thaana, con la forma dhivehi/pali *Dīpaka*.',
      },
      'Sora Sompeng::𑃔𑃚𑃤𑃛𑃟': {
        wordNote:
          'Escritura munda viva inventada en 1936 por Mangei Gomango para la lengua sora.',
      },
      'Toto::𞊓𞊜𞊡𞊐𞊔': {
        wordNote:
          'Alfabeto tibetobirmano vivo creado en 2015 para el pueblo toto, en la frontera entre Bengala Occidental y Bután.',
      },
      'Wancho::𞋄𞋓𞋥𞋊𞋔': {
        wordNote:
          'Alfabeto indígena vivo creado en 2001 por Banwang Losu para la lengua wancho.',
      },
      'Tangsa::𖪽𖪺𖪀𖪢𖪠': {
        wordNote:
          'Alfabeto indígena creado en 1990 por Lakhum Mossang para la lengua tangsa.',
      },
    },
  },
  'realm-12': {
    etymology:
      'Abreviado de [Suvarṇabhūmi](https://en.wikipedia.org/wiki/Suvarnabhumi) («Tierra de Oro»), el nombre clásico sánscrito y pali compartido en las crónicas reales del Sudeste Asiático continental, los relatos de comercio marítimo y las primeras misiones budistas desde el siglo III a. C.',
    hanziNote:
      '金州 («Región del Oro»): traduce directamente *suvarṇa* («oro») de *Suvarṇabhūmi*.',
    anchorOverrides: {
      'Cham::ꨧꨭꨥꨘꨩ': {
        wordNote:
          'Suvana escrito en [cham](https://en.wikipedia.org/wiki/Cham_script), usado por el pueblo cham del centro y sur de [Vietnam](https://en.wikipedia.org/wiki/Vietnam) y de [Camboya](https://en.wikipedia.org/wiki/Cambodia).',
      },
      'Chakma::𑄥𑄪𑅇𑄚𑄧': {
        wordNote:
          'Usa la letra chakma *vaa* para /v/ y la marca vocálica final para señalar la *a* corta de *na*.',
      },
      'Pahawh Hmong::𖬆𖬮 𖬖𖬜 𖬖𖬬': {
        wordNote:
          'Suvana escrito en [pahawh hmong](https://en.wikipedia.org/wiki/Pahawh_Hmong), donde cada sílaba escribe la vocal antes de la consonante (u+s · a+v · a+n).',
      },
      'Nyiakeng Puachue Hmong::𞄊𞄧𞄒𞄤𞄅𞄤': {
        wordNote:
          'Suvana escrito en [nyiakeng puachue hmong](https://en.wikipedia.org/wiki/Nyiakeng_Puachue_Hmong), de la zona fronteriza del norte de [Tailandia](https://en.wikipedia.org/wiki/Thailand) y [Laos](https://en.wikipedia.org/wiki/Laos).',
      },
      'Mro::𖩔𖩑𖩗𖩆𖩏𖩆': {
        wordNote:
          'Šuwana escrito en [mro](https://en.wikipedia.org/wiki/Mro_language), en el sur de los [Chittagong Hill Tracts](https://en.wikipedia.org/wiki/Chittagong_Hill_Tracts) ([Bandarban](https://en.wikipedia.org/wiki/Bandarban_District)).',
      },
      'Tai Viet::ꪎꪴꪺꪙꪱ': {
        wordNote: 'Grafía tai dam / tai dón que refleja *Suvanā*, procedente de *Suvarṇabhūmi*.',
      },
      'Ahom::𑜏𑜤𑜈𑜃𑜡': {
        wordNote:
          'Grafía clásica tai ahom; el ahom tradicional usa 𑜈 (ba) para la *va* sánscrita/pali.',
      },
      'Hanifi Rohingya::𐴏𐴟𐴖𐴝𐴕𐴝': {
        wordNote:
          'Alfabeto de derecha a izquierda creado en la década de 1980 por Maulana Mohammed Hanif.',
      },
      'Pau Cin Hau::𑫆𑫙𑫍𑫕𑫐𑫕': {
        wordNote: 'Alfabeto indígena tedim chin creado hacia 1902 por Pau Cin Hau.',
      },
    },
  },
  'realm-13': {
    etymology:
      'Mezcla la palabra [tagala](https://en.wikipedia.org/wiki/Tagalog_language) / [malaya](https://en.wikipedia.org/wiki/Malay_language) *pulo* («isla») con [*Nusantara*](https://en.wikipedia.org/wiki/Nusantara_(term)), un compuesto del javanés antiguo formado por *nusa* («isla») y *antara* («exterior / otro / intermedio»), famoso desde la época [majapahit](https://en.wikipedia.org/wiki/Majapahit) en el siglo XIV para las islas más allá de Java antes de abarcar todo el archipiélago. Se empareja con el clásico *Suvarṇadvīpa* («Isla(s) de Oro») y el nombre de confederación de 1963 *Maphilindo* (Malasia–Filipinas–Indonesia).',
    hanziNote:
      '火州 («Región del Fuego»): recuerda el arco volcánico del Cinturón de Fuego del Pacífico que recorre todo el archipiélago.',
    anchorOverrides: {
      'Buhid::ᝉᝓᝎᝆᝍ': {
        breakdownNote: 'La n final no se escribe en esta escritura.',
      },
      'Lontara (Bugis)::ᨄᨘᨒᨈᨑ': {
        breakdownNote: 'La n final no se escribe en esta escritura.',
      },
      'Batak::ᯇᯮᯞᯉ᯲ᯖᯒ': {
        wordNote:
          'Pulantara escrito en [batak](https://en.wikipedia.org/wiki/Batak_script) (*surat batak*), de la región del [lago Toba](https://en.wikipedia.org/wiki/Lake_Toba) en el norte de [Sumatra](https://en.wikipedia.org/wiki/North_Sumatra).',
      },
      'Tagbanwa::ᝩᝳᝮᝦᝧ': {
        wordNote:
          'Pulatara escrito en [tagbanwa](https://en.wikipedia.org/wiki/Tagbanwa_script), de [Palawan](https://en.wikipedia.org/wiki/Palawan), usando ᝧ (da/ra) para r.',
        breakdownNote: 'La n final no se escribe en esta escritura.',
      },
      'Makasar::𑻣𑻴𑻮𑻦𑻭': {
        wordNote:
          'Pulatara escrito en [makassar](https://en.wikipedia.org/wiki/Makasar_script) (*jangang-jangang*), de [Célebes Meridional](https://en.wikipedia.org/wiki/South_Sulawesi).',
        breakdownNote: 'La n final no se escribe en esta escritura.',
      },
    },
  },
  'realm-14': {
    leftSubtitle: 'Australia',
    etymology:
      'Reinterpreta la palabra de origen arándico *alcheringa* ([arrernte](https://en.wikipedia.org/wiki/Arrernte_people) *Altyerrenge*) —popularizada y traducida libremente por los primeros antropólogos como el «Tiempo del Sueño»— para formar un nombre de región continental (*Dreamingsia*), junto a Australia. Elegida en parte porque el territorio arrernte ocupa el corazón geográfico del continente, cerca de [Uluṟu](https://en.wikipedia.org/wiki/Uluru).',
    hanziNote:
      '永州 («Región de lo Eterno / del Siempre»): evoca el sentido más profundo del *Dreaming*, un tiempo eterno y siempre vivo (*everywhen*).',
  },
  'realm-15': {
    englishNames: ['Oceanía'],
    etymology:
      'Compartida entre las lenguas polinesias y en general oceánicas, *moana* significa «mar abierto» o «vasto océano». El núcleo de esta región continental es precisamente *moana*: el propio mar. Emparejada con el término regional más acotado Oceanía y con Pasifika (muy empleado por las comunidades del Pacífico, aunque suele designar más a las personas que al lugar).',
    hanziNote:
      '太州 (*Tàizhōu*, «Gran / Suprema Región oceánica»): hace eco de *Tàipíngyáng* (太平洋, el océano Pacífico), combinando 太 (*tài*, «supremo / inmenso») y 州 (*zhōu*, «región») para centrar esta región en el vasto océano (*moana*) que la define.',
    anchorOverrides: {
      'Pīʻāpā Hou::Moana': {
        wordNote:
          'Moana («mar abierto / vasto océano») escrito en la escritura propuesta pīʻāpā hou, ubicada en [Līhuʻe](https://en.wikipedia.org/wiki/Lihue,_Hawaii), en [Kauaʻi](https://en.wikipedia.org/wiki/Kauai).',
      },
      'New Māori::Moana': {
        wordNote:
          'Moana («mar abierto / vasto océano») escrito en la escritura propuesta nuevo maorí, centrada entre las dos islas principales de Aotearoa ([Te Ika-a-Māui](https://en.wikipedia.org/wiki/North_Island) y [Te Waipounamu](https://en.wikipedia.org/wiki/South_Island)) en el [estrecho de Cook](https://en.wikipedia.org/wiki/Cook_Strait).',
      },
      'Ka Hakalama Hou::Moana': {
        wordNote:
          'Moana («mar abierto / vasto océano») escrito en la escritura propuesta ka hakalama hou, ubicada en [Hilo](https://en.wikipedia.org/wiki/Hilo,_Hawaii), en la [isla de Hawái](https://en.wikipedia.org/wiki/Hawaii_(island)).',
      },
      'Māui::Moana': {
        wordNote:
          'Moana («mar abierto / vasto océano») escrito en la escritura propuesta māui, ubicada en [Papeete](https://en.wikipedia.org/wiki/Papeete), en [Tahití](https://en.wikipedia.org/wiki/Tahiti) —el centro geográfico de la Polinesia—, ya que aunque nace de una perspectiva maorí, se concibe como una escritura panpolinesia.',
      },
    },
  },
  'realm-16': {
    englishNames: ['Isla Tortuga'],
    simplifiedName: 'Isla Tortuga',
    simplifiedLines: ['ISLA', 'TORTUGA'],
    etymology:
      'Traduce «Isla Tortuga» al [náhuatl](https://en.wikipedia.org/wiki/Nahuatl) (*āyōtl*, «tortuga» + *-tlān*, «país / tierra de»), uniendo la tradición continental del norte con el peso literario del mesoamericano clásico *Cemānāhuac*.\n\nEl nombre remite a un relato de creación compartido en variantes afines entre los [haudenosaunee](https://en.wikipedia.org/wiki/Iroquois), los [anishinaabe](https://en.wikipedia.org/wiki/Anishinaabe), los [lenapes](https://en.wikipedia.org/wiki/Lenape) y otras naciones de los bosques del Este: la Mujer del Cielo o un animal buceador como la rata almizclera recoge barro del fondo del mar primordial y lo deposita sobre el caparazón de una tortuga gigante para hacer crecer la tierra. Impulsado por el activismo, la investigación y la poesía panindígenas de finales del siglo XX, el término se ha extendido ampliamente por Canadá y Estados Unidos para nombrar el continente más allá de las fronteras coloniales. Sin embargo, a escala continental también genera debate: numerosas naciones de las Llanuras, la costa Noroeste, el Ártico, el Suroeste y Mesoamérica poseen sus propios relatos de creación sin relación con una tortuga, y varios críticos advierten contra reducir cientos de tradiciones a una sola imagen regional.\n\nAquí, *Ayotlān* / Isla Tortuga se aplica de forma similar a otros grandes topónimos que se expanden desde un único elemento a menudo fronterizo: del mismo modo que *India* e *hinduismo* proceden del [río Indo](https://en.wikipedia.org/wiki/Indus_River) (sánscrito *Sindhu*), que *Denendeh* parte del corazón dene *Deh Cho*, o que *Kalaallit Nunaat* en Groenlandia toma el nombre de los [kalaallit](https://en.wikipedia.org/wiki/Kalaallit) de la costa occidental para englobar a todos los inuit groenlandeses —incluidos los [tunumiit / iiviit](https://en.wikipedia.org/wiki/Tunumiit) del Este y los [inughuit](https://en.wikipedia.org/wiki/Inughuit) del extremo Norte.',
    hanziNote:
      '甲州 («Región del Caparazón»): remite al caparazón de la tortuga en el nombre Isla Tortuga (*Ayotlān*).',
    anchorOverrides: {
      'Inuit Syllabics::ᐊᔪᑦᖤᓐ': {
        wordNote:
          'La palabra náhuatl *Ayotlān* tomada en préstamo en [silabario](https://en.wikipedia.org/wiki/Inuktitut_syllabics) [inuktitut](https://en.wikipedia.org/wiki/Inuktitut), ubicada en el norte de la bahía de Hudson. Se toma prestada *Ayotlān* en lenguas como el inuktitut, el dënësuliné, el sahtú y el dakelh que tradicionalmente no tenían una palabra para «tortuga». En cambio, las lenguas algonquinas emplean endónimos traducidos porque «Isla Tortuga» procede de las naciones de los bosques del Este.',
      },
      'Dënësuliné Syllabics::ᐊᔪᕳᕍᐣ': {
        wordNote:
          'El náhuatl *Ayotlān* tomado en préstamo en [silabario](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) [dënësuliné](https://en.wikipedia.org/wiki/Chipewyan_language) (chipewyan). Como el dënësuliné y las lenguas denes e inuit vecinas no tenían tradicionalmente una palabra para «tortuga», *Ayotlān* se toma prestado directamente en lugar de traducirse.',
      },
      'Sahtu Syllabics::ᐊᔪᐟᕍᐣ': {
        wordNote:
          'El náhuatl *Ayotlān* tomado en préstamo en [silabario](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) [sahtú](https://en.wikipedia.org/wiki/Slavey_language) (slavey del norte). Se toma prestada *Ayotlān* en lenguas como el sahtú que tradicionalmente carecían de término para «tortuga».',
      },
      "Dulkw'ahke Syllabics::ᐊᘏᘹᐣ": {
        wordNote:
          'El náhuatl *Ayotlān* adaptado al silabario [dakelh](https://en.wikipedia.org/wiki/Carrier_language) (carrier), llamado *Dulkw’ahke* (ᑐᑊᘁᗕᑋᗸ; *Dʌlk’ʷahke*), «patas de rana». Se emplea el término náhuatl porque el dakelh no tenía tradicionalmente una palabra para «tortuga».',
      },
      'Ojibwe & Oji-Cree Syllabics::ᒥᑭᓈᒃ ᒥᓂᔅ': {
        wordNote:
          'Endónimo traducido para «Isla Tortuga» en [anishinaabemowin](https://en.wikipedia.org/wiki/Ojibwe_language) y [anishininimowin](https://en.wikipedia.org/wiki/Oji-Cree_language) (oji-cree). Las lenguas algonquinas conservan sus propias traducciones porque «Isla Tortuga» nace en los bosques del Este. Escrito fonéticamente en silabario, Ayotlān queda ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'E Ojibwe Syllabics::ᒥᑭᓈᐠ ᒥᓂᐢ': {
        wordNote:
          'Endónimo del [ojibwemowin](https://en.wikipedia.org/wiki/Ojibwe_language) oriental para «Isla Tortuga», en [silabario](https://en.wikipedia.org/wiki/Canadian_Aboriginal_syllabics) de finales cortas. Las lenguas algonquinas traducen en vez de tomar prestado *Ayotlān*, ya que «Isla Tortuga» proviene de los bosques del Este. Fonéticamente en silabario, Ayotlān es ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'East Cree Syllabics::ᒥᒋᓈᐦᒡ ᒥᓂᔅᑎᒄ': {
        wordNote:
          'Endónimo traducido en [cree oriental](https://en.wikipedia.org/wiki/East_Cree) (Eeyou Istchee) para «Isla Tortuga». Las lenguas algonquinas emplean sus propios endónimos porque el concepto procede de los bosques del Este. Fonéticamente en silabario, Ayotlān es ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Moose & Swampy Cree Syllabics::ᒥᑭᓈᐠ ᒥᓂᐢᑎᐠ': {
        wordNote:
          'Endónimo traducido para «Isla Tortuga» en cree de los pantanos (*nêhinawêwin*, dialecto en *n*) y cree de Moose (*ililîmowin*, dialecto en *l*). Las lenguas algonquinas traducen en lugar de tomar prestado, puesto que «Isla Tortuga» proviene de los bosques del Este. Fonéticamente en silabario, Ayotlān es ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Woods Cree Syllabics::ᒥᐦᑭᓈᕁ ᒥᓂᐢᖨᐠ': {
        wordNote:
          'Endónimo traducido para «Isla Tortuga» en cree de los bosques ([*nîhithawîwin*](https://en.wikipedia.org/wiki/Woods_Cree), dialecto en *th*). Las lenguas algonquinas emplean sus propios nombres porque «Isla Tortuga» procede de los bosques del Este. Fonéticamente en silabario, Ayotlān es ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Plains Cree Syllabics::ᒥᐦᑭᓈᕁ ᒥᓂᐢᑎᐠ': {
        wordNote:
          'Endónimo traducido para «Isla Tortuga» en cree de las llanuras ([*nêhiyawêwin*](https://en.wikipedia.org/wiki/Plains_Cree), dialecto en *y*). Las lenguas algonquinas conservan sus propios endónimos porque «Isla Tortuga» proviene de los bosques del Este. Fonéticamente en silabario, Ayotlān es ᐊᔪᑦᓛᓐ (*ayotlaan*).',
      },
      'Blackfoot Syllabics::ᖳᔭᒣᐡ': {
        wordNote:
          'Traducción pies negros de «Isla Tortuga»: *Sspopííminii* (ᔈᑲᑯᒍᖹ) en silabario estándar. El equivalente mostrado aquí es Ayotlān ᖳᔭᒣᐡ (*ayotaan*), ubicado en [Blackfoot Crossing](https://en.wikipedia.org/wiki/Blackfoot_Crossing) (Siksika), Alberta. Las lenguas algonquinas usan sus propias traducciones porque «Isla Tortuga» proviene de los bosques del Este.',
      },
      'Heavyrunner Syllabics::Ayotlān': {
        wordNote:
          'Traducción pies negros de «Isla Tortuga»: *Sspopííminii* (ᔈᑲᑯᒍᖹ en silabario estándar; su forma Heavyrunner aparece justo debajo). El equivalente mostrado aquí es Ayotlān ᖳᔭᒣᐡ (*ayotaan*), en el silabario de T.F. Heavyrunner cerca de [Stand Off](https://en.wikipedia.org/wiki/Stand_Off,_Alberta) (Standoff), Alberta. Las lenguas algonquinas usan endónimos traducidos porque «Isla Tortuga» procede de los bosques del Este.',
      },
      'Osage::𐒰𐓪𐓰𐓧𐓘̄𐓩': {
        wordNote:
          'Ayotlān escrito en el alfabeto [osage](https://en.wikipedia.org/wiki/Osage_script). Variante: 𐒼𐒷 𐓁𐒻𐓂 (*Keh níôhta*), que significa literalmente «Isla Tortuga».',
        breakdownNote: 'El osage no tiene letra para y, así que la y de Ayotlān no se escribe.',
      },
      'Deseret::𐐌𐐷𐐬𐐻𐑊𐐪𐑌': {
        wordNote:
          'Ayotlān escrito en el alfabeto [deseret](https://en.wikipedia.org/wiki/Deseret_alphabet). Rendimiento fonético de «Turtle Island»: 𐐓𐑉𐐻𐑊 𐐌𐑊𐐲𐑌𐐼 (T · ur · t · l / I (ay) · l · ə · n · d).',
      },
      'Hand Talk::TURTLE + ISLAND': {
        wordNote:
          'Compuesto pictográfico en [lengua de señas de las Llanuras](https://en.wikipedia.org/wiki/Plains_Indian_Sign_Language) (*Hand Talk*) que sitúa la seña de tortuga sobre la de isla (dos cumbres emergiendo de una línea de agua / horizonte) para expresar «Isla Tortuga».',
        breakdownItemLabels: [{ label: 'Tortuga' }, { label: 'Isla' }],
      },
      'ASLwrite::TURTLE ISLAND': {
        wordNote:
          'Compuesto en [lengua de señas americana](https://en.wikipedia.org/wiki/American_Sign_Language) (TURTLE + ISLAND) escrito en [ASLwrite](https://en.wikipedia.org/wiki/ASLwrite).',
        breakdownItemLabels: [{ label: 'TORTUGA' }, { label: 'ISLA' }],
        breakdownNote: 'Glosa ASL: TORTUGA + ISLA.',
      },
      'Maya::Ahk Peten': {
        wordNoteParts: [
          { text: 'Glifo compuesto maya clásico que une el ' },
          { text: 'caparazón superior (AHK)', url: 'https://mayaglyphs.org/CWLhtml/AHKlogo.html' },
          { text: ' («tortuga») con el ' },
          { text: 'disco inferior (Pet-ni)', url: 'https://mayaglyphs.org/CWLhtml/PETENlogo.html' },
          { text: ' («isla / provincia / región») para expresar «Isla Tortuga».' },
        ],
        breakdownItemLabels: [
          { sublabel: 'tortuga' },
          { sublabel: 'isla / provincia / región' },
        ],
      },
    },
  },
  'realm-17': {
    englishNames: ['La Taína'],
    etymology:
      'Elegido sobre todo por su amplio uso en la región, *Caribbea* proviene del nombre de los caribes, llamados en sus propias lenguas [kalinago](https://en.wikipedia.org/wiki/Kalinago) (en las islas) y [kalina / kari’ña](https://en.wikipedia.org/wiki/Kalina_people) (en el continente). El etnónimo llegó a los mapas europeos a través del español *caribe* (una forma taína/arahuaca *cariba* / *caniba*, también origen de la palabra *caníbal*).\n\nHistóricamente, las sociedades marítimas kalinago habitaban las Antillas Menores —incluidas Dominica (*Waitukubuli*), San Vicente (*Yurumein*), Santa Lucía y Granada— así como la costa norte de Sudamérica. Hoy siguen existiendo comunidades kalinago en las Antillas Menores, en particular en el Territorio Kalinago de Dominica.\n\nEn San Vicente, los kalinago se unieron a africanos náufragos y fugitivos para formar al pueblo [garífuna](https://en.wikipedia.org/wiki/Garifuna) (caribes negros). Deportados por los británicos en 1797, los garífunas reconstruyeron hogares duraderos en la costa caribeña de Centroamérica, en Belice, Guatemala, Honduras y Nicaragua.\n\n*La Taína* es un nombre alternativo para la región, inspirado en los [taínos](https://en.wikipedia.org/wiki/Ta%C3%ADno), pueblos de lengua arahuaca cuyo nombre proviene de *taíno* («bueno», «noble» o «pacífico»). Antes de la conquista europea, las sociedades taínas se extendían por las Antillas Mayores (Cuba, La Española / *Ayiti* / *Quisqueya*, Jamaica / *Xaymaca* y Puerto Rico / *Borikén*), el archipiélago lucayo (Bahamas e Islas Turcas y Caicos) y el norte de las Islas de Sotavento. Aunque la violencia colonial y las enfermedades devastaron sus estados, el legado taíno —ascendencia, vocabulario, agricultura y revitalización cultural— sigue vivo en las Antillas Mayores y en la diáspora.',
    hanziNote:
      '小州 («Región Pequeña»): refleja la escala insular más compacta del mar Caribe.',
  },
  'realm-18': {
    englishNames: ['Pachamama'],
    etymology:
      'La grafía anterior *Pachasí* es una variante hispanizada; este mapa emplea *Pachasy* como nombre principal y *Pachasía* como forma simplificada. Combina la palabra andina [quechua](https://en.wikipedia.org/wiki/Quechua_languages) / [aimara](https://en.wikipedia.org/wiki/Aymara_language) *pacha* («tierra, mundo, espacio-tiempo») con el [guaraní](https://en.wikipedia.org/wiki/Guarani_language) *-sy* («madre»), en paralelo con el célebre concepto andino de [*Pachamama*](https://en.wikipedia.org/wiki/Pachamama) («Madre Tierra» o «Madre del Mundo»).\n\nSe remite a *Pachamama* porque es uno de los conceptos geográficos y ecológicos indígenas más reconocidos de Sudamérica. Arraigado en la cosmología quechua y aimara de Perú, Bolivia, Ecuador, el norte de Chile y el noroeste de Argentina, se celebra cada año en el *Día de la Pachamama* (1 de agosto), sigue presente en la vida cotidiana y la agricultura, e incluso figura en las constituciones modernas de Ecuador (2008) y Bolivia (2009) como base de los derechos de la naturaleza. Unir *pacha* con el guaraní *-sy* enlaza los Andes con las tierras bajas, selvas y cuencas fluviales del este del continente.',
    hanziNote:
      '木州 («Región de la Madera / del Bosque»): nombrada así por las inmensas selvas tropicales de Sudamérica.',
  },
  'realm-19': {
    englishNames: ['Antártida'],
    etymology:
      'Formado a partir del maorí *huka* («nieve / escarcha / espuma») y *roa* («largo / vasto»). El nombre fue acuñado en agosto de 2025 por el astrónomo maorí y profesor [Rangi Mātāmua](https://en.wikipedia.org/wiki/Rangi_M%C4%81t%C4%81mua) y la doctoranda Mataia Keepa durante una expedición científica invernal respaldada por la Antarctic Science Platform. Se eligió en parte porque los maoríes de Aotearoa están geográficamente más cerca de la Antártida que los europeos, y para ofrecer un nombre positivo en lugar de definirla por negación como «el lugar donde *no* hay osos».',
    hanziNote:
      '氷州 («Región del Hielo»): elige 氷 («hielo») en lugar de 白 («blanco») para designar la Antártida.',
  },
  'realm-20': {
    englishNames: ['Macaronesia'],
    etymology:
      '«Atlántico» procede del [griego antiguo](https://en.wikipedia.org/wiki/Ancient_Greek) Ἀτλαντικός (*Atlantikós*, «de Atlas»), atestiguado en [Heródoto](https://en.wikipedia.org/wiki/Herodotus) (*Historias*, c. 440 a. C.) como Ἀτλαντικὸν πέλαγος (*Atlantikòn pélagos*, «mar de Atlas») y más tarde Ἀτλαντὶς θάλασσα (*Atlantìs thálassa*). Honra al titán [Atlas](https://en.wikipedia.org/wiki/Atlas_(mythology)), que sostenía la bóveda celeste en el extremo occidental del mundo conocido, asociado a la cordillera del Atlas en el noroeste de África (quizá del griego *atlā-* «soportar, resistir», o, según algunos investigadores, un eco del amazigh *adrar*, «montaña»).\n\nDurante gran parte de la Antigüedad y la Edad Media, «Atlántico» designaba sobre todo las aguas más allá de las Columnas de Hércules (estrecho de Gibraltar), junto a la península ibérica y África Occidental, también llamadas «Mar Occidental» (*Oceanus Occidentalis*) en latín y *Baḥr al-Ẓulumāt* («Mar de las Tinieblas») en la geografía árabe medieval. Tras las travesías transatlánticas de los siglos XV y XVI que conectaron Europa, África y las Américas en una sola red marítima de comercio, imperios, migraciones forzadas y diásporas, los cartógrafos europeos ampliaron el nombre a toda la cuenca. Hoy designa tanto el océano como el mundo atlántico en sentido amplio, acompañado aquí por la [Macaronesia](https://en.wikipedia.org/wiki/Macaronesia) («Islas Afortunadas», del griego *makárōn nēsoi*), los archipiélagos volcánicos del Atlántico oriental (Azores, Madeira, Canarias y Cabo Verde), además de las islas oceánicas del centro y sur (Ascensión, Santa Elena, Tristán da Cunha y Georgia del Sur).',
    hanziNote:
      '水州 (*Shuǐzhōu*, «Región del Agua»): combina 水 (*shuǐ*, «agua») y 州 (*zhōu*, «región»), en alusión al océano Atlántico (*Dàxīyáng* 大西洋) y a su constelación de remotas islas oceánicas.',
  },
};

export type { AnchorFrOverride, MacroRealmFrOverride, RealmFrOverride };

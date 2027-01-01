/**
 * Spanish overrides for EXPLICIT_GLYPH_BREAKDOWNS entries that contain English prose/glosses.
 * Pure glyph-to-sound mappings (e.g. `С : S`) automatically fall back to the base map.
 */
export const EXPLICIT_GLYPH_BREAKDOWNS_ES: Record<string, string> = {
  'Bamum::ꛭꛑꛋꛛ': 'ꛭ : fa | ꛑ : ra | ꛋ : fi (signo más cercano; no hay fi simple en bamún) | ꛛ : na',
  'Cuneiform::𒆳𒊮𒆠': '𒆳 : KUR\n«país / montaña» | 𒊮 : ŠÀ\n«corazón / interior» | 𒆠 : KI\n«lugar / tierra»',
  'Anatolian Hieroglyphs::𔓤𔒅𔗷𔕪𔖩':
    '𔓤 : REGIO\n«país / territorio» | 𔒅 : ma | 𔗷 : ra/i | 𔕪 : ka | 𔖩 : za',
  'Nabataean::𐢎𐢛𐢏𐢈𐢀': '𐢎 : m | 𐢛 : r | 𐢏 : k | 𐢈 : wawación | 𐢀 : álef final',
  'Linear A::*𐘡𐘉𐘁𐘂':
    '* : reconstruido | 𐘡 : e (AB038) | 𐘉 : u (AB010) | 𐘁 : ro (AB002) | 𐘂 : pa (AB003)',
  'Ogham::᚛ᚓᚒᚏᚑᚚᚐ᚜': '᚛ : inicio | ᚓ : E | ᚒ : u | ᚏ : r | ᚑ : o | ᚚ : p | ᚐ : a | ᚜ : fin',
  'Caucasian Albanian::𐔴𐕞𐕙𐕒𐕢𐔰':
    '𐔴 : e | 𐕞 : u (escrito como ə; sin letra u propia) | 𐕙 : r | 𐕒 : o | 𐕢 : p | 𐔰 : a',
  'Hiragana (Japanese)::とうしゅう': 'と : to | う : u (ō larga) | しゅ : shu | う : u (ū larga)',
  'Yi::ꀜꁧꃅ': 'ꀜ : bie (sol / luz / amanecer) | ꁧ : bbo (surgir / salir) | ꃅ : mu (tierra / territorio / lugar / mundo)',
  'Tibetan::ཏུང་ཀྲོའུ།': 'ཏུང : tung | ཀྲོའུ : kro’u (zhōu) | ། : shad (pausa)',
  'Tangut::𗼇𘝞': '𗼇 : logograma tanguta (este / dōng) | 𘝞 : logograma tanguta (región / zhōu)',
  'Nüshu::𛊚𛆝': '𛊚 : lai⁴⁴\n«este / lámpara /\nsubir / invierno» | 𛆝 : tciou⁴⁴\n«conectar / región /\nsemana / tío materno»',
  'Simplified Chinese::东州': '东 : «este» | 州 : «región / provincia»',
  'Traditional Chinese::東州': '東 : «este» | 州 : «región / provincia»',
  'Tulu-Tigalari::𑎡𑎺𑎮𑎒𑎪𑏎': '𑎡 : ta | 𑎺 : ī | 𑎮 : va | 𑎒 : ka | 𑎪 : ma | 𑏎 : suprime la a (-m final)',
  'Lepcha::ᰌᰟᰧᰎᰭ': 'ᰌ : d | ᰟᰧ : vī | ᰎᰭ : pak (marca de k final)',
  'Gurung Khema::𖄒𖄫𖄠𖄕𖄁𖄯': '𖄒 : d | 𖄫 : v | 𖄠 : ī | 𖄕 : pa | 𖄁 : k | 𖄯 : suprime la a inherente',
  'Ol Onal::𞗠𞗯𞗜𞗞𞗖𞗣': '𞗠 : d | 𞗯 : semivocal w | 𞗜 : i | 𞗞 : p | 𞗖 : ā | 𞗣 : k',
  'Nag Mundari::𞓡𞓮𞓚𞓭𞓑𞓕𞓢':
    '𞓡 : d | 𞓮 : semivocal w | 𞓚 : i | 𞓭 : marca de vocal larga | 𞓑 : p | 𞓕 : a | 𞓢 : k',
  'Maya::Ahk Peten':
    'Caparazón superior (Ahk) : «tortuga» | Disco inferior (Pet-ni) : «isla / provincia / región»',
  'Hand Talk::TURTLE + ISLAND': 'Seña de tortuga : TORTUGA | Seña de isla : ISLA',
};

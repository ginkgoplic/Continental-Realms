/**
 * Canadian French overrides for EXPLICIT_GLYPH_BREAKDOWNS entries that contain English prose/glosses.
 * Pure glyph-to-sound mappings (e.g. `С : S`) automatically fall back to the base map.
 */
export const EXPLICIT_GLYPH_BREAKDOWNS_FR: Record<string, string> = {
  'Bamum::ꛭꛑꛋꛛ': 'ꛭ : fa | ꛑ : ra | ꛋ : fi (signe le plus proche; pas de fi simple en bamoun) | ꛛ : na',
  'Cuneiform::𒆳𒊮𒆠': '𒆳 : KUR\n« pays / montagne » | 𒊮 : ŠÀ\n« cœur / intérieur » | 𒆠 : KI\n« lieu / terre »',
  'Anatolian Hieroglyphs::𔓤𔒅𔗷𔕪𔖩':
    '𔓤 : REGIO\n« pays / territoire » | 𔒅 : ma | 𔗷 : ra/i | 𔕪 : ka | 𔖩 : za',
  'Nabataean::𐢎𐢛𐢏𐢈𐢀': '𐢎 : m | 𐢛 : r | 𐢏 : k | 𐢈 : wawation | 𐢀 : aleph final',
  'Linear A::*𐘡𐘉𐘁𐘂':
    '* : reconstitué | 𐘡 : e (AB038) | 𐘉 : u (AB010) | 𐘁 : ro (AB002) | 𐘂 : pa (AB003)',
  'Ogham::᚛ᚓᚒᚏᚑᚚᚐ᚜': '᚛ : début | ᚓ : E | ᚒ : u | ᚏ : r | ᚑ : o | ᚚ : p | ᚐ : a | ᚜ : fin',
  'Caucasian Albanian::𐔴𐕞𐕙𐕒𐕢𐔰':
    '𐔴 : e | 𐕞 : u (rendu par ə; pas de lettre u dédiée) | 𐕙 : r | 𐕒 : o | 𐕢 : p | 𐔰 : a',
  'Hiragana (Japanese)::とうしゅう': 'と : to | う : u (ō long) | しゅ : shu | う : u (ū long)',
  'Yi::ꀜꁧꃅ': 'ꀜ : bie (soleil / lumière / aube) | ꁧ : bbo (surgir / sortir) | ꃅ : mu (terre / territoire / lieu / monde)',
  'Tibetan::ཏུང་ཀྲོའུ།': 'ཏུང : tung | ཀྲོའུ : kro’u (zhōu) | ། : shad (pause)',
  'Tangut::𗼇𘝞': '𗼇 : logogramme tangoute (est / dōng) | 𘝞 : logogramme tangoute (contrée / zhōu)',
  'Nüshu::𛊚𛆝': '𛊚 : lai⁴⁴\n« est / lampe /\nmonter / hiver » | 𛆝 : tciou⁴⁴\n« relier / région /\nsemaine / oncle maternel »',
  'Simplified Chinese::东州': '东 : « est » | 州 : « contrée / province »',
  'Traditional Chinese::東州': '東 : « est » | 州 : « contrée / province »',
  'Tulu-Tigalari::𑎡𑎺𑎮𑎒𑎪𑏎': '𑎡 : ta | 𑎺 : ī | 𑎮 : va | 𑎒 : ka | 𑎪 : ma | 𑏎 : coupe le a (-m final)',
  'Lepcha::ᰌᰟᰧᰎᰭ': 'ᰌ : d | ᰟᰧ : vī | ᰎᰭ : pak (signe du k final)',
  'Gurung Khema::𖄒𖄫𖄠𖄕𖄁𖄯': '𖄒 : d | 𖄫 : v | 𖄠 : ī | 𖄕 : pa | 𖄁 : k | 𖄯 : coupe le a inhérent',
  'Ol Onal::𞗠𞗯𞗜𞗞𞗖𞗣': '𞗠 : d | 𞗯 : semi-voyelle w | 𞗜 : i | 𞗞 : p | 𞗖 : ā | 𞗣 : k',
  'Nag Mundari::𞓡𞓮𞓚𞓭𞓑𞓕𞓢':
    '𞓡 : d | 𞓮 : semi-voyelle w | 𞓚 : i | 𞓭 : marque de voyelle longue | 𞓑 : p | 𞓕 : a | 𞓢 : k',
  'Maya::Ahk Peten':
    'Carapace supérieure (Ahk) : « tortue » | Disque inférieur (Pet-ni) : « île / province / région »',
  'Hand Talk::TURTLE + ISLAND': 'Signe de la tortue : TORTUE | Signe de l’île : ÎLE',
};

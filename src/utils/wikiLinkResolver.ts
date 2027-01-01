import { FIRST_COUNTRIES, NISHNAWBE_ASKI_COUNTRY, WENDAKE_EHEN_COUNTRY } from '../data/countriesMetadata';
import { ALL_TREATIES_ORDERED } from '../data/treatiesMetadata';
import type { MacroConfederacyKey } from '../components/UnifiedAtlasMap';

export type ResolvedWikiLink =
  | { kind: 'country'; id: string; sectionId?: string; label: string }
  | { kind: 'macro'; macro: MacroConfederacyKey; label: string }
  | { kind: 'treaty'; tagId: string; label: string }
  | { kind: 'unresolved'; label: string };

function norm(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02BC\u02B9']/g, "'")
    .replace(/[^\w\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const COUNTRY_ALIASES: Record<string, string> = {
  "gwich'in": 'fc-77',
  'dinjii zhuh': 'fc-77',
  'dinjii zhuh (gwich in)': 'fc-77',
  sahtu: 'fc-74',
  "sahtuot'ine": 'fc-74',
  dehcho: 'fc-69',
  'dehcho dene': 'fc-69',
  tlicho: 'fc-70',
  'tlicho (dogrib)': 'fc-70',
  akaitcho: 'fc-71',
  yellowknives: 'fc-71',
  denesuline: 'fc-72',
  'denesuline (chipewyan)': 'fc-72',
  "tsuut'ina": 'fc-15',
  "tsuut'ina nation": 'fc-15',
  "tsilhqot'in": 'fc-41',
  dakelh: 'fc-47',
  "wet'suwet'en": 'fc-46',
  gitxsan: 'fc-53',
  'dane-zaa': 'fc-68',
  'dane-zaa (beaver)': 'fc-68',
  "tsek'ehne": 'fc-49',
  'tsay keh dene': 'fc-49',
  "tr'ondek hwech'in": 'fc-60',
  tutchone: 'fc-63',
  'northern tutchone': 'fc-63',
  'southern tutchone': 'fc-64',
  tagish: 'fc-62',
  tlingit: 'fc-58',
  kaska: 'fc-65',
  'kaska dena council': 'fc-65',
  'white river first nation': 'fc-61',
  haudenosaunee: 'fc-10',
  iroquoia: 'fc-10',
  "mi'kma'ki": 'fc-8',
  mikmaki: 'fc-8',
  wolastokuk: 'fc-7',
  peskotomuhkatik: 'fc-5',
  "n'dakina": 'fc-6',
  ndakina: 'fc-6',
  anishinaabewaki: 'fc-11',
  'inuit nunangat': 'fc-0',
  'nishnawbe aski': 'treaty-9',
  'wendake ehen': 'wendake-ehen',
  'huronia': 'wendake-ehen',
  'old huronia': 'wendake-ehen',
};

const ALL_COUNTRIES = [...FIRST_COUNTRIES, NISHNAWBE_ASKI_COUNTRY, WENDAKE_EHEN_COUNTRY];

export function resolveWikiLinkTarget(rawTarget: string, explicitLabel?: string): ResolvedWikiLink {
  const [targetPart, sectionPart] = rawTarget.split('#');
  const trimmed = targetPart.trim();
  const label = (explicitLabel ?? trimmed).trim();
  const n = norm(trimmed);

  if (n === 'denendeh' || n === 'macro-denendeh') {
    return { kind: 'macro', macro: 'Denendeh', label };
  }
  if (n === 'wabanaki' || n === 'macro-wabanaki') {
    return { kind: 'macro', macro: 'Wabanaki', label };
  }

  // Direct country ID match (e.g. fc-77, treaty-9)
  const directCountry = ALL_COUNTRIES.find((c) => c.id.toLowerCase() === trimmed.toLowerCase());
  if (directCountry) {
    return { kind: 'country', id: directCountry.id, sectionId: sectionPart?.trim(), label };
  }

  // Alias match
  if (COUNTRY_ALIASES[n]) {
    return { kind: 'country', id: COUNTRY_ALIASES[n], sectionId: sectionPart?.trim(), label };
  }

  // Direct treaty tagId match (e.g. HT14, GP0010a)
  const directTreaty = ALL_TREATIES_ORDERED.find(
    (t) => t.tagId.toLowerCase() === trimmed.toLowerCase()
  );
  if (directTreaty) {
    return { kind: 'treaty', tagId: directTreaty.tagId, label };
  }

  // Match country displayName, nationName, or alternateName
  const matchedCountry = ALL_COUNTRIES.find(
    (c) =>
      norm(c.displayName) === n ||
      norm(c.nationName) === n ||
      (c.alternateName && norm(c.alternateName) === n) ||
      (c.nationInParens && norm(c.nationInParens) === n)
  );
  if (matchedCountry) {
    return { kind: 'country', id: matchedCountry.id, sectionId: sectionPart?.trim(), label };
  }

  // Match treaty shortName or title
  const matchedTreaty = ALL_TREATIES_ORDERED.find(
    (t) =>
      norm(t.shortName) === n ||
      norm(t.title) === n ||
      norm(t.title).startsWith(n + ' ')
  );
  if (matchedTreaty) {
    return { kind: 'treaty', tagId: matchedTreaty.tagId, label };
  }

  return { kind: 'unresolved', label };
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

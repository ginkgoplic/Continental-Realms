import { FIRST_COUNTRIES, NISHNAWBE_ASKI_COUNTRY, WENDAKE_EHEN_COUNTRY } from './countriesMetadata';
import { ALL_TREATIES_ORDERED, getTreatyArticleMeta } from './treatiesMetadata';
import { buildDenendehSeedDocument } from './denendehSeed';
import type { TreatyRecord } from '../components/EqualEarthAtlasMap';
import type {
  ArticleCitation,
  ArticleDocument,
  CountryRecord,
  NewsItem,
  SidebarNewsItem,
} from '../types';

export const DEFAULT_COUNTRY_SECTION_ORDER = [
  'treaties',
  'governance',
  'history',
  'culture',
  'geography',
];

export const DEFAULT_TREATY_SECTION_ORDER = [
  'history',
  'provisions',
  'significance',
  'geography',
];

function extractSourceLabel(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const host = new URL(url).hostname.replace(/^www\./i, '');
    return host;
  } catch {
    return undefined;
  }
}

export function migrateNewsItems(key: string, items: NewsItem[]): SidebarNewsItem[] {
  return items.map((item, idx) => ({
    id: `${key}-news-${idx + 1}`,
    date: item.date,
    source: extractSourceLabel(item.url),
    headline: item.headline,
    summary: item.summary,
    url: item.url,
  }));
}

export function buildCountrySeedDocument(country: CountryRecord): ArticleDocument {
  const now = new Date().toISOString();
  const treatyLinksMarkdown =
    country.treatyLinks.length > 0
      ? '\n\n' +
        country.treatyLinks
          .map(
            (tl) =>
              `- [${tl.url} ${tl.name}${tl.year ? ` (${tl.year})` : ''}]`
          )
          .join('\n')
      : '';

  const cultureParts: string[] = [];
  if (country.nameUsageNote) {
    cultureParts.push(country.nameUsageNote);
  }
  cultureParts.push(
    `**Language & Script:** ${country.languageFamily} — ${country.languagesSpoken.join(', ')}.${
      country.languageScript ? ` Script: ${country.languageScript}.` : ''
    } ${country.languageNote}`
  );
  if (country.communities.length > 0) {
    cultureParts.push(`**Communities:** ${country.communities.join(' · ')}.`);
  }

  return {
    key: `country-${country.id}`,
    kind: 'country',
    title: country.displayName,
    sections: [
      {
        id: 'intro',
        kind: 'intro',
        title: 'Intro',
        body: country.summary,
      },
      {
        id: 'treaties',
        kind: 'standard',
        title: 'Treaties & Title',
        body: `${country.treatyNote}${treatyLinksMarkdown}`,
      },
      {
        id: 'governance',
        kind: 'standard',
        title: 'Governance',
        body: country.governance,
      },
      {
        id: 'history',
        kind: 'standard',
        title: 'History',
        body: country.history,
      },
      {
        id: 'culture',
        kind: 'standard',
        title: 'Culture',
        body: cultureParts.join('\n\n'),
      },
      {
        id: 'geography',
        kind: 'standard',
        title: 'Geography',
        body: country.geography,
      },
    ],
    sectionOrder: [...DEFAULT_COUNTRY_SECTION_ORDER],
    citations: [],
    news: migrateNewsItems(`country-${country.id}`, country.news ?? []),
    updatedAt: now,
    versionNumber: 1,
  };
}

export function buildWabanakiSeedDocument(): ArticleDocument {
  const now = new Date().toISOString();
  return {
    key: 'macro-Wabanaki',
    kind: 'macro',
    title: 'Wabanaki',
    sections: [
      {
        id: 'intro',
        kind: 'intro',
        title: 'Intro',
        body: `Wabanaki (“Dawnland”) is the eastern coastal and riverine confederacy of [[fc-8|Mi’kma’ki]], [[fc-7|Wolastokuk]], [[fc-5|Peskotomuhkatik]], [[fc-6|N’dakina]] (Abenaki), and Panawahpskek (Penobscot) — sovereign countries united through diplomacy, trade, and kinship since the seventeenth century.`,
      },
      {
        id: 'treaties',
        kind: 'standard',
        title: 'Treaties & Title',
        body: `Between 1725 and 1779, Wabanaki nations entered into a series of [[GP0009b|Peace and Friendship Treaties]] with the British Crown. Unlike later numbered treaties in the west, these agreements did not cede land or sovereignty; they established mutual peace, trade, and coexistence, as affirmed by the Supreme Court of Canada in *R. v. Marshall* (1999).`,
      },
      {
        id: 'governance',
        kind: 'standard',
        title: 'Governance',
        body: `Each constituent country retains complete autonomy over its territory (for example, Mi’kma’ki’s eight districts under the *Santé Mawiómi*, or Grand Council), sending delegates to confederacy councils anchored by wampum diplomacy and consensus decision-making.`,
      },
      {
        id: 'history',
        kind: 'standard',
        title: 'History',
        body: `Formed formally in the late 1600s in response to regional conflict and expanding European empires, the Wabanaki Confederacy sustained diplomatic ties with the [[fc-10|Haudenosaunee]] and neighboring Algonquian nations. Formally dissolved in 1862 under colonial pressure, the Confederacy was revived in 1993 and continues to coordinate cross-border rights, language revitalization, and land stewardship.`,
      },
      {
        id: 'culture',
        kind: 'standard',
        title: 'Culture',
        body: `Linked by Eastern Algonquian languages (*Mi’kmawi’simk*, *Wolastoqey–Passamaquoddy*, *Abenaki*, *Penobscot*), wampum diplomatic belts, ash basketry, birchbark canoe craft, and seasonal coastal-riverine harvesting across Dawnland.`,
      },
      {
        id: 'geography',
        kind: 'standard',
        title: 'Geography',
        body: `Encompasses the Maritimes, the Gaspé Peninsula, southern Newfoundland (*Ktaqmkuk*), the St. Lawrence south shore, and northern New England — knit together by tidal bays, the Wolastoq (Saint John) River, salmon streams, and coastal canoe routes.`,
      },
    ],
    sectionOrder: [...DEFAULT_COUNTRY_SECTION_ORDER],
    citations: [],
    news: [],
    updatedAt: now,
    versionNumber: 1,
  };
}

export function buildTreatySeedDocument(
  treatyOrTagId: TreatyRecord | string
): ArticleDocument {
  const now = new Date().toISOString();
  const meta =
    typeof treatyOrTagId === 'string'
      ? getTreatyArticleMeta({
          id: treatyOrTagId,
          tagId: treatyOrTagId,
          shortName: treatyOrTagId,
          ename: treatyOrTagId,
          category: 'Indigenous Treaty',
          feature: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [] }, properties: {} } as TreatyRecord['feature'],
          pathD: '',
          labelPt: null,
          bboxArea: 0,
        })
      : getTreatyArticleMeta(treatyOrTagId);
  const citations: ArticleCitation[] = meta.sources.map((src, idx) => ({
    num: idx + 1,
    title: src.label,
    authorOrPublisher: extractSourceLabel(src.url),
    url: src.url,
    formatted: src.label,
    extraLinks: [{ text: src.label, url: src.url }],
  }));

  const citeTail = citations.length > 0 ? `{{cite:1}}` : '';

  return {
    key: `treaty-${meta.tagId}`,
    kind: 'treaty',
    title: meta.title,
    sections: [
      {
        id: 'intro',
        kind: 'intro',
        title: 'Intro',
        body: `${meta.summary}${citeTail}`,
      },
      {
        id: 'history',
        kind: 'standard',
        title: 'Historical Context',
        body: meta.history,
      },
      {
        id: 'provisions',
        kind: 'standard',
        title: 'Key Terms & Provisions',
        body: meta.provisions.map((item) => `- ${item}`).join('\n'),
      },
      {
        id: 'significance',
        kind: 'standard',
        title: 'Constitutional & Contemporary Significance',
        body: meta.significance,
      },
      {
        id: 'geography',
        kind: 'standard',
        title: 'Geography',
        body: `**Geographic Scope:** ${meta.region}\n\n**Indigenous Signatories & Nations:** ${meta.indigenousParties}\n\n**Crown Parties:** ${meta.crownParties}`,
      },
    ],
    sectionOrder: [...DEFAULT_TREATY_SECTION_ORDER],
    citations,
    news: [],
    updatedAt: now,
    versionNumber: 1,
  };
}

export function buildAllSeedDocuments(): ArticleDocument[] {
  const docs: ArticleDocument[] = [];
  for (const country of FIRST_COUNTRIES) {
    docs.push(buildCountrySeedDocument(country));
  }
  docs.push(buildCountrySeedDocument(NISHNAWBE_ASKI_COUNTRY));
  docs.push(buildCountrySeedDocument(WENDAKE_EHEN_COUNTRY));
  docs.push(buildWabanakiSeedDocument());
  docs.push(buildDenendehSeedDocument());
  for (const treatyMeta of ALL_TREATIES_ORDERED) {
    docs.push(buildTreatySeedDocument(treatyMeta.tagId));
  }
  return docs;
}

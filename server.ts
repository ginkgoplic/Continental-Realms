import 'dotenv/config';
import dns from 'node:dns';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

let genaiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Server Gemini API key is not configured.');
  }
  if (!genaiClient) {
    genaiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return genaiClient;
}

function isPrivateOrBlockedIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, '');
  if (net.isIPv4(clean)) {
    const parts = clean.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const low = ip.toLowerCase();
    if (
      low === '::' ||
      low === '::1' ||
      low.startsWith('fc') ||
      low.startsWith('fd') ||
      low.startsWith('fe80:')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

async function assertPublicHttpUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are supported.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Credentials inside URLs are not permitted.');
  }
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new Error('Non-standard URL ports are not permitted.');
  }
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Private hostnames are not permitted.');
  }
  if (net.isIP(host)) {
    if (isPrivateOrBlockedIp(host)) {
      throw new Error('Private or loopback IP addresses are not permitted.');
    }
    return parsed;
  }
  const records = await dns.promises.lookup(host, { all: true, verbatim: true });
  if (!records.length) {
    throw new Error('Unable to resolve target host.');
  }
  for (const rec of records) {
    if (isPrivateOrBlockedIp(rec.address)) {
      throw new Error('Target host resolves to a restricted network address.');
    }
  }
  return parsed;
}

async function safeFetchPublic(rawUrl: string, headers: Record<string, string>, maxBytes = 400_000): Promise<string> {
  let currentUrl = await assertPublicHttpUrl(rawUrl);
  for (let hop = 0; hop < 3; hop += 1) {
    const res = await fetch(currentUrl.toString(), {
      method: 'GET',
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(7500),
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error('Redirect missing target location.');
      currentUrl = await assertPublicHttpUrl(new URL(loc, currentUrl).toString());
      continue;
    }
    if (!res.ok) {
      throw new Error(`Target returned status ${res.status}.`);
    }
    const reader = res.body?.getReader();
    if (!reader) return await res.text();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          chunks.push(value.subarray(0, Math.max(0, maxBytes - (total - value.byteLength))));
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
    }
    return Buffer.concat(chunks).toString('utf8');
  }
  throw new Error('Too many redirects while fetching citation metadata.');
}

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMetaTag(html: string, names: string[]): string {
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re1 = new RegExp(
      `<meta[^>]+(?:name|property)=["']${escaped}["'][^>]*content=["']([^"']+)["']`,
      'i'
    );
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]*(?:name|property)=["']${escaped}["']`,
      'i'
    );
    const hit = html.match(re1)?.[1] ?? html.match(re2)?.[1];
    if (hit) return decodeBasicEntities(hit);
  }
  return '';
}

function normalizeDoi(raw: string): string | null {
  const trimmed = raw.trim();
  const doiUrlMatch = trimmed.match(/^https?:\/\/(?:dx\.)?doi\.org\/(10\.\d{4,9}\/\S+)$/i);
  if (doiUrlMatch) return doiUrlMatch[1];
  const bareMatch = trimmed.match(/^(?:doi:\s*)?(10\.\d{4,9}\/\S+)$/i);
  if (bareMatch) return bareMatch[1];
  return null;
}

function buildFormattedCitation(parts: {
  authorOrPublisher?: string;
  title: string;
  date?: string;
  doi?: string;
  url?: string;
}): string {
  const bits: string[] = [];
  if (parts.authorOrPublisher) bits.push(parts.authorOrPublisher.replace(/\.$/, ''));
  if (parts.title) bits.push(parts.title.replace(/\.$/, ''));
  if (parts.date) bits.push(`(${parts.date})`);
  if (parts.doi) bits.push(`DOI: ${parts.doi}`);
  return bits.join('. ') || parts.url || 'Source reference';
}

function extractGroundedSources(interaction: {
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      annotations?: Array<{ type?: string; url?: string; title?: string }>;
    }>;
  }>;
}): Array<{ url: string; title?: string }> {
  const map = new Map<string, { url: string; title?: string }>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !map.has(ann.url)) {
              map.set(ann.url, { url: ann.url, title: ann.title });
            }
          }
        }
      }
    }
  }
  return Array.from(map.values());
}

async function runGeminiGroundedInteraction(prompt: string): Promise<{
  text: string;
  sources: Array<{ url: string; title?: string }>;
}> {
  const ai = getAiClient();
  const modelsToTry = ['gemini-2.5-flash', 'gemini-4-hydrogen'];
  let lastError: unknown;
  for (const model of modelsToTry) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: prompt,
        tools: [{ type: 'google_search' }],
        store: false,
      });
      const text = interaction.output_text ?? '';
      const sources = extractGroundedSources(
        interaction as Parameters<typeof extractGroundedSources>[0]
      );
      return { text, sources };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gemini request failed.');
}

function parseJsonFromModelText<T>(raw: string): T | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced ?? trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/citations/autofill', async (req: Request, res: Response) => {
    try {
      const rawInput = typeof req.body?.input === 'string' ? req.body.input.trim() : '';
      if (!rawInput || rawInput.length > 1000) {
        res.status(400).json({ error: 'Please provide a valid URL or DOI.' });
        return;
      }

      const doi = normalizeDoi(rawInput);
      if (doi) {
        const crossrefUrl = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
        const body = await safeFetchPublic(
          crossrefUrl,
          {
            Accept: 'application/json',
            'User-Agent': 'FirstCountriesAtlas/1.0 (citation-autofill)',
          },
          350_000
        );
        const parsed = JSON.parse(body) as {
          message?: {
            title?: string[];
            author?: Array<{ given?: string; family?: string; name?: string }>;
            publisher?: string;
            'container-title'?: string[];
            published?: { 'date-parts'?: number[][] };
            created?: { 'date-parts'?: number[][] };
            URL?: string;
          };
        };
        const msg = parsed.message;
        if (!msg) {
          res.status(404).json({ error: 'No CrossRef metadata found for that DOI.' });
          return;
        }
        const title = decodeBasicEntities(msg.title?.[0] ?? doi);
        const firstAuthor = msg.author?.[0];
        const authorName = firstAuthor
          ? firstAuthor.name ??
            [firstAuthor.given, firstAuthor.family].filter(Boolean).join(' ').trim()
          : '';
        const container = msg['container-title']?.[0] ?? msg.publisher ?? '';
        const authorOrPublisher = [authorName, container].filter(Boolean).join(', ');
        const dateParts = msg.published?.['date-parts']?.[0] ?? msg.created?.['date-parts']?.[0];
        const date = dateParts ? dateParts.slice(0, 3).join('-') : '';
        const url = msg.URL || `https://doi.org/${doi}`;
        res.json({
          title,
          authorOrPublisher,
          date,
          url,
          doi,
          formatted: buildFormattedCitation({ authorOrPublisher, title, date, doi, url }),
        });
        return;
      }

      const targetUrl = await assertPublicHttpUrl(rawInput);
      const html = await safeFetchPublic(targetUrl.toString(), {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'Mozilla/5.0 (compatible; FirstCountriesAtlas/1.0)',
      });
      const rawTitle =
        extractMetaTag(html, ['citation_title', 'og:title', 'twitter:title', 'dc.title']) ||
        decodeBasicEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
      const author = extractMetaTag(html, ['citation_author', 'author', 'dc.creator']);
      const siteName = extractMetaTag(html, [
        'og:site_name',
        'citation_journal_title',
        'publisher',
        'dc.publisher',
      ]);
      const dateRaw = extractMetaTag(html, [
        'article:published_time',
        'citation_publication_date',
        'citation_date',
        'dc.date',
        'date',
      ]);
      const date = dateRaw ? dateRaw.slice(0, 10) : '';
      const hostnameLabel = targetUrl.hostname.replace(/^www\./i, '');
      const authorOrPublisher = [author, siteName || hostnameLabel].filter(Boolean).join(', ');
      const title = rawTitle || hostnameLabel;
      res.json({
        title,
        authorOrPublisher,
        date,
        url: targetUrl.toString(),
        doi: '',
        formatted: buildFormattedCitation({
          authorOrPublisher,
          title,
          date,
          url: targetUrl.toString(),
        }),
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to autofill citation metadata.',
      });
    }
  });

  app.post('/api/gemini/assist', async (req: Request, res: Response) => {
    try {
      const mode = typeof req.body?.mode === 'string' ? req.body.mode : 'draft';
      const articleTitle =
        typeof req.body?.articleTitle === 'string' ? req.body.articleTitle.slice(0, 200) : '';
      const articleKind =
        typeof req.body?.articleKind === 'string' ? req.body.articleKind.slice(0, 40) : 'country';
      const sectionTitle =
        typeof req.body?.sectionTitle === 'string' ? req.body.sectionTitle.slice(0, 120) : '';
      const currentText =
        typeof req.body?.currentText === 'string' ? req.body.currentText.slice(0, 12000) : '';
      const promptInput =
        typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 2000) : '';

      if (!promptInput) {
        res.status(400).json({ error: 'Please enter a prompt for the writing assistant.' });
        return;
      }

      if (mode === 'find-news') {
        const queryPrompt = `You are a research assistant for the "First Countries of Canada" encyclopedia atlas.
Search for 2 to 4 recent, reputable, real news stories or official announcements related to "${articleTitle}" (${articleKind}).
User request: ${promptInput}

Return ONLY valid JSON matching this schema:
{
  "summary": "Brief one-sentence summary of what you found",
  "news": [
    {
      "headline": "Exact article headline",
      "date": "YYYY-MM-DD or Month YYYY",
      "source": "Publisher name (e.g. CBC News, APTN News, IndigiNews)",
      "summary": "Concise 1-2 sentence editorial summary",
      "url": "https://...",
      "imageUrl": "Optional direct image URL if clearly verifiable, otherwise empty string",
      "videoUrl": "Optional YouTube or video URL if applicable, otherwise empty string"
    }
  ]
}`;
        const { text, sources } = await runGeminiGroundedInteraction(queryPrompt);
        const parsed = parseJsonFromModelText<{
          summary?: string;
          news?: Array<{
            headline?: string;
            date?: string;
            source?: string;
            summary?: string;
            url?: string;
            imageUrl?: string;
            videoUrl?: string;
          }>;
        }>(text);
        res.json({
          mode,
          summary: parsed?.summary ?? 'Found recent stories.',
          news: Array.isArray(parsed?.news) ? parsed.news : [],
          groundedSources: sources,
          rawText: text,
        });
        return;
      }

      if (mode === 'cite') {
        const citePrompt = `You are an archival citation assistant for the "First Countries of Canada" encyclopedia.
Verify and format an accurate citation using Google Search grounding for:
Article: "${articleTitle}"
User citation request: ${promptInput}

Return ONLY valid JSON:
{
  "summary": "One sentence confirming what source was verified",
  "citation": {
    "title": "Source title",
    "authorOrPublisher": "Author and/or Publisher",
    "date": "Year or YYYY-MM-DD",
    "url": "https://...",
    "doi": "",
    "formatted": "Author/Publisher. Title (Date)."
  }
}`;
        const { text, sources } = await runGeminiGroundedInteraction(citePrompt);
        const parsed = parseJsonFromModelText<{
          summary?: string;
          citation?: {
            title?: string;
            authorOrPublisher?: string;
            date?: string;
            url?: string;
            doi?: string;
            formatted?: string;
          };
        }>(text);
        res.json({
          mode,
          summary: parsed?.summary ?? 'Formatted grounded citation.',
          citation: parsed?.citation ?? null,
          groundedSources: sources,
          rawText: text,
        });
        return;
      }

      const draftPrompt = `You are an encyclopedic editor for the "First Countries of Canada" atlas.
Context:
- Article: "${articleTitle}" (${articleKind})
- Target section: "${sectionTitle || 'General'}"
- Existing section text:
"""
${currentText || '(empty)'}
"""

User instruction: ${promptInput}

Formatting rules you MUST follow:
- Write in clear, authoritative, respectful encyclopedic prose.
- Use standard Markdown ('##' subheadings, '**bold**', '*italic*', '- ' lists).
- For internal links to other Indigenous nations or treaties in the atlas, use Wikipedia syntax like '[[Denendeh]]', '[[Wabanaki]]', '[[Treaty 8]]', or '[[Treaty 8|Treaty Eight]]'.
- For external links, use '[https://url link text]'.
- Keep existing '{{cite:N}}' tokens intact unless asked to edit them, or propose 'citationsToAdd' for new facts grounded by Google Search.

Return ONLY valid JSON:
{
  "summary": "Brief description of the revision or draft",
  "draftMarkdown": "The complete revised or drafted markdown text for this section",
  "citationsToAdd": [
    {
      "title": "Source title",
      "authorOrPublisher": "Publisher or Author",
      "date": "YYYY or YYYY-MM-DD",
      "url": "https://..."
    }
  ]
}`;
      const { text, sources } = await runGeminiGroundedInteraction(draftPrompt);
      const parsed = parseJsonFromModelText<{
        summary?: string;
        draftMarkdown?: string;
        citationsToAdd?: Array<{
          title?: string;
          authorOrPublisher?: string;
          date?: string;
          url?: string;
        }>;
      }>(text);

      res.json({
        mode,
        summary: parsed?.summary ?? 'Generated draft.',
        draftMarkdown: parsed?.draftMarkdown ?? text,
        citationsToAdd: Array.isArray(parsed?.citationsToAdd) ? parsed.citationsToAdd : [],
        groundedSources: sources,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gemini assistant encountered an error.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

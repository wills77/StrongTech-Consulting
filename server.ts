import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Shared Gemini client initialized exclusively server-side
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// ---- Safe GitHub Enrichment Helpers ----
const GITHUB_CACHE_TTL_MS = 5 * 60 * 1000;
const githubCache = new Map<string, { timestamp: number; payload: unknown }>();

function sanitizeHttpUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    // Ignore local/private/placeholder hosts
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.includes('example.com') ||
      host.includes('your-domain') ||
      host.includes('github.com') ||
      host.includes('shields.io') ||
      host.includes('img.shields.io')
    ) {
      return '';
    }
    return parsed.toString().slice(0, 300);
  } catch {
    return '';
  }
}

function isLikelyDeploymentUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase();
    const deploySuffixes = [
      '.vercel.app',
      '.netlify.app',
      '.github.io',
      '.pages.dev',
      '.run.app',
      '.onrender.com',
      '.railway.app',
      '.web.app',
      '.firebaseapp.com',
      '.streamlit.app',
      '.hf.space',
      '.fly.dev',
      '.herokuapp.com',
    ];
    return deploySuffixes.some((s) => host.endsWith(s));
  } catch {
    return false;
  }
}

function extractDemoUrlFromReadme(markdown: string): string {
  if (!markdown) return '';

  // Priority 1: Markdown links labeled Demo / Live / Production / App / Site / Preview
  const mdLinkRegex = /\[([^\]]{1,60})\]\((https?:\/\/[^\s)]+)\)/gi;
  let match: RegExpExecArray | null;
  const candidates: string[] = [];
  while ((match = mdLinkRegex.exec(markdown)) !== null) {
    const label = match[1].toLowerCase();
    const clean = sanitizeHttpUrl(match[2]);
    if (!clean) continue;
    if (
      label.includes('demo') ||
      label.includes('démo') ||
      label.includes('live') ||
      label.includes('production') ||
      label.includes('site') ||
      label.includes('app') ||
      label.includes('preview') ||
      label.includes('en ligne') ||
      label.includes('accéder')
    ) {
      return clean;
    }
    if (isLikelyDeploymentUrl(clean)) {
      candidates.push(clean);
    }
  }

  // Priority 2: Plain deployment URLs anywhere in README
  const plainUrlRegex = /https?:\/\/[^\s)>\]"'`]+/gi;
  while ((match = plainUrlRegex.exec(markdown)) !== null) {
    const clean = sanitizeHttpUrl(match[0]);
    if (clean && isLikelyDeploymentUrl(clean)) {
      candidates.push(clean);
    }
  }

  return candidates[0] || '';
}

function extractCleanReadmeExcerpt(markdown: string): string {
  if (!markdown) return '';
  // Remove code blocks, HTML comments, images, and badges
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)/g, ' ')
    .replace(/<[^>]+>/g, ' ');

  const lines = cleaned
    .split(/\r?\n/)
    .map((line) => line.replace(/^#+\s*/, '').replace(/^>\s*/, '').trim())
    .filter((line) => line.length >= 24 && !line.startsWith('|') && !/^[-*_=]{3,}$/.test(line));

  const joined = lines
    .slice(0, 6)
    .join('\n\n')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
    .trim();

  return joined.slice(0, 2200);
}

function detectCategory(
  name: string,
  description: string,
  topics: string[],
  languages: string[],
): {
  category:
    | 'Data Analytics & BI'
    | 'Artificial Intelligence'
    | 'Web Development'
    | 'SaaS Applications'
    | 'Business Automation'
    | 'Digital Solutions';
  visualKey: string;
} {
  const haystack = `${name} ${description} ${topics.join(' ')} ${languages.join(' ')}`.toLowerCase();
  if (
    /\b(ai|ia|llm|gemini|openai|gpt|nlp|rag|ml|machine-learning|deep-learning|chatbot|neural|langchain|tensorflow|pytorch|sklearn|scikit)\b/.test(
      haystack,
    )
  ) {
    return { category: 'Artificial Intelligence', visualKey: 'aiSolutions' };
  }
  if (
    /\b(data|analytics|bi|powerbi|power-bi|dashboard|tableau|sql|postgres|etl|pandas|numpy|jupyter|notebook|kpi|reporting|forecast|csv)\b/.test(
      haystack,
    )
  ) {
    return { category: 'Data Analytics & BI', visualKey: 'dataAnalytics' };
  }
  if (
    /\b(auto|automation|automatisation|workflow|n8n|make|zapier|bot|scraper|scraping|cron|pipeline|webhook|invoice|factur)\b/.test(
      haystack,
    )
  ) {
    return { category: 'Business Automation', visualKey: 'automation' };
  }
  if (/\b(saas|crm|erp|stock|inventory|hr|rh|billing|platform|portal|admin|management|gestion)\b/.test(haystack)) {
    return { category: 'SaaS Applications', visualKey: 'portfolioSaas' };
  }
  if (
    /\b(html|css|javascript|typescript|react|next|nextjs|vue|angular|vite|tailwind|web|portfolio|landing|website|frontend|fullstack)\b/.test(
      haystack,
    )
  ) {
    return { category: 'Web Development', visualKey: 'portfolioSaas' };
  }
  return { category: 'Digital Solutions', visualKey: 'blogStrategy' };
}

function buildGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'StrongTechConsulting-Web',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Health endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN),
    emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.NOTIFICATION_EMAIL),
  });
});

// AI Business Consultant — Gemini Interactions API (gemini-helium)
app.post('/api/ai-consultant', async (req: Request, res: Response) => {
  try {
    const rawProblem = typeof req.body?.problem === 'string' ? req.body.problem.trim() : '';
    const sector = typeof req.body?.sector === 'string' ? req.body.sector.trim().slice(0, 120) : '';
    const companySize = typeof req.body?.companySize === 'string' ? req.body.companySize.trim().slice(0, 80) : '';

    if (rawProblem.length < 10 || rawProblem.length > 2000) {
      res.status(400).json({
        error: 'Veuillez décrire votre problématique en quelques mots (entre 10 et 2 000 caractères).',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "L'assistant IA n'est pas encore configuré. Veuillez vérifier la clé GEMINI_API_KEY dans le panneau Settings > Secrets.",
      });
      return;
    }

    const systemInstruction = `Tu es l'AI Business Consultant senior de StrongTechConsulting, un cabinet de conseil technologique spécialisé en :
1. Data Analytics & Business Intelligence (slug: data-analytics)
2. Artificial Intelligence & AI Solutions (slug: ai-solutions)
3. Digital Transformation (slug: digital-transformation)
4. Automation & Workflow (slug: automation)
5. Web & Software Development (slug: web-software)
6. IT Consulting & Cybersecurity (slug: it-cybersecurity)

Règles strictes :
- Réponds exclusivement en français, avec un ton exécutif, clair, structuré et concret inspiré des grands cabinets internationaux.
- Comprends la problématique métier de l'utilisateur et identifie le domaine principal le plus pertinent.
- Propose une approche technologique réaliste, étape par étape (3 à 5 étapes).
- Présente les bénéfices opérationnels attendus de manière prudente et honnête.
- INTERDICTION ABSOLUE de promettre des résultats financiers garantis, des pourcentages de ROI inventés ou des capacités techniques fictives.
- Identifie les informations complémentaires que le cabinet devra recueillir lors de l'atelier de cadrage (3 à 5 questions concrètes).
- Recommande exactement l'un des 6 services StrongTechConsulting ci-dessus avec son slug exact.
- Reste concis et directement exploitable pour un dirigeant de PME, startup ou entreprise.`;

    const userPrompt = [
      `Problématique exprimée : ${rawProblem}`,
      sector ? `Secteur d'activité : ${sector}` : '',
      companySize ? `Taille de l'organisation : ${companySize}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: 'Reformulation synthétique de la problématique métier (2 phrases max).',
            },
            domain: {
              type: 'string',
              enum: [
                'Data Analytics',
                'Intelligence artificielle',
                'Automatisation',
                'Transformation digitale',
                'Développement web',
                'Consulting informatique',
              ],
            },
            recommendedServiceSlug: {
              type: 'string',
              enum: [
                'data-analytics',
                'ai-solutions',
                'digital-transformation',
                'automation',
                'web-software',
                'it-cybersecurity',
              ],
            },
            recommendedServiceTitle: {
              type: 'string',
              description: 'Nom officiel du service StrongTechConsulting recommandé.',
            },
            approach: {
              type: 'array',
              items: { type: 'string' },
              description: '3 à 5 étapes concrètes de l’approche technologique recommandée.',
            },
            suggestedTools: {
              type: 'array',
              items: { type: 'string' },
              description: 'Technologies ou outils pertinents (ex: Power BI, SQL, n8n, Python, API REST).',
            },
            expectedBenefits: {
              type: 'array',
              items: { type: 'string' },
              description: '3 à 4 bénéfices opérationnels attendus, formulés prudemment sans promesse financière garantie.',
            },
            informationNeeded: {
              type: 'array',
              items: { type: 'string' },
              description: '3 à 5 informations complémentaires à clarifier en phase de Discovery.',
            },
            nextStep: {
              type: 'string',
              description: 'Action concrète recommandée pour démarrer l’accompagnement.',
            },
          },
          required: [
            'summary',
            'domain',
            'recommendedServiceSlug',
            'recommendedServiceTitle',
            'approach',
            'suggestedTools',
            'expectedBenefits',
            'informationNeeded',
            'nextStep',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "L'assistant n'a pas retourné d'analyse exploitable. Veuillez réessayer." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({ analysis: parsed });
  } catch (error: unknown) {
    console.error('AI Business Consultant error:', error);
    const message = error instanceof Error ? error.message : 'Erreur interne du service IA.';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      res.status(403).json({
        error: 'La clé Gemini API semble invalide ou non autorisée. Vérifiez Settings > Secrets.',
      });
      return;
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({
        error: 'Quota Gemini momentanément atteint. Veuillez réessayer dans quelques instants.',
      });
      return;
    }
    res.status(500).json({
      error: "Impossible de générer l'analyse pour le moment. Veuillez réessayer.",
    });
  }
});

// Official GitHub Public Repositories Integration (with README + Languages enrichment)
app.get('/api/github/repos', async (req: Request, res: Response) => {
  try {
    const rawUsername = typeof req.query.username === 'string' ? req.query.username.trim() : 'wills77';
    const username = rawUsername || 'wills77';
    const forceRefresh = req.query.refresh === 'true';
    const onlyLive = req.query.onlyLive !== 'false';
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), 50) : 8;

    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(username)) {
      res.status(400).json({ error: 'Nom d’utilisateur GitHub invalide.' });
      return;
    }

    const cacheKey = `${username.toLowerCase()}:live=${onlyLive}:limit=${limit}`;
    const cached = githubCache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.timestamp < GITHUB_CACHE_TTL_MS) {
      res.json(cached.payload);
      return;
    }

    const headers = buildGithubHeaders();
    const listUrl = `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&type=owner`;
    const listRes = await fetch(listUrl, { headers });

    const remainingHeader = listRes.headers.get('x-ratelimit-remaining');
    let rateLimitRemaining: number | null =
      remainingHeader !== null ? Number(remainingHeader) : null;

    if (!listRes.ok) {
      if (listRes.status === 404) {
        res.status(404).json({
          error: `Compte GitHub « ${username} » introuvable.`,
          repos: [],
        });
        return;
      }
      if (listRes.status === 403 || listRes.status === 429) {
        if (cached) {
          res.json({
            ...(cached.payload as Record<string, unknown>),
            staleFromCache: true,
            warning: 'Limite temporaire de requêtes GitHub atteinte. Affichage des données en cache.',
          });
          return;
        }
        res.status(429).json({
          error:
            "Limite de requêtes de l'API GitHub atteinte. Ajoutez un GITHUB_TOKEN dans Settings > Secrets ou réessayez plus tard.",
          repos: [],
        });
        return;
      }
      res.status(listRes.status).json({
        error: 'Impossible de charger les dépôts GitHub publics pour le moment.',
        repos: [],
      });
      return;
    }

    const rawRepos = (await listRes.json()) as Array<{
      id: number;
      name: string;
      full_name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      archived: boolean;
      fork: boolean;
      private: boolean;
      created_at: string;
      updated_at: string;
      topics?: string[];
    }>;

    // Sort newest updated first, exclude forks and private repos
    const publicOwnerRepos = rawRepos
      .filter((r) => !r.fork && !r.private)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

    // Select candidate repos: when onlyLive=true, prioritize non-archived repos with a valid homepage URL
    const selectedBaseRepos = onlyLive
      ? publicOwnerRepos.filter((r) => !r.archived && Boolean(sanitizeHttpUrl(r.homepage))).slice(0, limit)
      : publicOwnerRepos.slice(0, limit);

    // If fewer than `limit` repos had a homepage URL and rate limit permits, inspect READMEs of other recent repos
    const readmeCacheById = new Map<number, { excerpt: string; demoUrl: string }>();
    if (onlyLive && selectedBaseRepos.length < limit) {
      const alreadyIds = new Set(selectedBaseRepos.map((r) => r.id));
      const candidatesWithoutHomepage = publicOwnerRepos
        .filter((r) => !r.archived && !alreadyIds.has(r.id))
        .slice(0, 8);

      for (const candidate of candidatesWithoutHomepage) {
        if (selectedBaseRepos.length >= limit) break;
        if (rateLimitRemaining !== null && rateLimitRemaining <= 8) break;
        try {
          const readmeRes = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(candidate.name)}/readme`,
            { headers },
          );
          const rr = readmeRes.headers.get('x-ratelimit-remaining');
          if (rr !== null && Number.isFinite(Number(rr))) {
            rateLimitRemaining = Math.min(rateLimitRemaining ?? Infinity, Number(rr));
          }
          if (readmeRes.ok) {
            const readmeJson = (await readmeRes.json()) as { content?: string; encoding?: string };
            if (readmeJson.content && readmeJson.encoding === 'base64') {
              const decoded = Buffer.from(readmeJson.content.replace(/\n/g, ''), 'base64').toString('utf8');
              const excerpt = extractCleanReadmeExcerpt(decoded);
              const demoUrl = extractDemoUrlFromReadme(decoded);
              readmeCacheById.set(candidate.id, { excerpt, demoUrl });
              if (demoUrl) {
                selectedBaseRepos.push(candidate);
              }
            }
          }
        } catch {
          // Skip candidate if README fetch fails
        }
      }
    }

    // Re-sort final selected repos by updated_at descending and enforce strict limit
    const finalRepos = selectedBaseRepos
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, limit);

    // Enrich selected repos with real languages + README excerpts when rate limit allows
    let enrichmentTruncated = false;
    const MAX_ENRICH = process.env.GITHUB_TOKEN ? 30 : 12;

    const enrichedRepos = await Promise.all(
      finalRepos.map(async (repo, idx) => {
        const cleanTopics = Array.isArray(repo.topics)
          ? repo.topics.filter((t) => typeof t === 'string').slice(0, 12)
          : [];
        const cleanHomepage = sanitizeHttpUrl(repo.homepage);
        let languages: string[] = repo.language ? [repo.language] : [];
        const cachedReadme = readmeCacheById.get(repo.id);
        let readmeExcerpt = cachedReadme?.excerpt || '';
        let readmeDemoUrl = cachedReadme?.demoUrl || '';

        const canEnrich =
          idx < MAX_ENRICH && (rateLimitRemaining === null || rateLimitRemaining > 4);

        if (canEnrich) {
          try {
            const langPromise = fetch(
              `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}/languages`,
              { headers },
            );
            const readmePromise = cachedReadme
              ? Promise.resolve(null)
              : fetch(
                  `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}/readme`,
                  { headers },
                );

            const [langRes, readmeRes] = await Promise.all([langPromise, readmePromise]);

            const lr = langRes.headers.get('x-ratelimit-remaining');
            const rr = readmeRes ? readmeRes.headers.get('x-ratelimit-remaining') : null;
            const minRem = [lr, rr]
              .filter((v): v is string => v !== null)
              .map(Number)
              .reduce((a, b) => Math.min(a, b), rateLimitRemaining ?? Infinity);
            if (Number.isFinite(minRem)) {
              rateLimitRemaining = minRem;
            }

            if (langRes.ok) {
              const langJson = (await langRes.json()) as Record<string, number>;
              const sorted = Object.entries(langJson)
                .sort((a, b) => b[1] - a[1])
                .map(([lang]) => lang)
                .slice(0, 10);
              if (sorted.length > 0) {
                languages = sorted;
              }
            }

            if (readmeRes && readmeRes.ok) {
              const readmeJson = (await readmeRes.json()) as {
                content?: string;
                encoding?: string;
              };
              if (readmeJson.content && readmeJson.encoding === 'base64') {
                const decoded = Buffer.from(readmeJson.content.replace(/\n/g, ''), 'base64').toString(
                  'utf8',
                );
                readmeExcerpt = extractCleanReadmeExcerpt(decoded);
                readmeDemoUrl = extractDemoUrlFromReadme(decoded);
              }
            }
          } catch {
            // Silently preserve base metadata if a single repo enrichment fails
          }
        } else if (idx >= MAX_ENRICH) {
          enrichmentTruncated = true;
        }

        const technologies = Array.from(new Set([...languages, ...cleanTopics])).slice(0, 14);
        const detectedDemoUrl = cleanHomepage || readmeDemoUrl || '';
        const baseDescription = (repo.description || '').trim();
        const { category, visualKey } = detectCategory(
          repo.name,
          `${baseDescription} ${readmeExcerpt.slice(0, 300)}`,
          cleanTopics,
          languages,
        );

        // STRICT RULE: Never automatically mark a GitHub repo as "En production" without admin confirmation
        const suggestedStatus = repo.archived ? 'Archivé' : 'En développement';

        return {
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description: baseDescription || (readmeExcerpt ? readmeExcerpt.split('\n')[0].slice(0, 260) : ''),
          readmeExcerpt,
          url: repo.html_url,
          homepageUrl: cleanHomepage,
          detectedDemoUrl,
          language: languages[0] || repo.language || '',
          languages,
          topics: cleanTopics,
          technologies,
          suggestedCategory: category,
          suggestedStatus,
          suggestedVisualKey: visualKey,
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          archived: Boolean(repo.archived),
          createdAt: repo.created_at,
          updatedAt: repo.updated_at,
        };
      }),
    );

    const payload = {
      configured: true,
      username,
      fetchedAt: new Date().toISOString(),
      totalPublicRepos: publicOwnerRepos.length,
      onlyLive,
      limit,
      rateLimitRemaining,
      enrichmentTruncated,
      repos: enrichedRepos,
    };

    githubCache.set(cacheKey, { timestamp: Date.now(), payload });
    res.json(payload);
  } catch (error) {
    console.error('GitHub API proxy error:', error);
    res.status(502).json({
      error: 'Erreur lors de la récupération des dépôts GitHub.',
      repos: [],
    });
  }
});

// Single GitHub Repo Details Endpoint
app.get('/api/github/repo/:owner/:repo', async (req: Request, res: Response) => {
  try {
    const owner = (req.params.owner || '').trim();
    const repo = (req.params.repo || '').trim();
    if (
      !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(owner) ||
      !/^[a-zA-Z0-9._-]{1,100}$/.test(repo)
    ) {
      res.status(400).json({ error: 'Identifiant de dépôt invalide.' });
      return;
    }

    const headers = buildGithubHeaders();
    const [repoRes, langRes, readmeRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
        headers,
      }),
      fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
        { headers },
      ),
      fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
        { headers },
      ),
    ]);

    if (!repoRes.ok) {
      res.status(repoRes.status).json({ error: 'Dépôt introuvable ou inaccessible.' });
      return;
    }

    const repoData = (await repoRes.json()) as {
      id: number;
      name: string;
      full_name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      archived: boolean;
      created_at: string;
      updated_at: string;
      topics?: string[];
    };

    let languages: string[] = repoData.language ? [repoData.language] : [];
    if (langRes.ok) {
      const langJson = (await langRes.json()) as Record<string, number>;
      const sorted = Object.entries(langJson)
        .sort((a, b) => b[1] - a[1])
        .map(([l]) => l)
        .slice(0, 12);
      if (sorted.length > 0) languages = sorted;
    }

    let readmeExcerpt = '';
    let readmeDemoUrl = '';
    if (readmeRes.ok) {
      const readmeJson = (await readmeRes.json()) as { content?: string; encoding?: string };
      if (readmeJson.content && readmeJson.encoding === 'base64') {
        const decoded = Buffer.from(readmeJson.content.replace(/\n/g, ''), 'base64').toString('utf8');
        readmeExcerpt = extractCleanReadmeExcerpt(decoded);
        readmeDemoUrl = extractDemoUrlFromReadme(decoded);
      }
    }

    const homepageUrl = sanitizeHttpUrl(repoData.homepage);
    res.json({
      id: repoData.id,
      name: repoData.name,
      fullName: repoData.full_name,
      description: repoData.description || '',
      readmeExcerpt,
      url: repoData.html_url,
      homepageUrl,
      detectedDemoUrl: homepageUrl || readmeDemoUrl || '',
      languages,
      topics: Array.isArray(repoData.topics) ? repoData.topics.slice(0, 12) : [],
      stars: repoData.stargazers_count || 0,
      forks: repoData.forks_count || 0,
      archived: Boolean(repoData.archived),
      createdAt: repoData.created_at,
      updatedAt: repoData.updated_at,
    });
  } catch (error) {
    console.error('GitHub single repo error:', error);
    res.status(502).json({ error: 'Erreur lors de la récupération des détails du dépôt.' });
  }
});

// Optional server-side notification webhook when a new lead is submitted
app.post('/api/notifications/lead', async (req: Request, res: Response) => {
  try {
    const resendKey = process.env.RESEND_API_KEY;
    const targetEmail = process.env.NOTIFICATION_EMAIL;
    const fromEmail = process.env.NOTIFICATION_FROM_EMAIL || 'notifications@strongtechconsulting.org';

    const type = req.body?.type === 'contact' ? 'contact' : 'consulting';
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
    const company = typeof req.body?.company === 'string' ? req.body.company.trim().slice(0, 140) : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 160) : '';
    const domain = typeof req.body?.domain === 'string' ? req.body.domain.trim().slice(0, 120) : '';

    if (!resendKey || !targetEmail) {
      res.json({ configured: false, sent: false });
      return;
    }

    const subject =
      type === 'consulting'
        ? `Nouvelle demande de consulting — ${company || fullName}`
        : `Nouveau message de contact — ${fullName}`;

    const textLines = [
      subject,
      `Nom : ${fullName}`,
      company ? `Entreprise : ${company}` : '',
      `Email : ${email}`,
      domain ? `Domaine : ${domain}` : '',
      'Consultez votre espace administrateur StrongTechConsulting pour traiter cette demande.',
    ].filter(Boolean);

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [targetEmail],
        subject,
        text: textLines.join('\n'),
      }),
    });

    res.json({ configured: true, sent: response.ok });
  } catch (error) {
    console.error('Lead notification error:', error);
    res.json({ configured: Boolean(process.env.RESEND_API_KEY), sent: false });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StrongTechConsulting server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

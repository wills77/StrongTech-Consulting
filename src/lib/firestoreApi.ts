import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  DEFAULT_ARTICLES,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOLUTIONS,
} from '../data/catalog';
import type {
  ArticleItem,
  ConsultingRequestItem,
  ContactMessageItem,
  ContactStatus,
  ProjectItem,
  RequestStatus,
  ServiceItem,
  SiteSettings,
  SolutionItem,
} from '../types';

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const slugify = (val: string) =>
  val
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

// ---- Public Reads (strictly bounded and rule-aligned) ----

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS;
    }
    const data = snap.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
    };
  } catch (error) {
    console.warn('Using default site settings:', error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function fetchPublicServices(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), where('order', '>=', 0), orderBy('order', 'asc'), limit(20));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SERVICES;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
  } catch (error) {
    console.warn('Fallback to default services:', error);
    return DEFAULT_SERVICES;
  }
}

export async function fetchPublicSolutions(): Promise<SolutionItem[]> {
  try {
    const q = query(collection(db, 'solutions'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SOLUTIONS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SolutionItem, 'id'>) }));
  } catch (error) {
    console.warn('Fallback to default solutions:', error);
    return DEFAULT_SOLUTIONS;
  }
}

export async function fetchPublicProjects(): Promise<ProjectItem[]> {
  try {
    const q = query(collection(db, 'projects'), where('published', '==', true), limit(40));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_PROJECTS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }));
  } catch (error) {
    console.warn('Fallback to default projects:', error);
    return DEFAULT_PROJECTS;
  }
}

export async function fetchPublicArticles(): Promise<ArticleItem[]> {
  try {
    const q = query(collection(db, 'articles'), where('status', '==', 'published'), limit(40));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_ARTICLES;
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }))
      .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
  } catch (error) {
    console.warn('Fallback to default articles:', error);
    return DEFAULT_ARTICLES;
  }
}

// ---- Public Lead & Contact Submissions ----

export async function submitConsultingRequest(
  payload: Omit<ConsultingRequestItem, 'id' | 'status' | 'internalNotes' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = makeId('req');
  const path = `consultingRequests/${id}`;
  const cleanData = {
    fullName: payload.fullName.trim().slice(0, 120),
    company: payload.company.trim().slice(0, 140),
    email: payload.email.trim().slice(0, 160),
    phone: payload.phone.trim().slice(0, 40),
    sector: payload.sector.trim().slice(0, 120),
    domain: payload.domain,
    description: payload.description.trim().slice(0, 3000),
    budget: payload.budget.trim().slice(0, 80),
    timeline: payload.timeline.trim().slice(0, 80),
    source: (payload.source || 'Formulaire site').trim().slice(0, 60),
    status: 'Nouvelle demande' as RequestStatus,
    internalNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'consultingRequests', id), cleanData);
    // Optional non-blocking email notification
    fetch('/api/notifications/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'consulting',
        fullName: cleanData.fullName,
        company: cleanData.company,
        email: cleanData.email,
        domain: cleanData.domain,
      }),
    }).catch(() => {});
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(
  payload: Omit<ContactMessageItem, 'id' | 'status' | 'createdAt'>,
): Promise<string> {
  const id = makeId('msg');
  const path = `contactMessages/${id}`;
  const cleanData = {
    fullName: payload.fullName.trim().slice(0, 120),
    email: payload.email.trim().slice(0, 160),
    phone: (payload.phone || '').trim().slice(0, 40),
    subject: payload.subject.trim().slice(0, 160),
    message: payload.message.trim().slice(0, 2500),
    status: 'Nouveau' as ContactStatus,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'contactMessages', id), cleanData);
    fetch('/api/notifications/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'contact',
        fullName: cleanData.fullName,
        email: cleanData.email,
      }),
    }).catch(() => {});
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---- Admin Reads & Mutations (require verified admin session) ----

export async function adminFetchAllData() {
  try {
    const [reqSnap, msgSnap, projSnap, svcSnap, solSnap, artSnap] = await Promise.all([
      getDocs(query(collection(db, 'consultingRequests'), limit(150))),
      getDocs(query(collection(db, 'contactMessages'), limit(150))),
      getDocs(query(collection(db, 'projects'), limit(100))),
      getDocs(query(collection(db, 'services'), limit(50))),
      getDocs(query(collection(db, 'solutions'), limit(50))),
      getDocs(query(collection(db, 'articles'), limit(100))),
    ]);

    return {
      requests: reqSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ConsultingRequestItem, 'id'>) }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)),
      messages: msgSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessageItem, 'id'>) }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)),
      projects: projSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) })),
      services: svcSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
        .sort((a, b) => a.order - b.order),
      solutions: solSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SolutionItem, 'id'>) })),
      articles: artSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }))
        .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || '')),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
  }
}

export async function adminSeedDefaultCatalog(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const svc of DEFAULT_SERVICES) {
      batch.set(doc(db, 'services', svc.id), {
        slug: svc.slug,
        order: svc.order,
        title: svc.title,
        shortTitle: svc.shortTitle,
        category: svc.category,
        summary: svc.summary,
        description: svc.description,
        prestations: svc.prestations,
        technologies: svc.technologies,
        outcomes: svc.outcomes || [],
        imageKey: svc.imageKey || '',
        updatedAt: serverTimestamp(),
      });
    }
    for (const sol of DEFAULT_SOLUTIONS) {
      batch.set(doc(db, 'solutions', sol.id), {
        name: sol.name,
        category: sol.category,
        description: sol.description,
        problemSolved: sol.problemSolved,
        features: sol.features,
        technologies: sol.technologies,
        visualKey: sol.visualKey || '',
        published: sol.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const proj of DEFAULT_PROJECTS) {
      batch.set(doc(db, 'projects', proj.id), {
        title: proj.title,
        domain: proj.domain,
        sector: proj.sector || '',
        description: proj.description,
        objectives: proj.objectives,
        features: proj.features,
        technologies: proj.technologies,
        results: proj.results || '',
        visualKey: proj.visualKey || '',
        isDemo: proj.isDemo,
        published: proj.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const art of DEFAULT_ARTICLES) {
      batch.set(doc(db, 'articles', art.id), {
        slug: art.slug,
        title: art.title,
        excerpt: art.excerpt,
        content: art.content,
        category: art.category,
        author: art.author,
        readTime: art.readTime || '5 min de lecture',
        visualKey: art.visualKey || '',
        status: art.status,
        publishedDate: art.publishedDate,
        seoTitle: art.seoTitle || art.title,
        seoDescription: art.seoDescription || art.excerpt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'settings', 'site'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-catalog');
  }
}

export async function adminUpdateRequest(
  id: string,
  fullItem: ConsultingRequestItem,
  updates: { status: RequestStatus; internalNotes: string },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'consultingRequests', id), {
      status: updates.status,
      internalNotes: updates.internalNotes.slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
    void fullItem;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `consultingRequests/${id}`);
  }
}

export async function adminDeleteRequest(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'consultingRequests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `consultingRequests/${id}`);
  }
}

export async function adminUpdateMessageStatus(id: string, status: ContactStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export async function adminSaveProject(item: Omit<ProjectItem, 'id'>, existingId?: string): Promise<string> {
  const id = existingId || makeId('proj');
  const payload = {
    title: item.title.trim().slice(0, 160),
    domain: item.domain,
    sector: (item.sector || '').trim().slice(0, 100),
    description: (item.description || '').trim().slice(0, 1200),
    objectives: (item.objectives || '').trim().slice(0, 1200),
    readmeExcerpt: (item.readmeExcerpt || '').trim().slice(0, 2500),
    features: (item.features || []).filter(Boolean).slice(0, 15),
    technologies: (item.technologies || []).filter(Boolean).slice(0, 15),
    languages: (item.languages || []).filter(Boolean).slice(0, 15),
    topics: (item.topics || []).filter(Boolean).slice(0, 15),
    results: (item.results || '').trim().slice(0, 800),
    visualKey: (item.visualKey || 'portfolioSaas').trim().slice(0, 80),
    screenshotUrl: (item.screenshotUrl || '').trim().slice(0, 500),
    source: item.source || 'manual',
    ...(typeof item.githubRepoId === 'number' ? { githubRepoId: item.githubRepoId } : {}),
    githubFullName: (item.githubFullName || '').trim().slice(0, 180),
    githubUrl: (item.githubUrl || '').trim().slice(0, 300),
    homepageUrl: (item.homepageUrl || '').trim().slice(0, 300),
    detectedDemoUrl: (item.detectedDemoUrl || '').trim().slice(0, 300),
    demoUrl: (item.demoUrl || '').trim().slice(0, 300),
    ...(typeof item.stars === 'number' ? { stars: item.stars } : {}),
    ...(typeof item.forks === 'number' ? { forks: item.forks } : {}),
    githubCreatedAt: (item.githubCreatedAt || '').trim().slice(0, 40),
    githubUpdatedAt: (item.githubUpdatedAt || '').trim().slice(0, 40),
    lastSyncedAt: (item.lastSyncedAt || '').trim().slice(0, 40),
    status: item.productionConfirmed ? 'En production' : item.status || 'En développement',
    productionConfirmed: Boolean(item.productionConfirmed),
    featured: Boolean(item.featured),
    customEditorialLocked: Boolean(item.customEditorialLocked),
    githubDeletedOrPrivate: Boolean(item.githubDeletedOrPrivate),
    isDemo: Boolean(item.isDemo),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'projects', id), payload);
    } else {
      await setDoc(doc(db, 'projects', id), { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `projects/${id}`);
  }
}

export async function adminSyncGithubRepos(
  username: string,
  existingProjects: ProjectItem[],
  forceRefresh = true,
): Promise<{
  added: number;
  updated: number;
  missing: number;
  totalFetched: number;
  syncedAt: string;
  rateLimitRemaining: number | null;
  warning?: string;
}> {
  const cleanUser = username.trim() || 'wills77';
  const res = await fetch(
    `/api/github/repos?username=${encodeURIComponent(cleanUser)}&onlyLive=true&limit=8&refresh=${forceRefresh ? 'true' : 'false'}`,
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Échec de la récupération des dépôts GitHub.');
  }

  const repos = (data.repos || []) as Array<{
    id: number;
    name: string;
    fullName: string;
    description: string;
    readmeExcerpt: string;
    url: string;
    homepageUrl: string;
    detectedDemoUrl: string;
    languages: string[];
    topics: string[];
    technologies: string[];
    suggestedCategory: ProjectItem['domain'];
    suggestedStatus: ProjectItem['status'];
    suggestedVisualKey: string;
    stars: number;
    forks: number;
    archived: boolean;
    createdAt: string;
    updatedAt: string;
  }>;

  const syncedAt = data.fetchedAt || new Date().toISOString();
  const seenIds = new Set<string>();
  const existingById = new Map(existingProjects.map((p) => [p.id, p]));

  let added = 0;
  let updated = 0;
  let missing = 0;

  try {
    const batch = writeBatch(db);

    for (const repo of repos) {
      const docId = `gh-${repo.id}`;
      seenIds.add(docId);
      const prev = existingById.get(docId);

      if (!prev) {
        added += 1;
        batch.set(doc(db, 'projects', docId), {
          title: repo.name.slice(0, 160),
          domain: repo.suggestedCategory,
          sector: '',
          description: (repo.description || `Dépôt public GitHub (${repo.fullName}).`).slice(0, 1200),
          objectives: '',
          readmeExcerpt: (repo.readmeExcerpt || '').slice(0, 2500),
          features: [],
          technologies: (repo.technologies || []).slice(0, 15),
          languages: (repo.languages || []).slice(0, 15),
          topics: (repo.topics || []).slice(0, 15),
          results: '',
          visualKey: repo.suggestedVisualKey || 'portfolioSaas',
          screenshotUrl: '',
          source: 'github',
          githubRepoId: repo.id,
          githubFullName: repo.fullName.slice(0, 180),
          githubUrl: repo.url.slice(0, 300),
          homepageUrl: (repo.homepageUrl || '').slice(0, 300),
          detectedDemoUrl: (repo.detectedDemoUrl || '').slice(0, 300),
          demoUrl: '',
          stars: repo.stars || 0,
          forks: repo.forks || 0,
          githubCreatedAt: (repo.createdAt || '').slice(0, 40),
          githubUpdatedAt: (repo.updatedAt || '').slice(0, 40),
          lastSyncedAt: syncedAt.slice(0, 40),
          // STRICT RULE: Never automatically mark a GitHub repo as "En production"
          status: repo.archived ? 'Archivé' : 'En développement',
          productionConfirmed: false,
          featured: false,
          customEditorialLocked: false,
          githubDeletedOrPrivate: false,
          isDemo: false,
          published: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        updated += 1;
        const preserveEditorial = Boolean(prev.customEditorialLocked);
        batch.update(doc(db, 'projects', docId), {
          title: preserveEditorial ? prev.title : repo.name.slice(0, 160),
          domain: preserveEditorial ? prev.domain : repo.suggestedCategory,
          description: preserveEditorial
            ? prev.description
            : (repo.description || prev.description || `Dépôt public GitHub (${repo.fullName}).`).slice(0, 1200),
          readmeExcerpt: (repo.readmeExcerpt || prev.readmeExcerpt || '').slice(0, 2500),
          technologies: preserveEditorial
            ? Array.from(new Set([...(prev.technologies || []), ...(repo.technologies || [])])).slice(0, 15)
            : (repo.technologies || []).slice(0, 15),
          languages: (repo.languages || []).slice(0, 15),
          topics: (repo.topics || []).slice(0, 15),
          githubFullName: repo.fullName.slice(0, 180),
          githubUrl: repo.url.slice(0, 300),
          homepageUrl: (repo.homepageUrl || '').slice(0, 300),
          detectedDemoUrl: (repo.detectedDemoUrl || prev.detectedDemoUrl || '').slice(0, 300),
          stars: repo.stars || 0,
          forks: repo.forks || 0,
          githubCreatedAt: (repo.createdAt || prev.githubCreatedAt || '').slice(0, 40),
          githubUpdatedAt: (repo.updatedAt || '').slice(0, 40),
          lastSyncedAt: syncedAt.slice(0, 40),
          githubDeletedOrPrivate: false,
          status: prev.productionConfirmed
            ? 'En production'
            : repo.archived
              ? 'Archivé'
              : prev.status || 'En développement',
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Hide previously synced repos that fall outside the 8 latest live deployments without deleting editorial data
    for (const prev of existingProjects) {
      if (prev.source === 'github' && prev.id.startsWith('gh-') && !seenIds.has(prev.id)) {
        if (prev.published) {
          missing += 1;
          batch.update(doc(db, 'projects', prev.id), {
            published: false,
            lastSyncedAt: syncedAt.slice(0, 40),
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    await batch.commit();

    // Update last sync timestamp in settings/site
    const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
    if (settingsSnap.exists()) {
      await updateDoc(doc(db, 'settings', 'site'), {
        githubUsername: cleanUser,
        githubUrl: `https://github.com/${cleanUser}`,
        githubLastSyncAt: syncedAt.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      added,
      updated,
      missing,
      totalFetched: repos.length,
      syncedAt,
      rateLimitRemaining: data.rateLimitRemaining ?? null,
      warning: data.warning,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'projects/github-sync');
  }
}

export async function adminDeleteProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function adminSaveService(item: Omit<ServiceItem, 'id'>, existingId?: string): Promise<string> {
  const slug = slugify(item.slug || item.title) || makeId('svc');
  const id = existingId || slug;
  const payload = {
    slug,
    order: Number.isFinite(item.order) ? Math.max(0, Math.min(100, item.order)) : 1,
    title: item.title.trim().slice(0, 140),
    shortTitle: item.shortTitle.trim().slice(0, 80),
    category: item.category.trim().slice(0, 80),
    summary: item.summary.trim().slice(0, 400),
    description: item.description.trim().slice(0, 2500),
    prestations: item.prestations.filter(Boolean).slice(0, 15),
    technologies: item.technologies.filter(Boolean).slice(0, 15),
    outcomes: (item.outcomes || []).filter(Boolean).slice(0, 10),
    imageKey: (item.imageKey || 'dataAnalytics').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'services', id), payload);
    } else {
      await setDoc(doc(db, 'services', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `services/${id}`);
  }
}

export async function adminDeleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function adminSaveSolution(item: Omit<SolutionItem, 'id'>, existingId?: string): Promise<string> {
  const id = existingId || makeId('sol');
  const payload = {
    name: item.name.trim().slice(0, 120),
    category: item.category.trim().slice(0, 80),
    description: item.description.trim().slice(0, 600),
    problemSolved: item.problemSolved.trim().slice(0, 600),
    features: item.features.filter(Boolean).slice(0, 12),
    technologies: item.technologies.filter(Boolean).slice(0, 12),
    visualKey: (item.visualKey || 'portfolioSaas').trim().slice(0, 80),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'solutions', id), payload);
    } else {
      await setDoc(doc(db, 'solutions', id), { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `solutions/${id}`);
  }
}

export async function adminDeleteSolution(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'solutions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `solutions/${id}`);
  }
}

export async function adminSaveArticle(item: Omit<ArticleItem, 'id'>, existingId?: string): Promise<string> {
  const slug = slugify(item.slug || item.title) || makeId('art');
  const id = existingId || slug;
  const payload = {
    slug,
    title: item.title.trim().slice(0, 180),
    excerpt: item.excerpt.trim().slice(0, 400),
    content: item.content.trim().slice(0, 12000),
    category: item.category.trim().slice(0, 80),
    author: item.author.trim().slice(0, 100),
    readTime: (item.readTime || '5 min de lecture').trim().slice(0, 40),
    visualKey: (item.visualKey || 'blogStrategy').trim().slice(0, 80),
    status: item.status,
    publishedDate: item.publishedDate.trim().slice(0, 30),
    seoTitle: (item.seoTitle || item.title).trim().slice(0, 180),
    seoDescription: (item.seoDescription || item.excerpt).trim().slice(0, 300),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'articles', id), payload);
    } else {
      await setDoc(doc(db, 'articles', id), { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `articles/${id}`);
  }
}

export async function adminDeleteArticle(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${id}`);
  }
}

export async function adminSaveSiteSettings(settings: SiteSettings): Promise<void> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    const payload = {
      website: settings.website.trim().slice(0, 160),
      contactEmail: settings.contactEmail.trim().slice(0, 160),
      phone: settings.phone.trim().slice(0, 40),
      whatsappNumber: (settings.whatsappNumber || '').trim().slice(0, 40),
      linkedinUrl: (settings.linkedinUrl || '').trim().slice(0, 240),
      githubUrl: (settings.githubUrl || '').trim().slice(0, 240),
      githubUsername: (settings.githubUsername || 'wills77').trim().slice(0, 80),
      githubAutoSync: Boolean(settings.githubAutoSync),
      githubLastSyncAt: (settings.githubLastSyncAt || '').trim().slice(0, 40),
      locationLabel: (settings.locationLabel || '').trim().slice(0, 160),
      mapLat: Number.isFinite(settings.mapLat) ? settings.mapLat : 33.5731,
      mapLng: Number.isFinite(settings.mapLng) ? settings.mapLng : -7.5898,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(doc(db, 'settings', 'site'), payload);
    } else {
      await setDoc(doc(db, 'settings', 'site'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import { adminAuth } from '../../lib/firebase-admin.ts';
import { db } from '../../db/index.ts';
import { adminUsers } from '../../db/schema.ts';
import {
  hasAnyAdminUser,
  requireAdmin,
  requireFirebaseAuth,
  requirePermission,
  requireSuperAdmin,
  type AuthRequest,
} from '../middleware/auth.ts';
import {
  addListEntry,
  bulkInsertListEntries,
  createAnnouncement,
  createGalleryPhoto,
  createHeroSlide,
  createInquiry,
  createList,
  createMediaFile,
  createTickerItem,
  deleteAdminUser,
  deleteAnnouncement,
  deleteGalleryPhoto,
  deleteHeroSlide,
  deleteList,
  deleteListEntry,
  deleteMediaFile,
  deleteTickerItem,
  getAdminAnnouncements,
  getAdminGalleryPhotos,
  getAdminHeroSlides,
  getAdminInquiries,
  getAdminLists,
  getAdminTickerItems,
  getAdminUsers,
  getAuditLogs,
  getDashboardStats,
  getListWithEntriesForAdmin,
  getMediaFileById,
  getMediaFiles,
  getPublicAnnouncementBySlug,
  getPublicAnnouncements,
  getPublicGalleryPhotos,
  getPublicHeroSlides,
  getPublicLists,
  getPublicTickerItems,
  getSiteContent,
  isMediaFileRestricted,
  logAudit,
  updateAdminUserProfile,
  updateAnnouncement,
  updateGalleryPhoto,
  updateHeroSlide,
  updateInquiry,
  updateList,
  updateListEntry,
  updateSiteContentSection,
  updateTickerItem,
  upsertAdminUser,
} from '../db/queries.ts';
import { DEFAULT_SITE_CONTENT, type SiteContentData } from '../../shared/defaultSiteContent.ts';
import { getOrSetCache, invalidatePublicCache } from '../cache.ts';

export const apiRouter = express.Router();

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados pedidos enviados. Aguarde alguns minutos antes de tentar novamente.' },
});

const adminAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Limite de pedidos atingido. Tente novamente dentro de instantes.' },
});

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const EXT_FOR_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Tipo de ficheiro não permitido. Utilize apenas JPG, PNG, WebP ou PDF.'));
      return;
    }
    cb(null, true);
  },
});

function parseCsvRows(rawText: string): string[][] {
  const cleanText = rawText.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return [];

  // Detect delimiter (Portuguese Excel exports often use ';')
  const firstLine = lines[0];
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = semicolonCount > commaCount ? ';' : ',';

  return lines.map((line) => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  });
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

// ---------------------------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------------------------

apiRouter.get('/public/site-content', async (_req: Request, res: Response) => {
  try {
    const content = await getOrSetCache('public:site-content', 60_000, () => getSiteContent());
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(content);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/home-bundle', async (_req: Request, res: Response) => {
  try {
    const bundle = await getOrSetCache('public:home-bundle', 60_000, async () => {
      const [siteContent, heroSlides, ticker, homeAnnouncements, gallery] = await Promise.all([
        getSiteContent(),
        getPublicHeroSlides(),
        getPublicTickerItems(),
        getPublicAnnouncements({ sort: 'newest', limit: 12, homeOnly: true }),
        getPublicGalleryPhotos(),
      ]);
      return { siteContent, heroSlides, ticker, homeAnnouncements, gallery };
    });
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(bundle);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/announcements', async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const category = typeof req.query.category === 'string' ? req.query.category : 'Todos';
    const sortParam = req.query.sort;
    const sort =
      sortParam === 'oldest' || sortParam === 'title' ? sortParam : 'newest';
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const homeOnly = req.query.homeOnly === '1' || req.query.homeOnly === 'true';

    const cacheKey = `public:announcements:${search}:${category}:${sort}:${limit ?? 'all'}:${homeOnly ? 1 : 0}`;
    const list = await getOrSetCache(cacheKey, 60_000, () =>
      getPublicAnnouncements({ search, category, sort, limit, homeOnly })
    );
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(list);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/hero-slides', async (_req: Request, res: Response) => {
  try {
    const slides = await getOrSetCache('public:hero-slides', 60_000, () => getPublicHeroSlides());
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(slides);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/ticker', async (_req: Request, res: Response) => {
  try {
    const items = await getOrSetCache('public:ticker', 60_000, () => getPublicTickerItems());
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(items);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/gallery', async (_req: Request, res: Response) => {
  try {
    const photos = await getOrSetCache('public:gallery', 60_000, () => getPublicGalleryPhotos());
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(photos);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/announcements/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!slug) {
      return res.status(400).json({ error: 'Identificador inválido.' });
    }
    const item = await getOrSetCache(`public:announcement:${slug}`, 60_000, () =>
      getPublicAnnouncementBySlug(slug)
    );
    if (!item) {
      return res.status(404).json({ error: 'Comunicado não encontrado.' });
    }
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    return res.json(item);
  } catch (err: unknown) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.get('/public/lists', async (_req: Request, res: Response) => {
  try {
    const lists = await getOrSetCache('public:lists', 60_000, () => getPublicLists());
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(lists);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

const inquirySchema = z.object({
  type: z.enum(['admissions', 'contact', 'transport']),
  fullName: z.string().trim().min(2, 'Indique o nome completo.').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Indique um número de telefone válido.')
    .max(30)
    .regex(/^[+0-9\s()-]+$/, 'Formato de telefone inválido.'),
  studentName: z.string().trim().max(120).optional().default(''),
  educationLevel: z.string().trim().max(100).optional().default(''),
  needsTransport: z.boolean().optional().default(false),
  subject: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(5, 'Escreva uma mensagem com pelo menos 5 caracteres.').max(2000),
});

apiRouter.post('/public/inquiries', publicFormLimiter, async (req: Request, res: Response) => {
  const parsed = inquirySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Verifique os campos preenchidos.',
    });
  }

  try {
    const created = await createInquiry(parsed.data);
    return res.status(201).json({
      id: created.id,
      message: 'O seu pedido foi registado com sucesso. A secretaria responderá em breve.',
    });
  } catch (err: unknown) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro ao submeter.' });
  }
});

// Safe file serving (with strict privacy enforcement for restricted documents)
apiRouter.get('/files/:id', async (req: Request, res: Response) => {
  const fileId = Number(req.params.id);
  if (!Number.isInteger(fileId) || fileId <= 0) {
    return res.status(400).json({ error: 'ID de ficheiro inválido.' });
  }

  try {
    const fileInfo = await getOrSetCache(`file_meta:${fileId}`, 60_000, async () => {
      const file = await getMediaFileById(fileId);
      if (!file) return null;
      const restricted = await isMediaFileRestricted(file.id);
      return { file, restricted };
    });
    if (!fileInfo) {
      return res.status(404).json({ error: 'Ficheiro não encontrado.' });
    }
    const { file, restricted } = fileInfo;

    if (restricted) {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(403).json({ error: 'Documento de acesso restrito.' });
      }
      try {
        const decoded = await adminAuth.verifyIdToken(authHeader.slice(7).trim());
        const email = decoded.email?.toLowerCase() ?? '';
        const admins = await getAdminUsers();
        const isActiveAdmin = admins.some((a) => a.email === email && a.isActive);
        if (!isActiveAdmin) {
          return res.status(403).json({ error: 'Sem autorização para este ficheiro.' });
        }
      } catch {
        return res.status(401).json({ error: 'Sessão inválida para descarregar ficheiro restrito.' });
      }
    }

    const resolvedPath = path.resolve(UPLOADS_DIR, path.basename(file.storedName));
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      return res.status(404).json({ error: 'Ficheiro não encontrado no armazenamento.' });
    }

    const forceDownload = req.query.download === '1';
    const safeFilename = file.originalName.replace(/["\r\n]/g, '_');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Cache-Control',
      restricted ? 'private, no-store' : 'public, max-age=3600, stale-while-revalidate=86400'
    );
    res.setHeader(
      'Content-Disposition',
      `${forceDownload ? 'attachment' : 'inline'}; filename="${safeFilename}"`
    );
    return res.sendFile(resolvedPath);
  } catch (err: unknown) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

// ---------------------------------------------------------------------------
// ADMIN AUTHENTICATION & BOOTSTRAP
// ---------------------------------------------------------------------------

apiRouter.use('/admin', adminAuthLimiter);

apiRouter.get('/admin/session', requireFirebaseAuth, async (req: AuthRequest, res: Response) => {
  try {
    const hasAdmin = await hasAnyAdminUser();
    const email = req.firebaseUser!.email!.trim().toLowerCase();
    const admins = await getAdminUsers();
    const matched = admins.find((a) => a.email === email) ?? null;

    if (!hasAdmin) {
      const configuredInitial = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
      const canBootstrap = !configuredInitial || configuredInitial === email;
      return res.json({
        authenticated: true,
        email,
        needsBootstrap: true,
        canBootstrap,
        admin: null,
      });
    }

    if (!matched || !matched.isActive) {
      return res.status(403).json({
        authenticated: true,
        email,
        needsBootstrap: false,
        canBootstrap: false,
        admin: null,
        error: 'Esta conta Google não está autorizada a aceder ao painel administrativo.',
      });
    }

    return res.json({
      authenticated: true,
      email,
      needsBootstrap: false,
      canBootstrap: false,
      admin: matched,
    });
  } catch (err: unknown) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

apiRouter.post('/admin/bootstrap', requireFirebaseAuth, async (req: AuthRequest, res: Response) => {
  try {
    const email = req.firebaseUser!.email!.trim().toLowerCase();
    const configuredInitial = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
    if (configuredInitial && configuredInitial !== email) {
      return res.status(403).json({
        error: 'Apenas o e-mail inicial configurado pode ativar a primeira conta administrativa.',
      });
    }

    // Atomic check-and-insert using PostgreSQL transaction to prevent race conditions
    const created = await db.transaction(async (tx) => {
      const existing = await tx.select().from(adminUsers).limit(1);
      if (existing.length > 0) {
        return null;
      }
      const [inserted] = await tx
        .insert(adminUsers)
        .values({
          uid: req.firebaseUser!.uid,
          email,
          displayName: req.firebaseUser!.name || email.split('@')[0],
          role: 'super_admin',
          permissions: ['announcements', 'lists', 'content', 'media', 'inquiries', 'settings'],
          isActive: true,
          lastLoginAt: new Date(),
        })
        .returning();
      return inserted;
    });

    if (!created) {
      return res.status(409).json({
        error: 'O administrador principal já foi configurado anteriormente.',
      });
    }

    await logAudit({
      actorEmail: email,
      action: 'BOOTSTRAP_ADMIN',
      targetType: 'admin_users',
      targetId: String(created.id),
      details: 'Ativação inicial segura do Administrador Principal.',
    });

    return res.status(201).json(created);
  } catch (err: unknown) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

// ---------------------------------------------------------------------------
// PROTECTED ADMIN ROUTES
// ---------------------------------------------------------------------------

apiRouter.get('/admin/overview', requireFirebaseAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const [stats, logs, recentInquiries] = await Promise.all([
      getDashboardStats(),
      getAuditLogs(12),
      getAdminInquiries(),
    ]);
    return res.json({
      stats,
      recentLogs: logs,
      recentInquiries: recentInquiries.slice(0, 5),
    });
  } catch (err: unknown) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});

// Announcements CRUD
const announcementSchema = z.object({
  title: z.string().trim().min(3, 'Título obrigatório.').max(200),
  summary: z.string().trim().min(5, 'Resumo obrigatório.').max(500),
  content: z.string().trim().min(10, 'Conteúdo obrigatório.').max(20000),
  category: z.string().trim().min(2).max(80),
  status: z.enum(['draft', 'published']),
  isFeatured: z.boolean().default(false),
  showOnHome: z.boolean().default(true),
  featuredImageUrl: z.string().trim().max(500).default(''),
  pdfFileId: z.number().int().positive().nullable().default(null),
  publishedAt: z.string().datetime().optional(),
});

apiRouter.get(
  '/admin/announcements',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('announcements'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const list = await getAdminAnnouncements();
      return res.json(list);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/announcements',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('announcements'),
  async (req: AuthRequest, res: Response) => {
    const parsed = announcementSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const created = await createAnnouncement({
        ...parsed.data,
        publishedAt: parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : new Date(),
        authorEmail: req.adminRecord!.email,
      });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'CREATE_ANNOUNCEMENT',
        targetType: 'announcements',
        targetId: String(created.id),
        details: `${created.title} (${created.status})`,
      });
      return res.status(201).json(created);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/announcements/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('announcements'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const parsed = announcementSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const updated = await updateAnnouncement(id, {
        ...parsed.data,
        publishedAt: parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : undefined,
      });
      if (!updated) {
        return res.status(404).json({ error: 'Comunicado não encontrado.' });
      }
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_ANNOUNCEMENT',
        targetType: 'announcements',
        targetId: String(updated.id),
        details: `${updated.title} (${updated.status})`,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/announcements/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('announcements'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    try {
      const deleted = await deleteAnnouncement(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Comunicado não encontrado.' });
      }
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_ANNOUNCEMENT',
        targetType: 'announcements',
        targetId: String(id),
        details: deleted.title,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Lists & Entries CRUD + CSV Import/Export
const listSchema = z.object({
  title: z.string().trim().min(3, 'Título obrigatório.').max(180),
  description: z.string().trim().max(1000).default(''),
  category: z.string().trim().min(2).max(80),
  visibility: z.enum(['public', 'private']),
  columnsJson: z.array(z.string().trim().min(1).max(60)).length(4),
  pdfFileId: z.number().int().positive().nullable().default(null),
});

const entrySchema = z.object({
  col1: z.string().trim().min(1, 'O primeiro campo é obrigatório.').max(200),
  col2: z.string().trim().max(200).default(''),
  col3: z.string().trim().max(200).default(''),
  col4: z.string().trim().max(300).default(''),
});

apiRouter.get(
  '/admin/lists',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const lists = await getAdminLists();
      return res.json(lists);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/lists',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const parsed = listSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const created = await createList({
        ...parsed.data,
        authorEmail: req.adminRecord!.email,
      });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'CREATE_LIST',
        targetType: 'institutional_lists',
        targetId: String(created.id),
        details: `${created.title} (${created.visibility})`,
      });
      return res.status(201).json({ ...created, entries: [] });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/lists/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const parsed = listSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const updated = await updateList(id, parsed.data);
      if (!updated) {
        return res.status(404).json({ error: 'Lista não encontrada.' });
      }
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_LIST',
        targetType: 'institutional_lists',
        targetId: String(updated.id),
        details: `${updated.title} (${updated.visibility})`,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/lists/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    try {
      const deleted = await deleteList(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Lista não encontrada.' });
      }
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_LIST',
        targetType: 'institutional_lists',
        targetId: String(id),
        details: deleted.title,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/lists/:id/entries',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const listId = Number(req.params.id);
    if (!Number.isInteger(listId) || listId <= 0) {
      return res.status(400).json({ error: 'ID de lista inválido.' });
    }
    const parsed = entrySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const entry = await addListEntry(listId, parsed.data);
      invalidatePublicCache();
      return res.status(201).json(entry);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/lists/entries/:entryId',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const entryId = Number(req.params.entryId);
    if (!Number.isInteger(entryId) || entryId <= 0) {
      return res.status(400).json({ error: 'ID de registo inválido.' });
    }
    const parsed = entrySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const updated = await updateListEntry(entryId, parsed.data);
      if (!updated) return res.status(404).json({ error: 'Registo não encontrado.' });
      invalidatePublicCache();
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/lists/entries/:entryId',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const entryId = Number(req.params.entryId);
    if (!Number.isInteger(entryId) || entryId <= 0) {
      return res.status(400).json({ error: 'ID de registo inválido.' });
    }
    try {
      const deleted = await deleteListEntry(entryId);
      if (!deleted) return res.status(404).json({ error: 'Registo não encontrado.' });
      invalidatePublicCache();
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/lists/:id/import-csv',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const listId = Number(req.params.id);
    if (!Number.isInteger(listId) || listId <= 0) {
      return res.status(400).json({ error: 'ID de lista inválido.' });
    }
    const csvText = typeof req.body?.csvText === 'string' ? req.body.csvText : '';
    const skipHeader = Boolean(req.body?.skipHeader ?? true);
    if (!csvText.trim()) {
      return res.status(400).json({ error: 'Conteúdo CSV vazio.' });
    }
    const rows = parseCsvRows(csvText);
    const dataRows = skipHeader && rows.length > 1 ? rows.slice(1) : rows;
    const sanitized = dataRows
      .filter((cols) => cols[0] && cols[0].trim().length > 0)
      .slice(0, 1000)
      .map((cols) => ({
        col1: (cols[0] ?? '').slice(0, 200),
        col2: (cols[1] ?? '').slice(0, 200),
        col3: (cols[2] ?? '').slice(0, 200),
        col4: (cols[3] ?? '').slice(0, 300),
      }));

    if (sanitized.length === 0) {
      return res.status(400).json({ error: 'Nenhum registo válido encontrado no CSV.' });
    }

    try {
      const inserted = await bulkInsertListEntries(listId, sanitized);
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'IMPORT_LIST_CSV',
        targetType: 'institutional_lists',
        targetId: String(listId),
        details: `${inserted.length} registos importados`,
      });
      return res.status(201).json({ imported: inserted.length, entries: inserted });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.get(
  '/admin/lists/:id/export-csv',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('lists'),
  async (req: AuthRequest, res: Response) => {
    const listId = Number(req.params.id);
    if (!Number.isInteger(listId) || listId <= 0) {
      return res.status(400).json({ error: 'ID de lista inválido.' });
    }
    try {
      const list = await getListWithEntriesForAdmin(listId);
      if (!list) {
        return res.status(404).json({ error: 'Lista não encontrada.' });
      }
      const headers = Array.isArray(list.columnsJson)
        ? list.columnsJson
        : ['Coluna 1', 'Coluna 2', 'Coluna 3', 'Coluna 4'];
      const lines = [
        headers.map(escapeCsvCell).join(';'),
        ...list.entries.map((entry) =>
          [entry.col1, entry.col2, entry.col3, entry.col4].map(escapeCsvCell).join(';')
        ),
      ];
      const csv = '\uFEFF' + lines.join('\r\n');
      const safeName = list.slug.replace(/[^a-z0-9-]/gi, '_') || 'lista';
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}.csv"`);
      return res.send(csv);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Website Content Editor
apiRouter.put(
  '/admin/site-content/:sectionKey',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const sectionKey = String(req.params.sectionKey) as keyof SiteContentData;
    if (!(sectionKey in DEFAULT_SITE_CONTENT)) {
      return res.status(400).json({ error: 'Secção de conteúdo inválida.' });
    }
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Dados da secção inválidos.' });
    }
    try {
      const updated = await updateSiteContentSection(
        sectionKey,
        req.body as Record<string, unknown>,
        req.adminRecord!.email
      );
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_SITE_CONTENT',
        targetType: 'site_content',
        targetId: sectionKey,
        details: `Atualização da secção ${sectionKey}`,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Visual CMS: Hero Slides, News Ticker & Photo Gallery
const heroSlideSchema = z.object({
  title: z.string().trim().min(2, 'Título obrigatório.').max(160),
  subtitle: z.string().trim().max(300).default(''),
  imageUrl: z.string().trim().min(1, 'Imagem obrigatória.').max(500),
  altText: z.string().trim().max(240).default(''),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

apiRouter.get(
  '/admin/hero-slides',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const slides = await getAdminHeroSlides();
      return res.json(slides);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/hero-slides',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const parsed = heroSlideSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const created = await createHeroSlide(parsed.data);
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'CREATE_HERO_SLIDE',
        targetType: 'hero_slides',
        targetId: String(created.id),
        details: created.title,
      });
      return res.status(201).json(created);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/hero-slides/reorder',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? (req.body.orderedIds as unknown[]).filter((id): id is number => Number.isInteger(id))
      : [];
    if (orderedIds.length === 0) {
      return res.status(400).json({ error: 'Lista de ordem inválida.' });
    }
    try {
      for (let i = 0; i < orderedIds.length; i++) {
        await updateHeroSlide(orderedIds[i], { sortOrder: i + 1 });
      }
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'REORDER_HERO_SLIDES',
        targetType: 'hero_slides',
        details: `${orderedIds.length} slides reordenados`,
      });
      return res.json(await getAdminHeroSlides());
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/hero-slides/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const parsed = heroSlideSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const updated = await updateHeroSlide(id, parsed.data);
      if (!updated) return res.status(404).json({ error: 'Slide não encontrado.' });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_HERO_SLIDE',
        targetType: 'hero_slides',
        targetId: String(id),
        details: updated.title,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/hero-slides/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    try {
      const deleted = await deleteHeroSlide(id);
      if (!deleted) return res.status(404).json({ error: 'Slide não encontrado.' });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_HERO_SLIDE',
        targetType: 'hero_slides',
        targetId: String(id),
        details: deleted.title,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

const tickerItemSchema = z.object({
  message: z.string().trim().min(3, 'Mensagem obrigatória.').max(260),
  category: z.string().trim().min(2).max(40).default('AVISO'),
  linkUrl: z.string().trim().max(200).default('/comunicados'),
  priority: z.number().int().min(0).max(999).default(50),
  isActive: z.boolean().default(true),
});

apiRouter.get(
  '/admin/ticker',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (_req: AuthRequest, res: Response) => {
    try {
      return res.json(await getAdminTickerItems());
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/ticker',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const parsed = tickerItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const created = await createTickerItem(parsed.data);
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'CREATE_TICKER_ITEM',
        targetType: 'ticker_items',
        targetId: String(created.id),
        details: created.message,
      });
      return res.status(201).json(created);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/ticker/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const parsed = tickerItemSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const updated = await updateTickerItem(id, parsed.data);
      if (!updated) return res.status(404).json({ error: 'Aviso não encontrado.' });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_TICKER_ITEM',
        targetType: 'ticker_items',
        targetId: String(id),
        details: updated.message,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/ticker/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    try {
      const deleted = await deleteTickerItem(id);
      if (!deleted) return res.status(404).json({ error: 'Aviso não encontrado.' });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_TICKER_ITEM',
        targetType: 'ticker_items',
        targetId: String(id),
        details: deleted.message,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

const galleryPhotoSchema = z.object({
  title: z.string().trim().min(2, 'Título obrigatório.').max(160),
  caption: z.string().trim().max(400).default(''),
  category: z.string().trim().min(2).max(60).default('Campus'),
  imageUrl: z.string().trim().min(1, 'Imagem obrigatória.').max(500),
  altText: z.string().trim().max(240).default(''),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

apiRouter.get(
  '/admin/gallery',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (_req: AuthRequest, res: Response) => {
    try {
      return res.json(await getAdminGalleryPhotos());
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/gallery',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const parsed = galleryPhotoSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const created = await createGalleryPhoto(parsed.data);
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'CREATE_GALLERY_PHOTO',
        targetType: 'gallery_photos',
        targetId: String(created.id),
        details: created.title,
      });
      return res.status(201).json(created);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/gallery/reorder',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? (req.body.orderedIds as unknown[]).filter((id): id is number => Number.isInteger(id))
      : [];
    if (orderedIds.length === 0) {
      return res.status(400).json({ error: 'Lista de ordem inválida.' });
    }
    try {
      for (let i = 0; i < orderedIds.length; i++) {
        await updateGalleryPhoto(orderedIds[i], { sortOrder: i + 1 });
      }
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'REORDER_GALLERY',
        targetType: 'gallery_photos',
        details: `${orderedIds.length} fotos reordenadas`,
      });
      return res.json(await getAdminGalleryPhotos());
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/gallery/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const parsed = galleryPhotoSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const updated = await updateGalleryPhoto(id, parsed.data);
      if (!updated) return res.status(404).json({ error: 'Fotografia não encontrada.' });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_GALLERY_PHOTO',
        targetType: 'gallery_photos',
        targetId: String(id),
        details: updated.title,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/gallery/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('content'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    try {
      const deleted = await deleteGalleryPhoto(id);
      if (!deleted) return res.status(404).json({ error: 'Fotografia não encontrada.' });
      invalidatePublicCache();
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_GALLERY_PHOTO',
        targetType: 'gallery_photos',
        targetId: String(id),
        details: deleted.title,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Media Library
apiRouter.get(
  '/admin/media',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('media'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const files = await getMediaFiles();
      return res.json(files);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.post(
  '/admin/media',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('media'),
  upload.single('file'),
  async (req: AuthRequest, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum ficheiro recebido.' });
    }

    if (!matchesMagicBytes(req.file.buffer, req.file.mimetype)) {
      return res.status(400).json({
        error: 'O conteúdo do ficheiro não corresponde ao tipo declarado.',
      });
    }

    const ext = EXT_FOR_MIME[req.file.mimetype];
    if (!ext) {
      return res.status(400).json({ error: 'Extensão não suportada.' });
    }

    const storedName = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, storedName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Caminho de ficheiro inválido.' });
    }

    try {
      fs.writeFileSync(targetPath, req.file.buffer);
      const category =
        typeof req.body?.category === 'string' && req.body.category.trim()
          ? req.body.category.trim()
          : req.file.mimetype === 'application/pdf'
            ? 'document'
            : 'image';
      const altText =
        typeof req.body?.altText === 'string' ? req.body.altText.trim().slice(0, 200) : '';

      const created = await createMediaFile({
        originalName: req.file.originalname.slice(0, 180),
        storedName,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        category,
        altText,
        uploadedByEmail: req.adminRecord!.email,
      });

      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPLOAD_MEDIA',
        targetType: 'media_files',
        targetId: String(created.id),
        details: `${created.originalName} (${created.mimeType})`,
      });

      return res.status(201).json(created);
    } catch (err: unknown) {
      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro ao guardar ficheiro.' });
    }
  }
);

apiRouter.delete(
  '/admin/media/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('media'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    try {
      const deleted = await deleteMediaFile(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Ficheiro não encontrado.' });
      }
      const targetPath = path.resolve(UPLOADS_DIR, path.basename(deleted.storedName));
      if (targetPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
      invalidatePublicCache(`file_meta:${id}`);
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_MEDIA',
        targetType: 'media_files',
        targetId: String(id),
        details: deleted.originalName,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Inquiries Inbox
apiRouter.get(
  '/admin/inquiries',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('inquiries'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const list = await getAdminInquiries();
      return res.json(list);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

const inquiryUpdateSchema = z.object({
  status: z.enum(['novo', 'em_analise', 'contactado', 'arquivado']),
  adminNotes: z.string().trim().max(1000).default(''),
});

apiRouter.put(
  '/admin/inquiries/:id',
  requireFirebaseAuth,
  requireAdmin,
  requirePermission('inquiries'),
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const parsed = inquiryUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Estado inválido.' });
    }
    try {
      const updated = await updateInquiry(id, parsed.data);
      if (!updated) return res.status(404).json({ error: 'Pedido não encontrado.' });
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_INQUIRY',
        targetType: 'inquiries',
        targetId: String(id),
        details: `Estado alterado para ${parsed.data.status}`,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Admin Accounts & Settings (Super Admin + Self Profile)
apiRouter.get(
  '/admin/users',
  requireFirebaseAuth,
  requireAdmin,
  async (_req: AuthRequest, res: Response) => {
    try {
      const users = await getAdminUsers();
      return res.json(users);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

const adminUserSchema = z.object({
  email: z.string().trim().email('E-mail inválido.').max(180),
  displayName: z.string().trim().min(2, 'Nome obrigatório.').max(120),
  role: z.enum(['super_admin', 'editor', 'publisher']),
  permissions: z.array(z.string().trim().max(40)).default([]),
  isActive: z.boolean().default(true),
});

apiRouter.post(
  '/admin/users',
  requireFirebaseAuth,
  requireAdmin,
  requireSuperAdmin,
  async (req: AuthRequest, res: Response) => {
    const parsed = adminUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
    }
    try {
      const saved = await upsertAdminUser(parsed.data);
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'SAVE_ADMIN_USER',
        targetType: 'admin_users',
        targetId: String(saved.id),
        details: `${saved.email} (${saved.role})`,
      });
      return res.status(201).json(saved);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.put(
  '/admin/users/self',
  requireFirebaseAuth,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
    if (displayName.length < 2 || displayName.length > 120) {
      return res.status(400).json({ error: 'Nome deve ter entre 2 e 120 caracteres.' });
    }
    try {
      const updated = await updateAdminUserProfile(req.adminRecord!.id, { displayName });
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'UPDATE_SELF_PROFILE',
        targetType: 'admin_users',
        targetId: String(req.adminRecord!.id),
        details: `Nome atualizado para ${displayName}`,
      });
      return res.json(updated);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.delete(
  '/admin/users/:id',
  requireFirebaseAuth,
  requireAdmin,
  requireSuperAdmin,
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    if (id === req.adminRecord!.id) {
      return res.status(400).json({ error: 'Não pode remover a sua própria conta ativa.' });
    }
    try {
      const deleted = await deleteAdminUser(id);
      if (!deleted) return res.status(404).json({ error: 'Administrador não encontrado.' });
      await logAudit({
        actorEmail: req.adminRecord!.email,
        action: 'DELETE_ADMIN_USER',
        targetType: 'admin_users',
        targetId: String(id),
        details: deleted.email,
      });
      return res.json({ deleted: true });
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

apiRouter.get(
  '/admin/audit-logs',
  requireFirebaseAuth,
  requireAdmin,
  async (_req: AuthRequest, res: Response) => {
    try {
      const logs = await getAuditLogs(80);
      return res.json(logs);
    } catch (err: unknown) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro interno.' });
    }
  }
);

// Multer error handler
apiRouter.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'O ficheiro excede o limite máximo de 10 MB.' });
    }
    return res.status(400).json({ error: 'Erro no carregamento do ficheiro.' });
  }
  return res.status(400).json({ error: err.message || 'Pedido inválido.' });
});

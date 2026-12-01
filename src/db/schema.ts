import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  role: text('role').notNull().default('editor'), // 'super_admin' | 'editor' | 'publisher'
  permissions: jsonb('permissions').$type<string[]>().notNull().default(['announcements', 'lists', 'media']),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mediaFiles = pgTable('media_files', {
  id: serial('id').primaryKey(),
  originalName: text('original_name').notNull(),
  storedName: text('stored_name').notNull().unique(),
  mimeType: text('mime_type').notNull(),
  fileSize: integer('file_size').notNull(),
  category: text('category').notNull().default('document'), // 'image' | 'logo' | 'banner' | 'document'
  altText: text('alt_text').notNull().default(''),
  uploadedByEmail: text('uploaded_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const announcements = pgTable('announcements', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  content: text('content').notNull(),
  category: text('category').notNull().default('Comunicado Oficial'),
  status: text('status').notNull().default('draft'), // 'draft' | 'published'
  isFeatured: boolean('is_featured').notNull().default(false),
  showOnHome: boolean('show_on_home').notNull().default(true),
  featuredImageUrl: text('featured_image_url').notNull().default(''),
  pdfFileId: integer('pdf_file_id').references(() => mediaFiles.id, { onDelete: 'set null' }),
  publishedAt: timestamp('published_at').defaultNow().notNull(),
  authorEmail: text('author_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const heroSlides = pgTable('hero_slides', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  altText: text('alt_text').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const tickerItems = pgTable('ticker_items', {
  id: serial('id').primaryKey(),
  message: text('message').notNull(),
  category: text('category').notNull().default('Aviso'),
  linkUrl: text('link_url').notNull().default('/comunicados'),
  priority: integer('priority').notNull().default(10),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const galleryPhotos = pgTable('gallery_photos', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  caption: text('caption').notNull().default(''),
  category: text('category').notNull().default('Campus'),
  imageUrl: text('image_url').notNull(),
  altText: text('alt_text').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const institutionalLists = pgTable('institutional_lists', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull().default('Avisos Públicos'),
  visibility: text('visibility').notNull().default('public'), // 'public' | 'private'
  columnsJson: jsonb('columns_json').$type<string[]>().notNull().default(['Nome / Item', 'Referência', 'Turma / Área', 'Observação']),
  pdfFileId: integer('pdf_file_id').references(() => mediaFiles.id, { onDelete: 'set null' }),
  authorEmail: text('author_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const listEntries = pgTable('list_entries', {
  id: serial('id').primaryKey(),
  listId: integer('list_id')
    .references(() => institutionalLists.id, { onDelete: 'cascade' })
    .notNull(),
  col1: text('col1').notNull(),
  col2: text('col2').notNull().default(''),
  col3: text('col3').notNull().default(''),
  col4: text('col4').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteContent = pgTable('site_content', {
  id: serial('id').primaryKey(),
  sectionKey: text('section_key').notNull().unique(),
  contentJson: jsonb('content_json').$type<Record<string, unknown>>().notNull(),
  updatedByEmail: text('updated_by_email').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  type: text('type').notNull().default('admissions'), // 'admissions' | 'contact' | 'transport'
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull(),
  studentName: text('student_name').notNull().default(''),
  educationLevel: text('education_level').notNull().default(''),
  needsTransport: boolean('needs_transport').notNull().default(false),
  subject: text('subject').notNull().default(''),
  message: text('message').notNull(),
  status: text('status').notNull().default('novo'), // 'novo' | 'em_analise' | 'contactado' | 'arquivado'
  adminNotes: text('admin_notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull().default(''),
  details: text('details').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const announcementsRelations = relations(announcements, ({ one }) => ({
  pdfFile: one(mediaFiles, {
    fields: [announcements.pdfFileId],
    references: [mediaFiles.id],
  }),
}));

export const institutionalListsRelations = relations(institutionalLists, ({ many, one }) => ({
  entries: many(listEntries),
  pdfFile: one(mediaFiles, {
    fields: [institutionalLists.pdfFileId],
    references: [mediaFiles.id],
  }),
}));

export const listEntriesRelations = relations(listEntries, ({ one }) => ({
  list: one(institutionalLists, {
    fields: [listEntries.listId],
    references: [institutionalLists.id],
  }),
}));

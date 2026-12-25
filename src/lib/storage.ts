import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import type {
  AmbientEffect,
  GuestLink,
  InvitationRecord,
  InvitationStats,
  OpeningStyle,
  RsvpEntry,
  RsvpSide,
  ThemeId,
  WeddingConfig,
  WishEntry,
} from '@/types/wedding';
import { getDatabaseUrlFromEnv } from '@/lib/auth';
import {
  DEFAULT_GUESTS,
  DEFAULT_INVITATION_ID,
  DEFAULT_INVITATION_SLUG,
  DEFAULT_WEDDING_CONFIG,
  DEFAULT_WISHES,
  slugifyText,
} from '@/lib/default-data';

interface LocalDbSchema {
  invitations: InvitationRecord[];
  config?: WeddingConfig; // legacy field for automatic migration
  rsvps: RsvpEntry[];
  wishes: WishEntry[];
  guests: GuestLink[];
  adminPasswordHash?: string;
}

const LOCAL_DB_PATH = path.join(process.cwd(), 'data', 'wedding-db.json');
const TMP_DB_PATH = path.join('/tmp', 'wedding-db.json');

let schemaInitialized = false;
let activeLocalFilePath: string | null = null;
let memoryFallbackDb: LocalDbSchema | null = null;

function getDatabaseUrl(): string | null {
  return getDatabaseUrlFromEnv();
}

function makeDefaultInvitation(config: WeddingConfig = DEFAULT_WEDDING_CONFIG): InvitationRecord {
  const now = new Date().toISOString();
  return {
    id: DEFAULT_INVITATION_ID,
    slug: DEFAULT_INVITATION_SLUG,
    title: `${config.couple.groomName} & ${config.couple.brideName}`,
    isDefault: true,
    isPublished: true,
    config: structuredClone(config),
    createdAt: now,
    updatedAt: now,
  };
}

function getDefaultDb(): LocalDbSchema {
  return {
    invitations: [makeDefaultInvitation()],
    rsvps: [],
    wishes: structuredClone(DEFAULT_WISHES),
    guests: structuredClone(DEFAULT_GUESTS),
  };
}

const LEGACY_GIFT_HINT =
  'Nếu muốn gửi quà chúc phúc từ xa, vui lòng liên hệ hoặc cập nhật số tài khoản trong trang Quản trị.';

function sanitizeGiftSubtitle(raw: string | undefined): string {
  const value = (raw ?? DEFAULT_WEDDING_CONFIG.gifts.subtitle)
    .replace(LEGACY_GIFT_HINT, '')
    .trim();
  return value || DEFAULT_WEDDING_CONFIG.gifts.subtitle;
}

function mergeWithDefaultConfig(partial: Partial<WeddingConfig> | null | undefined): WeddingConfig {
  if (!partial) return structuredClone(DEFAULT_WEDDING_CONFIG);
  return {
    ...DEFAULT_WEDDING_CONFIG,
    ...partial,
    ambientDensity: partial.ambientDensity ?? DEFAULT_WEDDING_CONFIG.ambientDensity,
    autoScroll: { ...DEFAULT_WEDDING_CONFIG.autoScroll, ...(partial.autoScroll ?? {}) },
    sections: { ...DEFAULT_WEDDING_CONFIG.sections, ...(partial.sections ?? {}) },
    couple: { ...DEFAULT_WEDDING_CONFIG.couple, ...(partial.couple ?? {}) },
    families: { ...DEFAULT_WEDDING_CONFIG.families, ...(partial.families ?? {}) },
    hero: { ...DEFAULT_WEDDING_CONFIG.hero, ...(partial.hero ?? {}) },
    footer: { ...DEFAULT_WEDDING_CONFIG.footer, ...(partial.footer ?? {}) },
    music: { ...DEFAULT_WEDDING_CONFIG.music, ...(partial.music ?? {}) },
    gifts: {
      ...DEFAULT_WEDDING_CONFIG.gifts,
      ...(partial.gifts ?? {}),
      subtitle: sanitizeGiftSubtitle(partial.gifts?.subtitle),
      groomBank: {
        ...DEFAULT_WEDDING_CONFIG.gifts.groomBank,
        ...(partial.gifts?.groomBank ?? {}),
      },
      brideBank: {
        ...DEFAULT_WEDDING_CONFIG.gifts.brideBank,
        ...(partial.gifts?.brideBank ?? {}),
      },
    },
    events: Array.isArray(partial.events) ? partial.events : DEFAULT_WEDDING_CONFIG.events,
    loveStory: Array.isArray(partial.loveStory)
      ? partial.loveStory
      : DEFAULT_WEDDING_CONFIG.loveStory,
    gallery: Array.isArray(partial.gallery) ? partial.gallery : DEFAULT_WEDDING_CONFIG.gallery,
  };
}

function ensureUniqueSlug(desired: string, existingSlugs: Set<string>): string {
  const base = slugifyText(desired);
  if (!existingSlugs.has(base)) return base;
  let counter = 2;
  while (existingSlugs.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

function mapInvitationRow(r: Record<string, unknown>): InvitationRecord {
  const cfg = mergeWithDefaultConfig(r.data as Partial<WeddingConfig>);
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title || `${cfg.couple.groomName} & ${cfg.couple.brideName}`),
    isDefault: Boolean(r.is_default),
    isPublished: r.is_published !== false,
    config: cfg,
    createdAt: new Date(String(r.created_at ?? Date.now())).toISOString(),
    updatedAt: new Date(String(r.updated_at ?? Date.now())).toISOString(),
  };
}

async function resolveLocalDbPath(): Promise<string | null> {
  if (activeLocalFilePath) return activeLocalFilePath;
  for (const candidate of [LOCAL_DB_PATH, TMP_DB_PATH]) {
    try {
      await fs.mkdir(path.dirname(candidate), { recursive: true });
      activeLocalFilePath = candidate;
      return candidate;
    } catch {
      continue;
    }
  }
  return null;
}

async function readLocalDb(): Promise<LocalDbSchema> {
  if (memoryFallbackDb) return memoryFallbackDb;
  const dbPath = await resolveLocalDbPath();
  if (!dbPath) {
    memoryFallbackDb = getDefaultDb();
    return memoryFallbackDb;
  }

  try {
    const raw = await fs.readFile(dbPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    let invitations: InvitationRecord[];
    if (Array.isArray(parsed.invitations) && parsed.invitations.length > 0) {
      invitations = parsed.invitations.map((inv) => ({
        ...inv,
        config: mergeWithDefaultConfig(inv.config),
      }));
    } else {
      const migratedCfg = mergeWithDefaultConfig(parsed.config);
      invitations = [makeDefaultInvitation(migratedCfg)];
    }

    if (!invitations.some((i) => i.isDefault)) {
      invitations[0] = { ...invitations[0], isDefault: true };
    }

    return {
      invitations,
      rsvps: Array.isArray(parsed.rsvps)
        ? parsed.rsvps.map((r) => ({ ...r, invitationId: r.invitationId || DEFAULT_INVITATION_ID }))
        : [],
      wishes: Array.isArray(parsed.wishes)
        ? parsed.wishes.map((w) => ({ ...w, invitationId: w.invitationId || DEFAULT_INVITATION_ID }))
        : structuredClone(DEFAULT_WISHES),
      guests: Array.isArray(parsed.guests)
        ? parsed.guests.map((g) => ({ ...g, invitationId: g.invitationId || DEFAULT_INVITATION_ID }))
        : structuredClone(DEFAULT_GUESTS),
      adminPasswordHash:
        typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : undefined,
    };
  } catch {
    const seeded = getDefaultDb();
    await writeLocalDb(seeded);
    return seeded;
  }
}

async function writeLocalDb(data: LocalDbSchema): Promise<void> {
  if (memoryFallbackDb) {
    memoryFallbackDb = data;
    return;
  }
  const dbPath = await resolveLocalDbPath();
  if (!dbPath) {
    memoryFallbackDb = data;
    return;
  }
  try {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    if (dbPath !== TMP_DB_PATH) {
      try {
        await fs.mkdir(path.dirname(TMP_DB_PATH), { recursive: true });
        await fs.writeFile(TMP_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
        activeLocalFilePath = TMP_DB_PATH;
        return;
      } catch {
        // Fall through to memory
      }
    }
    console.warn('[storage] Unable to persist local JSON DB, using in-memory fallback:', err);
    memoryFallbackDb = data;
  }
}

async function getNeonClient() {
  const url = getDatabaseUrl();
  if (!url) return null;
  const sql = neon(url, { fetchOptions: { cache: 'no-store' } });

  if (!schemaInitialized) {
    await sql`
      CREATE TABLE IF NOT EXISTS wedding_config (
        id INTEGER PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS invitations (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        is_default BOOLEAN NOT NULL DEFAULT FALSE,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS rsvps (
        id TEXT PRIMARY KEY,
        invitation_id TEXT NOT NULL DEFAULT 'default',
        name TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        attending BOOLEAN NOT NULL,
        guest_count INTEGER NOT NULL DEFAULT 1,
        side TEXT NOT NULL DEFAULT 'both',
        message TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS wishes (
        id TEXT PRIMARY KEY,
        invitation_id TEXT NOT NULL DEFAULT 'default',
        name TEXT NOT NULL,
        relation TEXT NOT NULL DEFAULT 'Bạn bè',
        message TEXT NOT NULL,
        is_visible BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS guests (
        id TEXT PRIMARY KEY,
        invitation_id TEXT NOT NULL DEFAULT 'default',
        name TEXT NOT NULL,
        group_name TEXT NOT NULL DEFAULT 'Khách mời',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS admin_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // Idempotent column migrations for pre-existing deployments
    await sql`ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS invitation_id TEXT NOT NULL DEFAULT 'default'`;
    await sql`ALTER TABLE wishes ADD COLUMN IF NOT EXISTS invitation_id TEXT NOT NULL DEFAULT 'default'`;
    await sql`ALTER TABLE guests ADD COLUMN IF NOT EXISTS invitation_id TEXT NOT NULL DEFAULT 'default'`;

    // Migrate legacy wedding_config (id = 1) or seed default invitation
    const existingInv = await sql`SELECT COUNT(*)::int AS cnt FROM invitations`;
    const invCount = Number(existingInv[0]?.cnt ?? 0);
    if (invCount === 0) {
      let seedConfig = DEFAULT_WEDDING_CONFIG;
      const legacyRows = await sql`SELECT data FROM wedding_config WHERE id = 1 LIMIT 1`;
      if (legacyRows.length > 0 && legacyRows[0]?.data) {
        seedConfig = mergeWithDefaultConfig(legacyRows[0].data as Partial<WeddingConfig>);
      }
      const title = `${seedConfig.couple.groomName} & ${seedConfig.couple.brideName}`;
      await sql`
        INSERT INTO invitations (id, slug, title, is_default, is_published, data, created_at, updated_at)
        VALUES (
          ${DEFAULT_INVITATION_ID},
          ${DEFAULT_INVITATION_SLUG},
          ${title},
          TRUE,
          TRUE,
          ${JSON.stringify(seedConfig)}::jsonb,
          NOW(),
          NOW()
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }

    const existingWishes = await sql`SELECT COUNT(*)::int AS cnt FROM wishes`;
    const wishCount = Number(existingWishes[0]?.cnt ?? 0);
    if (wishCount === 0) {
      for (const w of DEFAULT_WISHES) {
        await sql`
          INSERT INTO wishes (id, invitation_id, name, relation, message, is_visible, created_at)
          VALUES (${w.id}, ${DEFAULT_INVITATION_ID}, ${w.name}, ${w.relation}, ${w.message}, ${w.isVisible}, ${w.createdAt})
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }

    schemaInitialized = true;
  }

  return sql;
}

// ============================================================
// Invitations CRUD
// ============================================================

export async function listInvitations(): Promise<InvitationRecord[]> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      SELECT id, slug, title, is_default, is_published, data, created_at, updated_at
      FROM invitations
      ORDER BY is_default DESC, created_at DESC
    `;
    return rows.map((r) => mapInvitationRow(r as Record<string, unknown>));
  }
  const db = await readLocalDb();
  return [...db.invitations].sort((a, b) => {
    if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function getDefaultInvitation(): Promise<InvitationRecord> {
  const list = await listInvitations();
  return list.find((i) => i.isDefault) ?? list[0] ?? makeDefaultInvitation();
}

export async function getInvitationById(id: string): Promise<InvitationRecord | null> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      SELECT id, slug, title, is_default, is_published, data, created_at, updated_at
      FROM invitations
      WHERE id = ${id}
      LIMIT 1
    `;
    if (rows.length === 0) return null;
    return mapInvitationRow(rows[0] as Record<string, unknown>);
  }
  const db = await readLocalDb();
  return db.invitations.find((i) => i.id === id) ?? null;
}

export async function getInvitationBySlug(slug: string): Promise<InvitationRecord | null> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      SELECT id, slug, title, is_default, is_published, data, created_at, updated_at
      FROM invitations
      WHERE slug = ${slug}
      LIMIT 1
    `;
    if (rows.length === 0) return null;
    return mapInvitationRow(rows[0] as Record<string, unknown>);
  }
  const db = await readLocalDb();
  return db.invitations.find((i) => i.slug === slug) ?? null;
}

export async function getInvitationStatsMap(): Promise<Record<string, InvitationStats>> {
  const map: Record<string, InvitationStats> = {};
  const ensure = (id: string) => {
    if (!map[id]) {
      map[id] = { rsvpCount: 0, attendingGuests: 0, wishCount: 0, guestLinkCount: 0 };
    }
    return map[id];
  };

  const [rsvps, wishes, guests] = await Promise.all([
    listRsvps('__ALL__'),
    listWishes(true, '__ALL__'),
    listGuests('__ALL__'),
  ]);

  for (const r of rsvps) {
    const s = ensure(r.invitationId);
    s.rsvpCount += 1;
    if (r.attending) s.attendingGuests += r.guestCount;
  }
  for (const w of wishes) {
    ensure(w.invitationId).wishCount += 1;
  }
  for (const g of guests) {
    ensure(g.invitationId).guestLinkCount += 1;
  }
  return map;
}

export async function createInvitation(input: {
  title: string;
  slug?: string;
  cloneFromId?: string;
  theme?: ThemeId;
  openingStyle?: OpeningStyle;
  ambientEffect?: AmbientEffect;
}): Promise<InvitationRecord> {
  const existing = await listInvitations();
  const slugSet = new Set(existing.map((i) => i.slug));
  const uniqueSlug = ensureUniqueSlug(input.slug?.trim() || input.title, slugSet);

  let baseConfig = structuredClone(DEFAULT_WEDDING_CONFIG);
  if (input.cloneFromId) {
    const source = existing.find((i) => i.id === input.cloneFromId);
    if (source) baseConfig = structuredClone(source.config);
  }
  if (input.theme) baseConfig.theme = input.theme;
  if (input.openingStyle) baseConfig.openingStyle = input.openingStyle;
  if (input.ambientEffect) baseConfig.ambientEffect = input.ambientEffect;

  const now = new Date().toISOString();
  const record: InvitationRecord = {
    id: `inv-${crypto.randomUUID().slice(0, 12)}`,
    slug: uniqueSlug,
    title: input.title.trim(),
    isDefault: false,
    isPublished: true,
    config: baseConfig,
    createdAt: now,
    updatedAt: now,
  };

  const sql = await getNeonClient();
  if (sql) {
    await sql`
      INSERT INTO invitations (id, slug, title, is_default, is_published, data, created_at, updated_at)
      VALUES (
        ${record.id},
        ${record.slug},
        ${record.title},
        ${record.isDefault},
        ${record.isPublished},
        ${JSON.stringify(record.config)}::jsonb,
        ${record.createdAt},
        ${record.updatedAt}
      )
    `;
    return record;
  }

  const db = await readLocalDb();
  db.invitations.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function updateInvitation(
  id: string,
  patch: {
    title?: string;
    slug?: string;
    isPublished?: boolean;
    isDefault?: boolean;
    config?: WeddingConfig;
  }
): Promise<{ invitation: InvitationRecord | null; error?: string }> {
  const existing = await listInvitations();
  const current = existing.find((i) => i.id === id);
  if (!current) return { invitation: null, error: 'Không tìm thấy thiệp cưới.' };

  let nextSlug = current.slug;
  if (typeof patch.slug === 'string' && patch.slug.trim()) {
    const candidate = slugifyText(patch.slug);
    const conflict = existing.find((i) => i.id !== id && i.slug === candidate);
    if (conflict) {
      return { invitation: null, error: `Đường dẫn "/s/${candidate}" đã được dùng bởi thiệp khác.` };
    }
    nextSlug = candidate;
  }

  const nextTitle = patch.title?.trim() || current.title;
  const nextPublished =
    typeof patch.isPublished === 'boolean' ? patch.isPublished : current.isPublished;
  const nextConfig = patch.config ? mergeWithDefaultConfig(patch.config) : current.config;
  const nextDefault = patch.isDefault === true ? true : current.isDefault;
  const now = new Date().toISOString();

  const updated: InvitationRecord = {
    ...current,
    slug: nextSlug,
    title: nextTitle,
    isPublished: nextPublished,
    isDefault: nextDefault,
    config: nextConfig,
    updatedAt: now,
  };

  const sql = await getNeonClient();
  if (sql) {
    if (patch.isDefault === true) {
      await sql`UPDATE invitations SET is_default = FALSE WHERE id <> ${id}`;
    }
    await sql`
      UPDATE invitations
      SET
        slug = ${updated.slug},
        title = ${updated.title},
        is_default = ${updated.isDefault},
        is_published = ${updated.isPublished},
        data = ${JSON.stringify(updated.config)}::jsonb,
        updated_at = NOW()
      WHERE id = ${id}
    `;
    return { invitation: updated };
  }

  const db = await readLocalDb();
  db.invitations = db.invitations.map((item) => {
    if (item.id === id) return updated;
    if (patch.isDefault === true) return { ...item, isDefault: false };
    return item;
  });
  await writeLocalDb(db);
  return { invitation: updated };
}

export async function deleteInvitation(id: string): Promise<{ ok: boolean; error?: string }> {
  const existing = await listInvitations();
  if (existing.length <= 1) {
    return { ok: false, error: 'Cần giữ lại ít nhất 1 thiệp cưới trong hệ thống.' };
  }
  const target = existing.find((i) => i.id === id);
  if (!target) {
    return { ok: false, error: 'Không tìm thấy thiệp cần xóa.' };
  }

  const promoteId = target.isDefault ? existing.find((i) => i.id !== id)?.id : undefined;

  const sql = await getNeonClient();
  if (sql) {
    await sql`DELETE FROM rsvps WHERE invitation_id = ${id}`;
    await sql`DELETE FROM wishes WHERE invitation_id = ${id}`;
    await sql`DELETE FROM guests WHERE invitation_id = ${id}`;
    await sql`DELETE FROM invitations WHERE id = ${id}`;
    if (promoteId) {
      await sql`UPDATE invitations SET is_default = TRUE WHERE id = ${promoteId}`;
    }
    return { ok: true };
  }

  const db = await readLocalDb();
  db.rsvps = db.rsvps.filter((r) => r.invitationId !== id);
  db.wishes = db.wishes.filter((w) => w.invitationId !== id);
  db.guests = db.guests.filter((g) => g.invitationId !== id);
  db.invitations = db.invitations
    .filter((i) => i.id !== id)
    .map((i) => (promoteId && i.id === promoteId ? { ...i, isDefault: true } : i));
  await writeLocalDb(db);
  return { ok: true };
}

// ============================================================
// Legacy-compatible Config Helpers (scoped by optional invitationId)
// ============================================================

export async function getWeddingConfig(invitationId?: string): Promise<WeddingConfig> {
  if (invitationId) {
    const inv = await getInvitationById(invitationId);
    if (inv) return inv.config;
  }
  const def = await getDefaultInvitation();
  return def.config;
}

export async function saveWeddingConfig(
  config: WeddingConfig,
  invitationId?: string
): Promise<WeddingConfig> {
  const targetId = invitationId || (await getDefaultInvitation()).id;
  const res = await updateInvitation(targetId, { config });
  return res.invitation?.config ?? mergeWithDefaultConfig(config);
}

// ============================================================
// RSVPs CRUD (scoped by invitationId)
// ============================================================

export async function listRsvps(invitationId?: string): Promise<RsvpEntry[]> {
  const fetchAll = invitationId === '__ALL__';
  const targetId = !fetchAll ? invitationId || (await getDefaultInvitation()).id : '';

  const sql = await getNeonClient();
  if (sql) {
    const rows = fetchAll
      ? await sql`
          SELECT id, invitation_id, name, phone, attending, guest_count, side, message, created_at
          FROM rsvps
          ORDER BY created_at DESC
        `
      : await sql`
          SELECT id, invitation_id, name, phone, attending, guest_count, side, message, created_at
          FROM rsvps
          WHERE invitation_id = ${targetId}
          ORDER BY created_at DESC
        `;
    return rows.map((r) => ({
      id: String(r.id),
      invitationId: String(r.invitation_id ?? DEFAULT_INVITATION_ID),
      name: String(r.name),
      phone: String(r.phone ?? ''),
      attending: Boolean(r.attending),
      guestCount: Number(r.guest_count ?? 1),
      side: (r.side as RsvpSide) || 'both',
      message: String(r.message ?? ''),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  const db = await readLocalDb();
  const list = fetchAll ? db.rsvps : db.rsvps.filter((r) => r.invitationId === targetId);
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRsvp(input: {
  invitationId?: string;
  name: string;
  phone: string;
  attending: boolean;
  guestCount: number;
  side: RsvpSide;
  message: string;
}): Promise<RsvpEntry> {
  const invitationId = input.invitationId?.trim() || (await getDefaultInvitation()).id;
  const entry: RsvpEntry = {
    id: `rsvp-${crypto.randomUUID()}`,
    invitationId,
    name: input.name,
    phone: input.phone,
    attending: input.attending,
    guestCount: input.attending ? input.guestCount : 0,
    side: input.side,
    message: input.message,
    createdAt: new Date().toISOString(),
  };

  const sql = await getNeonClient();
  if (sql) {
    await sql`
      INSERT INTO rsvps (id, invitation_id, name, phone, attending, guest_count, side, message, created_at)
      VALUES (
        ${entry.id},
        ${entry.invitationId},
        ${entry.name},
        ${entry.phone},
        ${entry.attending},
        ${entry.guestCount},
        ${entry.side},
        ${entry.message},
        ${entry.createdAt}
      )
    `;
    return entry;
  }
  const db = await readLocalDb();
  db.rsvps.unshift(entry);
  await writeLocalDb(db);
  return entry;
}

export async function deleteRsvp(id: string): Promise<boolean> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`DELETE FROM rsvps WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }
  const db = await readLocalDb();
  const prevLen = db.rsvps.length;
  db.rsvps = db.rsvps.filter((item) => item.id !== id);
  await writeLocalDb(db);
  return db.rsvps.length < prevLen;
}

// ============================================================
// Wishes CRUD (scoped by invitationId)
// ============================================================

export async function listWishes(
  includeHidden = false,
  invitationId?: string
): Promise<WishEntry[]> {
  const fetchAll = invitationId === '__ALL__';
  const targetId = !fetchAll ? invitationId || (await getDefaultInvitation()).id : '';

  const sql = await getNeonClient();
  if (sql) {
    const rows = fetchAll
      ? includeHidden
        ? await sql`
            SELECT id, invitation_id, name, relation, message, is_visible, created_at
            FROM wishes
            ORDER BY created_at DESC
          `
        : await sql`
            SELECT id, invitation_id, name, relation, message, is_visible, created_at
            FROM wishes
            WHERE is_visible = TRUE
            ORDER BY created_at DESC
          `
      : includeHidden
        ? await sql`
            SELECT id, invitation_id, name, relation, message, is_visible, created_at
            FROM wishes
            WHERE invitation_id = ${targetId}
            ORDER BY created_at DESC
          `
        : await sql`
            SELECT id, invitation_id, name, relation, message, is_visible, created_at
            FROM wishes
            WHERE invitation_id = ${targetId} AND is_visible = TRUE
            ORDER BY created_at DESC
          `;
    return rows.map((r) => ({
      id: String(r.id),
      invitationId: String(r.invitation_id ?? DEFAULT_INVITATION_ID),
      name: String(r.name),
      relation: String(r.relation ?? 'Bạn bè'),
      message: String(r.message),
      isVisible: Boolean(r.is_visible),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  const db = await readLocalDb();
  const scoped = fetchAll ? db.wishes : db.wishes.filter((w) => w.invitationId === targetId);
  const filtered = includeHidden ? scoped : scoped.filter((w) => w.isVisible);
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createWish(input: {
  invitationId?: string;
  name: string;
  relation: string;
  message: string;
}): Promise<WishEntry> {
  const invitationId = input.invitationId?.trim() || (await getDefaultInvitation()).id;
  const entry: WishEntry = {
    id: `wish-${crypto.randomUUID()}`,
    invitationId,
    name: input.name,
    relation: input.relation || 'Bạn bè',
    message: input.message,
    isVisible: true,
    createdAt: new Date().toISOString(),
  };

  const sql = await getNeonClient();
  if (sql) {
    await sql`
      INSERT INTO wishes (id, invitation_id, name, relation, message, is_visible, created_at)
      VALUES (${entry.id}, ${entry.invitationId}, ${entry.name}, ${entry.relation}, ${entry.message}, ${entry.isVisible}, ${entry.createdAt})
    `;
    return entry;
  }
  const db = await readLocalDb();
  db.wishes.unshift(entry);
  await writeLocalDb(db);
  return entry;
}

export async function updateWishVisibility(
  id: string,
  isVisible: boolean
): Promise<WishEntry | null> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      UPDATE wishes
      SET is_visible = ${isVisible}
      WHERE id = ${id}
      RETURNING id, invitation_id, name, relation, message, is_visible, created_at
    `;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: String(r.id),
      invitationId: String(r.invitation_id ?? DEFAULT_INVITATION_ID),
      name: String(r.name),
      relation: String(r.relation ?? 'Bạn bè'),
      message: String(r.message),
      isVisible: Boolean(r.is_visible),
      createdAt: new Date(String(r.created_at)).toISOString(),
    };
  }
  const db = await readLocalDb();
  const idx = db.wishes.findIndex((w) => w.id === id);
  if (idx === -1) return null;
  db.wishes[idx] = { ...db.wishes[idx], isVisible };
  await writeLocalDb(db);
  return db.wishes[idx];
}

export async function deleteWish(id: string): Promise<boolean> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`DELETE FROM wishes WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }
  const db = await readLocalDb();
  const prevLen = db.wishes.length;
  db.wishes = db.wishes.filter((w) => w.id !== id);
  await writeLocalDb(db);
  return db.wishes.length < prevLen;
}

// ============================================================
// Guests CRUD (scoped by invitationId)
// ============================================================

export async function listGuests(invitationId?: string): Promise<GuestLink[]> {
  const fetchAll = invitationId === '__ALL__';
  const targetId = !fetchAll ? invitationId || (await getDefaultInvitation()).id : '';

  const sql = await getNeonClient();
  if (sql) {
    const rows = fetchAll
      ? await sql`
          SELECT id, invitation_id, name, group_name, created_at
          FROM guests
          ORDER BY created_at DESC
        `
      : await sql`
          SELECT id, invitation_id, name, group_name, created_at
          FROM guests
          WHERE invitation_id = ${targetId}
          ORDER BY created_at DESC
        `;
    return rows.map((r) => ({
      id: String(r.id),
      invitationId: String(r.invitation_id ?? DEFAULT_INVITATION_ID),
      name: String(r.name),
      group: String(r.group_name ?? 'Khách mời'),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  const db = await readLocalDb();
  const scoped = fetchAll ? db.guests : db.guests.filter((g) => g.invitationId === targetId);
  return [...scoped].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createGuests(
  items: Array<{ name: string; group: string }>,
  invitationId?: string
): Promise<GuestLink[]> {
  const targetId = invitationId?.trim() || (await getDefaultInvitation()).id;
  const now = Date.now();
  const entries: GuestLink[] = items.map((item, index) => ({
    id: `guest-${crypto.randomUUID()}`,
    invitationId: targetId,
    name: item.name.trim(),
    group: item.group.trim() || 'Khách mời',
    createdAt: new Date(now + index).toISOString(),
  }));

  const sql = await getNeonClient();
  if (sql) {
    for (const e of entries) {
      await sql`
        INSERT INTO guests (id, invitation_id, name, group_name, created_at)
        VALUES (${e.id}, ${e.invitationId}, ${e.name}, ${e.group}, ${e.createdAt})
      `;
    }
    return entries;
  }
  const db = await readLocalDb();
  db.guests = [...entries, ...db.guests];
  await writeLocalDb(db);
  return entries;
}

export async function deleteGuest(id: string): Promise<boolean> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`DELETE FROM guests WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }
  const db = await readLocalDb();
  const prevLen = db.guests.length;
  db.guests = db.guests.filter((g) => g.id !== id);
  await writeLocalDb(db);
  return db.guests.length < prevLen;
}

// ============================================================
// Admin Password Hash Settings
// ============================================================

export async function getAdminPasswordHash(): Promise<string | null> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`SELECT value FROM admin_settings WHERE key = 'admin_password_hash' LIMIT 1`;
    const val = rows[0]?.value;
    return typeof val === 'string' && val.trim() ? val.trim() : null;
  }
  const db = await readLocalDb();
  return db.adminPasswordHash?.trim() ? db.adminPasswordHash.trim() : null;
}

export async function setAdminPasswordHash(hash: string): Promise<void> {
  const sql = await getNeonClient();
  if (sql) {
    await sql`
      INSERT INTO admin_settings (key, value, updated_at)
      VALUES ('admin_password_hash', ${hash}, NOW())
      ON CONFLICT (key)
      DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
    return;
  }
  const db = await readLocalDb();
  db.adminPasswordHash = hash;
  await writeLocalDb(db);
}

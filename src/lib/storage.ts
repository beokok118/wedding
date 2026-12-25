import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import type { GuestLink, RsvpEntry, RsvpSide, WeddingConfig, WishEntry } from '@/types/wedding';
import { getDatabaseUrlFromEnv } from '@/lib/auth';
import { DEFAULT_GUESTS, DEFAULT_WEDDING_CONFIG, DEFAULT_WISHES } from '@/lib/default-data';

interface LocalDbSchema {
  config: WeddingConfig;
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

function getDefaultDb(): LocalDbSchema {
  return {
    config: structuredClone(DEFAULT_WEDDING_CONFIG),
    rsvps: [],
    wishes: structuredClone(DEFAULT_WISHES),
    guests: structuredClone(DEFAULT_GUESTS),
  };
}

function mergeWithDefaultConfig(partial: Partial<WeddingConfig> | null | undefined): WeddingConfig {
  if (!partial) return structuredClone(DEFAULT_WEDDING_CONFIG);
  return {
    ...DEFAULT_WEDDING_CONFIG,
    ...partial,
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
    return {
      config: mergeWithDefaultConfig(parsed.config),
      rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : [],
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : structuredClone(DEFAULT_WISHES),
      guests: Array.isArray(parsed.guests) ? parsed.guests : structuredClone(DEFAULT_GUESTS),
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
    // Graceful fallback if primary directory is read-only (e.g. serverless without Neon)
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
      CREATE TABLE IF NOT EXISTS rsvps (
        id TEXT PRIMARY KEY,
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

    // Seed config if empty
    const existingConfig = await sql`SELECT id FROM wedding_config WHERE id = 1 LIMIT 1`;
    if (existingConfig.length === 0) {
      await sql`
        INSERT INTO wedding_config (id, data, updated_at)
        VALUES (1, ${JSON.stringify(DEFAULT_WEDDING_CONFIG)}::jsonb, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
    }

    // Seed sample wishes if table is empty
    const existingWishes = await sql`SELECT COUNT(*)::int AS cnt FROM wishes`;
    const wishCount = Number(existingWishes[0]?.cnt ?? 0);
    if (wishCount === 0) {
      for (const w of DEFAULT_WISHES) {
        await sql`
          INSERT INTO wishes (id, name, relation, message, is_visible, created_at)
          VALUES (${w.id}, ${w.name}, ${w.relation}, ${w.message}, ${w.isVisible}, ${w.createdAt})
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }

    schemaInitialized = true;
  }

  return sql;
}

export async function getWeddingConfig(): Promise<WeddingConfig> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`SELECT data FROM wedding_config WHERE id = 1 LIMIT 1`;
    if (rows.length > 0 && rows[0]?.data) {
      return mergeWithDefaultConfig(rows[0].data as Partial<WeddingConfig>);
    }
    return structuredClone(DEFAULT_WEDDING_CONFIG);
  }
  const db = await readLocalDb();
  return db.config;
}

export async function saveWeddingConfig(config: WeddingConfig): Promise<WeddingConfig> {
  const normalized = mergeWithDefaultConfig(config);
  const sql = await getNeonClient();
  if (sql) {
    await sql`
      INSERT INTO wedding_config (id, data, updated_at)
      VALUES (1, ${JSON.stringify(normalized)}::jsonb, NOW())
      ON CONFLICT (id)
      DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `;
    return normalized;
  }
  const db = await readLocalDb();
  db.config = normalized;
  await writeLocalDb(db);
  return normalized;
}

export async function listRsvps(): Promise<RsvpEntry[]> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      SELECT id, name, phone, attending, guest_count, side, message, created_at
      FROM rsvps
      ORDER BY created_at DESC
    `;
    return rows.map((r) => ({
      id: String(r.id),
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
  return [...db.rsvps].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRsvp(input: {
  name: string;
  phone: string;
  attending: boolean;
  guestCount: number;
  side: RsvpSide;
  message: string;
}): Promise<RsvpEntry> {
  const entry: RsvpEntry = {
    id: `rsvp-${crypto.randomUUID()}`,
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
      INSERT INTO rsvps (id, name, phone, attending, guest_count, side, message, created_at)
      VALUES (
        ${entry.id},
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

export async function listWishes(includeHidden = false): Promise<WishEntry[]> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = includeHidden
      ? await sql`
          SELECT id, name, relation, message, is_visible, created_at
          FROM wishes
          ORDER BY created_at DESC
        `
      : await sql`
          SELECT id, name, relation, message, is_visible, created_at
          FROM wishes
          WHERE is_visible = TRUE
          ORDER BY created_at DESC
        `;
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      relation: String(r.relation ?? 'Bạn bè'),
      message: String(r.message),
      isVisible: Boolean(r.is_visible),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  const db = await readLocalDb();
  const filtered = includeHidden ? db.wishes : db.wishes.filter((w) => w.isVisible);
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createWish(input: {
  name: string;
  relation: string;
  message: string;
}): Promise<WishEntry> {
  const entry: WishEntry = {
    id: `wish-${crypto.randomUUID()}`,
    name: input.name,
    relation: input.relation || 'Bạn bè',
    message: input.message,
    isVisible: true,
    createdAt: new Date().toISOString(),
  };

  const sql = await getNeonClient();
  if (sql) {
    await sql`
      INSERT INTO wishes (id, name, relation, message, is_visible, created_at)
      VALUES (${entry.id}, ${entry.name}, ${entry.relation}, ${entry.message}, ${entry.isVisible}, ${entry.createdAt})
    `;
    return entry;
  }
  const db = await readLocalDb();
  db.wishes.unshift(entry);
  await writeLocalDb(db);
  return entry;
}

export async function updateWishVisibility(id: string, isVisible: boolean): Promise<WishEntry | null> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      UPDATE wishes
      SET is_visible = ${isVisible}
      WHERE id = ${id}
      RETURNING id, name, relation, message, is_visible, created_at
    `;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: String(r.id),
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

export async function listGuests(): Promise<GuestLink[]> {
  const sql = await getNeonClient();
  if (sql) {
    const rows = await sql`
      SELECT id, name, group_name, created_at
      FROM guests
      ORDER BY created_at DESC
    `;
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      group: String(r.group_name ?? 'Khách mời'),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  const db = await readLocalDb();
  return [...db.guests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createGuests(
  items: Array<{ name: string; group: string }>
): Promise<GuestLink[]> {
  const now = Date.now();
  const entries: GuestLink[] = items.map((item, index) => ({
    id: `guest-${crypto.randomUUID()}`,
    name: item.name.trim(),
    group: item.group.trim() || 'Khách mời',
    createdAt: new Date(now + index).toISOString(),
  }));

  const sql = await getNeonClient();
  if (sql) {
    for (const e of entries) {
      await sql`
        INSERT INTO guests (id, name, group_name, created_at)
        VALUES (${e.id}, ${e.name}, ${e.group}, ${e.createdAt})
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

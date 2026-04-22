import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('outfitai.db');

  // Enable WAL mode for better performance
  await db.execAsync('PRAGMA journal_mode = WAL;');

  // Create tables
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS wardrobe_items (
      id TEXT PRIMARY KEY NOT NULL,
      file_uri TEXT NOT NULL,
      type TEXT NOT NULL,
      colors TEXT NOT NULL DEFAULT '[]',
      pattern TEXT NOT NULL DEFAULT 'solid',
      season TEXT NOT NULL DEFAULT '[]',
      style_tags TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Tops',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS outfits (
      id TEXT PRIMARY KEY NOT NULL,
      style_name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      occasions TEXT NOT NULL DEFAULT '[]',
      is_favorite INTEGER NOT NULL DEFAULT 0,
      worn_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS outfit_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      outfit_id TEXT NOT NULL,
      wardrobe_item_id TEXT NOT NULL,
      FOREIGN KEY (outfit_id) REFERENCES outfits(id) ON DELETE CASCADE,
      FOREIGN KEY (wardrobe_item_id) REFERENCES wardrobe_items(id) ON DELETE CASCADE
    );
  `);

  return db;
}

// --- WardrobeItem CRUD ---

export interface WardrobeItemRow {
  id: string;
  file_uri: string;
  type: string;
  colors: string;
  pattern: string;
  season: string;
  style_tags: string;
  description: string;
  category: string;
  created_at: string;
  updated_at: string;
}

export async function insertWardrobeItem(item: WardrobeItemRow): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO wardrobe_items (id, file_uri, type, colors, pattern, season, style_tags, description, category)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    item.id,
    item.file_uri,
    item.type,
    item.colors,
    item.pattern,
    item.season,
    item.style_tags,
    item.description,
    item.category
  );
}

export async function getAllWardrobeItems(): Promise<WardrobeItemRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<WardrobeItemRow>(
    'SELECT * FROM wardrobe_items ORDER BY created_at DESC'
  );
}

export async function getWardrobeItemsByCategory(category: string): Promise<WardrobeItemRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<WardrobeItemRow>(
    'SELECT * FROM wardrobe_items WHERE category = ? ORDER BY created_at DESC',
    category
  );
}

export async function deleteWardrobeItem(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM wardrobe_items WHERE id = ?', id);
}

// --- Outfit CRUD ---

export interface OutfitRow {
  id: string;
  style_name: string;
  description: string;
  occasions: string;
  is_favorite: number;
  worn_date: string | null;
  created_at: string;
}

export async function insertOutfit(outfit: OutfitRow, itemIds: string[]): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO outfits (id, style_name, description, occasions, is_favorite, worn_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    outfit.id,
    outfit.style_name,
    outfit.description,
    outfit.occasions,
    outfit.is_favorite,
    outfit.worn_date
  );
  for (const itemId of itemIds) {
    await db.runAsync(
      `INSERT INTO outfit_items (outfit_id, wardrobe_item_id) VALUES (?, ?)`,
      outfit.id,
      itemId
    );
  }
}

export async function getAllOutfits(): Promise<OutfitRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<OutfitRow>(
    'SELECT * FROM outfits ORDER BY created_at DESC'
  );
}

export async function getFavoriteOutfits(): Promise<OutfitRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<OutfitRow>(
    'SELECT * FROM outfits WHERE is_favorite = 1 ORDER BY created_at DESC'
  );
}

export async function getOutfitItems(outfitId: string): Promise<WardrobeItemRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<WardrobeItemRow>(
    `SELECT wi.* FROM wardrobe_items wi
     JOIN outfit_items oi ON wi.id = oi.wardrobe_item_id
     WHERE oi.outfit_id = ?`,
    outfitId
  );
}

export async function toggleOutfitFavorite(id: string, isFavorite: boolean): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE outfits SET is_favorite = ? WHERE id = ?',
    isFavorite ? 1 : 0,
    id
  );
}

export async function setOutfitWornDate(id: string, date: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE outfits SET worn_date = ? WHERE id = ?',
    date,
    id
  );
}

export async function deleteOutfit(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM outfit_items WHERE outfit_id = ?', id);
  await db.runAsync('DELETE FROM outfits WHERE id = ?', id);
}

export async function getOutfitsByDate(date: string): Promise<OutfitRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<OutfitRow>(
    'SELECT * FROM outfits WHERE worn_date = ? ORDER BY created_at DESC',
    date
  );
}

export async function getItemStats(): Promise<{
  totalItems: number;
  totalOutfits: number;
  favoriteOutfits: number;
  mostWornItems: Array<{ id: string; type: string; count: number }>;
  leastUsedItems: WardrobeItemRow[];
}> {
  const db = await getDatabase();

  const totalItems = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM wardrobe_items'
  );
  const totalOutfits = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM outfits'
  );
  const favoriteOutfits = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM outfits WHERE is_favorite = 1'
  );

  const mostWornItems = await db.getAllAsync<{ id: string; type: string; count: number }>(
    `SELECT wi.id, wi.type, COUNT(oi.id) as count
     FROM wardrobe_items wi
     JOIN outfit_items oi ON wi.id = oi.wardrobe_item_id
     GROUP BY wi.id
     ORDER BY count DESC
     LIMIT 5`
  );

  const leastUsedItems = await db.getAllAsync<WardrobeItemRow>(
    `SELECT wi.* FROM wardrobe_items wi
     LEFT JOIN outfit_items oi ON wi.id = oi.wardrobe_item_id
     WHERE oi.id IS NULL
     ORDER BY wi.created_at ASC
     LIMIT 5`
  );

  return {
    totalItems: totalItems?.count ?? 0,
    totalOutfits: totalOutfits?.count ?? 0,
    favoriteOutfits: favoriteOutfits?.count ?? 0,
    mostWornItems,
    leastUsedItems,
  };
}

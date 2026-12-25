import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'kscl.db');

let dbInstance = null;

const DEFAULT_BLOCKS = [
  {
    id: 'air',
    label: 'Air Quality',
    mode: 'live',
    api_url: 'https://air.kietscl.tech/api/r/d9cb957b7cc6f6c02b43138bbef689466dc2104595c119c6',
    website_url: 'https://air.kietscl.tech',
  },
  {
    id: 'water',
    label: 'Water Tank',
    mode: 'demo',
    api_url: '',
    website_url: 'https://campus-iot.example.com/water-tank',
  },
  {
    id: 'rainwater',
    label: 'Rainwater',
    mode: 'demo',
    api_url: '',
    website_url: 'https://campus-iot.example.com/rainwater',
  },
  {
    id: 'solar',
    label: 'Solar Grid',
    mode: 'demo',
    api_url: '',
    website_url: 'https://campus-iot.example.com/solar',
  },
  {
    id: 'weather',
    label: 'Weather',
    mode: 'live',
    api_url:
      'https://api.open-meteo.com/v1/forecast?latitude=16.9891&longitude=82.2475&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,precipitation&hourly=uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3',
    website_url: 'https://open-meteo.com/',
  },
];

export function getDb() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS sensor_blocks (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'demo',
      api_url TEXT NOT NULL DEFAULT '',
      website_url TEXT NOT NULL DEFAULT '',
      last_payload TEXT DEFAULT NULL,
      last_fetched_at TEXT DEFAULT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM sensor_blocks').get();
  if (!countRow || countRow.cnt === 0) {
    const insert = db.prepare(`
      INSERT INTO sensor_blocks (id, label, mode, api_url, website_url, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    for (const b of DEFAULT_BLOCKS) {
      insert.run(b.id, b.label, b.mode, b.api_url, b.website_url, now);
    }
  }

  dbInstance = db;
  return dbInstance;
}

export function listBlocks() {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT id, label, mode, api_url, website_url, last_payload, last_fetched_at, updated_at FROM sensor_blocks'
    )
    .all();

  return rows.map((r) => ({
    ...r,
    last_payload: r.last_payload ? JSON.parse(r.last_payload) : null,
  }));
}

export function updateBlocks(blocks) {
  const db = getDb();
  const stmt = db.prepare(`
    UPDATE sensor_blocks
    SET mode = ?, api_url = ?, website_url = ?, updated_at = ?
    WHERE id = ?
  `);
  const now = new Date().toISOString();
  for (const b of blocks) {
    stmt.run(b.mode || 'demo', b.api_url || '', b.website_url || '', now, b.id);
  }
  return listBlocks();
}

export async function fetchBlockFromApi(id, overrideUrl) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, api_url FROM sensor_blocks WHERE id = ?')
    .get(id);
  const targetUrl = (overrideUrl !== undefined ? overrideUrl : row?.api_url || '').trim();
  if (!targetUrl) {
    throw new Error('No API URL configured for this block');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    const now = new Date().toISOString();
    db.prepare(
      'UPDATE sensor_blocks SET last_payload = ?, last_fetched_at = ? WHERE id = ?'
    ).run(JSON.stringify(data), now, id);
    return { id, payload: data, fetchedAt: now };
  } finally {
    clearTimeout(timeout);
  }
}

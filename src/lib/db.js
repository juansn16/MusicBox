import Dexie from 'dexie';

function openHandlesDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('musicbox-handles', 1);
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains('handles')) {
        d.createObjectStore('handles', { keyPath: 'id' });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

async function saveHandle(id, handle) {
  const d = await openHandlesDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('handles', 'readwrite');
    tx.objectStore('handles').put({ id, handle });
    tx.oncomplete = () => { d.close(); resolve(); };
    tx.onerror = (e) => { d.close(); reject(e.target.error); };
  });
}

async function getHandle(id) {
  const d = await openHandlesDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('handles', 'readonly');
    const req = tx.objectStore('handles').get(id);
    req.onsuccess = () => { d.close(); resolve(req.result?.handle || null); };
    req.onerror = (e) => { d.close(); reject(e.target.error); };
  });
}

async function getAllHandles() {
  const d = await openHandlesDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('handles', 'readonly');
    const req = tx.objectStore('handles').getAll();
    req.onsuccess = () => { d.close(); resolve(req.result || []); };
    req.onerror = (e) => { d.close(); reject(e.target.error); };
  });
}

async function deleteHandle(id) {
  const d = await openHandlesDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('handles', 'readwrite');
    tx.objectStore('handles').delete(id);
    tx.oncomplete = () => { d.close(); resolve(); };
    tx.onerror = (e) => { d.close(); reject(e.target.error); };
  });
}

const db = new Dexie('musicbox-db-v3');

db.version(1).stores({
  config: 'id',
  songCache: '&id',
  dirsMeta: '&id',
});

indexedDB.deleteDatabase('musicbox-db');

export async function getAllDirs() {
  const metas = await db.dirsMeta.toArray();
  const records = await getAllHandles();
  const map = {};
  for (const r of records) map[r.id] = r.handle;
  return metas.map(m => ({ ...m, handle: map[m.id] || null })).filter(d => d.handle);
}

export async function addDir(dir) {
  await db.dirsMeta.add({
    id: dir.id,
    name: dir.name,
    excludedFiles: dir.excludedFiles || [],
  });
  await saveHandle(dir.id, dir.handle);
}

export async function removeDir(id) {
  await db.dirsMeta.delete(id);
  await deleteHandle(id);
  await db.songCache.where('id').startsWith(id + '|').delete();
}

export async function updateDir(dir) {
  await db.dirsMeta.put({
    id: dir.id,
    name: dir.name,
    excludedFiles: dir.excludedFiles || [],
  });
  if (dir.handle) {
    await saveHandle(dir.id, dir.handle);
  }
}

export async function getCachedSong(cacheKey) {
  return await db.songCache.get(cacheKey) || null;
}

export async function saveCachedSong(song) {
  await db.songCache.put(song);
}

export default db;

import { getCachedSong, saveCachedSong } from './db.js';

const AUDIO_EXTS = ['.mp3', '.flac', '.wav', '.ogg', '.m4a', '.aac'];

function isAudioFile(name) {
  const ext = name.toLowerCase().slice(name.lastIndexOf('.'));
  return AUDIO_EXTS.includes(ext);
}

async function* walkDirectory(handle, path = '') {
  for await (const entry of handle.values()) {
    const relPath = path ? `${path}/${entry.name}` : entry.name;
    if (entry.kind === 'directory') {
      yield* walkDirectory(entry, relPath);
    } else if (entry.kind === 'file' && isAudioFile(entry.name)) {
      const file = await entry.getFile();
      yield { file, relativePath: relPath };
    }
  }
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return 'song_' + Math.abs(hash).toString(36);
}

async function readTags(file) {
  const { default: jsmediatags } = await import('jsmediatags');
  try {
    const tags = await new Promise((resolve, reject) => {
      jsmediatags.read(file, {
        onSuccess: (data) => resolve(data.tags),
        onError: (err) => reject(err),
      });
    });
    const cover = tags.picture
      ? `data:${tags.picture.format};base64,${arrayBufferToBase64(tags.picture.data)}`
      : null;
    return {
      title: tags.title || file.name.replace(/\.[^/.]+$/, ''),
      artist: tags.artist || 'Unknown Artist',
      album: tags.album || '',
      cover,
    };
  } catch {
    return {
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Unknown Artist',
      album: '',
      cover: null,
    };
  }
}

function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function requestDirectoryPicker() {
  if (!window.showDirectoryPicker) {
    throw new Error('File System Access API is not supported in this browser.');
  }
  return await window.showDirectoryPicker({ mode: 'read' });
}

export async function verifyPermission(handle) {
  if ((await handle.queryPermission({ mode: 'read' })) === 'granted') {
    return true;
  }
  const result = await handle.requestPermission({ mode: 'read' });
  return result === 'granted';
}

export async function createDirEntry(handle) {
  const id = 'dir_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  return {
    id,
    name: handle.name,
    handle,
    excludedFiles: [],
  };
}

export async function listAudioFiles(handle, basePath = '') {
  const files = [];
  for await (const entry of handle.values()) {
    const relPath = basePath ? `${basePath}/${entry.name}` : entry.name;
    if (entry.kind === 'directory') {
      const subFiles = await listAudioFiles(entry, relPath);
      files.push(...subFiles);
    } else if (entry.kind === 'file' && isAudioFile(entry.name)) {
      files.push(relPath);
    }
  }
  return files;
}

async function processFile(file, relativePath, dirId, onProgress) {
  const cacheKey = dirId + '|' + relativePath;
  const songId = hashString(cacheKey);

  const cached = await getCachedSong(cacheKey);

  let title, artist, album, cover;

  if (cached && cached.lastModified === file.lastModified) {
    title = cached.title;
    artist = cached.artist;
    album = cached.album;
    cover = cached.cover;
  } else {
    const tags = await readTags(file);
    title = tags.title;
    artist = tags.artist;
    album = tags.album;
    cover = tags.cover;

    await saveCachedSong({
      id: cacheKey,
      dirId,
      relativePath,
      title,
      artist,
      album,
      cover,
      lastModified: file.lastModified,
    });
  }

  return {
    id: songId,
    dirId,
    relativePath,
    title,
    artist,
    album,
    cover,
    file,
    url: URL.createObjectURL(file),
    duration: 0,
  };
}

export async function scanSingleDirectory(dirEntry, onProgress) {
  const { id: dirId, handle, excludedFiles = [] } = dirEntry;
  const excludeSet = new Set(excludedFiles);

  const entries = [];
  for await (const entry of walkDirectory(handle)) {
    entries.push(entry);
  }

  const included = entries.filter(e => !excludeSet.has(e.relativePath));
  if (included.length === 0) return [];

  onProgress(0, included.length, `Scanning ${dirEntry.name}...`);

  const songs = [];
  for (let i = 0; i < included.length; i++) {
    const { file, relativePath } = included[i];
    onProgress(i + 1, included.length, file.name);
    const song = await processFile(file, relativePath, dirId, onProgress);
    songs.push(song);
  }

  return songs;
}

export async function scanAllDirectories(dirEntries, onProgress) {
  const allSongs = [];
  let grandTotal = 0;

  for (const dir of dirEntries) {
    const excludeSet = new Set(dir.excludedFiles || []);
    for await (const entry of walkDirectory(dir.handle)) {
      if (!excludeSet.has(entry.relativePath)) {
        grandTotal++;
      }
    }
  }

  if (grandTotal === 0) return [];

  onProgress(0, grandTotal, 'Reading metadata...');

  let processed = 0;

  for (const dir of dirEntries) {
    const { id: dirId, excludedFiles = [] } = dir;
    const excludeSet = new Set(excludedFiles);

    for await (const { file, relativePath } of walkDirectory(dir.handle)) {
      if (excludeSet.has(relativePath)) continue;
      processed++;
      onProgress(processed, grandTotal, file.name);
      const song = await processFile(file, relativePath, dirId, onProgress);
      allSongs.push(song);
    }
  }

  return allSongs;
}

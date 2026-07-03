<script>
  import { onMount } from 'svelte';
  import { store } from './lib/musicStore.svelte.js';
  import { getAllDirs, addDir as dbAddDir, removeDir as dbRemoveDir, updateDir as dbUpdateDir } from './lib/db.js';
  import { requestDirectoryPicker, verifyPermission, createDirEntry, scanSingleDirectory, scanAllDirectories, listAudioFiles } from './lib/musicScanner.js';
  import Sidebar from './lib/Sidebar.svelte';
  import MainContent from './lib/MainContent.svelte';
  import NowPlaying from './lib/NowPlaying.svelte';
  import SettingsPanel from './lib/SettingsPanel.svelte';
  import PlaylistModal from './lib/PlaylistModal.svelte';

  onMount(() => {
    const audio = new Audio();
    store.audioEl = audio;
    audio.volume = store.volume;

    audio.addEventListener('timeupdate', () => {
      store.currentTime = audio.currentTime;
    });

    audio.addEventListener('loadedmetadata', () => {
      store.duration = audio.duration;
    });

    audio.addEventListener('ended', () => {
      if (store.repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else if (store.repeatMode === 'all' || store.currentIndex < store.songs.length - 1) {
        store.nextSong();
      } else {
        store.isPlaying = false;
      }
    });

    audio.addEventListener('play', () => {
      store.isPlaying = true;
    });

    audio.addEventListener('pause', () => {
      store.isPlaying = false;
    });

    const savedGradient = localStorage.getItem('music_player_bg_gradient');
    if (savedGradient) {
      document.documentElement.style.setProperty('--bg-gradient', savedGradient);
    }

    const savedVolume = localStorage.getItem('music_player_volume');
    if (savedVolume !== null) {
      audio.volume = parseFloat(savedVolume);
    }

    const sleepTimerInterval = setInterval(() => {
      if (store.sleepTimer.active) {
        const remaining = Math.max(0, Math.floor((store.sleepTimer.endTime - Date.now()) / 1000));
        store.sleepTimer = { ...store.sleepTimer, remaining };
        if (remaining <= 0) {
          store.cancelSleepTimer();
          audio.pause();
        }
      }
    }, 1000);

    initDirectories();

    return () => {
      clearInterval(sleepTimerInterval);
    };
  });

  async function initDirectories() {
    const dirs = await getAllDirs();
    store.setDirs(dirs);

    if (dirs.length === 0) return;

    const grantedDirs = [];

    for (const dir of dirs) {
      const ok = await verifyPermission(dir.handle);
      if (ok) grantedDirs.push(dir);
    }

    if (grantedDirs.length > 0) {
      await runScanAll(grantedDirs);
    }
  }

  async function handleAddDirectory() {
    try {
      const handle = await requestDirectoryPicker();
      const dirEntry = await createDirEntry(handle);
      await dbAddDir(dirEntry);
      store.addDir(dirEntry);
      await runScanAll(store.dirs);
    } catch (err) {
      if (err.name !== 'AbortError' && err.name !== 'SecurityError') {
        console.error('Error selecting directory:', err);
      }
    }
  }

  async function handleRemoveDirectory(dirId) {
    await dbRemoveDir(dirId);
    store.removeDir(dirId);
  }

  async function handleRescanDirectory(dirId) {
    const dir = store.dirs.find(d => d.id === dirId);
    if (!dir) return;
    const ok = await verifyPermission(dir.handle);
    if (!ok) return;
    store.isScanning = true;
    store.scanProgress = { current: 0, total: 0, label: `Scanning ${dir.name}...` };
    try {
      const scannedSongs = await scanSingleDirectory(dir, (current, total, label) => {
        store.scanProgress = { current, total, label };
      });
      const otherSongs = store.songs.filter(s => s.dirId !== dirId);
      store.loadSongsFromScan([...otherSongs, ...scannedSongs]);
    } catch (err) {
      console.error('Rescan error:', err);
    } finally {
      store.isScanning = false;
    }
  }

  async function handleToggleExclusion(dirId, relativePath) {
    const dir = store.dirs.find(d => d.id === dirId);
    if (!dir) return;
    const excluded = dir.excludedFiles || [];
    let newExcluded;
    if (excluded.includes(relativePath)) {
      newExcluded = excluded.filter(p => p !== relativePath);
    } else {
      newExcluded = [...excluded, relativePath];
    }
    const updated = { ...dir, excludedFiles: newExcluded };
    await dbUpdateDir(updated);
    store.updateDir(updated);
  }

  async function runScanAll(dirList) {
    if (!dirList || dirList.length === 0) return;
    store.isScanning = true;
    store.scanProgress = { current: 0, total: 0, label: 'Starting scan...' };
    try {
      const songs = await scanAllDirectories(dirList, (current, total, label) => {
        store.scanProgress = { current, total, label };
      });
      store.loadSongsFromScan(songs);
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      store.isScanning = false;
    }
  }
</script>

<div class="app-layout">
  <div class="sidebar-col">
    <Sidebar onSelectDirectory={handleAddDirectory} />
  </div>
  <MainContent
    onAddDirectory={handleAddDirectory}
    onRemoveDirectory={handleRemoveDirectory}
    onRescanDirectory={handleRescanDirectory}
    onToggleExclusion={handleToggleExclusion}
  />
  <div class="nowplaying-col">
    <NowPlaying />
  </div>
</div>

{#if store.showSettings}
  <SettingsPanel />
{/if}

{#if store.showPlaylistModal}
  <PlaylistModal />
{/if}

<style>
  .app-layout {
    display: grid;
    grid-template-columns: var(--sidebar-width) 1fr var(--nowplaying-width);
    gap: 16px;
    height: 100vh;
    padding: 16px;
    overflow: hidden;
    background: var(--bg-gradient);
    transition: background 0.6s ease;
  }

  .sidebar-col {
    height: 100%;
    overflow: hidden;
  }

  .nowplaying-col {
    height: 100%;
    overflow: hidden;
  }

  @media (max-width: 1100px) {
    .app-layout {
      grid-template-columns: 60px 1fr;
    }
    .nowplaying-col {
      display: none;
    }
  }

  @media (max-width: 700px) {
    .app-layout {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
    }
    .sidebar-col {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: auto;
      z-index: 50;
    }
    .sidebar-col :global(.sidebar) {
      flex-direction: row;
      height: auto;
      padding: 8px 12px;
      border-radius: 0;
      backdrop-filter: blur(24px);
    }
    .sidebar-col :global(.sidebar-inner) {
      flex-direction: row;
      align-items: center;
      width: 100%;
    }
    .sidebar-col :global(.logo-area),
    .sidebar-col :global(.sidebar-bottom) {
      display: none;
    }
    .sidebar-col :global(.nav-items) {
      flex-direction: row;
      justify-content: space-around;
      flex: 1;
    }
    .sidebar-col :global(.nav-item) {
      flex-direction: column;
      gap: 4px;
      padding: 6px;
    }
    .sidebar-col :global(.nav-label) {
      font-size: 10px;
    }
  }
</style>

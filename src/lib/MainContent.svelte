<script>
  import { store } from './musicStore.svelte.js';
  import { listAudioFiles } from './musicScanner.js';
  import AlbumGrid from './AlbumGrid.svelte';
  import SongTable from './SongTable.svelte';
  import PlaylistDetail from './PlaylistDetail.svelte';

  let {
    onAddDirectory,
    onRemoveDirectory,
    onRescanDirectory,
    onToggleExclusion,
  } = $props();

  let currentView = $derived(store.currentView);
  let isScanning = $derived(store.isScanning);
  let scanProgress = $derived(store.scanProgress);
  let dirs = $derived(store.dirs);
  let hasSongs = $derived(store.songs.length > 0);

  let showSetup = $derived(dirs.length === 0 && !hasSongs);
  let showReGrant = $derived(dirs.length > 0 && !hasSongs);

  let progressPct = $derived(
    scanProgress.total > 0 ? Math.round((scanProgress.current / scanProgress.total) * 100) : 0
  );

  let expandedDir = $state(null);
  let dirFiles = $state({});
  let loadingFiles = $state({});

  async function toggleExpand(dir) {
    if (expandedDir === dir.id) {
      expandedDir = null;
      return;
    }
    expandedDir = dir.id;
    if (dirFiles[dir.id] === undefined) {
      loadingFiles[dir.id] = true;
      try {
        const files = await listAudioFiles(dir.handle);
        dirFiles[dir.id] = files;
      } catch {
        dirFiles[dir.id] = [];
      }
      loadingFiles[dir.id] = false;
    }
  }

  function isExcluded(dirId, path) {
    const dir = dirs.find(d => d.id === dirId);
    return dir ? (dir.excludedFiles || []).includes(path) : false;
  }

  function songCount(dirId) {
    return store.songs.filter(s => s.dirId === dirId).length;
  }

  function handleRemove(dirId, e) {
    e.stopPropagation();
    if (confirm('Remove this folder and its songs from the library?')) {
      onRemoveDirectory(dirId);
    }
  }
</script>

<main class="main-content">
  {#if currentView === 'home'}
    {#if isScanning}
      <div class="scan-progress glass animate-in">
        <div class="scan-header">
          <h3>Scanning music folders...</h3>
          <span class="scan-count">{scanProgress.current} / {scanProgress.total} songs</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: {progressPct}%"></div>
        </div>
        <p class="scan-label">{scanProgress.label}</p>
      </div>
    {:else if showSetup}
      <div class="view-placeholder glass animate-in">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        <h3>Your music awaits</h3>
        <p>Add a music folder to get started</p>
        <button class="sync-btn glass-sm" onclick={onAddDirectory}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Open Music Folder
        </button>
      </div>
    {:else if showReGrant}
      <div class="view-placeholder glass animate-in">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <h3>Permission needed</h3>
        <p>Go to Library and rescan your folders to restore access.</p>
        <button class="sync-btn glass-sm" onclick={() => { store.currentView = 'library'; }}>
          Open Library
        </button>
      </div>
    {:else}
      <AlbumGrid />
      <SongTable />
    {/if}
  {:else if currentView === 'songs'}
    <SongTable />
  {:else if currentView === 'library'}
    <div class="library-view animate-in">
      <div class="library-header">
        <h2>Library</h2>
        <button class="add-dir-btn glass-sm" onclick={onAddDirectory}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Folder
        </button>
      </div>

      {#if dirs.length === 0}
        <div class="view-placeholder glass">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          <h3>No folders yet</h3>
          <p>Add a music folder to start building your library</p>
        </div>
      {:else}
        <div class="dir-list">
          {#each dirs as dir}
            <div class="dir-card glass-sm">
              <div class="dir-main" role="button" tabindex="0" onclick={() => toggleExpand(dir)} onkeydown={(e) => { if (e.key === 'Enter') toggleExpand(dir); }}>
                <div class="dir-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.6"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                </div>
                <div class="dir-info">
                  <span class="dir-name">{dir.name}</span>
                  <span class="dir-path">{dir.handle.name}</span>
                </div>
                <span class="dir-count">{songCount(dir.id)} songs</span>
                <div class="dir-actions">
                  <button class="dir-btn" onclick={() => onRescanDirectory(dir.id)} title="Rescan">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                  </button>
                  <button class="dir-btn dir-remove" onclick={(e) => handleRemove(dir.id, e)} title="Remove">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                  <span class="expand-arrow">{expandedDir === dir.id ? '▼' : '▶'}</span>
                </div>
              </div>

              {#if expandedDir === dir.id}
                <div class="dir-exclusions">
                  {#if loadingFiles[dir.id]}
                    <p class="ex-loading">Scanning files...</p>
                  {:else if dirFiles[dir.id]}
                    <div class="ex-list">
                      {#each dirFiles[dir.id] as filePath}
                        {@const excluded = isExcluded(dir.id, filePath)}
                        <button class="ex-row" class:excluded onclick={() => onToggleExclusion(dir.id, filePath)}>
                          <span class="ex-check">{excluded ? '☑' : '☐'}</span>
                          <span class="ex-path">{filePath}</span>
                          {#if excluded}
                            <span class="ex-badge">excluded</span>
                          {/if}
                        </button>
                      {/each}
                    </div>
                  {:else}
                    <p class="ex-empty">No audio files found</p>
                  {/if}
                  <p class="ex-hint">Changes apply on next Rescan</p>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {:else if currentView === 'playlists'}
    <div class="playlists-view animate-in">
      {#if store.selectedPlaylistId}
        <PlaylistDetail playlistId={store.selectedPlaylistId} />
      {:else if store.playlists.length === 0}
        <div class="view-placeholder glass">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3"><path d="M9 18h6"/><path d="M3 6h18"/><path d="M3 12h12"/><path d="M19 16v6"/><path d="M22 19h-6"/></svg>
          <h3>Playlists</h3>
          <p>Create playlists to organize your music</p>
          <button class="create-pl-btn glass-sm" onclick={() => { store.showPlaylistModal = true; store.playlistModalMode = 'create'; }}>
            + Create Playlist
          </button>
        </div>
      {:else}
        <div class="playlists-grid">
          {#each store.playlists as playlist}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div class="playlist-card glass-sm" role="button" tabindex="0" onclick={() => { store.selectedPlaylistId = playlist.id; }} onkeydown={(e) => { if (e.key === 'Enter') store.selectedPlaylistId = playlist.id; }}>
              <div class="pl-header">
                <h3>{playlist.name}</h3>
                <button class="pl-delete" onclick={(e) => { e.stopPropagation(); store.deletePlaylist(playlist.id); }} title="Delete playlist">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
              <p class="pl-count">{playlist.songs.length} songs</p>
              <div class="pl-songs">
                {#each playlist.songs.slice(0, 5) as songId}
                  {@const song = store.songs.find(s => s.id === songId)}
                  {#if song}
                    <div class="pl-song-row">
                      <span class="pl-song-title">{song.title || 'Unknown'}</span>
                    </div>
                  {/if}
                {/each}
                {#if playlist.songs.length === 0}
                  <span class="pl-empty">Empty playlist</span>
                {/if}
              </div>
            </div>
          {/each}
          <button class="playlist-card add-pl-card glass-sm" onclick={() => { store.showPlaylistModal = true; store.playlistModalMode = 'create'; }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" opacity="0.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>New Playlist</span>
          </button>
        </div>
      {/if}
    </div>
  {:else if currentView === 'favorites'}
    <div class="favorites-view animate-in">
      <SongTable />
    </div>
  {/if}
</main>

<style>
  .main-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow-y: auto;
    height: 100%;
    min-height: 0;
  }

  .view-placeholder {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 40px;
    text-align: center;
  }

  .view-placeholder h3 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .view-placeholder p {
    font-size: 14px;
    color: var(--text-tertiary);
    max-width: 260px;
  }

  .scan-progress {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .scan-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .scan-header h3 {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .scan-count {
    font-size: 13px;
    color: var(--text-secondary);
  }

  .progress-track {
    height: 4px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 4px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-pink), var(--accent-purple));
    border-radius: 4px;
    transition: width 0.15s ease;
  }

  .scan-label {
    font-size: 12px;
    color: var(--text-tertiary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sync-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 32px;
    font-size: 15px;
    font-weight: 500;
    color: var(--text-primary);
    margin-top: 12px;
    transition: all 0.2s;
    border-radius: var(--radius-md);
  }

  .sync-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-1px);
  }

  .library-view {
    display: flex;
    flex-direction: column;
    gap: 12px;
    flex: 1;
  }

  .library-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .library-header h2 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.3px;
  }

  .add-dir-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .add-dir-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.08);
  }

  .dir-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .dir-card {
    overflow: hidden;
    transition: all 0.2s;
  }

  .dir-main {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    cursor: pointer;
    transition: background 0.15s;
  }

  .dir-main:hover {
    background: rgba(255, 255, 255, 0.04);
  }

  .dir-icon {
    display: flex;
    color: var(--accent-blue);
    flex-shrink: 0;
  }

  .dir-info {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .dir-name {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
  }

  .dir-path {
    font-size: 11px;
    color: var(--text-tertiary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dir-count {
    font-size: 12px;
    color: var(--text-secondary);
    white-space: nowrap;
    margin-right: 8px;
  }

  .dir-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .dir-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    color: var(--text-tertiary);
    transition: all 0.15s;
  }

  .dir-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }

  .dir-remove:hover {
    background: rgba(255, 45, 85, 0.15);
    color: #ff2d55;
  }

  .expand-arrow {
    font-size: 10px;
    color: var(--text-tertiary);
    width: 16px;
    text-align: center;
  }

  .dir-exclusions {
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    padding: 8px 16px 12px;
  }

  .ex-loading,
  .ex-empty {
    font-size: 12px;
    color: var(--text-tertiary);
    padding: 8px 0;
    text-align: center;
  }

  .ex-list {
    display: flex;
    flex-direction: column;
    max-height: 300px;
    overflow-y: auto;
    gap: 1px;
  }

  .ex-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 8px;
    border-radius: 4px;
    font-size: 12px;
    color: var(--text-secondary);
    text-align: left;
    transition: background 0.1s;
  }

  .ex-row:hover {
    background: rgba(255, 255, 255, 0.04);
  }

  .ex-row.excluded {
    color: var(--text-tertiary);
  }

  .ex-check {
    font-size: 14px;
    width: 18px;
    flex-shrink: 0;
  }

  .ex-path {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ex-badge {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 4px;
    background: rgba(255, 45, 85, 0.15);
    color: #ff2d55;
    flex-shrink: 0;
  }

  .ex-hint {
    font-size: 10px;
    color: var(--text-tertiary);
    text-align: center;
    padding-top: 6px;
    opacity: 0.6;
  }

  .playlists-view {
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
  }

  .playlists-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 14px;
  }

  .playlist-card {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .playlist-card:hover {
    background: rgba(255, 255, 255, 0.08);
    transform: translateY(-1px);
  }

  .pl-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .pl-header h3 {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .pl-delete {
    color: var(--text-tertiary);
    padding: 4px;
    border-radius: 4px;
    transition: all 0.2s;
  }

  .pl-delete:hover {
    color: var(--accent-pink);
    background: rgba(255, 45, 135, 0.1);
  }

  .pl-count {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .pl-songs {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .pl-song-title {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .pl-empty {
    font-size: 12px;
    color: var(--text-tertiary);
    font-style: italic;
  }

  .add-pl-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 100px;
    border: 2px dashed rgba(255, 255, 255, 0.1);
    color: var(--text-secondary);
    font-size: 14px;
  }

  .add-pl-card:hover {
    border-color: var(--accent-pink);
    color: var(--accent-pink);
  }

  .create-pl-btn {
    padding: 10px 24px;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-primary);
    margin-top: 8px;
    transition: all 0.2s;
  }

  .create-pl-btn:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .favorites-view {
    display: flex;
    flex-direction: column;
    flex: 1;
  }
</style>

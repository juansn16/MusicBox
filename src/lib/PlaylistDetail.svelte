<script>
  import { icons } from './icons.js';
  import { store } from './musicStore.svelte.js';

  let { playlistId } = $props();

  let playlist = $derived(store.playlists.find(p => p.id === playlistId));
  let songRows = $derived(
    playlist
      ? playlist.songs.map(sid => store.songs.find(s => s.id === sid)).filter(Boolean)
      : []
  );

  let dragIdx = $state(-1);
  let dragTargetIdx = $state(-1);
  let dragOffsetY = $state(0);
  let dragOffsetX = $state(0);
  let isDragging = $state(false);
  let isSwiping = $state(false);
  let startX = $state(0);
  let startY = $state(0);

  let undoInfo = $state(null);
  let undoTimer = $state(null);
  let removedIdx = $state(-1);

  let listEl = $state(null);
  let rowStates = $state({});

  function goBack() {
    store.selectedPlaylistId = null;
  }

  function handlePointerDown(e, index) {
    if (!e.target.closest('.drag-handle')) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    dragIdx = index;
    dragOffsetY = 0;
    dragOffsetX = 0;
    isDragging = false;
    isSwiping = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e, index) {
    if (dragIdx < 0) return;
    const dy = e.clientY - startY;
    const dx = e.clientX - startX;

    if (!isDragging && !isSwiping) {
      if (Math.abs(dy) > 5 || Math.abs(dx) > 5) {
        if (Math.abs(dx) > Math.abs(dy) * 1.5 && Math.abs(dx) > 15) {
          isSwiping = true;
        } else {
          isDragging = true;
        }
      }
    }

    if (isSwiping) {
      dragOffsetX = dx;
      e.currentTarget.style.setProperty('--swipe-x', `${dx}px`);
      rowStates = { ...rowStates, [index]: dx > 0 ? 'swiping' : null };
      return;
    }

    if (isDragging) {
      dragOffsetY = dy;
      e.currentTarget.style.setProperty('--drag-y', `${dy}px`);
      rowStates = { ...rowStates, [index]: 'dragging' };

      if (listEl) {
        const rows = listEl.querySelectorAll('.song-row');
        let target = -1;
        const newStates = {};
        rows.forEach((row, i) => {
          if (i === dragIdx) return;
          const r = row.getBoundingClientRect();
          const mid = r.top + r.height / 2;
          if (e.clientY > r.top && e.clientY < r.bottom) {
            target = i;
          }
          if (target === i) {
            newStates[i] = e.clientY < mid ? 'drop-before' : 'drop-after';
          }
        });
        rowStates = { ...rowStates, ...newStates };
        dragTargetIdx = target;
      }
    }
  }

  function handlePointerUp(e) {
    if (dragIdx < 0) return;

    if (e.currentTarget) {
      e.currentTarget.style.removeProperty('--drag-y');
      e.currentTarget.style.removeProperty('--swipe-x');
    }
    rowStates = {};

    if (isSwiping && Math.abs(dragOffsetX) > 80) {
      const sid = playlist.songs[dragIdx];
      removedIdx = dragIdx;
      const info = { playlistId: playlist.id, songId: sid, index: dragIdx };
      undoInfo = info;
      undoTimer = setTimeout(() => {
        if (undoInfo) {
          store.removeSongFromPlaylist(undoInfo.playlistId, undoInfo.songId);
          undoInfo = null;
          removedIdx = -1;
        }
      }, 4000);
    } else if (isDragging && dragTargetIdx >= 0 && dragTargetIdx !== dragIdx) {
      const songs = [...playlist.songs];
      const [removed] = songs.splice(dragIdx, 1);
      songs.splice(dragTargetIdx, 0, removed);
      store.updatePlaylist(playlist.id, playlist.name, songs);
    }

    dragIdx = -1;
    dragTargetIdx = -1;
    dragOffsetY = 0;
    dragOffsetX = 0;
    isDragging = false;
    isSwiping = false;
  }

  function cancelUndo() {
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = null;
    undoInfo = null;
    removedIdx = -1;
  }

  function playSong(songId) {
    const idx = store.songs.findIndex(s => s.id === songId);
    if (idx >= 0) store.playSong(idx);
  }

  function formatTime(s) {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }
</script>

<div class="playlist-detail">
  <div class="pd-header">
    <button class="back-btn" onclick={goBack} title="Back to playlists">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <div class="pd-title-group">
      <h2 class="pd-title">{playlist?.name || 'Playlist'}</h2>
      <span class="pd-count">{playlist?.songs.length || 0} songs</span>
    </div>
    <div class="pd-actions">
      <button class="play-btn-sm" onclick={() => store.playPlaylist(playlistId, 'sequential')} title="Play in order">
        {@html icons.play}
      </button>
      <button class="shuffle-btn-sm" onclick={() => store.playPlaylist(playlistId, 'shuffle')} title="Play shuffled">
        {@html icons.shuffle}
      </button>
    </div>
  </div>

  <div class="pd-list" bind:this={listEl}>
    {#if songRows.length === 0}
      <div class="pd-empty">
        <p>This playlist is empty</p>
      </div>
    {:else}
      {#each songRows as song, i}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="song-row"
          class:removing={removedIdx === i}
          class:dragging-source={isDragging && dragIdx === i}
          class:swiping={rowStates[i] === 'swiping'}
          class:drop-before={rowStates[i] === 'drop-before'}
          class:drop-after={rowStates[i] === 'drop-after'}
          role="listitem"
          onpointerdown={(e) => handlePointerDown(e, i)}
          onpointermove={(e) => handlePointerMove(e, i)}
          onpointerup={handlePointerUp}
          onpointercancel={handlePointerUp}
          style="touch-action: none;"
        >
          <span class="drag-handle" title="Drag to reorder or swipe to remove">{@html icons.more}</span>
          <div class="song-cover-mini">
            {#if song.cover}
              <img src={song.cover} alt={song.title} class="mini-cover" />
            {:else}
              <div class="mini-placeholder">{(song.title || '?').charAt(0)}</div>
            {/if}
          </div>
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <div class="song-info" role="button" tabindex="0" onclick={() => playSong(song.id)} onkeydown={(e) => { if (e.key === 'Enter') playSong(song.id); }}>
            <span class="song-title">{song.title || 'Unknown'}</span>
            <span class="song-artist">{song.artist || 'Unknown'}</span>
          </div>
          <span class="song-dur">{formatTime(song.duration)}</span>
        </div>
      {/each}
    {/if}
  </div>

  {#if undoInfo}
    <div class="undo-toast">
      <span>Song removed</span>
      <button class="undo-btn" onclick={cancelUndo}>Undo</button>
    </div>
  {/if}
</div>

<style>
  .playlist-detail {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: 12px;
    animation: fadeIn 0.25s ease;
  }

  .pd-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 4px;
  }

  .back-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: var(--text-secondary);
    transition: all 0.15s;
    flex-shrink: 0;
  }

  .back-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .pd-title-group {
    flex: 1;
    min-width: 0;
  }

  .pd-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pd-count {
    font-size: 12px;
    color: var(--text-tertiary);
  }

  .pd-actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }

  .play-btn-sm,
  .shuffle-btn-sm {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
    transition: all 0.15s;
  }

  .play-btn-sm:hover,
  .shuffle-btn-sm:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: scale(1.05);
  }

  .play-btn-sm {
    background: var(--accent-pink);
    color: white;
  }

  .play-btn-sm:hover {
    background: var(--accent-pink);
    opacity: 0.9;
  }

  .pd-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 4px 0;
  }

  .pd-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--text-tertiary);
    font-size: 14px;
  }

  .song-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.02);
    transition: transform 0.15s, opacity 0.15s, background 0.15s;
    position: relative;
    user-select: none;
    touch-action: none;
  }

  .song-row:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  .song-row.dragging-source {
    opacity: 0.4;
    transform: translateY(var(--drag-y, 0px));
    z-index: 2;
  }

  .song-row.swiping {
    transform: translateX(var(--swipe-x, 0px));
    z-index: 2;
    background: linear-gradient(90deg, rgba(255,45,85,0.08), rgba(255,255,255,0.02));
  }

  .song-row.swiping::after {
    content: 'Remove';
    position: absolute;
    right: 12px;
    font-size: 12px;
    color: #ff2d55;
    font-weight: 500;
    opacity: min(1, calc(abs(var(--swipe-x, 0)) / 100));
  }

  .song-row.removing {
    transform: translateX(-120%);
    opacity: 0;
    max-height: 0;
    padding: 0 8px;
    overflow: hidden;
    transition: transform 0.3s ease, opacity 0.3s ease, max-height 0.3s ease, padding 0.3s ease;
  }

  .song-row.drop-before {
    border-top: 2px solid var(--accent-blue);
  }

  .song-row.drop-after {
    border-bottom: 2px solid var(--accent-blue);
  }

  .drag-handle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 24px;
    color: var(--text-tertiary);
    cursor: grab;
    flex-shrink: 0;
    touch-action: none;
  }

  .drag-handle:active {
    cursor: grabbing;
  }

  .song-cover-mini {
    width: 32px;
    height: 32px;
    border-radius: 4px;
    overflow: hidden;
    flex-shrink: 0;
  }

  .mini-cover {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .mini-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea, #764ba2);
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.5);
  }

  .song-info {
    flex: 1;
    min-width: 0;
    cursor: pointer;
  }

  .song-title {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .song-artist {
    display: block;
    font-size: 11px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .song-dur {
    font-size: 11px;
    color: var(--text-tertiary);
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }

  .undo-toast {
    position: sticky;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background: rgba(30, 30, 50, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: var(--radius-sm);
    font-size: 13px;
    color: var(--text-primary);
    animation: slideUp 0.2s ease;
  }

  .undo-btn {
    padding: 6px 16px;
    border-radius: var(--radius-sm);
    font-size: 12px;
    font-weight: 600;
    color: var(--accent-blue);
    background: rgba(74, 158, 255, 0.12);
    transition: all 0.15s;
  }

  .undo-btn:hover {
    background: rgba(74, 158, 255, 0.25);
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>

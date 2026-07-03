<script>
  import { icons } from './icons.js';
  import { store } from './musicStore.svelte.js';
  import SleepTimerPicker from './SleepTimerPicker.svelte';

  let showTimer = $state(false);
  let showPlaylistSub = $state(false);
  let newPlName = $state('');

  let currentSong = $derived(store.currentSong);
  let playlists = $derived(store.playlists);
  let sleepTimer = $derived(store.sleepTimer);

  function close() {
    store.showNowPlayingMenu = false;
    showTimer = false;
    showPlaylistSub = false;
  }

  function handleBackdrop(e) {
    if (e.target === e.currentTarget) close();
  }

  function addToPlaylist(plId) {
    if (!currentSong) return;
    if (store.isInPlaylist(plId, currentSong.id)) {
      store.removeSongFromPlaylist(plId, currentSong.id);
    } else {
      store.addSongToPlaylist(plId, currentSong.id);
    }
  }

  function createAndAdd() {
    const name = newPlName.trim();
    if (!name || !currentSong) return;
    store.createPlaylist(name, [currentSong.id]);
    newPlName = '';
    showPlaylistSub = false;
  }

  function handleYouTube() {
    store.searchYouTube();
    close();
  }

  function handleLyrics() {
    store.showLyrics = !store.showLyrics;
    if (store.showLyrics) {
      store.fetchLyrics();
    }
    close();
  }
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') close(); }} />

<div class="menu-overlay" role="button" tabindex="-1" onclick={handleBackdrop} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleBackdrop(e); }}>
  <div class="np-menu glass animate-in">
    <div class="menu-header">
      <span class="menu-title">Now Playing Options</span>
      <button class="close-btn" onclick={close}>{@html icons.close}</button>
    </div>

    {#if showTimer}
      <SleepTimerPicker
        onSet={(m) => { store.setSleepTimer(m); close(); }}
        onCancel={() => { store.cancelSleepTimer(); close(); }}
      />
    {:else if showPlaylistSub}
      <div class="pl-submenu">
        <button class="menu-back" onclick={() => { showPlaylistSub = false; }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>
        <div class="pl-list">
          {#each playlists as pl}
            <button class="pl-item" onclick={() => addToPlaylist(pl.id)}>
              <span class="pl-name">{pl.name}</span>
              <span class="pl-check">{store.isInPlaylist(pl.id, currentSong?.id) ? '✓' : ''}</span>
            </button>
          {/each}
          {#if playlists.length === 0}
            <p class="pl-empty">No playlists yet</p>
          {/if}
        </div>
        <div class="pl-create">
          <input
            type="text"
            placeholder="New playlist name..."
            bind:value={newPlName}
            class="pl-input"
            onkeydown={(e) => { if (e.key === 'Enter') createAndAdd(); }}
          />
          <button class="pl-create-btn" onclick={createAndAdd} disabled={!newPlName.trim()}>
            Create & Add
          </button>
        </div>
      </div>
    {:else}
      <div class="menu-items">
        <button class="menu-item" onclick={() => { showTimer = true; }}>
          <span class="item-icon">{@html icons.timer}</span>
          <span class="item-label">
            Sleep Timer
            {#if sleepTimer.active}
              <span class="timer-badge">{(sleepTimer.remaining / 60).toFixed(0)}m left</span>
            {/if}
          </span>
        </button>

        <button class="menu-item" onclick={() => { showPlaylistSub = true; }} disabled={!currentSong}>
          <span class="item-icon">{@html icons.plus}</span>
          <span class="item-label">Add to Playlist</span>
        </button>

        <button class="menu-item" onclick={handleYouTube} disabled={!currentSong}>
          <span class="item-icon">{@html icons.youtube}</span>
          <span class="item-label">Search on YouTube</span>
        </button>

        <button class="menu-item" onclick={handleLyrics} disabled={!currentSong}>
          <span class="item-icon">{@html icons.share}</span>
          <span class="item-label">Lyrics</span>
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  .menu-overlay {
    position: absolute;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: flex-start;
    justify-content: flex-end;
    padding: 8px;
  }

  .np-menu {
    min-width: 220px;
    max-width: 90%;
    padding: 8px;
    margin-top: 4px;
    background: rgba(20, 20, 35, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .menu-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 4px 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    margin-bottom: 4px;
  }

  .menu-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .close-btn {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: var(--text-tertiary);
  }

  .close-btn:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.08);
  }

  .menu-items {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 8px;
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: 13px;
    text-align: left;
    transition: background 0.15s;
  }

  .menu-item:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.06);
  }

  .menu-item:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .item-icon {
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .item-label {
    flex: 1;
  }

  .timer-badge {
    font-size: 11px;
    color: var(--accent-pink);
    margin-left: 6px;
  }

  .menu-back {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 4px;
    font-size: 12px;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }

  .menu-back:hover {
    color: var(--text-primary);
  }

  .pl-submenu {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .pl-list {
    display: flex;
    flex-direction: column;
    max-height: 180px;
    overflow-y: auto;
    gap: 2px;
  }

  .pl-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 8px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    color: var(--text-primary);
    text-align: left;
    transition: background 0.15s;
  }

  .pl-item:hover {
    background: rgba(255, 255, 255, 0.06);
  }

  .pl-check {
    color: var(--accent-pink);
    font-weight: 700;
    width: 20px;
    text-align: center;
  }

  .pl-empty {
    font-size: 12px;
    color: var(--text-tertiary);
    padding: 12px 8px;
    text-align: center;
  }

  .pl-create {
    display: flex;
    gap: 6px;
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
  }

  .pl-input {
    flex: 1;
    padding: 6px 10px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: 12px;
  }

  .pl-input:focus {
    border-color: var(--accent-blue);
    outline: none;
  }

  .pl-create-btn {
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    font-size: 11px;
    font-weight: 500;
    background: var(--accent-pink);
    color: white;
    white-space: nowrap;
  }

  .pl-create-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .pl-create-btn:hover:not(:disabled) {
    opacity: 0.9;
  }
</style>

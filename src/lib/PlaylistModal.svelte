<script>
  import { store } from './musicStore.svelte.js';
  import { icons } from './icons.js';

  let playlistName = $state('');
  let selectedSongs = $state([]);
  let error = $state('');
  let showDeleteConfirm = $state(false);

  const mode = $derived(store.playlistModalMode);
  const targetId = $derived(store.playlistModalTarget);

  const editPlaylist = $derived(
    mode === 'edit' && targetId
      ? store.playlists.find(p => p.id === targetId) || null
      : null
  );

  $effect(() => {
    if (mode === 'edit' && editPlaylist) {
      playlistName = editPlaylist.name;
      selectedSongs = [...editPlaylist.songs];
    } else {
      playlistName = '';
      selectedSongs = [];
    }
    error = '';
    showDeleteConfirm = false;
  });

  function close() {
    store.showPlaylistModal = false;
    playlistName = '';
    selectedSongs = [];
    error = '';
    showDeleteConfirm = false;
  }

  function toggleSong(songId) {
    if (selectedSongs.includes(songId)) {
      selectedSongs = selectedSongs.filter(id => id !== songId);
    } else {
      selectedSongs = [...selectedSongs, songId];
    }
  }

  function save() {
    const name = playlistName.trim();
    if (!name) {
      error = 'Please enter a playlist name';
      return;
    }
    if (mode === 'edit' && targetId) {
      store.updatePlaylist(targetId, name, selectedSongs);
    } else {
      store.createPlaylist(name, selectedSongs);
    }
    close();
  }

  function deletePlaylist() {
    if (targetId) {
      store.deletePlaylist(targetId);
    }
    close();
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) close();
  }

  let isEditing = $derived(mode === 'edit' && editPlaylist);
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') close(); }} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="overlay" role="dialog" aria-modal="true" tabindex="-1" onclick={handleBackdropClick}>
  <div class="modal glass animate-in">
    <div class="modal-header">
      <h2>{isEditing ? 'Edit Playlist' : 'Create Playlist'}</h2>
      <button class="close-btn" onclick={close}>{@html icons.close}</button>
    </div>

    <div class="modal-body">
      <div class="input-group">
        <label for="pl-name">Playlist name</label>
        <input
          id="pl-name"
          type="text"
          placeholder="e.g. Chill Vibes"
          bind:value={playlistName}
          class="modal-input"
        />
        {#if error}
          <span class="error-msg">{error}</span>
        {/if}
      </div>

      <div class="songs-select">
        <p class="select-label">Songs ({store.songs.length} available)</p>
        <div class="song-list">
          {#each store.songs as song}
            <button
              class="song-option"
              class:selected={selectedSongs.includes(song.id)}
              onclick={() => toggleSong(song.id)}
            >
              <div class="option-check">
                {#if selectedSongs.includes(song.id)}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--accent-pink)"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12l2 2 4-4" stroke="white" stroke-width="2" fill="none"/></svg>
                {:else}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/></svg>
                {/if}
              </div>
              <span class="option-title">{song.title || 'Unknown'}</span>
              <span class="option-artist">{song.artist || 'Unknown'}</span>
            </button>
          {/each}
          {#if store.songs.length === 0}
            <p class="no-songs">No songs loaded yet. Add some songs first.</p>
          {/if}
        </div>
      </div>
    </div>

    <div class="modal-footer">
      {#if showDeleteConfirm}
        <span class="confirm-text">Delete this playlist?</span>
        <button class="cancel-btn" onclick={() => { showDeleteConfirm = false; }}>Cancel</button>
        <button class="delete-btn confirm" onclick={deletePlaylist}>Confirm</button>
      {:else}
        {#if isEditing}
          <button class="delete-btn" onclick={() => { showDeleteConfirm = true; }}>Delete</button>
        {/if}
        <button class="cancel-btn" onclick={close}>Cancel</button>
        <button class="create-btn" onclick={save} disabled={store.songs.length === 0}>
          {isEditing ? 'Save' : 'Create'}
        </button>
      {/if}
    </div>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
  }

  .modal {
    width: 460px;
    max-width: 90vw;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px 0;
  }

  .modal-header h2 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .close-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .close-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .modal-body {
    padding: 16px 24px;
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .input-group label {
    font-size: 13px;
    color: var(--text-secondary);
  }

  .modal-input {
    width: 100%;
    padding: 10px 14px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: 14px;
    transition: border-color 0.2s;
  }

  .modal-input:focus {
    border-color: var(--accent-blue);
  }

  .modal-input::placeholder {
    color: var(--text-tertiary);
  }

  .error-msg {
    font-size: 12px;
    color: var(--accent-pink);
  }

  .select-label {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }

  .song-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 240px;
    overflow-y: auto;
  }

  .song-option {
    display: grid;
    grid-template-columns: 24px 1fr auto;
    gap: 10px;
    align-items: center;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.15s;
    text-align: left;
  }

  .song-option:hover {
    background: var(--glass-hover);
  }

  .song-option.selected {
    background: rgba(255, 45, 135, 0.08);
  }

  .option-check {
    display: flex;
    align-items: center;
  }

  .option-title {
    font-size: 13px;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .option-artist {
    font-size: 12px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100px;
  }

  .no-songs {
    text-align: center;
    color: var(--text-tertiary);
    font-size: 13px;
    padding: 20px 0;
  }

  .modal-footer {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 16px 24px;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
  }

  .cancel-btn {
    padding: 8px 20px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary);
    transition: all 0.2s;
    background: none;
  }

  .cancel-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .create-btn {
    padding: 8px 24px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    background: var(--accent-pink);
    color: white;
    transition: all 0.2s;
    margin-left: auto;
  }

  .create-btn:hover {
    opacity: 0.9;
  }

  .create-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .delete-btn {
    padding: 8px 20px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    color: #ff2d55;
    background: rgba(255, 45, 85, 0.1);
    transition: all 0.2s;
  }

  .delete-btn:hover {
    background: rgba(255, 45, 85, 0.2);
  }

  .delete-btn.confirm {
    background: #ff2d55;
    color: white;
  }

  .delete-btn.confirm:hover {
    opacity: 0.9;
  }

  .confirm-text {
    font-size: 13px;
    color: var(--text-secondary);
    margin-right: auto;
  }
</style>

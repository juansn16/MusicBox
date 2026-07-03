<script>
  import { icons, albumGradients } from './icons.js';
  import { store } from './musicStore.svelte.js';

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function toggleFavorite(e, songId) {
    e.stopPropagation();
    store.toggleFavorite(songId);
  }

  function playSong(index) {
    const songs = store.songsFromView;
    const actualIndex = store.songs.indexOf(songs[index]);
    store.playSong(actualIndex);
  }

  function openSettings() {
    store.showSettings = true;
  }

  function getPlaceholderCover(index) {
    return albumGradients[index % albumGradients.length];
  }

  function setSort(criterion) {
    if (store.sortCriterion === criterion) {
      store.sortDirection = store.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      store.sortCriterion = criterion;
      store.sortDirection = 'asc';
    }
  }

  const sortOptions = [
    { key: 'name', label: 'Name' },
    { key: 'artist', label: 'Artist' },
    { key: 'duration', label: 'Duration' },
    { key: 'dateAdded', label: 'Date Added' },
  ];

  let showSearch = $state(false);

  const songs = $derived(store.songsFromView);
</script>

<section class="songs-section glass">
  <div class="section-header">
    <h2>All Songs</h2>
    <div class="header-actions">
      <button class="icon-btn" class:active={showSearch} onclick={() => { showSearch = !showSearch; if (!showSearch) store.searchQuery = ''; }} title="Search">
        {@html icons.search}
      </button>
      <button class="icon-btn" onclick={openSettings} title="Settings">
        {@html icons.settings}
      </button>
    </div>
  </div>

  {#if showSearch}
    <div class="search-bar">
      {@html icons.search}
      <input
        type="text"
        placeholder="Search songs..."
        bind:value={store.searchQuery}
        class="search-input"
      />
      {#if store.searchQuery}
        <button class="search-clear" onclick={() => { store.searchQuery = ''; }}>
          {@html icons.close}
        </button>
      {/if}
    </div>
  {/if}

  <div class="sort-chips">
    {#each sortOptions as opt}
      <button
        class="sort-chip"
        class:active={store.sortCriterion === opt.key}
        onclick={() => setSort(opt.key)}
      >
        {opt.label}
        {#if store.sortCriterion === opt.key}
          {@html store.sortDirection === 'asc' ? icons.arrowUp : icons.arrowDown}
        {/if}
      </button>
    {/each}
    {#if store.sortCriterion}
      <button class="sort-chip clear-chip" onclick={() => { store.sortCriterion = ''; }}>
        Clear
      </button>
    {/if}
  </div>

  <div class="songs-list">
    {#if songs.length === 0}
      <div class="empty-state">
        <p>No songs yet. Open your music folder to get started.</p>
      </div>
    {:else}
      {#each songs as song, i}
        <div
          class="song-row"
          class:active={store.currentSong?.id === song.id}
          role="button"
          tabindex="0"
          onclick={() => playSong(i)}
          onkeydown={(e) => { if (e.key === 'Enter') playSong(i); }}
        >
          <div class="song-cover">
            {#if song.cover}
              <img src={song.cover} alt={song.title} class="cover-img" />
            {:else}
              <div class="cover-placeholder" style="background: {getPlaceholderCover(i)};">
                <span>{(song.title || '?').charAt(0)}</span>
              </div>
            {/if}
          </div>
          <div class="song-info">
            <span class="song-title">{song.title || 'Unknown Title'}</span>
            <span class="song-artist">{song.artist || 'Unknown Artist'}</span>
          </div>
          <span class="song-duration">{formatTime(song.duration)}</span>
          <button
            class="heart-btn"
            class:favorited={store.favorites.includes(song.id)}
            onclick={(e) => toggleFavorite(e, song.id)}
          >
            {#if store.favorites.includes(song.id)}
              {@html icons.heartFilled}
            {:else}
              {@html icons.heart}
            {/if}
          </button>
        </div>
      {/each}
    {/if}
  </div>
</section>

<style>
  .songs-section {
    padding: 20px;
    animation: fadeIn 0.3s ease;
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    flex-shrink: 0;
  }

  .section-header h2 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.3px;
  }

  .header-actions {
    display: flex;
    gap: 6px;
  }

  .icon-btn.active {
    color: var(--accent-pink);
    background: rgba(255, 45, 135, 0.1);
  }

  .search-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-sm);
    margin-bottom: 8px;
    color: var(--text-tertiary);
    flex-shrink: 0;
  }

  .search-bar:focus-within {
    border-color: var(--accent-blue);
  }

  .search-input {
    flex: 1;
    background: none;
    border: none;
    color: var(--text-primary);
    font-size: 13px;
    outline: none;
  }

  .search-input::placeholder {
    color: var(--text-tertiary);
  }

  .search-clear {
    display: flex;
    color: var(--text-tertiary);
    padding: 2px;
    border-radius: 50%;
  }

  .search-clear:hover {
    color: var(--text-primary);
    background: rgba(255, 255, 255, 0.1);
  }

  .sort-chips {
    display: flex;
    gap: 6px;
    margin-bottom: 10px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  .sort-chip {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 500;
    color: var(--text-secondary);
    background: rgba(255, 255, 255, 0.04);
    transition: all 0.15s;
  }

  .sort-chip:hover {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
  }

  .sort-chip.active {
    background: rgba(74, 158, 255, 0.15);
    color: var(--accent-blue);
  }

  .clear-chip {
    color: var(--text-tertiary);
    font-style: italic;
  }

  .clear-chip:hover {
    color: var(--accent-pink);
    background: rgba(255, 45, 135, 0.1);
  }

  .icon-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .icon-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .songs-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    overflow-y: auto;
    flex: 1;
    padding-right: 4px;
  }

  .empty-state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-tertiary);
    font-size: 14px;
  }

  .song-row {
    display: grid;
    grid-template-columns: 40px 1fr 50px 30px;
    gap: 12px;
    align-items: center;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.15s;
    text-align: left;
  }

  .song-row:hover {
    background: var(--glass-hover);
  }

  .song-row.active {
    background: rgba(74, 158, 255, 0.1);
    border-left: 2px solid var(--accent-blue);
  }

  .song-cover {
    width: 40px;
    height: 40px;
    border-radius: 6px;
    overflow: hidden;
    flex-shrink: 0;
  }

  .cover-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.5);
  }

  .song-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .song-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .song-artist {
    font-size: 12px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .song-duration {
    font-size: 12px;
    color: var(--text-secondary);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .heart-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    color: rgba(255, 255, 255, 0.25);
    transition: all 0.2s;
    border-radius: 50%;
  }

  .heart-btn:hover {
    color: var(--accent-pink);
    background: rgba(255, 45, 135, 0.1);
  }

  .heart-btn.favorited {
    color: var(--accent-pink);
  }
</style>

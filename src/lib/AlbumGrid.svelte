<script>
  import { icons } from './icons.js';
  import { store } from './musicStore.svelte.js';

  const CARDS_PER_PAGE = 4;

  let currentPage = $state(0);

  let playlistList = $derived(store.playlists);
  let totalPages = $derived(Math.max(1, Math.ceil(playlistList.length / CARDS_PER_PAGE)));

  let visiblePlaylists = $derived(
    playlistList.slice(currentPage * CARDS_PER_PAGE, (currentPage + 1) * CARDS_PER_PAGE)
  );

  function nextPage() {
    currentPage = (currentPage + 1) % totalPages;
  }

  function prevPage() {
    currentPage = (currentPage - 1 + totalPages) % totalPages;
  }

  function openCreate() {
    store.playlistModalMode = 'create';
    store.playlistModalTarget = null;
    store.showPlaylistModal = true;
  }

  function openEdit(playlist) {
    store.playlistModalMode = 'edit';
    store.playlistModalTarget = playlist.id;
    store.showPlaylistModal = true;
  }

  function playlistGradient(name) {
    const colors = [
      'linear-gradient(135deg, #667eea, #764ba2)',
      'linear-gradient(135deg, #f093fb, #f5576c)',
      'linear-gradient(135deg, #4facfe, #00f2fe)',
      'linear-gradient(135deg, #43e97b, #38f9d7)',
      'linear-gradient(135deg, #fa709a, #fee140)',
      'linear-gradient(135deg, #a18cd1, #fbc2eb)',
      'linear-gradient(135deg, #fccb90, #d57eeb)',
      'linear-gradient(135deg, #e0c3fc, #8ec5fc)',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  $effect(() => {
    if (totalPages > 0 && currentPage >= totalPages) currentPage = 0;
  });
</script>

<section class="album-section glass">
  <div class="section-header">
    <h2>Explore</h2>
    <div class="section-actions">
      <button class="page-btn" onclick={prevPage} aria-label="Previous page" disabled={totalPages <= 1}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <button class="page-btn" onclick={nextPage} aria-label="Next page" disabled={totalPages <= 1}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  </div>

  <div class="album-grid">
    {#each visiblePlaylists as playlist}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <div class="album-card" onclick={() => openEdit(playlist)} onkeydown={(e) => { if (e.key === 'Enter') openEdit(playlist); }} role="button" tabindex="0">
        <div class="album-art" style="background: {playlistGradient(playlist.name)};">
          <span class="album-initial">{playlist.name.charAt(0).toUpperCase()}</span>
          <div class="play-overlay">
            <button
              class="play-overlay-btn"
              title="Play in order"
              onclick={(e) => { e.stopPropagation(); store.playPlaylist(playlist.id, 'sequential'); }}
            >
              {@html icons.play}
            </button>
            <button
              class="play-overlay-btn shuffle-btn"
              title="Play shuffled"
              onclick={(e) => { e.stopPropagation(); store.playPlaylist(playlist.id, 'shuffle'); }}
            >
              {@html icons.shuffle}
            </button>
          </div>
        </div>
        <span class="album-name">{playlist.name}</span>
        <span class="album-count">{playlist.songs.length} songs</span>
      </div>
    {/each}
    <button class="album-card create-playlist-card" onclick={openCreate}>
      <div class="album-art create-art">
        <span class="plus-icon">{@html icons.plus}</span>
      </div>
      <span class="album-name">Playlists</span>
    </button>
  </div>

  <div class="pagination-dots">
    {#each Array(totalPages) as _, i}
      <span class="dot" class:active={i === currentPage}></span>
    {/each}
  </div>
</section>

<style>
  .album-section {
    padding: 10px 20px;
    animation: fadeIn 0.3s ease;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .section-header h2 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.3px;
  }

  .section-actions {
    display: flex;
    gap: 6px;
  }

  .page-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--glass-bg);
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .page-btn:hover:not(:disabled) {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .page-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .album-grid {
    display: flex;
    gap: 14px;
  }

  .album-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 8px;
    border-radius: var(--radius-md);
    transition: all 0.2s ease;
    cursor: pointer;
    flex: 1;
    max-width: 120px;
  }

  .album-card:hover {
    background: var(--glass-hover);
    transform: translateY(-2px);
  }

  .album-art {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
    flex-shrink: 0;
    position: relative;
  }

  .album-initial {
    font-size: 26px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.7);
    z-index: 1;
    position: relative;
  }

  .play-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 50%;
    opacity: 0;
    transition: opacity 0.2s;
    z-index: 2;
  }

  .album-card:hover .play-overlay {
    opacity: 1;
  }

  .play-overlay-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--accent-pink);
    color: white;
    transition: transform 0.15s, opacity 0.15s;
  }

  .play-overlay-btn:hover {
    transform: scale(1.1);
  }

  .play-overlay-btn.shuffle-btn {
    background: rgba(255, 255, 255, 0.15);
    width: 28px;
    height: 28px;
  }

  .play-overlay-btn.shuffle-btn:hover {
    background: rgba(255, 255, 255, 0.25);
  }

  .album-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-primary);
    text-align: center;
    line-height: 1.2;
    max-width: 80px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .album-count {
    font-size: 11px;
    color: var(--text-tertiary);
    text-align: center;
  }

  .create-art {
    background: rgba(255, 255, 255, 0.06) !important;
    border: 2px dashed rgba(255, 255, 255, 0.15);
  }

  .plus-icon {
    color: var(--text-secondary);
    display: flex;
  }

  .create-playlist-card:hover .create-art {
    border-color: var(--accent-pink);
    background: rgba(255, 45, 135, 0.1) !important;
  }

  .create-playlist-card:hover .plus-icon {
    color: var(--accent-pink);
  }

  .pagination-dots {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin-top: 8px;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.15);
    transition: all 0.2s;
  }

  .dot.active {
    background: var(--text-primary);
    width: 20px;
    border-radius: 3px;
  }
</style>

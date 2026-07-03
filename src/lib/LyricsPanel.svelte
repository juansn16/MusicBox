<script>
  import { icons } from './icons.js';
  import { store } from './musicStore.svelte.js';

  let lyricsEl = $state(null);
  let prevLineIdx = $state(-1);

  let currentSong = $derived(store.currentSong);
  let lyrics = $derived(store.lyrics);

  let currentLineIdx = $derived.by(() => {
    if (!lyrics.synced || lyrics.lines.length === 0) return -1;
    const lines = lyrics.lines;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (store.currentTime >= lines[i].time) return i;
    }
    return -1;
  });

  $effect(() => {
    if (lyricsEl && currentLineIdx >= 0 && currentLineIdx !== prevLineIdx) {
      const active = lyricsEl.querySelector('.line-active');
      if (active) {
        active.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      prevLineIdx = currentLineIdx;
    }
  });

  $effect(() => {
    if (store.showLyrics && currentSong) {
      store.fetchLyrics();
    }
  });

  function goBack() {
    store.showLyrics = false;
  }

  function handleYouTube() {
    store.searchYouTube();
  }
</script>

<div class="lyrics-panel">
  <div class="lyrics-header">
    <button class="back-btn" onclick={goBack} title="Back to player">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <div class="lyrics-song-info">
      <span class="lyrics-song-title">{currentSong?.title || 'Unknown'}</span>
      <span class="lyrics-song-artist">{currentSong?.artist || 'Unknown'}</span>
    </div>
  </div>

  <div class="lyrics-scroll" bind:this={lyricsEl}>
    {#if lyrics.loading}
      <div class="lyrics-skeleton">
        {#each Array(12) as _}
          <div class="skeleton-line"></div>
        {/each}
      </div>
    {:else if lyrics.lines.length === 0}
      <div class="lyrics-empty">
        <p>No lyrics available for this song</p>
        <button class="yt-btn" onclick={handleYouTube}>
          {@html icons.youtube}
          Search on YouTube
        </button>
      </div>
    {:else}
      <div class="lyrics-content" class:synced={lyrics.synced}>
        {#each lyrics.lines as line, i}
          <p
            class="lyric-line"
            class:line-active={lyrics.synced && i === currentLineIdx}
            class:line-past={lyrics.synced && i < currentLineIdx}
            class:line-future={lyrics.synced && i > currentLineIdx}
          >
            {line.text || ' '}
          </p>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .lyrics-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .lyrics-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    flex-shrink: 0;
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
  }

  .back-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .lyrics-song-info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .lyrics-song-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .lyrics-song-artist {
    font-size: 11px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .lyrics-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 16px 0;
  }

  .lyrics-skeleton {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 8px 0;
  }

  .skeleton-line {
    height: 16px;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 4px;
    animation: pulse 1.5s ease-in-out infinite;
  }

  .skeleton-line:nth-child(odd) {
    width: 70%;
  }

  .skeleton-line:nth-child(even) {
    width: 50%;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 0.8; }
  }

  .lyrics-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 16px;
    color: var(--text-tertiary);
    font-size: 14px;
    text-align: center;
  }

  .yt-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 20px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--text-secondary);
    font-size: 13px;
    transition: all 0.15s;
  }

  .yt-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: var(--text-primary);
  }

  .lyrics-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 0 4px;
  }

  .lyrics-content.synced {
    gap: 14px;
  }

  .lyric-line {
    font-size: 16px;
    line-height: 1.6;
    color: var(--text-secondary);
    transition: all 0.2s ease;
    padding: 2px 0;
  }

  .lyric-line.line-active {
    color: var(--text-primary);
    font-weight: 600;
    font-size: 18px;
  }

  .lyric-line.line-past {
    opacity: 0.5;
  }
</style>

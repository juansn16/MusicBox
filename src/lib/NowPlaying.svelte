<script>
  import { icons, albumGradients } from './icons.js';
  import { store } from './musicStore.svelte.js';
  import WaveformBar from './WaveformBar.svelte';
  import NowPlayingMenu from './NowPlayingMenu.svelte';
  import LyricsPanel from './LyricsPanel.svelte';

  function togglePlay() {
    store.togglePlay();
  }

  function next() {
    store.nextSong();
  }

  function prev() {
    store.prevSong();
  }

  function toggleShuffle() {
    store.isShuffled = !store.isShuffled;
  }

  function cycleRepeat() {
    const modes = ['none', 'all', 'one'];
    const idx = modes.indexOf(store.repeatMode);
    store.repeatMode = modes[(idx + 1) % modes.length];
  }

  function toggleFavorite() {
    if (store.currentSong) {
      store.toggleFavorite(store.currentSong.id);
    }
  }

  function formatTime(s) {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function getVolumeIcon() {
    if (store.volume === 0) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    }
    return icons.volume;
  }
</script>

<aside class="nowplaying glass">
  <div class="nowplaying-inner">
    <div class="np-header">
      <span class="np-title">Now Playing</span>
      <button class="more-btn" class:active={store.showNowPlayingMenu} onclick={() => { store.showNowPlayingMenu = !store.showNowPlayingMenu; }} title="More">
        {@html icons.more}
      </button>
    </div>

    {#if store.showLyrics}
      <LyricsPanel />
    {:else}
      <div class="np-cover">
        {#if store.currentSong?.cover}
          <img src={store.currentSong.cover} alt={store.currentSong.title} class="cover-art" />
        {:else}
          <div class="cover-placeholder-art">
            <svg class="moon-icon" width="120" height="120" viewBox="0 0 200 200" fill="none">
              <defs>
                <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#4a9eff" stop-opacity="0.3"/>
                  <stop offset="100%" stop-color="#a855f7" stop-opacity="0.1"/>
                </linearGradient>
                <linearGradient id="iceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#87ceeb" stop-opacity="0.4"/>
                  <stop offset="100%" stop-color="#4a9eff" stop-opacity="0.1"/>
                </linearGradient>
              </defs>
              <rect width="200" height="200" rx="20" fill="url(#moonGrad)"/>
              <circle cx="130" cy="60" r="40" fill="white" opacity="0.9"/>
              <circle cx="145" cy="45" r="8" fill="#e0e7ff" opacity="0.5"/>
              <circle cx="120" cy="70" r="5" fill="#e0e7ff" opacity="0.4"/>
              <circle cx="140" cy="75" r="3" fill="#e0e7ff" opacity="0.3"/>
              <path d="M40 180 L50 140 L60 160 L70 130 L80 150 L90 120 L100 145 L110 110 L120 140 L130 125 L140 150 L150 135 L160 165 L170 145 L180 175" stroke="url(#iceGrad)" stroke-width="3" fill="none" opacity="0.8"/>
              <path d="M30 190 L50 170 L70 185 L90 165 L110 180 L130 160 L150 175 L170 155 L190 170" stroke="url(#iceGrad)" stroke-width="2" fill="none" opacity="0.5"/>
              <rect x="20" y="175" width="160" height="25" rx="4" fill="white" opacity="0.05"/>
            </svg>
            {#if !store.currentSong}
              <div class="no-song-overlay">
                <span>No song playing</span>
              </div>
            {/if}
          </div>
        {/if}
      </div>

      <div class="np-info">
        <h3 class="np-song-title">{store.currentSong?.title || 'No song selected'}</h3>
        <p class="np-artist">{store.currentSong?.artist || 'Add songs to start listening'}</p>
      </div>

      <div class="np-share">
        <button class="share-btn">
          {@html icons.share}
          <span>Connect device</span>
        </button>
      </div>

      <WaveformBar />

      <div class="np-controls">
        <button class="ctrl-btn" onclick={prev} title="Previous">
          {@html icons.prev}
        </button>
        <button class="play-btn" onclick={togglePlay} title={store.isPlaying ? 'Pause' : 'Play'}>
          {#if store.isPlaying}
            {@html icons.pause}
          {:else}
            {@html icons.play}
          {/if}
        </button>
        <button class="ctrl-btn" onclick={next} title="Next">
          {@html icons.next}
        </button>
      </div>

      <div class="np-bottom-controls">
        <button
          class="bottom-btn"
          class:active={store.isShuffled}
          onclick={toggleShuffle}
          title="Shuffle"
        >
          {@html icons.shuffle}
        </button>
        <button
          class="bottom-btn"
          class:active={store.repeatMode !== 'none'}
          onclick={cycleRepeat}
          title="Repeat"
        >
          {@html icons.repeat}
          {#if store.repeatMode === 'one'}
            <span class="repeat-one">1</span>
          {/if}
        </button>

        <div class="volume-control">
          <button class="bottom-btn" onclick={() => { store.volume = store.volume > 0 ? 0 : 0.8; }}>
            {@html getVolumeIcon()}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={store.volume}
            oninput={(e) => { store.volume = parseFloat(e.target.value); }}
            class="volume-slider"
          />
        </div>

        <button
          class="bottom-btn favorite-btn"
          class:active={store.currentSong && store.favorites.includes(store.currentSong.id)}
          onclick={toggleFavorite}
          title="Favorite"
        >
          {#if store.currentSong && store.favorites.includes(store.currentSong.id)}
            {@html icons.heartFilled}
          {:else}
            {@html icons.heart}
          {/if}
        </button>
      </div>
    {/if}

    {#if store.showNowPlayingMenu}
      <NowPlayingMenu />
    {/if}
  </div>
</aside>

<style>
  .nowplaying {
    height: 100%;
    overflow-y: auto;
    padding: 24px 20px;
  }

  .nowplaying-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .np-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .np-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .more-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .more-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .more-btn.active {
    color: var(--accent-pink);
    background: rgba(255, 45, 135, 0.1);
  }

  .nowplaying-inner {
    position: relative;
  }

  .np-cover {
    width: 100%;
    aspect-ratio: 1;
    border-radius: var(--radius-lg);
    overflow: hidden;
    position: relative;
  }

  .cover-art {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-placeholder-art {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #0a1628, #1a0d2e);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }

  .moon-icon {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
  }

  .no-song-overlay {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.6);
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 12px;
    color: var(--text-secondary);
    white-space: nowrap;
  }

  .np-info {
    text-align: center;
  }

  .np-song-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .np-artist {
    font-size: 13px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .np-share {
    display: flex;
    justify-content: center;
  }

  .share-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 20px;
    background: var(--glass-bg);
    color: var(--text-secondary);
    font-size: 12px;
    transition: all 0.2s;
  }

  .share-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .np-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }

  .ctrl-btn {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.06);
    color: var(--text-primary);
    transition: all 0.2s;
  }

  .ctrl-btn:hover {
    background: rgba(255, 255, 255, 0.12);
  }

  .play-btn {
    width: 64px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 30px;
    background: rgba(255, 255, 255, 0.9);
    color: #1a1a2e;
    transition: all 0.2s;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }

  .play-btn:hover {
    background: white;
    transform: scale(1.05);
  }

  .np-bottom-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
  }

  .bottom-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: var(--text-secondary);
    transition: all 0.2s;
    position: relative;
  }

  .bottom-btn:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .bottom-btn.active {
    color: var(--accent-pink);
  }

  .favorite-btn.active {
    color: var(--accent-pink);
  }

  .repeat-one {
    position: absolute;
    bottom: 2px;
    right: 2px;
    font-size: 8px;
    font-weight: 700;
    background: var(--accent-pink);
    color: white;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .volume-control {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1;
    max-width: 100px;
  }

  .volume-slider {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 3px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.15);
    outline: none;
    cursor: pointer;
  }

  .volume-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: white;
    cursor: pointer;
    border: none;
  }

  .volume-slider::-moz-range-thumb {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: white;
    cursor: pointer;
    border: none;
  }
</style>

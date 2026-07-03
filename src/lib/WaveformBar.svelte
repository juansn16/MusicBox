<script>
  import { store } from './musicStore.svelte.js';

  let currentTime = $derived(store.currentTime);
  let duration = $derived(store.duration);

  const BAR_COUNT = 50;
  let containerEl;
  let barHeights = $state([]);

  $effect(() => {
    const heights = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      heights.push(30 + Math.random() * 70);
    }
    barHeights = heights;
  });

  const progress = $derived(duration > 0 ? currentTime / duration : 0);

  function handleClick(e) {
    if (!containerEl || duration <= 0) return;
    const rect = containerEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    store.seek(pct * duration);
  }

  function formatTime(s) {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }
</script>

<div class="waveform-container">
  <div class="waveform" bind:this={containerEl} onclick={handleClick} onkeydown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') handleClick(e); }} role="slider" aria-label="Seek" aria-valuenow={currentTime} aria-valuemin="0" aria-valuemax={duration} tabindex="0">
    {#each barHeights as height, i}
      <div
        class="bar"
        class:active={i / BAR_COUNT <= progress}
        style="height: {height * (i % 2 === 0 ? 1 : 0.7)}%;"
      ></div>
    {/each}
    <div class="progress-indicator" style="left: {progress * 100}%;"></div>
  </div>
  <div class="time-display">
    <span>{formatTime(currentTime)}</span>
    <span>{formatTime(duration)}</span>
  </div>
</div>

<style>
  .waveform-container {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .waveform {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 40px;
    cursor: pointer;
    position: relative;
    padding: 2px 0;
  }

  .bar {
    flex: 1;
    min-width: 2px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 2px 2px 0 0;
    transition: background 0.2s, height 0.1s;
  }

  .bar.active {
    background: linear-gradient(to top, var(--accent-blue), var(--accent-pink));
  }

  .progress-indicator {
    position: absolute;
    bottom: -2px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: white;
    transform: translateX(-50%);
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }

  .waveform:hover .progress-indicator {
    opacity: 1;
  }

  .time-display {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
    padding: 0 2px;
  }
</style>

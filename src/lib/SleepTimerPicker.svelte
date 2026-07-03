<script>
  let { onSet, onCancel } = $props();

  let customMin = $state(5);
  let activeTimer = $derived(store.sleepTimer);

  import { store } from './musicStore.svelte.js';

  const presets = [15, 30, 45, 60];
</script>

<div class="timer-picker">
  <p class="timer-title">Sleep Timer</p>
  <p class="timer-sub">Stop playback after:</p>

  <div class="presets">
    {#each presets as m}
      <button class="preset-btn" onclick={() => onSet(m)}>
        {m} min
      </button>
    {/each}
  </div>

  <div class="custom-row">
    <input
      type="number"
      min="1"
      max="999"
      bind:value={customMin}
      class="custom-input"
    />
    <span class="custom-label">minutes</span>
    <button class="set-btn" onclick={() => onSet(customMin)} disabled={customMin < 1}>
      Set
    </button>
  </div>

  {#if activeTimer.active}
    <button class="cancel-btn" onclick={onCancel}>
      Cancel Timer ({(activeTimer.remaining / 60).toFixed(0)}m remaining)
    </button>
  {/if}
</div>

<style>
  .timer-picker {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 4px 0;
  }

  .timer-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .timer-sub {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .presets {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .preset-btn {
    padding: 10px;
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-primary);
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    transition: all 0.15s;
  }

  .preset-btn:hover {
    background: rgba(74, 158, 255, 0.15);
    color: var(--accent-blue);
  }

  .custom-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .custom-input {
    width: 60px;
    padding: 6px 8px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: 13px;
    text-align: center;
  }

  .custom-input:focus {
    border-color: var(--accent-blue);
    outline: none;
  }

  .custom-label {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .set-btn {
    padding: 6px 14px;
    border-radius: var(--radius-sm);
    font-size: 12px;
    font-weight: 500;
    background: var(--accent-pink);
    color: white;
    margin-left: auto;
  }

  .set-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .set-btn:hover:not(:disabled) {
    opacity: 0.9;
  }

  .cancel-btn {
    padding: 8px;
    border-radius: var(--radius-sm);
    font-size: 12px;
    color: #ff2d55;
    background: rgba(255, 45, 85, 0.1);
    text-align: center;
    transition: all 0.15s;
  }

  .cancel-btn:hover {
    background: rgba(255, 45, 85, 0.2);
  }
</style>

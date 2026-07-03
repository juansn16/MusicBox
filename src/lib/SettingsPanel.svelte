<script>
  import { store } from './musicStore.svelte.js';
  import { icons } from './icons.js';

  const presets = [
    { name: 'Midnight', value: 'linear-gradient(135deg, #0a0a0f 0%, #141428 50%, #1a0d20 100%)', colors: ['#0a0a0f', '#141428', '#1a0d20'] },
    { name: 'Ocean', value: 'linear-gradient(135deg, #0a0a1a 0%, #0d1b2a 50%, #1b2838 100%)', colors: ['#0a0a1a', '#0d1b2a', '#1b2838'] },
    { name: 'Purple', value: 'linear-gradient(135deg, #0d0a1a 0%, #1a0d2e 50%, #2a103e 100%)', colors: ['#0d0a1a', '#1a0d2e', '#2a103e'] },
    { name: 'Forest', value: 'linear-gradient(135deg, #0a100d 0%, #0d1a12 50%, #142818 100%)', colors: ['#0a100d', '#0d1a12', '#142818'] },
    { name: 'Charcoal', value: 'linear-gradient(135deg, #0d0d0d 0%, #1a1a1a 50%, #262626 100%)', colors: ['#0d0d0d', '#1a1a1a', '#262626'] },
    { name: 'Sunset', value: 'linear-gradient(135deg, #0d0a0f 0%, #1a0d1a 50%, #2d1020 100%)', colors: ['#0d0a0f', '#1a0d1a', '#2d1020'] },
    { name: 'Deep Blue', value: 'linear-gradient(135deg, #050a15 0%, #0a1628 50%, #0f2040 100%)', colors: ['#050a15', '#0a1628', '#0f2040'] },
    { name: 'Wine', value: 'linear-gradient(135deg, #0f0a0a 0%, #1a0d0d 50%, #2e1414 100%)', colors: ['#0f0a0a', '#1a0d0d', '#2e1414'] },
  ];

  function selectPreset(preset) {
    store.bgGradient = preset.value;
  }

  function close() {
    store.showSettings = false;
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) close();
  }
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') close(); }} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="overlay" role="dialog" aria-modal="true" tabindex="-1" onclick={handleBackdropClick}>
  <div class="settings-panel glass animate-in">
    <div class="settings-header">
      <h2>Background</h2>
      <button class="close-btn" onclick={close}>{@html icons.close}</button>
    </div>
    <p class="settings-desc">Choose a gradient theme for the background</p>
    <div class="preset-grid">
      {#each presets as preset}
        <button
          class="preset-card"
          class:selected={store.bgGradient === preset.value}
          onclick={() => selectPreset(preset)}
        >
          <div class="preset-preview" style="background: {preset.value};">
            <div class="preset-colors">
              {#each preset.colors as color}
                <span class="color-dot" style="background: {color};"></span>
              {/each}
            </div>
          </div>
          <span class="preset-name">{preset.name}</span>
        </button>
      {/each}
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

  .settings-panel {
    width: 420px;
    max-width: 90vw;
    max-height: 80vh;
    padding: 24px;
    overflow-y: auto;
  }

  .settings-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 4px;
  }

  .settings-header h2 {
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

  .settings-desc {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 20px;
  }

  .preset-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .preset-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 8px;
    border-radius: var(--radius-md);
    transition: all 0.2s;
    cursor: pointer;
  }

  .preset-card:hover {
    background: var(--glass-hover);
  }

  .preset-card.selected {
    background: var(--glass-active);
    outline: 2px solid var(--accent-pink);
    outline-offset: 2px;
  }

  .preset-preview {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .preset-colors {
    display: flex;
    gap: 2px;
  }

  .color-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .preset-name {
    font-size: 11px;
    color: var(--text-secondary);
    text-align: center;
  }

  @media (max-width: 500px) {
    .preset-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }
</style>

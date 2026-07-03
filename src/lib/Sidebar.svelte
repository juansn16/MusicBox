<script>
  import { icons } from './icons.js';
  import { store } from './musicStore.svelte.js';

  let { onSelectDirectory } = $props();

  const navItems = [
    { id: 'home', label: 'Home', icon: icons.home },
    { id: 'library', label: 'Library', icon: icons.library },
    { id: 'songs', label: 'Songs', icon: icons.songs },
    { id: 'playlists', label: 'Playlists', icon: icons.playlists },
    { id: 'favorites', label: 'Favorites', icon: icons.favorites },
  ];

  function navigate(view) {
    store.currentView = view;
  }

  function handleUploadClick() {
    if (onSelectDirectory) onSelectDirectory();
  }
</script>

<nav class="sidebar glass">
  <div class="sidebar-inner">
    <div class="logo-area">
      <div class="logo-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 18V5l12-2v13"/>
          <circle cx="6" cy="18" r="3"/>
          <circle cx="18" cy="16" r="3"/>
        </svg>
      </div>
      <span class="logo-text">MusicBox</span>
    </div>

    <div class="nav-items">
      {#each navItems as item}
        <button
          class="nav-item"
          class:active={store.currentView === item.id}
          onclick={() => navigate(item.id)}
        >
          <span class="nav-icon">{@html item.icon}</span>
          <span class="nav-label">{item.label}</span>
        </button>
      {/each}
    </div>

    <div class="sidebar-bottom">
      <button class="upload-btn glass-sm" onclick={handleUploadClick}>
        <span class="upload-icon">{@html icons.upload}</span>
        <span class="upload-text">Open Music Folder</span>
      </button>

      <div class="rainbow-wave"></div>
    </div>
  </div>
</nav>

<style>
  .sidebar {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    padding: 20px 16px;
  }

  .sidebar-inner {
    display: flex;
    flex-direction: column;
    height: 100%;
    gap: 8px;
  }

  .logo-area {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 8px 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    margin-bottom: 8px;
  }

  .logo-icon {
    color: var(--accent-pink);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .logo-text {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.3px;
  }

  .nav-items {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: var(--radius-md);
    color: var(--text-secondary);
    font-size: 14px;
    font-weight: 450;
    transition: all 0.2s ease;
    width: 100%;
    text-align: left;
  }

  .nav-item:hover {
    background: var(--glass-hover);
    color: var(--text-primary);
  }

  .nav-item.active {
    background: var(--glass-active);
    color: var(--text-primary);
  }

  .nav-item.active .nav-icon {
    color: var(--accent-pink);
  }

  .nav-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    flex-shrink: 0;
  }

  .nav-label {
    line-height: 1;
  }

  .sidebar-bottom {
    display: flex;
    flex-direction: column;
    gap: 12px;
    position: relative;
  }

  .upload-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: var(--radius-md);
    font-size: 13px;
    font-weight: 500;
    color: var(--text-primary);
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .upload-btn:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .upload-icon {
    display: flex;
    align-items: center;
  }

  .rainbow-wave {
    height: 4px;
    border-radius: 2px;
    background: linear-gradient(90deg,
      #ff2d87, #a855f7, #4a9eff, #00d4aa, #facc15, #ff2d87
    );
    background-size: 200% 100%;
    animation: rainbowWave 4s linear infinite;
    opacity: 0.5;
  }

  @keyframes rainbowWave {
    0% { background-position: 0% 50%; }
    100% { background-position: 200% 50%; }
  }
</style>

const STORAGE_KEYS = {
  favorites: 'music_player_favorites',
  playlists: 'music_player_playlists',
  bgGradient: 'music_player_bg_gradient',
  volume: 'music_player_volume',
  repeatMode: 'music_player_repeat_mode',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let _songs = $state([]);
let _currentSong = $state(null);
let _currentIndex = $state(-1);
let _isPlaying = $state(false);
let _currentTime = $state(0);
let _duration = $state(0);
let _currentView = $state('home');
let _favorites = $state(loadJSON(STORAGE_KEYS.favorites, []));
let _playlists = $state(loadJSON(STORAGE_KEYS.playlists, []));
let _volume = $state(loadJSON(STORAGE_KEYS.volume, 1));
let _isShuffled = $state(false);
let _repeatMode = $state(loadJSON(STORAGE_KEYS.repeatMode, 'none'));
let _bgGradient = $state(loadJSON(STORAGE_KEYS.bgGradient, 'linear-gradient(135deg, #0a0a0f 0%, #141428 50%, #1a0d20 100%)'));
let _showSettings = $state(false);
let _showPlaylistModal = $state(false);
let _playlistModalMode = $state('create');
let _playlistModalTarget = $state(null);

let _searchQuery = $state('');
let _sortCriterion = $state('');
let _sortDirection = $state('asc');
let _playlistPlayback = $state({ active: false, songIds: [], currentIndex: -1, mode: 'sequential' });

let _showNowPlayingMenu = $state(false);
let _sleepTimer = $state({ active: false, endTime: null, remaining: 0, minutes: 0 });
let _showLyrics = $state(false);
let _lyrics = $state({ loading: false, text: null, synced: false, lines: [] });
let _lyricsCache = loadJSON('music_player_lyrics_cache', {});

let _selectedPlaylistId = $state(null);

let _dirs = $state([]);
let _isScanning = $state(false);
let _scanProgress = $state({ current: 0, total: 0, label: '' });

let _audioEl = null;

export const store = {
  get songs() { return _songs; },
  set songs(v) { _songs = v; },

  get currentSong() { return _currentSong; },
  set currentSong(v) { _currentSong = v; },

  get currentIndex() { return _currentIndex; },
  set currentIndex(v) { _currentIndex = v; },

  get isPlaying() { return _isPlaying; },
  set isPlaying(v) { _isPlaying = v; },

  get currentTime() { return _currentTime; },
  set currentTime(v) { _currentTime = v; },

  get duration() { return _duration; },
  set duration(v) { _duration = v; },

  get currentView() { return _currentView; },
  set currentView(v) { _currentView = v; },

  get favorites() { return _favorites; },
  set favorites(v) {
    _favorites = v;
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(v));
  },

  get playlists() { return _playlists; },
  set playlists(v) {
    _playlists = v;
    localStorage.setItem(STORAGE_KEYS.playlists, JSON.stringify(v));
  },

  get volume() { return _volume; },
  set volume(v) {
    _volume = v;
    localStorage.setItem(STORAGE_KEYS.volume, JSON.stringify(v));
    if (_audioEl) _audioEl.volume = v;
  },

  get isShuffled() { return _isShuffled; },
  set isShuffled(v) { _isShuffled = v; },

  get searchQuery() { return _searchQuery; },
  set searchQuery(v) { _searchQuery = v; },

  get sortCriterion() { return _sortCriterion; },
  set sortCriterion(v) { _sortCriterion = v; },

  get sortDirection() { return _sortDirection; },
  set sortDirection(v) { _sortDirection = v; },

  get repeatMode() { return _repeatMode; },
  set repeatMode(v) {
    _repeatMode = v;
    localStorage.setItem(STORAGE_KEYS.repeatMode, JSON.stringify(v));
  },

  get bgGradient() { return _bgGradient; },
  set bgGradient(v) {
    _bgGradient = v;
    localStorage.setItem(STORAGE_KEYS.bgGradient, JSON.stringify(v));
    document.documentElement.style.setProperty('--bg-gradient', v);
  },

  get showSettings() { return _showSettings; },
  set showSettings(v) { _showSettings = v; },

  get showPlaylistModal() { return _showPlaylistModal; },
  set showPlaylistModal(v) { _showPlaylistModal = v; },

  get playlistModalMode() { return _playlistModalMode; },
  set playlistModalMode(v) { _playlistModalMode = v; },

  get playlistModalTarget() { return _playlistModalTarget; },
  set playlistModalTarget(v) { _playlistModalTarget = v; },

  get showNowPlayingMenu() { return _showNowPlayingMenu; },
  set showNowPlayingMenu(v) { _showNowPlayingMenu = v; },

  get sleepTimer() { return _sleepTimer; },
  set sleepTimer(v) { _sleepTimer = v; },

  get showLyrics() { return _showLyrics; },
  set showLyrics(v) { _showLyrics = v; },

  get lyrics() { return _lyrics; },
  set lyrics(v) { _lyrics = v; },

  get selectedPlaylistId() { return _selectedPlaylistId; },
  set selectedPlaylistId(v) { _selectedPlaylistId = v; },

  get dirs() { return _dirs; },
  set dirs(v) { _dirs = v; },

  get isScanning() { return _isScanning; },
  set isScanning(v) { _isScanning = v; },

  get scanProgress() { return _scanProgress; },
  set scanProgress(v) { _scanProgress = v; },

  get audioEl() { return _audioEl; },
  set audioEl(v) { _audioEl = v; },

  get isFavorite() {
    return (songId) => _favorites.includes(songId);
  },

  toggleFavorite(songId) {
    if (_favorites.includes(songId)) {
      store.favorites = _favorites.filter(id => id !== songId);
    } else {
      store.favorites = [..._favorites, songId];
    }
  },

  isInPlaylist(playlistId, songId) {
    const pl = _playlists.find(p => p.id === playlistId);
    return pl ? pl.songs.includes(songId) : false;
  },

  addSongToPlaylist(playlistId, songId) {
    store.playlists = _playlists.map(p => {
      if (p.id === playlistId && !p.songs.includes(songId)) {
        return { ...p, songs: [...p.songs, songId] };
      }
      return p;
    });
  },

  removeSongFromPlaylist(playlistId, songId) {
    store.playlists = _playlists.map(p => {
      if (p.id === playlistId) {
        return { ...p, songs: p.songs.filter(id => id !== songId) };
      }
      return p;
    });
  },

  createPlaylist(name, songIds = []) {
    const id = 'pl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    store.playlists = [..._playlists, { id, name, songs: songIds }];
    return id;
  },

  updatePlaylist(id, name, songIds) {
    store.playlists = _playlists.map(p =>
      p.id === id ? { ...p, name, songs: songIds } : p
    );
  },

  deletePlaylist(id) {
    store.playlists = _playlists.filter(p => p.id !== id);
  },

  renamePlaylist(id, name) {
    store.playlists = _playlists.map(p =>
      p.id === id ? { ...p, name } : p
    );
  },

  loadSongsFromScan(songs) {
    _songs = songs.map((s, i) => ({ ...s, _addedAt: Date.now() + i }));
    if (_audioEl && songs.length > 0 && !_currentSong) {
      store.playSong(0);
    }
  },

  setDirs(dirs) {
    _dirs = dirs;
  },

  addDir(dir) {
    _dirs = [..._dirs, dir];
  },

  removeDir(dirId) {
    _dirs = _dirs.filter(d => d.id !== dirId);
    _songs = _songs.filter(s => s.dirId !== dirId);
    if (_currentSong && !_songs.includes(_currentSong)) {
      if (_songs.length > 0) {
        store.playSong(0);
      } else {
        _currentSong = null;
        _currentIndex = -1;
        _isPlaying = false;
        if (_audioEl) { _audioEl.pause(); _audioEl.src = ''; }
      }
    }
  },

  updateDir(dir) {
    _dirs = _dirs.map(d => d.id === dir.id ? dir : d);
  },

  removeSongsByDir(dirId) {
    _songs = _songs.filter(s => s.dirId !== dirId);
    if (_currentSong && !_songs.includes(_currentSong)) {
      if (_songs.length > 0) {
        store.playSong(0);
      } else {
        _currentSong = null;
        _currentIndex = -1;
        _isPlaying = false;
        if (_audioEl) { _audioEl.pause(); _audioEl.src = ''; }
      }
    }
  },

  playSong(index) {
    if (index < 0 || index >= _songs.length) return;
    _playlistPlayback = { active: false, songIds: [], currentIndex: -1, mode: 'sequential' };
    store._playAt(index);
  },

  _playAt(index) {
    if (index < 0 || index >= _songs.length) return;
    _currentIndex = index;
    _currentSong = _songs[index];
    _isPlaying = true;
    if (_audioEl) {
      _audioEl.src = _songs[index].url;
      _audioEl.play().catch(() => {});
    }
  },

  togglePlay() {
    if (!_audioEl || !_currentSong) return;
    if (_isPlaying) {
      _audioEl.pause();
    } else {
      _audioEl.play().catch(() => {});
    }
  },

  nextSong() {
    if (_songs.length === 0) return;
    if (_playlistPlayback.active) {
      const pl = _playlistPlayback;
      let nextIdx;
      if (pl.mode === 'shuffle') {
        nextIdx = Math.floor(Math.random() * pl.songIds.length);
      } else {
        nextIdx = pl.currentIndex + 1;
      }
      if (nextIdx >= pl.songIds.length) {
        if (_repeatMode === 'all') {
          nextIdx = 0;
        } else {
          _isPlaying = false;
          _playlistPlayback = { active: false, songIds: [], currentIndex: -1, mode: 'sequential' };
          if (_audioEl) { _audioEl.pause(); _audioEl.src = ''; }
          return;
        }
      }
      _playlistPlayback = { ...pl, currentIndex: nextIdx };
      const songId = pl.songIds[nextIdx];
      const actualIdx = _songs.findIndex(s => s.id === songId);
      if (actualIdx >= 0) store._playAt(actualIdx);
      return;
    }
    let next;
    if (_isShuffled) {
      next = Math.floor(Math.random() * _songs.length);
    } else {
      next = (_currentIndex + 1) % _songs.length;
    }
    store.playSong(next);
  },

  prevSong() {
    if (_songs.length === 0) return;
    if (_currentTime > 3) {
      _audioEl.currentTime = 0;
      return;
    }
    if (_playlistPlayback.active) {
      const pl = _playlistPlayback;
      let prevIdx;
      if (pl.mode === 'shuffle') {
        prevIdx = Math.floor(Math.random() * pl.songIds.length);
      } else {
        prevIdx = pl.currentIndex - 1;
        if (prevIdx < 0) prevIdx = pl.songIds.length - 1;
      }
      _playlistPlayback = { ...pl, currentIndex: prevIdx };
      const songId = pl.songIds[prevIdx];
      const actualIdx = _songs.findIndex(s => s.id === songId);
      if (actualIdx >= 0) store._playAt(actualIdx);
      return;
    }
    let prev;
    if (_isShuffled) {
      prev = Math.floor(Math.random() * _songs.length);
    } else {
      prev = (_currentIndex - 1 + _songs.length) % _songs.length;
    }
    store.playSong(prev);
  },

  seek(time) {
    if (_audioEl) {
      _audioEl.currentTime = time;
    }
  },

  playPlaylist(playlistId, mode) {
    const pl = _playlists.find(p => p.id === playlistId);
    if (!pl || pl.songs.length === 0) return;
    let queue;
    if (mode === 'shuffle') {
      queue = [...pl.songs];
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
    } else {
      queue = [...pl.songs];
    }
    const firstSongId = queue[0];
    const actualIdx = _songs.findIndex(s => s.id === firstSongId);
    if (actualIdx < 0) return;
    _playlistPlayback = { active: true, songIds: queue, currentIndex: 0, mode };
    store._playAt(actualIdx);
    store.currentView = 'songs';
  },

  setSleepTimer(minutes) {
    if (minutes <= 0) return;
    _sleepTimer = {
      active: true,
      endTime: Date.now() + minutes * 60 * 1000,
      remaining: minutes * 60,
      minutes,
    };
  },

  cancelSleepTimer() {
    _sleepTimer = { active: false, endTime: null, remaining: 0, minutes: 0 };
  },

  searchYouTube() {
    if (!_currentSong) return;
    const q = encodeURIComponent(`${_currentSong.title || ''} ${_currentSong.artist || ''}`);
    window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank');
  },

  async fetchLyrics() {
    if (!_currentSong) return;
    const key = `${_currentSong.artist || 'Unknown'}|${_currentSong.title || 'Unknown'}`;
    const cached = _lyricsCache[key];
    if (cached && Date.now() - cached.fetchedAt < 7 * 24 * 60 * 60 * 1000) {
      _lyrics = { loading: false, ...cached };
      return;
    }
    _lyrics = { loading: true, text: null, synced: false, lines: [] };
    try {
      const artist = encodeURIComponent(_currentSong.artist || '');
      const title = encodeURIComponent(_currentSong.title || '');
      const res = await fetch(`https://lrclib.net/api/get?artist_name=${artist}&track_name=${title}`);
      if (res.ok) {
        const data = await res.json();
        let lines = [];
        let synced = false;
        if (data.syncedLyrics) {
          synced = true;
          lines = data.syncedLyrics.split('\n').filter(l => l.trim()).map(line => {
            const m = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
            if (m) {
              const time = parseInt(m[1]) * 60 + parseFloat(m[2]);
              return { time, text: m[3].trim() };
            }
            return { time: null, text: line.replace(/\[.*?\]/g, '').trim() };
          }).filter(l => l.text);
        } else if (data.plainLyrics) {
          lines = data.plainLyrics.split('\n').filter(l => l.trim()).map(text => ({ time: null, text }));
        }
        _lyrics = { loading: false, text: null, synced, lines };
        _lyricsCache[key] = { synced, lines, fetchedAt: Date.now() };
        localStorage.setItem('music_player_lyrics_cache', JSON.stringify(_lyricsCache));
        return;
      }
    } catch {}
    try {
      const artist = encodeURIComponent(_currentSong.artist || '');
      const title = encodeURIComponent(_currentSong.title || '');
      const res = await fetch(`https://api.lyrics.ovh/v1/${artist}/${title}`);
      if (res.ok) {
        const data = await res.json();
        if (data.lyrics) {
          const lines = data.lyrics.split('\n').filter(l => l.trim()).map(text => ({ time: null, text }));
          _lyrics = { loading: false, text: null, synced: false, lines };
          _lyricsCache[key] = { synced: false, lines, fetchedAt: Date.now() };
          localStorage.setItem('music_player_lyrics_cache', JSON.stringify(_lyricsCache));
          return;
        }
      }
    } catch {}
    _lyrics = { loading: false, text: null, synced: false, lines: [] };
  },

  get songsFromView() {
    let result;
    if (_currentView === 'favorites') {
      result = _songs.filter(s => _favorites.includes(s.id));
    } else {
      result = _songs;
    }
    if (_searchQuery) {
      const q = _searchQuery.toLowerCase();
      result = result.filter(s =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.artist || '').toLowerCase().includes(q)
      );
    }
    if (_sortCriterion) {
      result = [...result];
      result.sort((a, b) => {
        let cmp = 0;
        if (_sortCriterion === 'name') {
          cmp = (a.title || '').localeCompare(b.title || '');
        } else if (_sortCriterion === 'artist') {
          cmp = (a.artist || '').localeCompare(b.artist || '');
        } else if (_sortCriterion === 'duration') {
          cmp = (a.duration || 0) - (b.duration || 0);
        } else if (_sortCriterion === 'dateAdded') {
          cmp = (a._addedAt || 0) - (b._addedAt || 0);
        }
        return _sortDirection === 'desc' ? -cmp : cmp;
      });
    }
    return result;
  },
};

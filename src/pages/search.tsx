import { Hono } from 'hono'

export const Search = new Hono()

Search.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>JioSaavn Search</title>
  <link rel="icon" type="image/x-icon" href="https://raw.githubusercontent.com/sumitkolhe/jiosaavn-api/main/assets/favicon.ico" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { font-family: 'Inter', sans-serif; }
    .glass { background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.08); }
    .song-card:hover { transform: translateY(-2px); }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  </style>
</head>
<body class="bg-[#0a0a0a] text-slate-200 min-h-screen selection:bg-purple-500 selection:text-white">
  <nav class="glass sticky top-0 z-50 px-4 py-3 border-b border-white/5">
    <div class="max-w-6xl mx-auto flex items-center justify-between">
      <div class="flex items-center gap-2">
        <svg class="h-7 w-7 text-purple-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.3 5.71a9 9 0 0 1 0 12.58A9 9 0 0 1 5.71 18.3a9 9 0 0 1 0-12.58 9 9 0 0 1 12.59 0z"/><path d="M12 17a5 5 0 0 0-5-5h4.5"/><path d="M12 3v12"/></svg>
        <span class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-pink-500">JioSaavn</span>
      </div>
      <a href="/" class="text-slate-400 text-sm hover:text-white transition-colors">Back to API Home</a>
    </div>
  </nav>

  <div class="max-w-6xl mx-auto px-4 py-8">
    <div class="flex flex-col lg:flex-row gap-6">
      <div class="lg:w-1/3 flex flex-col gap-4">
        <div class="glass p-4 rounded-xl">
          <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Search songs, albums, artists</label>
          <div class="relative">
            <input type="text" id="searchInput" placeholder="e.g. Imagine Dragons" class="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
            <button id="searchBtn" class="absolute right-2 top-2 bg-purple-600 hover:bg-purple-500 text-white px-3 py-2 rounded text-sm font-medium transition-colors">Search</button>
          </div>
          <p class="text-xs text-slate-500 mt-2">Press Enter to search</p>
        </div>

        <div class="glass p-4 rounded-xl">
          <label class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Results type</label>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="tab-btn active bg-purple-600 text-white text-xs font-medium px-3 py-2 rounded" data-type="songs">Songs</button>
            <button type="button" class="tab-btn text-slate-400 hover:text-white text-xs font-medium px-3 py-2 rounded bg-slate-800/50" data-type="albums">Albums</button>
            <button type="button" class="tab-btn text-slate-400 hover:text-white text-xs font-medium px-3 py-2 rounded bg-slate-800/50" data-type="artists">Artists</button>
            <button type="button" class="tab-btn text-slate-400 hover:text-white text-xs font-medium px-3 py-2 rounded bg-slate-800/50" data-type="playlists">Playlists</button>
          </div>
        </div>

        <div id="emptyState" class="glass p-8 rounded-xl text-center hidden">
          <svg class="w-16 h-16 mx-auto text-slate-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <p class="text-slate-400 text-sm">Enter a search query to get started</p>
        </div>
      </div>

      <div class="lg:w-2/3 flex-1 min-w-0">
        <div id="resultsHeader" class="flex items-center justify-between mb-4">
          <h2 id="resultsTitle" class="text-lg font-semibold text-white">Search Results</h2>
          <span id="resultsCount" class="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded">0 results</span>
        </div>
        <div id="resultsContainer" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[300px]"></div>
      </div>
    </div>
  </div>

  <div id="player" class="fixed bottom-0 left-0 right-0 glass z-[60] border-t border-white/10 transform translate-y-full transition-transform duration-300">
    <div class="max-w-6xl mx-auto px-4 py-4">
      <div class="flex items-center gap-4">
        <div class="relative w-16 h-16 flex-shrink-0">
          <img id="playerImage" src="" alt="" class="w-full h-full rounded-lg object-cover bg-slate-800" />
          <div id="playerLoading" class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/50">
            <div class="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
        <div class="flex-1 min-w-0">
          <div id="playerTitle" class="text-sm font-semibold text-white truncate">Select a song</div>
          <div id="playerArtists" class="text-xs text-slate-400 truncate"></div>
          <div id="playerAlbum" class="text-xs text-slate-500 truncate"></div>
        </div>
        <div class="flex items-center gap-2">
          <button id="playerPlayPause" class="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </button>
          <button id="playerClose" class="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
      <div class="mt-3">
        <input type="range" id="playerProgress" min="0" max="100" value="0" class="w-full accent-purple-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
        <div class="flex justify-between text-xs text-slate-500 mt-1">
          <span id="playerCurrentTime">0:00</span>
          <span id="playerDuration">0:00</span>
        </div>
      </div>
    </div>
  </div>

  <audio id="audio" preload="metadata"></audio>

  <script>
    const API_BASE = ''
    const searchInput = document.getElementById('searchInput')
    const searchBtn = document.getElementById('searchBtn')
    const resultsContainer = document.getElementById('resultsContainer')
    const resultsTitle = document.getElementById('resultsTitle')
    const resultsCount = document.getElementById('resultsCount')
    const emptyState = document.getElementById('emptyState')
    const resultsHeader = document.getElementById('resultsHeader')

    const tabBtns = document.querySelectorAll('.tab-btn')
    let currentType = 'songs'

    const player = document.getElementById('player')
    const audio = document.getElementById('audio')
    const playerImage = document.getElementById('playerImage')
    const playerTitle = document.getElementById('playerTitle')
    const playerArtists = document.getElementById('playerArtists')
    const playerAlbum = document.getElementById('playerAlbum')
    const playerPlayPause = document.getElementById('playerPlayPause')
    const playerClose = document.getElementById('playerClose')
    const playerProgress = document.getElementById('playerProgress')
    const playerCurrentTime = document.getElementById('playerCurrentTime')
    const playerDuration = document.getElementById('playerDuration')
    const playerLoading = document.getElementById('playerLoading')

    let currentSong = null
    let isPlaying = false

    function formatTime(seconds) {
      if (!seconds || isNaN(seconds)) return '0:00'
      const m = Math.floor(seconds / 60)
      const s = Math.floor(seconds % 60)
      return m + ':' + String(s).padStart(2, '0')
    }

    function getBestImage(images) {
      if (!images || images.length === 0) return ''
      const best = images.find(i => i.quality === '500x500') || images[0]
      return best.url
    }

    function getBestDownloadUrl(downloadUrls) {
      if (!downloadUrls || downloadUrls.length === 0) return null
      return downloadUrls.find(d => d.quality === '320kbps') ||
             downloadUrls.find(d => d.quality === '160kbps') ||
             downloadUrls.find(d => d.quality === '96kbps') ||
             downloadUrls[0] || null
    }

    async function search(query, type) {
      resultsContainer.innerHTML = ''
      emptyState.classList.add('hidden')
      resultsHeader.classList.remove('hidden')

      let endpoint
      if (type === 'songs') endpoint = '/api/search/songs'
      else if (type === 'albums') endpoint = '/api/search/albums'
      else if (type === 'artists') endpoint = '/api/search/artists'
      else if (type === 'playlists') endpoint = '/api/search/playlists'

      try {
        const res = await fetch(endpoint + '?query=' + encodeURIComponent(query) + '&page=0&limit=20')
        const data = await res.json()
        const items = data.data && data.data.results ? data.data.results : []
        resultsCount.textContent = items.length + ' results'
        resultsTitle.textContent = type.charAt(0).toUpperCase() + type.slice(1) + ' Results'

        if (items.length === 0) {
          resultsContainer.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500 text-sm">No results found</div>'
          return
        }

        items.forEach(item => {
          const card = document.createElement('div')
          card.className = 'glass p-3 rounded-xl song-card cursor-pointer group transition-all hover:border-purple-500/50 border border-transparent'
          card.onclick = () => loadSong(item)

          let subtitle = ''
          let image = ''
          if (type === 'songs') {
            subtitle = item.primaryArtists ? item.primaryArtists + ' \u00B7 ' + item.album : item.album
            image = getBestImage(item.image)
          } else if (type === 'albums') {
            subtitle = item.artist + ' \u00B7 ' + item.year
            image = getBestImage(item.image)
          } else if (type === 'artists') {
            subtitle = item.type
            image = getBestImage(item.image)
          } else if (type === 'playlists') {
            subtitle = (item.songCount != null ? item.songCount + ' songs' : '') + ' \u00B7 ' + item.language
            image = getBestImage(item.image)
          }

          card.innerHTML =
            '<div class="relative h-24 mb-2 rounded-lg overflow-hidden bg-slate-800">' +
            (image ? '<img src="' + image + '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />' : '<div class="w-full h-full flex items-center justify-center text-slate-600 text-xs">No image</div>') +
            '<button class="absolute top-2 right-2 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" title="Play">' +
            '<svg class="w-3 h-3 text-white ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/></svg>' +
            '</button>' +
            '</div>' +
            '<div class="font-medium text-sm text-white truncate">' + escapeHtml(item.title || item.name) + '</div>' +
            '<div class="text-xs text-slate-400 truncate">' + escapeHtml(subtitle) + '</div>'
          resultsContainer.appendChild(card)
        })
      } catch (err) {
        resultsContainer.innerHTML = '<div class="col-span-full text-center py-10 text-red-500 text-sm">Error loading results</div>'
        console.error(err)
      }
    }

    function escapeHtml(text) {
      if (!text) return ''
      const div = document.createElement('div')
      div.textContent = text
      return div.innerHTML
    }

    async function loadSong(item) {
      playerLoading.classList.remove('hidden')
      playerPlayPause.disabled = true
      player.classList.remove('translate-y-full')

      const id = item.id
      let song = null

      try {
        const res = await fetch(API_BASE + '/api/songs?ids=' + encodeURIComponent(id))
        const data = await res.json()
        if (data.data && data.data.length > 0) song = data.data[0]
      } catch (err) {
        console.error(err)
      }

      if (!song) {
        playerLoading.classList.add('hidden')
        return
      }

      currentSong = song
      playerImage.src = getBestImage(song.image) || ''
      playerTitle.textContent = song.name || song.title
      playerArtists.textContent = (song.artists && song.artists.primary && song.artists.primary.map(a => a.name).join(', ')) || ''
      playerAlbum.textContent = (song.album && song.album.name) || ''

      const downloadUrl = getBestDownloadUrl(song.downloadUrl)
      if (downloadUrl && downloadUrl.url) {
        audio.src = downloadUrl.url
        audio.load()
        playerPlayPause.disabled = false
      }

      playerLoading.classList.add('hidden')
    }

    function togglePlay() {
      if (!currentSong) return
      if (isPlaying) {
        audio.pause()
        playerPlayPause.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
      } else {
        audio.play().catch(() => {})
        playerPlayPause.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6l4-3z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
      }
      isPlaying = !isPlaying
    }

    playerPlayPause.onclick = togglePlay
    playerClose.onclick = () => { player.classList.add('translate-y-full') }

    audio.onloadedmetadata = () => {
      playerProgress.max = audio.duration || 100
      playerDuration.textContent = formatTime(audio.duration)
    }
    audio.ontimeupdate = () => {
      playerProgress.value = audio.currentTime
      playerCurrentTime.textContent = formatTime(audio.currentTime)
    }
    playerProgress.oninput = () => { audio.currentTime = playerProgress.value }
    audio.onended = () => { isPlaying = false; playerPlayPause.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' }

    function doSearch() {
      const q = searchInput.value.trim()
      if (!q) return
      search(q, currentType)
    }

    searchBtn.onclick = doSearch
    searchInput.onkeypress = (e) => { if (e.key === 'Enter') doSearch() }

    tabBtns.forEach(btn => {
      btn.onclick = () => {
        tabBtns.forEach(b => { b.classList.remove('bg-purple-600', 'text-white'); b.classList.add('bg-slate-800/50', 'text-slate-400') })
        btn.classList.remove('bg-slate-800/50', 'text-slate-400')
        btn.classList.add('bg-purple-600', 'text-white')
        currentType = btn.getAttribute('data-type')
        if (searchInput.value.trim()) doSearch()
      }
    })
  </script>
</body>
</html>`)
})

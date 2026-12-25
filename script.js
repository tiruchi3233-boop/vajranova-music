// चाँद पर क्लिक करने पर 3 सेकंड नाचने वाला एनीमेशन
const moonTrigger = document.getElementById("moonTrigger");
const moonOverlay = document.getElementById("moonOverlay");
let hideTimer;

moonTrigger.addEventListener("click", () => {
  clearTimeout(hideTimer);
  moonOverlay.classList.add("show");

  hideTimer = setTimeout(() => {
    moonOverlay.classList.remove("show");
  }, 3000);
});

// नीचे की पट्टी के बटन क्लिक करने पर सफ़ेद (Active) दिखाना
const navItems = document.querySelectorAll(".nav-item");
navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    navItems.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});
// कैटेगरी फ़िल्टर बटन (All, Music, Podcasts, Audiobooks)
const filterPills = document.querySelectorAll(".filter-pill");
filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
  });
});
// --- Audius Free Audio-Only API + Mini Player ---
const audio = document.getElementById("audioPlayer");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const miniTitle = document.getElementById("miniTitle");
const miniArtist = document.getElementById("miniArtist");
const miniCover = document.getElementById("miniCover");
const seekBar = document.getElementById("seekBar");
const quickGrid = document.getElementById("quickGrid");

let audiusHost = "https://discoveryprovider.audius.co";
let tracks = [];
let currentTrack = 0;

// Audius से ट्रेंडिंग गाने लाना
async function loadAudiusTrending() {
  try {
    miniArtist.textContent = "गाने लोड हो रहे हैं...";

    const hostRes = await fetch("https://api.audius.co");
    const hostData = await hostRes.json();
    if (hostData.data && hostData.data.length > 0) {
      audiusHost = hostData.data[0];
    }

    const res = await fetch(`${audiusHost}/v1/tracks/trending?app_name=vajranova_music&limit=30`);
    const json = await res.json();

    tracks = (json.data || []).map((t) => ({
      title: t.title,
      artist: t.user?.name || "Unknown Artist",
      cover: t.artwork?.["480x480"] || t.artwork?.["150x150"] || "logo.png",
      src: `${audiusHost}/v1/tracks/${t.id}/stream?app_name=vajranova_music`
    }));

    if (tracks.length === 0) {
      miniArtist.textContent = "कोई ट्रैक नहीं मिला";
      return;
    }

    renderQuickCards();
    miniTitle.textContent = tracks[0].title;
    miniArtist.textContent = tracks[0].artist;
    miniCover.src = tracks[0].cover;
  } catch (err) {
    console.error("Audius Error:", err);
    miniArtist.textContent = "गाने लोड नहीं हो पाए";
  }
}

// 2-कॉलम कार्ड्स में गाने दिखाना
function renderQuickCards() {
  if (!quickGrid) return;
  quickGrid.innerHTML = "";
  tracks.slice(0, 6).forEach((t, idx) => {
    const card = document.createElement("div");
    card.className = "quick-card";
    card.innerHTML = `
      <img src="${t.cover}" alt="${t.title}" loading="lazy" />
      <span>${t.title}</span>
    `;
    card.addEventListener("click", () => loadAndPlay(idx));
    quickGrid.appendChild(card);
  });
}

// गाना चलाना
function loadAndPlay(index) {
  if (!tracks[index]) return;
  currentTrack = index;
  const t = tracks[currentTrack];

  miniTitle.textContent = t.title;
  miniArtist.textContent = t.artist;
  miniCover.src = t.cover;
  audio.src = t.src;

  audio.play()
    .then(() => {
      playPauseBtn.textContent = "⏸";
    })
    .catch(() => {
      playPauseBtn.textContent = "▶";
      miniArtist.textContent = "Play बटन दबाकर चलाएँ";
    });
}

// Play / Pause
playPauseBtn.addEventListener("click", () => {
  if (tracks.length === 0) return;
  if (!audio.src) {
    loadAndPlay(currentTrack);
    return;
  }
  if (audio.paused) {
    audio.play();
    playPauseBtn.textContent = "⏸";
  } else {
    audio.pause();
    playPauseBtn.textContent = "▶";
  }
});

// Next / Previous
nextBtn.addEventListener("click", () => {
  if (tracks.length === 0) return;
  loadAndPlay((currentTrack + 1) % tracks.length);
});

prevBtn.addEventListener("click", () => {
  if (tracks.length === 0) return;
  loadAndPlay((currentTrack - 1 + tracks.length) % tracks.length);
});

// गाना खत्म होने पर अगला गाना अपने आप चले
audio.addEventListener("ended", () => {
  if (tracks.length > 0) loadAndPlay((currentTrack + 1) % tracks.length);
});

// Seek Bar अपडेट
audio.addEventListener("timeupdate", () => {
  if (audio.duration) {
    seekBar.value = (audio.currentTime / audio.duration) * 100;
  }
});

seekBar.addEventListener("input", () => {
  if (audio.duration) {
    audio.currentTime = (seekBar.value / 100) * audio.duration;
  }
});

// पेज खुलते ही गाने लोड करें
loadAudiusTrending();
// --- Search टैब और Audius Search API ---
const searchView = document.getElementById("searchView");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const searchResults = document.getElementById("searchResults");
const filterBar = document.querySelector(".filter-bar");

// Home और Search के बीच स्विच करना
navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === "search") {
      if (filterBar) filterBar.style.display = "none";
      if (quickGrid) quickGrid.style.display = "none";
      if (searchView) searchView.style.display = "block";
      if (searchInput) searchInput.focus();
    } else if (tab === "home") {
      if (filterBar) filterBar.style.display = "flex";
      if (quickGrid) quickGrid.style.display = "grid";
      if (searchView) searchView.style.display = "none";
    }
  });
});

// Audius पर गाना खोजना
async function searchAudius() {
  const query = searchInput.value.trim();
  if (!query) return;

  searchResults.innerHTML = `<p class="search-hint">"${query}" खोजा जा रहा है...</p>`;

  try {
    const res = await fetch(
      `${audiusHost}/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=vajranova_music&limit=12`
    );
    const json = await res.json();

    const foundTracks = (json.data || []).map((t) => ({
      title: t.title,
      artist: t.user?.name || "Unknown Artist",
      cover: t.artwork?.["480x480"] || t.artwork?.["150x150"] || "logo.png",
      src: `${audiusHost}/v1/tracks/${t.id}/stream?app_name=vajranova_music`
    }));

    if (foundTracks.length === 0) {
      searchResults.innerHTML = `<p class="search-hint">कोई गाना नहीं मिला। दूसरा नाम लिखें।</p>`;
      return;
    }

    searchResults.innerHTML = "";
    foundTracks.forEach((t, idx) => {
      const item = document.createElement("div");
      item.className = "search-item";
      item.innerHTML = `
        <img src="${t.cover}" alt="${t.title}" loading="lazy" />
        <div class="search-item-info">
          <div class="search-item-title">${t.title}</div>
          <div class="search-item-artist">${t.artist}</div>
        </div>
      `;
      item.addEventListener("click", () => {
        tracks = foundTracks;
        loadAndPlay(idx);
      });
      searchResults.appendChild(item);
    });
  } catch (err) {
    console.error("Search Error:", err);
    searchResults.innerHTML = `<p class="search-hint">खोजने में दिक़्क़त आई, दोबारा कोशिश करें।</p>`;
  }
}

searchBtn.addEventListener("click", searchAudius);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchAudius();
});
// --- Shorts टैब: Infinite Scroll + Auto-Play + Live Timer (No Hard Limit) ---
const shortsView = document.getElementById("shortsView");
const shortsFeed = document.getElementById("shortsFeed");
const miniPlayerEl = document.getElementById("miniPlayer");
const shortsAudio = new Audio();
let activeShortBtn = null;
let activeShortCard = null;
let shortsLoaded = false;
let isLoadingShorts = false;
let shortsUnlocked = false;
const seenPreviewUrls = new Set();

const itunesQueries = [
  "hindi bollywood hits",
  "punjabi hits",
  "hindi romantic songs",
  "arijit singh",
  "90s hindi songs",
  "diljit dosanjh",
  "hindi lofi songs",
  "indian indie music",
  "sidhu moose wala",
  "hindi party songs",
  "shreya ghoshal",
  "haryanvi hits"
];
let queryIndex = 0;

function formatShortTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function resetCardTimer(card) {
  if (!card) return;
  const fill = card.querySelector(".short-progress-fill");
  const cur = card.querySelector(".short-current");
  const dur = card.querySelector(".short-duration");
  if (fill) fill.style.width = "0%";
  if (cur) cur.textContent = "0:00";
  if (dur) dur.textContent = "0:00";
}

function stopShortsAudio() {
  shortsAudio.pause();
  if (activeShortBtn) {
    activeShortBtn.textContent = "▶";
    activeShortBtn = null;
  }
}

function playShortCard(card) {
  const btn = card.querySelector(".short-play-btn");
  const url = card.dataset.preview;
  if (!url) return;

  if (typeof audio !== "undefined" && !audio.paused) {
    audio.pause();
    if (typeof playPauseBtn !== "undefined") playPauseBtn.textContent = "▶";
  }

  if (activeShortCard && activeShortCard !== card) {
    resetCardTimer(activeShortCard);
  }

  stopShortsAudio();
  shortsAudio.src = url;
  activeShortBtn = btn;
  activeShortCard = card;
  if (btn) btn.textContent = "⏸";

  shortsAudio.play().catch(() => {
    if (btn) btn.textContent = "▶";
    activeShortBtn = null;
  });
}

shortsAudio.addEventListener("loadedmetadata", () => {
  if (!activeShortCard) return;
  const dur = activeShortCard.querySelector(".short-duration");
  if (dur) dur.textContent = formatShortTime(shortsAudio.duration);
});

shortsAudio.addEventListener("timeupdate", () => {
  if (!activeShortCard) return;
  const cur = activeShortCard.querySelector(".short-current");
  const dur = activeShortCard.querySelector(".short-duration");
  const fill = activeShortCard.querySelector(".short-progress-fill");

  if (cur) cur.textContent = formatShortTime(shortsAudio.currentTime);
  if (dur && shortsAudio.duration) {
    dur.textContent = formatShortTime(shortsAudio.duration);
  }
  if (fill && shortsAudio.duration) {
    fill.style.width = `${(shortsAudio.currentTime / shortsAudio.duration) * 100}%`;
  }
});

shortsAudio.addEventListener("ended", () => {
  stopShortsAudio();
  resetCardTimer(activeShortCard);
});

const shortObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
        const card = entry.target;
        const url = card.dataset.preview;

        const allCards = shortsFeed.querySelectorAll(".short-card");
        const currentIdx = Array.from(allCards).indexOf(card);
        if (currentIdx >= allCards.length - 3) {
          loadMoreItunesShorts();
        }

        if (shortsUnlocked && url && shortsAudio.src !== url) {
          playShortCard(card);
        }
      }
    });
  },
  {
    root: shortsView,
    threshold: 0.7
  }
);

async function loadMoreItunesShorts() {
  if (!shortsFeed || isLoadingShorts) return;
  if (queryIndex >= itunesQueries.length) queryIndex = 0;
  isLoadingShorts = true;

  const isFirstLoad = !shortsLoaded;
  if (isFirstLoad) {
    shortsFeed.innerHTML = `<p class="search-hint">नए प्रीव्यू लोड हो रहे हैं...</p>`;
  }

  try {
    const q1 = itunesQueries[queryIndex % itunesQueries.length];
    const q2 = itunesQueries[(queryIndex + 1) % itunesQueries.length];
    queryIndex += 2;

    const [res1, res2] = await Promise.all([
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q1)}&entity=song&limit=25&country=IN`),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q2)}&entity=song&limit=25&country=IN`)
    ]);

    const data1 = await res1.json();
    const data2 = await res2.json();
    const combined = [...(data1.results || []), ...(data2.results || [])];

    const newTracks = combined
      .filter((t) => t.previewUrl && !seenPreviewUrls.has(t.previewUrl))
      .sort(() => Math.random() - 0.5);

    newTracks.forEach((t) => seenPreviewUrls.add(t.previewUrl));

    if (isFirstLoad) shortsFeed.innerHTML = "";
    if (newTracks.length === 0) return;

    newTracks.forEach((t) => {
      const highResCover = (t.artworkUrl100 || "logo.png").replace("100x100", "600x600");
      const card = document.createElement("div");
      card.className = "short-card";
      card.dataset.preview = t.previewUrl;
      card.innerHTML = `
        <img class="short-bg" src="${highResCover}" alt="" onerror="this.onerror=null; this.src='logo.png';" />
        <div class="short-content">
          <span class="short-badge">API Preview</span>
          <img class="short-cover" src="${highResCover}" alt="${t.trackName}" loading="lazy" onerror="this.onerror=null; this.src='logo.png';" />
          <div>
            <div class="short-title">${t.trackName}</div>
            <div class="short-artist">${t.artistName}</div>
          </div>
          <button class="short-play-btn" aria-label="Play preview">▶</button>
          <div class="short-progress-wrap">
            <div class="short-progress-bar">
              <div class="short-progress-fill"></div>
            </div>
            <div class="short-time-row">
              <span class="short-current">0:00</span>
              <span class="short-duration">0:00</span>
            </div>
          </div>
        </div>
      `;

      const btn = card.querySelector(".short-play-btn");
      btn.addEventListener("click", () => {
        shortsUnlocked = true;
        if (activeShortBtn === btn && !shortsAudio.paused) {
          stopShortsAudio();
          return;
        }
        playShortCard(card);
      });

      shortsFeed.appendChild(card);
      shortObserver.observe(card);
    });

    shortsLoaded = true;
  } catch (err) {
    console.error("iTunes Shorts Error:", err);
    if (isFirstLoad) {
      shortsFeed.innerHTML = `<p class="search-hint">प्रीव्यू लोड करने में दिक़्क़त आई।</p>`;
    }
  } finally {
    isLoadingShorts = false;
  }
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === "shorts") {
      if (filterBar) filterBar.style.display = "none";
      if (quickGrid) quickGrid.style.display = "none";
      if (searchView) searchView.style.display = "none";
      if (shortsView) shortsView.style.display = "block";
      if (miniPlayerEl) miniPlayerEl.style.display = "none";
      if (typeof audio !== "undefined" && !audio.paused) {
        audio.pause();
        if (typeof playPauseBtn !== "undefined") playPauseBtn.textContent = "▶";
      }
      if (!shortsLoaded) loadMoreItunesShorts();
    } else if (tab === "home" || tab === "search") {
      if (shortsView) shortsView.style.display = "none";
      if (miniPlayerEl) miniPlayerEl.style.display = "block";
      stopShortsAudio();
    }
  });
});

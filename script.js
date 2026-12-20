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

    const res = await fetch(`${audiusHost}/v1/tracks/trending?app_name=vajranova_music&limit=10`);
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
// --- Shorts टैब: iTunes 30-Second Preview API ---
const shortsView = document.getElementById("shortsView");
const shortsFeed = document.getElementById("shortsFeed");
const shortsAudio = new Audio();
let activeShortBtn = null;
let shortsLoaded = false;

// Shorts के सभी ऑडियो रोकने का फ़ंक्शन
function stopShortsAudio() {
  shortsAudio.pause();
  if (activeShortBtn) {
    activeShortBtn.textContent = "▶";
    activeShortBtn = null;
  }
}

// iTunes से हिंदी और पंजाबी 30-सेकंड प्रीव्यू लाना
async function loadItunesShorts() {
  if (!shortsFeed) return;
  shortsFeed.innerHTML = `<p class="search-hint">हिंदी और पंजाबी 30s प्रीव्यू लोड हो रहे हैं...</p>`;

  try {
    const [hindiRes, punjabiRes] = await Promise.all([
      fetch("https://itunes.apple.com/search?term=hindi+bollywood+hits&entity=song&limit=15&country=IN"),
      fetch("https://itunes.apple.com/search?term=punjabi+hits&entity=song&limit=15&country=IN")
    ]);

    const hindiData = await hindiRes.json();
    const punjabiData = await punjabiRes.json();
    const combined = [...(hindiData.results || []), ...(punjabiData.results || [])];

    // सिर्फ़ चालू previewUrl वाले गाने रखें और क्रम बदलें
    const validTracks = combined
      .filter((t) => t.previewUrl)
      .sort(() => Math.random() - 0.5);

    if (validTracks.length === 0) {
      shortsFeed.innerHTML = `<p class="search-hint">अभी कोई प्रीव्यू नहीं मिला। बाद में कोशिश करें।</p>`;
      return;
    }

    shortsFeed.innerHTML = "";
    validTracks.forEach((t) => {
      const highResCover = (t.artworkUrl100 || "logo.png").replace("100x100", "600x600");
      const card = document.createElement("div");
      card.className = "short-card";
      card.innerHTML = `
        <img class="short-bg" src="${highResCover}" alt="" onerror="this.onerror=null; this.src='logo.png';" />
        <div class="short-content">
          <span class="short-badge">30s Preview</span>
          <img class="short-cover" src="${highResCover}" alt="${t.trackName}" loading="lazy" onerror="this.onerror=null; this.src='logo.png';" />
          <div>
            <div class="short-title">${t.trackName}</div>
            <div class="short-artist">${t.artistName}</div>
          </div>
          <button class="short-play-btn" aria-label="Play 30s preview">▶</button>
        </div>
      `;

      const btn = card.querySelector(".short-play-btn");
      btn.addEventListener("click", () => {
        // अगर वही गाना चल रहा है तो रोकें
        if (activeShortBtn === btn && !shortsAudio.paused) {
          stopShortsAudio();
          return;
        }

        // मुख्य Audius/रेडियो प्लेयर को रोकें ताकि दो आवाज़ें न टकराएँ
        if (typeof audio !== "undefined" && !audio.paused) {
          audio.pause();
          if (typeof playPauseBtn !== "undefined") playPauseBtn.textContent = "▶";
        }

        stopShortsAudio();
        shortsAudio.src = t.previewUrl;
        activeShortBtn = btn;
        btn.textContent = "⏸";

        shortsAudio.play().catch(() => {
          btn.textContent = "▶";
          activeShortBtn = null;
        });
      });

      shortsFeed.appendChild(card);
    });

    shortsLoaded = true;
  } catch (err) {
    console.error("iTunes Shorts Error:", err);
    shortsFeed.innerHTML = `<p class="search-hint">प्रीव्यू लोड करने में दिक़्क़त आई।</p>`;
  }
}

shortsAudio.addEventListener("ended", stopShortsAudio);

// Shorts, Home और Search टैब के बीच सही स्विचिंग
navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === "shorts") {
      if (filterBar) filterBar.style.display = "none";
      if (quickGrid) quickGrid.style.display = "none";
      if (searchView) searchView.style.display = "none";
      if (shortsView) shortsView.style.display = "block";
      if (typeof audio !== "undefined" && !audio.paused) {
        audio.pause();
        if (typeof playPauseBtn !== "undefined") playPauseBtn.textContent = "▶";
      }
      if (!shortsLoaded) loadItunesShorts();
    } else if (tab === "home" || tab === "search") {
      if (shortsView) shortsView.style.display = "none";
      stopShortsAudio();
    }
  });
});



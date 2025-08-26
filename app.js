// Minimal client-side logic extracted from CineAI and wired to a real API

(function() {
  const moodContainer = document.getElementById('moodSelector');
  let selectedMood = null;
  if (moodContainer) {
    moodContainer.querySelectorAll('.mood-card').forEach(card => {
      card.addEventListener('click', () => {
        moodContainer.querySelectorAll('.mood-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedMood = card.getAttribute('data-mood');
      });
    });
  }

  function enableChipToggles(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.querySelectorAll('.preference-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('selected');
      });
    });
  }
  enableChipToggles('genreSelector');
  enableChipToggles('languageSelector');

  const yearMinSlider = document.getElementById('yearMinSlider');
  const yearMaxSlider = document.getElementById('yearMaxSlider');
  const yearMinValue = document.getElementById('yearMinValue');
  const yearMaxValue = document.getElementById('yearMaxValue');
  if (yearMinSlider && yearMinValue) {
    yearMinSlider.addEventListener('input', () => {
      if (parseInt(yearMinSlider.value) > parseInt(yearMaxSlider.value)) {
        yearMaxSlider.value = yearMinSlider.value;
      }
      yearMinValue.textContent = yearMinSlider.value;
      yearMaxValue.textContent = yearMaxSlider.value;
    });
  }
  if (yearMaxSlider && yearMaxValue) {
    yearMaxSlider.addEventListener('input', () => {
      if (parseInt(yearMaxSlider.value) < parseInt(yearMinSlider.value)) {
        yearMinSlider.value = yearMaxSlider.value;
      }
      yearMinValue.textContent = yearMinSlider.value;
      yearMaxValue.textContent = yearMaxSlider.value;
    });
  }

  const ratingSlider = document.getElementById('ratingSlider');
  const ratingValue = document.getElementById('ratingValue');
  if (ratingSlider && ratingValue) {
    ratingSlider.addEventListener('input', () => {
      ratingValue.textContent = Number(ratingSlider.value).toFixed(1);
    });
  }

  function getSelectedFromChips(containerId, attr) {
    const container = document.getElementById(containerId);
    if (!container) return [];
    return Array.from(container.querySelectorAll('.preference-chip.selected')).map(c => c.getAttribute(attr));
  }
  function getSelectedLanguages() { return getSelectedFromChips('languageSelector', 'data-lang'); }
  function getSelectedGenres() { return getSelectedFromChips('genreSelector', 'data-genre'); }

  function durationBucket(minutes) {
    if (!minutes && minutes !== 0) return 'any';
    if (minutes < 90) return 'short';
    if (minutes <= 150) return 'medium';
    return 'long';
  }

  function renderMovies(movies) {
    const section = document.getElementById('recommendationsSection');
    const grid = document.getElementById('recommendationsGrid');
    if (!section || !grid) return;
    grid.innerHTML = '';
    movies.forEach(m => {
      const card = document.createElement('div');
      card.className = 'movie-card p-6 rounded-2xl neon-border shadow-2xl hover:shadow-3xl transition-all';
      const year = m.year || m.releaseYear || '';
      const rating = typeof m.rating === 'number' ? m.rating.toFixed(1) : (m.rating || 'N/A');
      const duration = m.runtime || m.duration || '';
      const genres = m.genres || m.genre || [];
      const title = m.title || m.name || 'Untitled';
      card.innerHTML = `
        <div class="flex items-center justify-between mb-3">
          <div class="text-xl font-bold text-purple-700">${title}</div>
          <div class="text-sm bg-white/60 px-3 py-1 rounded-full">${year}</div>
        </div>
        <div class="text-gray-700 mb-2">⭐ <span class="font-bold">${rating}</span> • ⏱️ ${duration || '—'} min</div>
        <div class="flex flex-wrap gap-2 text-sm">
          ${Array.from(genres).map(g => `<span class="preference-chip px-2 py-1 rounded-full">${g}</span>`).join('')}
        </div>
      `;
      grid.appendChild(card);
    });
    section.style.display = movies.length ? 'block' : 'none';
  }

  async function fetchMoviesByMood(mood) {
    // TVMaze open API (no key). We'll fetch a page of shows and filter by genres.
    const res = await fetch('https://api.tvmaze.com/shows');
    if (!res.ok) return [];
    const data = await res.json();

    // Mood to TVMaze genres mapping
    const moodToGenres = {
      adventurous: ['adventure', 'action', 'science-fiction', 'fantasy'],
      relaxed: ['comedy', 'family', 'slice of life'],
      romantic: ['romance'],
      thrilled: ['thriller', 'horror', 'mystery']
    };
    const wanted = new Set((moodToGenres[mood] || []).map(g => g.toLowerCase()));

    const normalized = (data || []).map(item => {
      const genres = (item.genres || []).map(g => String(g).toLowerCase());
      return {
        title: item.name,
        name: item.name,
        year: item.premiered ? String(item.premiered).slice(0, 4) : '',
        rating: item.rating && typeof item.rating.average === 'number' ? item.rating.average : 7,
        duration: item.runtime || 110,
        genres: genres,
        lang: (item.language || 'English').toLowerCase(),
      };
    });

    // If mood has no mapping, return a slice; else filter by matching genre
    const filtered = wanted.size
      ? normalized.filter(n => n.genres.some(g => wanted.has(g)))
      : normalized;

    return filtered;
  }

  const btn = document.getElementById('getRecommendationsBtn');
  const btnText = document.getElementById('btnText');
  const btnLoader = document.getElementById('btnLoader');
  if (btn) {
    btn.addEventListener('click', async () => {
      if (!selectedMood) {
        alert('Please select your current mood (Adventurous, Relaxed, Thrilled, Romantic).');
        return;
      }
      btn.disabled = true;
      btnText.classList.add('hidden');
      btnLoader.classList.remove('hidden');

      const topK = parseInt(document.getElementById('topKInput')?.value || '10');
      const yearMin = parseInt(yearMinSlider?.value || '1970');
      const yearMax = parseInt(yearMaxSlider?.value || '2024');
      const durationPref = document.getElementById('durationFilter')?.value || 'any';
      const minRating = parseFloat(ratingSlider?.value || '7');
      const contentPref = document.getElementById('contentRating')?.value || 'any';
      const genres = getSelectedGenres();
      const languages = getSelectedLanguages();

      try {
        let movies = await fetchMoviesByMood(selectedMood);
        movies = movies.filter(m => (!m.year || (parseInt(m.year) >= yearMin && parseInt(m.year) <= yearMax)));
        movies = movies.filter(m => (typeof m.rating !== 'number' ? true : m.rating >= minRating));
        if (durationPref !== 'any') movies = movies.filter(m => durationBucket(parseInt(m.duration)) === durationPref);
        if (contentPref !== 'any') { /* Not available in API */ }
        if (genres.length) movies = movies.filter(m => (m.genres || []).some(g => genres.includes(String(g).toLowerCase())));
        if (languages.length) movies = movies.filter(m => languages.includes((m.lang || 'english').toLowerCase()));
        movies = movies.slice(0, topK);
        renderMovies(movies);
      } catch (e) {
        renderMovies([]);
        alert('Failed to fetch movies. Please try again.');
      } finally {
        btn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
      }
    });
  }
})();



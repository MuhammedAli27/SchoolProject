document.addEventListener('DOMContentLoaded', () => {
  // === ПРОВЕРКА АВТОРИЗАЦИИ ===
  if (!localStorage.getItem('currentUser')) {
    window.location.href = 'login.html';
  }

  // Загружаем имя пользователя из базы по email
  const email = localStorage.getItem('currentUser');
  if (email) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email);
    if (user?.name) {
      document.querySelector('.hero-sub').textContent = `Привет, ${user.name}! Твой умный городской помощник`;
    }
  }

  // === Кнопка выхода ===
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userNotes');
    localStorage.removeItem('favorites');
    window.location.href = 'login.html';
  });

  // === Заметки ===
  const notesInput = document.getElementById('notesInput');
  const saveNotesBtn = document.getElementById('saveNotesBtn');
  const hamburgerMenu = document.getElementById('hamburgerMenu');
  const sideMenu = document.getElementById('sideMenu');
  const closeMenu = document.getElementById('closeMenu');

  const savedNotes = localStorage.getItem('userNotes') || '';
  notesInput.value = savedNotes;

  saveNotesBtn.addEventListener('click', () => {
    localStorage.setItem('userNotes', notesInput.value);
    showNotification('✅ Заметки сохранены!');
  });

  hamburgerMenu.addEventListener('click', () => {
    sideMenu.classList.add('open');
  });

  closeMenu.addEventListener('click', () => {
    sideMenu.classList.remove('open');
  });

  document.addEventListener('click', (e) => {
    if (!sideMenu.contains(e.target) && e.target !== hamburgerMenu) {
      sideMenu.classList.remove('open');
    }
  });

  // === PWA ===
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(console.warn);
    });
  }

  // === Звёзды ===
  const starsContainer = document.getElementById('stars-container');
  const starCount = 200;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    star.classList.add('star');
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = Math.random() * 2 + 0.3;
    star.style.left = `${x}%`;
    star.style.top = `${y}%`;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.opacity = Math.random() * 0.7 + 0.3;
    star.style.animationDelay = `${Math.random() * 5}s`;
    starsContainer.appendChild(star);
  }

  // === Кометы ===
  function createComet() {
    const comet = document.createElement('div');
    comet.classList.add('comet');
    const startX = Math.random() > 0.5 ? -50 : window.innerWidth + 50;
    const startY = Math.random() * window.innerHeight;
    const endX = Math.random() * window.innerWidth;
    const endY = Math.random() * window.innerHeight - 200;
    comet.style.left = `${startX}px`;
    comet.style.top = `${startY}px`;
    comet.style.setProperty('--tx', `${endX - startX}px`);
    comet.style.setProperty('--ty', `${endY - startY}px`);
    document.getElementById('comets-container').appendChild(comet);
    setTimeout(() => comet.remove(), 3100);
  }

  setInterval(() => {
    if (Math.random() > 0.3) createComet();
  }, Math.random() * 3000 + 4000);

  // === Тема ===
  const themeToggle = document.getElementById('themeToggle');
  let isDark = true;
  let isAuto = true;

  function applyTheme() {
    const hour = new Date().getHours();
    const isNight = hour < 7 || hour > 19;
    if (isAuto) {
      document.documentElement.style.setProperty('--bg', isNight ? '#0b0b10' : '#f0f4ff');
      document.documentElement.style.setProperty('--surface', isNight ? '#14141a' : '#ffffff');
      document.documentElement.style.setProperty('--text', isNight ? '#f0f0ff' : '#1e293b');
      document.documentElement.style.setProperty('--text-muted', isNight ? '#a0a0c0' : '#64748b');
      themeToggle.textContent = isNight ? '🌙' : '☀️';
    } else {
      document.documentElement.style.setProperty('--bg', isDark ? '#0b0b10' : '#f0f4ff');
      document.documentElement.style.setProperty('--surface', isDark ? '#14141a' : '#ffffff');
      document.documentElement.style.setProperty('--text', isDark ? '#f0f0ff' : '#1e293b');
      document.documentElement.style.setProperty('--text-muted', isDark ? '#a0a0c0' : '#64748b');
      themeToggle.textContent = isDark ? '🌕' : '🌑';
    }
  }

  themeToggle.addEventListener('click', () => {
    isAuto = false;
    isDark = !isDark;
    applyTheme();
  });

  setInterval(applyTheme, 600000);
  applyTheme();

  // === Погода и AQI ===
  document.getElementById('weatherInfo').textContent = '🌤 +18°C';
  document.getElementById('aqiInfo').textContent = '🍃 Воздух: Хорошо';

  // === Анимации ===
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  // === Карта ===
  const mapContainer = document.getElementById('interactive-map');
  const map = L.map(mapContainer, {
    zoomControl: true,
    dragging: true,
    scrollWheelZoom: true
  }).setView([55.751244, 37.618423], 13);

  mapContainer.addEventListener('mousemove', (e) => {
    const rect = mapContainer.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateX = y * 8;
    const rotateY = x * 8;
    mapContainer.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);

  let currentMarkers = [];
  let routingControl = null;

  function clearMarkers() {
    currentMarkers.forEach(m => m.remove());
    currentMarkers = [];
    if (routingControl) {
      map.removeControl(routingControl);
      routingControl = null;
    }
  }

  // === Каталог заправок (по карте) ===
  function loadGasStations() {
    clearMarkers();
    const list = document.getElementById('gasStationsList');
    list.innerHTML = 'Загрузка заправок...';

    const bounds = map.getBounds();
    const south = bounds.getSouth();
    const west = bounds.getWest();
    const north = bounds.getNorth();
    const east = bounds.getEast();

    const overpassQuery = `
      [out:json][timeout:25];
      (
        node["amenity"="fuel"](${south},${west},${north},${east});
        way["amenity"="fuel"](${south},${west},${north},${east});
      );
      out center;
    `;

    fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: overpassQuery
    })
        .then(response => response.json())
        .then(data => {
          if (!data.elements || data.elements.length === 0) {
            list.innerHTML = 'В этом районе заправок не найдено.';
            return;
          }

          const gasStations = data.elements.slice(0, 10).map(el => {
            const tags = el.tags || {};
            return {
              name: tags.name || 'Заправка',
              lat: el.lat || el.center.lat,
              lon: el.lon || el.center.lon,
              brand: tags.brand || '—'
            };
          });

          list.innerHTML = gasStations.map(g => `
          <div class="gas-item">
            <div class="gas-name">${g.name}</div>
            <div class="gas-brand">${g.brand}</div>
          </div>
        `).join('');

          gasStations.forEach(g => {
            const icon = L.divIcon({
              className: 'custom-poi-icon',
              html: `<div>⛽</div>`,
              iconSize: [30, 30]
            });
            L.marker([g.lat, g.lon], { icon })
                .bindPopup(`<strong>${g.name}</strong><br>${g.brand}`)
                .addTo(map);
          });
        })
        .catch(err => {
          console.error('Ошибка загрузки заправок:', err);
          list.innerHTML = 'Не удалось загрузить заправки.';
        });
  }

  document.getElementById('showGasStationsBtn').addEventListener('click', loadGasStations);

  // === Каталог фильмов (сворачиваемый) ===
  const movies = [
    { title: "Интерстеллар", genre: "Фантастика", img: "https://upload.wikimedia.org/wikipedia/ru/c/c3/Interstellar_2014.jpg" },
    { title: "Начало", genre: "Триллер", img: "https://upload.wikimedia.org/wikipedia/ru/b/bc/Poster_Inception_film_2010.jpg" },
    { title: "Побег из Шоушенка", genre: "Драма", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/1599028/0b76b2a2-d1c7-4f04-a284-80ff7bb709a4/600x900" },
    { title: "Темный рыцарь", genre: "Боевик", img: "https://upload.wikimedia.org/wikipedia/ru/f/f4/%D0%A2%D1%91%D0%BC%D0%BD%D1%8B%D0%B9_%D1%80%D1%8B%D1%86%D0%B0%D1%80%D1%8C_%282008%29_%D0%BF%D0%BE%D1%81%D1%82%D0%B5%D1%80.jpg" },
    { title: "Крёстный отец", genre: "Драма", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/10703959/ebf237d7-64a3-4b75-98f1-d228d54658e5/600x900" },
    { title: "Форрест Гамп", genre: "Драма", img: "https://upload.wikimedia.org/wikipedia/ru/d/de/%D0%A4%D0%BE%D1%80%D1%80%D0%B5%D1%81%D1%82_%D0%93%D0%B0%D0%BC%D0%BF.jpg" },
    { title: "Матрица", genre: "Фантастика", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/4774061/cf1970bc-3f08-4e0e-a095-2fb57c3aa7c6/220x330" },
    { title: "Властелин колец: Братство Кольца", genre: "Фэнтези", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/6201401/772093e4-7f68-49aa-a805-d654693aee26/150x225" },
    { title: "Хатико", genre: "Драма", img: "https://upload.wikimedia.org/wikipedia/ru/thumb/e/e3/%D0%A5%D0%B0%D1%82%D0%B8%D0%BA%D0%BE-%D1%84%D0%B8%D0%BB%D1%8C%D0%BC.jpg/250px-%D0%A5%D0%B0%D1%82%D0%B8%D0%BA%D0%BE-%D1%84%D0%B8%D0%BB%D1%8C%D0%BC.jpg" },
    { title: "Джентльмены", genre: "Криминал", img: "https://upload.wikimedia.org/wikipedia/ru/c/c1/%D0%94%D0%B6%D0%B5%D0%BD%D1%82%D0%BB%D1%8C%D0%BC%D0%B5%D0%BD%D1%8B.jpg" },
    { title: "Джокер", genre: "Драма", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/1946459/84934543-5991-4c93-97eb-beb6186a3ad7/600x900" },
    { title: "Паразиты", genre: "Триллер", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/4303601/aae3a928-6465-4bed-9af4-16929a44fd79/600x900" },
    { title: "Список Шиндлера", genre: "Драма", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/6201401/1e1ac6d9-c658-4f5f-937e-d080bca0d893/600x900" },
    { title: "Зеленая миля", genre: "Драма", img: "https://upload.wikimedia.org/wikipedia/ru/b/b0/Green_mile_film.jpg" },
    { title: "Бойцовский клуб", genre: "Драма", img: "https://upload.wikimedia.org/wikipedia/ru/8/8a/Fight_club.jpg" },
    { title: "Гладиатор", genre: "Боевик", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/1599028/7c3460dc-344d-433f-8220-f18d86c8397d/600x900" },
    { title: "Молчание ягнят", genre: "Триллер", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/6201401/9c655ce1-2b59-4941-97aa-f9e928ed0ff4/220x330" },
    { title: "Реквием по мечте", genre: "Драма", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/1773646/2a50c6d2-16b2-440d-a419-ab7306fc82fa/600x900" },
    { title: "Криминальное чтиво", genre: "Криминал", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/4716873/0a07a903-9025-4aff-bf7c-46bbb175888c/600x900" },
    { title: "Леон", genre: "Боевик", img: "https://avatars.mds.yandex.net/get-kinopoisk-image/6201401/8662d92a-5881-4600-a7ae-549e6fd53b03/600x900" }
  ];

  let isMoviesCollapsed = true;

  function renderMovies() {
    const grid = document.getElementById('moviesGrid');
    const section = grid.closest('.movies');
    const arrow = document.querySelector('.toggle-arrow');

    grid.innerHTML = '';

    const moviesToShow = isMoviesCollapsed ? movies.slice(0, 4) : movies;

    grid.innerHTML = moviesToShow.map(movie => `
      <div class="movie-card">
        <img src="${movie.img}" alt="${movie.title}" class="movie-poster">
        <div class="movie-info">
          <div class="movie-title">${movie.title}</div>
          <div class="movie-genre">${movie.genre}</div>
        </div>
      </div>
    `).join('');

    if (isMoviesCollapsed) {
      section.classList.add('collapsed');
      arrow.textContent = '▼';
      arrow.classList.remove('up');
    } else {
      section.classList.remove('collapsed');
      arrow.textContent = '▲';
      arrow.classList.add('up');
    }
  }

  document.getElementById('moviesToggle').addEventListener('click', () => {
    isMoviesCollapsed = !isMoviesCollapsed;
    renderMovies();
  });

  renderMovies();

  // === Где погулять ===
  let currentWalkCity = 'Москва';

  function searchWalkPlaces(cityName) {
    const grid = document.getElementById('placesGrid');
    grid.innerHTML = '<div class="places-placeholder">Загрузка парков...</div>';

    fetch(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(cityName)}&format=json&limit=1`)
        .then(response => response.json())
        .then(data => {
          if (!data || data.length === 0) {
            grid.innerHTML = '<div class="places-placeholder">Город не найден. Попробуйте другое название.</div>';
            return;
          }

          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          currentWalkCity = cityName;

          const overpassQuery = `
          [out:json][timeout:25];
          (
            node["leisure"="park"](around:5000,${lat},${lon});
            node["landuse"="recreation_ground"](around:5000,${lat},${lon});
            node["natural"="wood"](around:5000,${lat},${lon});
          );
          out center;
        `;

          return fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: overpassQuery
          }).then(r => r.json());
        })
        .then(data => {
          if (!data || !data.elements || data.elements.length === 0) {
            grid.innerHTML = `<div class="places-placeholder">В ${currentWalkCity} не найдено парков. Попробуйте другой город.</div>`;
            return;
          }

          const places = data.elements.slice(0, 8).map(el => {
            const tags = el.tags || {};
            return {
              name: tags.name || 'Без названия',
              desc: tags.description || 'Красивое место для прогулки',
              lat: el.lat,
              lon: el.lon,
              img: `https://images.unsplash.com/photo-1508804185872-d7badad00f7d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80`
            };
          });

          grid.innerHTML = places.map(place => `
          <div class="place-card">
            <img src="${place.img}" alt="${place.name}" class="place-img">
            <div class="place-info">
              <div class="place-name">${place.name}</div>
              <div class="place-desc">${place.desc}</div>
              <button class="btn-place" onclick="showOnMap(${place.lat}, ${place.lon}, '${place.name.replace(/'/g, "\\'")}')">
                Показать на карте
              </button>
            </div>
          </div>
        `).join('');
        })
        .catch(err => {
          console.error('Ошибка поиска парков:', err);
          grid.innerHTML = '<div class="places-placeholder">Ошибка загрузки. Проверьте интернет.</div>';
        });
  }

  window.showOnMap = (lat, lon, name) => {
    clearMarkers();
    const icon = L.divIcon({
      className: 'custom-poi-icon',
      html: `<div>🌿</div>`,
      iconSize: [30, 30]
    });
    const marker = L.marker([lat, lon], { icon })
        .bindPopup(`<strong>${name}</strong><br><small>Место для прогулки</small>`)
        .addTo(map);
    currentMarkers.push(marker);
    map.setView([lat, lon], 15);
  };

  document.getElementById('searchWalkBtn').addEventListener('click', () => {
    const city = document.getElementById('walkCityInput').value.trim();
    if (city) {
      searchWalkPlaces(city);
    } else {
      alert('Введите название города');
    }
  });

  document.getElementById('walkCityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('searchWalkBtn').click();
    }
  });

  searchWalkPlaces('Москва');

  // === Фильтры и остальные функции ===
  const iconMap = {
    shop: '🛒', cafe: '☕', mall: '🛍️', park: '🌳',
    pharmacy: '💊', hospital: '🏥', toilet: '🚻', charger: '🔋', all: '📍'
  };

  function addMarkersByType(type, center = null) {
    clearMarkers();
    if (type === 'all') {
      const examples = [
        { name: 'Ашан', type: 'shop', lat: 55.753, lon: 37.620 },
        { name: 'Starbucks', type: 'cafe', lat: 55.751, lon: 37.618 },
        { name: 'ГУМ', type: 'mall', lat: 55.754, lon: 37.622 },
        { name: 'Парк Горького', type: 'park', lat: 55.734, lon: 37.602 }
      ];
      examples.forEach(item => {
        const icon = L.divIcon({ className: 'custom-poi-icon', html: `<div>${iconMap[item.type]}</div>`, iconSize: [30,30] });
        const marker = L.marker([item.lat, item.lon], { icon }).bindPopup(`<strong>${item.name}</strong><br><small>${item.type}</small><br><button onclick="saveFavorite('${item.name.replace(/'/g, "\\'")}', ${item.lat}, ${item.lon})" style="margin-top:8px;background:#6366f1;color:white;border:none;padding:4px 8px;border-radius:6px;">❤️ Сохранить</button>`).addTo(map);
        currentMarkers.push(marker);
      });
      return;
    }

    const bounds = center ? L.latLng(center.lat, center.lon).toBounds(1000) : map.getBounds();
    const south = bounds.getSouth();
    const west = bounds.getWest();
    const north = bounds.getNorth();
    const east = bounds.getEast();

    const overpassQueries = {
      shop: '["shop"]["shop"!~"no|vacant"]',
      cafe: '["amenity"="cafe"]',
      mall: '["shop"="mall"]',
      park: '["leisure"="park"]',
      pharmacy: '["amenity"="pharmacy"]',
      hospital: '["amenity"="hospital"]',
      toilet: '["amenity"="toilets"]',
      charger: '["amenity"="charging_station"]'
    };

    const query = overpassQueries[type];
    if (!query) return;

    const overpassQuery = `
      [out:json][timeout:25];
      (
        node${query}(${south},${west},${north},${east});
        way${query}(${south},${west},${north},${east});
        relation${query}(${south},${west},${north},${east});
      );
      out center;
    `;

    fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: overpassQuery
    })
        .then(response => response.json())
        .then(data => {
          if (!data.elements || data.elements.length === 0) {
            if (!center) alert(`Не найдено объектов "${type}" в видимой области.`);
            return;
          }

          const maxMarkers = 200;
          data.elements.slice(0, maxMarkers).forEach(el => {
            if (!el.center && (!el.lat || !el.lon)) return;
            const lat = el.center ? el.center.lat : el.lat;
            const lon = el.center ? el.center.lon : el.lon;
            const tags = el.tags || {};
            const name = (tags.name || tags['addr:street'] || 'Без названия').replace(/'/g, "\\'");

            const icon = L.divIcon({
              className: 'custom-poi-icon',
              html: `<div>${iconMap[type] || '📍'}</div>`,
              iconSize: [30, 30]
            });

            const marker = L.marker([lat, lon], { icon })
                .bindPopup(`<strong>${name}</strong><br><small>${type}</small><br><button onclick="saveFavorite('${name}', ${lat}, ${lon})" style="margin-top:8px;background:#6366f1;color:white;border:none;padding:4px 8px;border-radius:6px;">❤️ Сохранить</button>`)
                .addTo(map);
            currentMarkers.push(marker);
          });

          if (center) map.setView([center.lat, center.lon], 15);
        })
        .catch(err => {
          console.error('Ошибка загрузки объектов:', err);
          if (!center) alert('Не удалось загрузить объекты. Попробуйте уменьшить масштаб.');
        });
  }

  document.querySelectorAll('.btn-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      addMarkersByType(btn.dataset.type);
    });
  });

  // === Избранное ===
  window.saveFavorite = (name, lat, lon) => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (!favorites.find(f => f.name === name)) {
      favorites.push({ name, lat, lon });
      localStorage.setItem('favorites', JSON.stringify(favorites));
      showNotification(`✅ ${name} сохранено`);
      renderFavorites();
    }
  };

  window.removeFavorite = (name) => {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    favorites = favorites.filter(f => f.name !== name);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    renderFavorites();
  };

  window.flyTo = (lat, lon) => {
    map.setView([lat, lon], 16);
  };

  function renderFavorites() {
    const list = document.getElementById('favoritesList');
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (favorites.length === 0) {
      list.innerHTML = 'Нет сохранённых мест';
      return;
    }
    list.innerHTML = favorites.map(f => `
      <div class="favorite-item">
        <span class="favorite-name" onclick="flyTo(${f.lat}, ${f.lon})">${f.name}</span>
        <span class="favorite-remove" onclick="removeFavorite('${f.name.replace(/'/g, "\\'")}')">×</span>
      </div>
    `).join('');
  }

  renderFavorites();

  // === Экспорт в PDF ===
  document.getElementById('exportPdfBtn').addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Отчёт по району', 20, 20);
    doc.setFontSize(12);
    doc.text(`Дата: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`Проблем сообщено: ${document.getElementById('problemsCount').textContent}`, 20, 40);
    doc.text(`Решено: ${document.getElementById('solvedCount').textContent}`, 20, 50);
    doc.text(`Активных пользователей: ${document.getElementById('usersCount').textContent}`, 20, 60);

    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (favorites.length > 0) {
      doc.text('Избранные места:', 20, 70);
      favorites.slice(0, 10).forEach((f, i) => {
        doc.text(`• ${f.name}`, 25, 80 + i * 6);
      });
    }

    doc.save('gorod-ryadom-otchet.pdf');
    showNotification('📄 Отчёт сохранён!');
  });

  // === Чат-бот ===
  const chatBot = document.getElementById('chatBot');
  const chatMessages = document.getElementById('chatMessages');
  const chatInput = document.getElementById('chatInput');
  const chatSend = document.getElementById('chatSend');

  document.getElementById('openChatBtn').addEventListener('click', () => {
    if (chatBot.style.display === 'none') {
      chatBot.style.display = 'block';
    } else {
      chatBot.style.display = 'none';
    }
  });

  chatSend.addEventListener('click', processChat);
  chatInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') processChat();
  });

  function processChat() {
    const userText = chatInput.value.trim().toLowerCase();
    if (!userText) return;

    const userMsg = document.createElement('div');
    userMsg.textContent = userText;
    userMsg.style.textAlign = 'right';
    userMsg.style.color = '#818cf8';
    chatMessages.appendChild(userMsg);
    chatInput.value = '';

    setTimeout(() => {
      let botReply = 'Извини, я не понял. Попробуй: «где туалет», «покажи аптеки»';
      let type = null;

      if (userText.includes('туалет') || userText.includes('туалеты')) {
        botReply = 'Показываю ближайшие туалеты...';
        type = 'toilet';
      } else if (userText.includes('аптека') || userText.includes('аптеки')) {
        botReply = 'Ищу аптеки рядом...';
        type = 'pharmacy';
      } else if (userText.includes('магазин') || userText.includes('магазины')) {
        botReply = 'Вот магазины в районе:';
        type = 'shop';
      } else if (userText.includes('кафе')) {
        botReply = 'Лучшие кафе рядом:';
        type = 'cafe';
      } else if (userText.includes('заправка') || userText.includes('бензин')) {
        botReply = 'Показываю ближайшие заправки...';
        type = 'gas';
        loadGasStations();
      } else if (userText.includes('фильм') || userText.includes('кино')) {
        botReply = 'Отличный выбор! Пролистай вниз — там подборка фильмов на вечер.';
      } else if (userText.includes('прогулка') || userText.includes('погулять')) {
        botReply = 'Вот лучшие места для прогулок:';
        addMarkersByType('park');
        type = 'park';
      } else if (userText.includes('проблем') || userText.includes('сообщить')) {
        botReply = 'Хочешь сообщить о проблеме? Нажми кнопку «Сообщить о проблеме» ниже.';
      }

      const botMsg = document.createElement('div');
      botMsg.className = 'bot-message';
      botMsg.textContent = botReply;
      chatMessages.appendChild(botMsg);
      chatMessages.scrollTop = chatMessages.scrollHeight;

      if (type && type !== 'gas') {
        addMarkersByType(type);
        chatBot.style.display = 'block';
      }
    }, 600);
  }

  // === Голосовой поиск ===
  document.getElementById('voiceBtn').addEventListener('click', () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Голосовой поиск не поддерживается в вашем браузере.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ru-RU';
    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      chatInput.value = transcript;
      processChat();
      chatBot.style.display = 'block';
    };

    recognition.onerror = () => {
      alert('Ошибка распознавания речи. Попробуйте снова.');
    };
  });

  // === Режим слабовидящих ===
  document.getElementById('accessibilityBtn').addEventListener('click', () => {
    document.body.classList.toggle('accessibility-mode');
    const isActive = document.body.classList.contains('accessibility-mode');
    showNotification(isActive ? '👁️ Режим слабовидящих включён' : '👁️ Режим выключен');
  });

  // === Уведомления ===
  function showNotification(text) {
    const notif = document.getElementById('notification');
    notif.textContent = text;
    notif.classList.remove('hidden');
    notif.classList.add('show');
    setTimeout(() => {
      notif.classList.remove('show');
      setTimeout(() => notif.classList.add('hidden'), 300);
    }, 3000);
  }

  // === Форма ===
  const reportBtn = document.getElementById('reportBtn');
  const reportForm = document.getElementById('reportForm');
  const submitBtn = document.getElementById('submitBtn');
  reportBtn.addEventListener('click', () => reportForm.classList.toggle('hidden'));
  submitBtn.addEventListener('click', () => {
    const desc = document.getElementById('problemDesc').value.trim();
    if (desc) {
      const count = parseInt(document.getElementById('problemsCount').textContent) + 1;
      document.getElementById('problemsCount').textContent = count;
      showNotification('✅ Проблема отправлена!');
      document.getElementById('problemDesc').value = '';
      reportForm.classList.add('hidden');

      setTimeout(() => {
        showNotification('🚨 Новая проблема сообщена в районе!');
      }, 2000);
    } else {
      alert('Пожалуйста, опиши проблему.');
    }
  });

  // === Поиск объекта ===
  document.getElementById('searchObjectBtn').addEventListener('click', () => {
    const q = document.getElementById('searchInput').value.trim();
    if (!q) return alert('Введите запрос');
    clearMarkers();
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`)
        .then(r => r.json())
        .then(data => {
          if (!data.length) return alert('Ничего не найдено');
          data.forEach(item => {
            const icon = L.divIcon({ className: 'custom-poi-icon', html: '🔍', iconSize: [30,30] });
            const marker = L.marker([item.lat, item.lon], { icon })
                .bindPopup(`<strong>${item.display_name.split(',')[0]}</strong><br><button onclick="saveFavorite('${item.display_name.split(',')[0].replace(/'/g, "\\'")}', ${item.lat}, ${item.lon})" style="margin-top:8px;background:#6366f1;color:white;border:none;padding:4px 8px;border-radius:6px;">❤️ Сохранить</button>`)
                .addTo(map);
            currentMarkers.push(marker);
          });
          map.setView([data[0].lat, data[0].lon], 15);
        });
  });

  // === Поиск города ===
  document.getElementById('searchBtn').addEventListener('click', () => {
    const name = document.getElementById('cityInput').value.trim();
    if (!name) return alert('Введите город');
    fetch(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(name)}&format=json&limit=1`)
        .then(r => r.json())
        .then(data => {
          if (data.length) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            map.setView([lat, lon], 13);
          } else {
            alert('Город не найден');
          }
        });
  });

  // === Маршрут ===
  document.getElementById('routeBtn').addEventListener('click', () => {
    if (routingControl) {
      map.removeControl(routingControl);
      routingControl = null;
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        const start = L.latLng(pos.coords.latitude, pos.coords.longitude);
        const end = L.latLng(55.751244, 37.618423);

        routingControl = L.Routing.control({
          waypoints: [start, end],
          routeWhileDragging: true,
          show: false,
          lineOptions: { styles: [{ color: '#6366f1', opacity: 0.8, weight: 5 }] },
          createMarker: () => null
        }).addTo(map);
      }, () => {
        alert('Не удалось определить ваше местоположение');
      });
    } else {
      alert('Геолокация не поддерживается');
    }
  });

  // === Полный экран ===
  document.getElementById('fullScreenBtn').addEventListener('click', () => {
    const el = document.getElementById('interactive-map');
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      document.getElementById('interactive-map').classList.remove('fullscreen');
    }
  });
});
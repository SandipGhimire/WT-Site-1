'use strict';

// Storage keys for persisting user state in localStorage
const STORAGE_KEYS = {
  FAVOURITES: 'sdg4_ramechhap_favourites',
  ADDED_SCHOOLS: 'sdg4_ramechhap_added_schools',
  THEME: 'sdg4_ramechhap_theme'
};

// Application state
let baseSchools = [];
let addedSchools = [];
let favouriteIds = new Set();
let showFavouritesOnly = false;

// DOM element references
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const sortSelect = document.getElementById('sort-select');
const favouritesOnlyBtn = document.getElementById('favourites-only-btn');
const shareFilterBtn = document.getElementById('share-filter-btn');
const shareFeedback = document.getElementById('share-feedback');
const summaryPanel = document.getElementById('summary-panel');
const statusMessage = document.getElementById('status-message');
const schoolGrid = document.getElementById('school-grid');
const feeChart = document.getElementById('fee-chart');
const schoolForm = document.getElementById('school-form');
const formSuccess = document.getElementById('form-success');
const themeToggleBtn = document.getElementById('theme-toggle');

// Safely escape user-provided text before placing inside template literals
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Read JSON safely from localStorage
const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
};

// Theme (Dark Mode) helpers
const applyTheme = (theme) => {
  const isDark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  themeToggleBtn.setAttribute('aria-pressed', String(isDark));
  themeToggleBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
};

const initTheme = () => {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  applyTheme(savedTheme);
};

const toggleTheme = () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(STORAGE_KEYS.THEME, next);
  applyTheme(next);
};

// URL query parameter helpers (Stretch: shareable filtered view)
const readFiltersFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q');
  const category = params.get('category');
  const sort = params.get('sort');
  const saved = params.get('saved');

  if (query) searchInput.value = query;
  if (category && [...categoryFilter.options].some((opt) => opt.value === category)) {
    categoryFilter.value = category;
  }
  if (sort && [...sortSelect.options].some((opt) => opt.value === sort)) {
    sortSelect.value = sort;
  }
  if (saved === '1') {
    showFavouritesOnly = true;
    favouritesOnlyBtn.setAttribute('aria-pressed', 'true');
  }
};

const syncFiltersToUrl = () => {
  const params = new URLSearchParams();
  const query = searchInput.value.trim();
  const category = categoryFilter.value;
  const sort = sortSelect.value;

  if (query) params.set('q', query);
  if (category !== 'all') params.set('category', category);
  if (sort !== 'default') params.set('sort', sort);
  if (showFavouritesOnly) params.set('saved', '1');

  const queryString = params.toString();
  const nextUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
};

// Combine base records from data.json with user-submitted records in localStorage
const getAllSchools = () => [...baseSchools, ...addedSchools];

// Filter and sort records using array filter() and sort()
const getFilteredSchools = () => {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const sortMode = sortSelect.value;

  const filtered = getAllSchools().filter((school) => {
    const { id, name, municipality, ward, routeStop, category, facilities } = school;

    const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
    const matchesFavourite = !showFavouritesOnly || favouriteIds.has(String(id));

    const searchableText = `${name} ${municipality} ${ward} ${routeStop} ${category} ${facilities}`.toLowerCase();
    const matchesQuery = query === '' || searchableText.includes(query);

    return matchesCategory && matchesFavourite && matchesQuery;
  });

  if (sortMode === 'cost-asc') {
    return [...filtered].sort((a, b) => a.estAnnualFeeNpr - b.estAnnualFeeNpr);
  }
  if (sortMode === 'cost-desc') {
    return [...filtered].sort((a, b) => b.estAnnualFeeNpr - a.estAnnualFeeNpr);
  }
  return filtered;
};

// Render summary statistics using reduce()
const renderSummary = (visibleSchools, allSchools) => {
  const stats = visibleSchools.reduce(
    (acc, school) => {
      const { estAnnualFeeNpr, category, id } = school;
      acc.totalAnnualCost += estAnnualFeeNpr;
      if (category.includes('+2')) acc.plusTwoCount += 1;
      if (favouriteIds.has(String(id))) acc.savedVisibleCount += 1;
      return acc;
    },
    { totalAnnualCost: 0, plusTwoCount: 0, savedVisibleCount: 0 }
  );

  const avgCost = visibleSchools.length > 0
    ? Math.round(stats.totalAnnualCost / visibleSchools.length)
    : 0;

  summaryPanel.innerHTML = `
    <div class="summary-card">
      <span class="summary-label">Schools Shown</span>
      <span class="summary-value">${visibleSchools.length} of ${allSchools.length}</span>
    </div>
    <div class="summary-card">
      <span class="summary-label">Avg. Annual Cost</span>
      <span class="summary-value">NPR ${avgCost.toLocaleString()}</span>
    </div>
    <div class="summary-card">
      <span class="summary-label">With +2 Program</span>
      <span class="summary-value">${stats.plusTwoCount} of ${visibleSchools.length}</span>
    </div>
    <div class="summary-card">
      <span class="summary-label">Saved Favourites</span>
      <span class="summary-value">${favouriteIds.size} total</span>
    </div>
  `;
};

// Render school <article> cards using map() and template literals
const renderCards = (schools) => {
  if (schools.length === 0) {
    schoolGrid.innerHTML = '';
    statusMessage.textContent = 'No schools match your current search or filter. Try clearing the search box or switching to "All levels".';
    statusMessage.classList.remove('is-hidden', 'is-error');
    return;
  }

  statusMessage.classList.add('is-hidden');

  schoolGrid.innerHTML = schools
    .map((school) => {
      const {
        id,
        name,
        municipality,
        ward,
        routeStop,
        category,
        grades,
        feeNpr,
        estAnnualFeeNpr,
        facilities,
        lastChecked
      } = school;

      const isSaved = favouriteIds.has(String(id));

      return `
        <article class="school-card" data-id="${escapeHtml(id)}">
          <div>
            <div class="card-top">
              <h3>${escapeHtml(name)}</h3>
              <span class="category-pill">${escapeHtml(category)}</span>
            </div>

            <ul class="card-meta">
              <li><strong>Municipality:</strong> ${escapeHtml(municipality)}</li>
              <li><strong>Ward:</strong> ${escapeHtml(ward)}</li>
              <li><strong>Route Stop:</strong> ${escapeHtml(routeStop)}</li>
              <li><strong>Grades:</strong> ${escapeHtml(grades)}</li>
              <li><strong>Monthly Tuition:</strong> NPR ${Number(feeNpr).toLocaleString()} (Free)</li>
              <li><strong>Est. Annual Cost:</strong> NPR ${Number(estAnnualFeeNpr).toLocaleString()}</li>
            </ul>

            <p class="card-facilities">
              <strong>Facilities:</strong> ${escapeHtml(facilities)}
            </p>
          </div>

          <div class="card-footer">
            <span class="card-checked">Checked: ${escapeHtml(lastChecked)}</span>
            <button
              type="button"
              class="fav-btn"
              data-action="toggle-favourite"
              data-id="${escapeHtml(id)}"
              aria-pressed="${isSaved}"
            >
              ${isSaved ? '★ Saved' : '☆ Save'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');
};

// Render pure HTML/CSS horizontal bar chart for estAnnualFeeNpr (Stretch)
const renderBarChart = (schools) => {
  if (schools.length === 0) {
    feeChart.innerHTML = '<p>No schools selected to display in the chart.</p>';
    return;
  }

  const maxCost = schools.reduce(
    (max, { estAnnualFeeNpr }) => (estAnnualFeeNpr > max ? estAnnualFeeNpr : max),
    1
  );

  feeChart.innerHTML = schools
    .map(({ name, estAnnualFeeNpr }) => {
      const widthPercent = Math.max(4, Math.round((estAnnualFeeNpr / maxCost) * 100));
      return `
        <div class="chart-row">
          <div class="chart-label">
            <span>${escapeHtml(name)}</span>
            <span>NPR ${Number(estAnnualFeeNpr).toLocaleString()}</span>
          </div>
          <div class="chart-track" aria-hidden="true">
            <div class="chart-fill" style="width: ${widthPercent}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
};

// Master render pipeline called whenever data, search, filter, sort, or favourites change
const updateView = () => {
  const allSchools = getAllSchools();
  const visibleSchools = getFilteredSchools();

  syncFiltersToUrl();
  renderSummary(visibleSchools, allSchools);
  renderCards(visibleSchools);
  renderBarChart(visibleSchools);
};

// Event delegation: single click listener on the school grid container
const handleCardGridClick = (event) => {
  const button = event.target.closest('button[data-action="toggle-favourite"]');
  if (!button) return;

  const schoolId = String(button.dataset.id);
  if (favouriteIds.has(schoolId)) {
    favouriteIds.delete(schoolId);
  } else {
    favouriteIds.add(schoolId);
  }

  writeStorage(STORAGE_KEYS.FAVOURITES, [...favouriteIds]);
  updateView();
};

// Form validation helpers
const setFieldError = (inputId, message) => {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}-error`);
  if (!input || !errorEl) return;

  errorEl.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
};

const validateSchoolForm = () => {
  let isValid = true;

  const textFields = [
    { id: 'school-name', label: 'School name', minLen: 3 },
    { id: 'school-municipality', label: 'Municipality', minLen: 3 },
    { id: 'school-ward', label: 'Ward and tole', minLen: 2 },
    { id: 'school-route', label: 'Nearest route stop', minLen: 2 },
    { id: 'school-grades', label: 'Grades offered', minLen: 2 },
    { id: 'school-facilities', label: 'Facilities', minLen: 4 }
  ];

  textFields.forEach(({ id, label, minLen }) => {
    const value = document.getElementById(id).value.trim();
    if (!value) {
      setFieldError(id, `${label} is required.`);
      isValid = false;
    } else if (value.length < minLen) {
      setFieldError(id, `${label} must be at least ${minLen} characters.`);
      isValid = false;
    } else {
      setFieldError(id, '');
    }
  });

  const categoryVal = document.getElementById('school-category').value;
  if (!categoryVal) {
    setFieldError('school-category', 'Please select an education level.');
    isValid = false;
  } else {
    setFieldError('school-category', '');
  }

  const costRaw = document.getElementById('school-cost').value.trim();
  const costNum = Number(costRaw);
  if (costRaw === '' || Number.isNaN(costNum) || costNum < 0 || costNum > 50000) {
    setFieldError('school-cost', 'Enter a valid annual cost between 0 and 50,000 NPR.');
    isValid = false;
  } else {
    setFieldError('school-cost', '');
  }

  return isValid;
};

const handleFormSubmit = (event) => {
  event.preventDefault();
  formSuccess.textContent = '';

  if (!validateSchoolForm()) {
    const firstInvalid = schoolForm.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const newSchool = {
    id: `user-${Date.now()}`,
    name: document.getElementById('school-name').value.trim(),
    municipality: document.getElementById('school-municipality').value.trim(),
    ward: document.getElementById('school-ward').value.trim(),
    routeStop: document.getElementById('school-route').value.trim(),
    category: document.getElementById('school-category').value,
    grades: document.getElementById('school-grades').value.trim(),
    feeNpr: 0,
    estAnnualFeeNpr: Number(document.getElementById('school-cost').value.trim()),
    facilities: document.getElementById('school-facilities').value.trim(),
    lastChecked: today
  };

  addedSchools = [...addedSchools, newSchool];
  writeStorage(STORAGE_KEYS.ADDED_SCHOOLS, addedSchools);

  schoolForm.reset();
  formSuccess.textContent = `"${newSchool.name}" was added to the directory and saved locally.`;
  updateView();
};

// Copy current filtered URL to clipboard
const handleShareClick = async () => {
  syncFiltersToUrl();
  const shareUrl = window.location.href;
  try {
    await navigator.clipboard.writeText(shareUrl);
    shareFeedback.textContent = 'Filtered view link copied to clipboard.';
  } catch {
    shareFeedback.textContent = `Copy this link: ${shareUrl}`;
  }
  window.setTimeout(() => {
    shareFeedback.textContent = '';
  }, 4000);
};

// Fetch school records from data.json with friendly error handling
const loadSchools = async () => {
  try {
    const response = await fetch('./data.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Unexpected data format');
    }

    baseSchools = data;
    updateView();
  } catch (error) {
    statusMessage.textContent =
      'Could not load school records from data.json. If opening locally, please run a local web server (such as VS Code Live Server) or open the live GitHub Pages site.';
    statusMessage.classList.remove('is-hidden');
    statusMessage.classList.add('is-error');
    summaryPanel.innerHTML = '';
    feeChart.innerHTML = '';
    console.error('Failed to load data.json:', error);
  }
};

// Initialize app on page load
const initApp = () => {
  initTheme();

  const savedFavs = readStorage(STORAGE_KEYS.FAVOURITES, []);
  favouriteIds = new Set(savedFavs.map(String));
  addedSchools = readStorage(STORAGE_KEYS.ADDED_SCHOOLS, []);

  readFiltersFromUrl();

  searchInput.addEventListener('input', updateView);
  categoryFilter.addEventListener('change', updateView);
  sortSelect.addEventListener('change', updateView);

  favouritesOnlyBtn.addEventListener('click', () => {
    showFavouritesOnly = !showFavouritesOnly;
    favouritesOnlyBtn.setAttribute('aria-pressed', String(showFavouritesOnly));
    updateView();
  });

  shareFilterBtn.addEventListener('click', handleShareClick);
  schoolGrid.addEventListener('click', handleCardGridClick);
  schoolForm.addEventListener('submit', handleFormSubmit);
  themeToggleBtn.addEventListener('click', toggleTheme);

  loadSchools();
};

initApp();

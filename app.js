(() => {
  'use strict';

  const root = document.documentElement;
  const searchInput = document.getElementById('site-search');
  const yearSelect = document.getElementById('year-filter');
  const topicButtons = [...document.querySelectorAll('[data-filter-topic]')];
  const filterableItems = [...document.querySelectorAll('.filterable')];
  const resultCount = document.getElementById('result-count');
  const toast = document.getElementById('toast');
  let activeTopic = 'all';
  let toastTimer;

  function normalize(value) {
    return (value || '').toLocaleLowerCase('ja-JP').normalize('NFKC').trim();
  }

  function updateFilters() {
    const query = normalize(searchInput.value);
    const year = yearSelect.value;
    let visible = 0;

    for (const item of filterableItems) {
      const years = (item.dataset.years || '').split(/\s+/);
      const itemTopic = item.dataset.topic || '';
      const haystack = normalize(`${item.textContent} ${item.dataset.search || ''}`);
      const matchesYear = year === 'all' || years.includes(year) || years.includes('all');
      const matchesTopic = activeTopic === 'all' || itemTopic === activeTopic;
      const matchesQuery = !query || haystack.includes(query);
      const show = matchesYear && matchesTopic && matchesQuery;
      item.classList.toggle('is-filtered-out', !show);
      item.setAttribute('aria-hidden', String(!show));
      if (show) visible += 1;
    }

    resultCount.textContent = String(visible);
  }

  searchInput.addEventListener('input', updateFilters);
  yearSelect.addEventListener('change', updateFilters);
  topicButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeTopic = button.dataset.filterTopic;
      topicButtons.forEach((other) => {
        const selected = other === button;
        other.classList.toggle('active', selected);
        other.setAttribute('aria-pressed', String(selected));
      });
      updateFilters();
    });
  });

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = '';
      updateFilters();
      searchInput.blur();
    }
  });

  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('senko-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') root.dataset.theme = savedTheme;
  themeToggle.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = nextTheme;
    localStorage.setItem('senko-theme', nextTheme);
    themeToggle.setAttribute('aria-label', nextTheme === 'dark' ? 'ライトモードに切り替え' : 'ダークモードに切り替え');
  });
  themeToggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'ライトモードに切り替え' : 'ダークモードに切り替え');

  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    mobileNav.hidden = !open;
  });
  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'メニューを開く');
    });
  });

  const checklistInputs = [...document.querySelectorAll('[data-check]')];
  const progressBar = document.getElementById('progress-bar');
  const progressText = document.getElementById('progress-text');
  const storageKey = 'senko-checklist-v1';
  let checkedItems = {};
  try {
    checkedItems = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
  } catch (error) {
    checkedItems = {};
  }
  checklistInputs.forEach((input) => {
    input.checked = Boolean(checkedItems[input.dataset.check]);
    input.addEventListener('change', () => {
      checkedItems[input.dataset.check] = input.checked;
      localStorage.setItem(storageKey, JSON.stringify(checkedItems));
      updateProgress();
      showToast(input.checked ? 'チェックリストに保存しました' : 'チェックを外しました');
    });
  });

  function updateProgress() {
    const done = checklistInputs.filter((input) => input.checked).length;
    const percent = Math.round((done / checklistInputs.length) * 100);
    progressBar.style.width = `${percent}%`;
    progressText.textContent = `${done} / ${checklistInputs.length}`;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1800);
  }

  document.getElementById('current-year').textContent = String(new Date().getFullYear());
  updateProgress();
  updateFilters();
})();

// roam/js version — paste this into a JavaScript code block on the roam/js page

(function () {
  const PLUGIN_ID = 'roam-refine-day-nav';

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  function getDaySuffix(day) {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  }

  function formatRoamDate(date) {
    const day = date.getDate();
    return `${MONTHS[date.getMonth()]} ${day}${getDaySuffix(day)}, ${date.getFullYear()}`;
  }

  function parseDailyNoteDate(title) {
    const match = title.match(/^(\w+)\s+(\d+)(?:st|nd|rd|th),\s+(\d{4})$/);
    if (!match) return null;
    const monthIndex = MONTHS.indexOf(match[1]);
    if (monthIndex === -1) return null;
    return new Date(parseInt(match[3]), monthIndex, parseInt(match[2]));
  }

  function navigateToDate(date) {
    window.roamAlphaAPI.ui.mainWindow.openPage({
      page: { title: formatRoamDate(date) },
    });
  }

  function getCurrentPageTitle() {
    const el = document.querySelector('.rm-title-display');
    return el ? el.textContent.trim() : null;
  }

  // --- Topbar injection (runs once) ---

  function createButton(label, onClick) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = `
      cursor: pointer;
      padding: 2px 8px;
      font-size: 12px;
      color: #5c7080;
      background: transparent;
      border: none;
      border-radius: 3px;
      white-space: nowrap;
    `;
    btn.addEventListener('mouseenter', () => btn.style.background = 'rgba(167,182,194,0.3)');
    btn.addEventListener('mouseleave', () => btn.style.background = 'transparent');
    btn.addEventListener('click', onClick);
    return btn;
  }

  function buildTopbarContainer() {
    const container = document.createElement('div');
    container.id = PLUGIN_ID;
    container.style.cssText = 'display: none; align-items: center; gap: 4px; margin-left: 8px;';

    // Separator
    const sep = document.createElement('div');
    sep.style.cssText = 'width: 1px; height: 16px; background: #d8e1e8; margin-right: 4px;';
    container.appendChild(sep);

    container.appendChild(createButton('', () => {})); // prev placeholder
    container.appendChild(createButton('', () => {})); // next placeholder

    return container;
  }

  function injectIntoTopbar(container) {
    const forwardBtn = document.querySelector('.rm-electron-nav-forward-btn');
    if (!forwardBtn) return false;
    forwardBtn.insertAdjacentElement('afterend', container);
    return true;
  }

  function updateNav(container, date) {
    const [, prevBtn, nextBtn] = container.children; // sep, prevBtn, nextBtn

    const prevDate = new Date(date);
    prevDate.setDate(prevDate.getDate() - 1);
    prevBtn.textContent = `← ${formatRoamDate(prevDate)}`;
    prevBtn.onclick = () => navigateToDate(prevDate);

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    nextBtn.textContent = `${formatRoamDate(nextDate)} →`;
    nextBtn.onclick = () => navigateToDate(nextDate);

    container.style.display = 'flex';
  }

  // --- Main logic ---

  let container = null;
  let currentPage = null;
  let debounceTimer = null;

  function tryMount() {
    if (container) return true;
    container = buildTopbarContainer();
    const ok = injectIntoTopbar(container);
    if (!ok) { container = null; }
    return ok;
  }

  function refresh() {
    if (!tryMount()) return; // retry every mutation until topbar is ready

    const title = getCurrentPageTitle();
    if (title === currentPage) return;
    currentPage = title;

    const date = title ? parseDailyNoteDate(title) : null;
    if (date) {
      updateNav(container, date);
    } else {
      container.style.display = 'none';
    }
  }

  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(refresh, 150);
  });

  observer.observe(document.body, { childList: true, subtree: true });
  refresh();
})();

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

  function createButton(label, onClick) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = `
      cursor: pointer;
      padding: 2px 10px;
      font-size: 13px;
      color: #5c7080;
      background: transparent;
      border: 1px solid #d8e1e8;
      border-radius: 3px;
      white-space: nowrap;
    `;
    btn.addEventListener('mouseenter', () => btn.style.background = '#f5f8fa');
    btn.addEventListener('mouseleave', () => btn.style.background = 'transparent');
    btn.addEventListener('click', onClick);
    return btn;
  }

  function refresh() {
    // Remove existing buttons
    const existing = document.getElementById(PLUGIN_ID);
    if (existing) existing.remove();

    const titleEl = document.querySelector('.rm-title-display');
    if (!titleEl) return;

    const title = titleEl.textContent.trim();
    const date = parseDailyNoteDate(title);
    if (!date) return;

    const prevDate = new Date(date);
    prevDate.setDate(prevDate.getDate() - 1);

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const container = document.createElement('span');
    container.id = PLUGIN_ID;
    container.style.cssText = 'display: inline-flex; align-items: center; gap: 6px; margin-left: 16px; vertical-align: middle;';
    container.appendChild(createButton(`← ${formatRoamDate(prevDate)}`, () => navigateToDate(prevDate)));
    container.appendChild(createButton(`${formatRoamDate(nextDate)} →`, () => navigateToDate(nextDate)));

    titleEl.insertAdjacentElement('afterend', container);
  }

  let currentTitle = null;
  let debounceTimer = null;

  new MutationObserver(() => {
    const titleEl = document.querySelector('.rm-title-display');
    const title = titleEl ? titleEl.textContent.trim() : null;
    if (title === currentTitle) return;
    currentTitle = title;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(refresh, 150);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  refresh();
})();

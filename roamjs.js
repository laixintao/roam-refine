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

  function removeExistingNav() {
    const existing = document.getElementById(PLUGIN_ID);
    if (existing) existing.remove();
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
      line-height: 1.6;
    `;
    btn.addEventListener('mouseenter', () => btn.style.background = '#f5f8fa');
    btn.addEventListener('mouseleave', () => btn.style.background = 'transparent');
    btn.addEventListener('click', onClick);
    return btn;
  }

  function injectDayNav() {
    removeExistingNav();

    const title = getCurrentPageTitle();
    if (!title) return;

    const date = parseDailyNoteDate(title);
    if (!date) return;

    const container = document.createElement('div');
    container.id = PLUGIN_ID;
    container.style.cssText = 'display: flex; align-items: center; gap: 6px; padding: 6px 0 4px 2px;';

    const prevDate = new Date(date);
    prevDate.setDate(prevDate.getDate() - 1);

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    container.appendChild(createButton(`← ${formatRoamDate(prevDate)}`, () => navigateToDate(prevDate)));
    container.appendChild(createButton(`${formatRoamDate(nextDate)} →`, () => navigateToDate(nextDate)));

    // Find the block-level parent of the title element to insert below it
    const titleEl = document.querySelector('.rm-title-display');
    if (!titleEl) return;

    let blockParent = titleEl.parentElement;
    while (blockParent && getComputedStyle(blockParent).display.includes('inline')) {
      blockParent = blockParent.parentElement;
    }
    if (!blockParent) return;

    blockParent.insertAdjacentElement('afterend', container);
  }

  let currentPage = null;
  let debounceTimer = null;

  const observer = new MutationObserver(() => {
    const title = getCurrentPageTitle();
    if (title !== currentPage) {
      currentPage = title;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(injectDayNav, 150);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  injectDayNav();
})();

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

// Parse Roam daily note title like "May 5th, 2026"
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
  btn.className = 'bp3-button bp3-small bp3-minimal';
  btn.textContent = label;
  btn.style.cssText = 'cursor: pointer; margin: 0;';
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
  container.style.cssText = `
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 0 12px 2px;
    opacity: 0.6;
  `;
  container.addEventListener('mouseenter', () => container.style.opacity = '1');
  container.addEventListener('mouseleave', () => container.style.opacity = '0.6');

  const prevDate = new Date(date);
  prevDate.setDate(prevDate.getDate() - 1);

  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + 1);

  container.appendChild(createButton(`← ${formatRoamDate(prevDate)}`, () => navigateToDate(prevDate)));
  container.appendChild(createButton(`${formatRoamDate(nextDate)} →`, () => navigateToDate(nextDate)));

  // Insert after the title element
  const titleEl = document.querySelector('.rm-title-display');
  if (!titleEl) return;

  titleEl.insertAdjacentElement('afterend', container);
}

let observer = null;
let currentPage = null;
let debounceTimer = null;

function handleMutation() {
  const title = getCurrentPageTitle();
  if (title !== currentPage) {
    currentPage = title;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(injectDayNav, 150);
  }
}

const extension = {
  onload() {
    observer = new MutationObserver(handleMutation);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
    injectDayNav();
  },

  onunload() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    clearTimeout(debounceTimer);
    removeExistingNav();
    currentPage = null;
  },
};

export default extension;

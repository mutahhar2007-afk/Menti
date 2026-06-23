/* ==========================================================================
   MENTI — icons.js
   - Character avatars: professionally-illustrated set, bundled locally in
     src/assets/avatars/ (no runtime/CDN dependency, works offline).
   - Onboarding artwork, brand mark, and line-style nav icons (inline SVG).
   ========================================================================== */

const charImg = (id) => `<img class="char-img" src="src/assets/avatars/${id}.svg" alt="" draggable="false">`;

// id → bundled professional avatar
export const CHARACTER_ART = {
    buddy: charImg('buddy'),
    wise: charImg('wise'),
    elder: charImg('elder'),
    lady: charImg('lady'),
    master: charImg('master'),
    zen: charImg('zen'),
    executive: charImg('executive'),
    coach: charImg('coach')
};

// gender-selection portraits (dedicated, larger, impressive)
export const AVATAR_BOY = `<img class="char-img" src="src/assets/avatars/gender-male.svg" alt="" draggable="false">`;
export const AVATAR_GIRL = `<img class="char-img" src="src/assets/avatars/gender-female.svg" alt="" draggable="false">`;

/* ----- onboarding artwork (clean, minimal, professional inline SVG) ----- */
export const ART_GROWTH = `
<svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="16" y="20" width="88" height="80" rx="14" fill="var(--card-bg)" stroke="var(--nav-border)" stroke-width="2"/>
  <path d="M28 84 L48 60 L64 70 L92 36" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M76 34 H94 V52" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="60" r="4.5" fill="var(--accent)"/><circle cx="64" cy="70" r="4.5" fill="var(--accent)"/>
</svg>`;
export const ART_PROGRESS = `
<svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="60" cy="60" r="40" stroke="var(--nav-border)" stroke-width="11" fill="none"/>
  <circle cx="60" cy="60" r="40" stroke="var(--accent)" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="190 251" transform="rotate(-90 60 60)"/>
  <circle cx="60" cy="60" r="23" stroke="var(--nav-border)" stroke-width="11" fill="none"/>
  <circle cx="60" cy="60" r="23" stroke="var(--green)" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="92 145" transform="rotate(-90 60 60)"/>
</svg>`;
export const ART_HABITS = `
<svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="30" y="18" width="60" height="84" rx="13" fill="var(--card-bg)" stroke="var(--nav-border)" stroke-width="2"/>
  <circle cx="46" cy="40" r="7" fill="var(--accent)"/><path d="M43 40 l2.4 2.4 l4.4 -5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="57" y="37" width="22" height="6" rx="3" fill="var(--nav-border)"/>
  <circle cx="46" cy="60" r="7" fill="var(--accent)"/><path d="M43 60 l2.4 2.4 l4.4 -5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="57" y="57" width="22" height="6" rx="3" fill="var(--nav-border)"/>
  <circle cx="46" cy="80" r="7" fill="none" stroke="var(--nav-border)" stroke-width="3"/>
  <rect x="57" y="77" width="22" height="6" rx="3" fill="var(--nav-border)"/>
</svg>`;

export const BRAND_MARK = `
<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M12 34 V16 l12 11 12 -11 v18" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/* ----- nav line icons (inherit currentColor) ----- */
export const NAV_ICONS = {
    'dashboard-view': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    'stats-view': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    'vip-view': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l4 4 5-7 5 7 4-4-2 13H5L3 7z"/></svg>`,
    'reminders-view': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`,
    'profile-view': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>`
};

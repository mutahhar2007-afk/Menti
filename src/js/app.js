import {
    getStore,
    saveStore,
    addHabit,
    toggleAce,
    deleteHabit,
    getTodayStr,
    updateUser,
    updateSettings,
    activateSubscription,
    claimWeeklyVipBonus,
    registerAccount,
    isVip,
    canAddHabit,
    useStreakInsurance,
    PLAN_LIMITS,
    THEMES,
    AVATARS,
    VIP_FEATURES,
    HABIT_TEMPLATES,
    redeemPromoCode,
    dayPassRemaining
} from './store.js';
import { replaceStore, loginAccount, logout, resumeSession } from './store.js';
import { updatePointsAndLevel, BADGES, pointsPerCompletion } from './gamification.js';
import { createHabitCard } from './components/HabitCard.js';
import { createCalendarHeader } from './components/CalendarHeader.js';
import { fireConfetti } from './components/Confetti.js';
import { notificationManager, scheduleNotifications, checkMilestones, initNotifications } from './notifications.js';
import { initCloud, onAuthChange, getUser, signUp, signIn, signInWithGoogle, signOut, pullState, pushState } from './cloud.js';
import { AVATAR_BOY, AVATAR_GIRL, ART_GROWTH, ART_PROGRESS, ART_HABITS, BRAND_MARK, CHARACTER_ART, NAV_ICONS } from './icons.js';
import { coachLine, suggestHabit } from './ai.js';

const companionArt = (id) => CHARACTER_ART[id] || CHARACTER_ART.buddy;

// Companion gender (used to personalise after the user picks Mr./Ms.)
const AVATAR_GENDER = { buddy: 'neutral', wise: 'male', elder: 'female', lady: 'female', master: 'male', zen: 'male', executive: 'male', coach: 'male' };
const genderRank = (id, want) => { const g = AVATAR_GENDER[id] || 'neutral'; return g === want ? 0 : g === 'neutral' ? 1 : 2; };

const PHOTO_EMOJIS = ['🌸','🌺','🌻','🌷','🌹','🌼','💐','🪷','🪻','🌿','🍀','🌱','🪴','🌳','🌲','🌴','🌵','🍃','🌾','🦋','🐝','🌈','🌞','🌙','⭐','✨','😀','😎','🤓','🥳','🧑','👩','👨','🧔','👴','👵','🧕','🦸','🧙','🦊','🐯','🦁','🐼','🐨','🐶','🐱','🦉','🦄','🔥','💎','🚀','🏆','🎯','🎨','🧘','💪','☕','❤️'];

function userPhotoHtml(store) {
    const p = store.user.photo;
    if (!p) return companionArt(store.user.avatar);
    if (p.startsWith('data:')) return `<img class="char-img" src="${p}" alt="">`;
    if (CHARACTER_ART[p]) return CHARACTER_ART[p];
    return `<span class="emoji-face">${esc(p)}</span>`;
}

/* ----------------------------------------------------------------- helpers */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const esc = (value = '') => {
    if (value === null || value === undefined) return '';
    const div = document.createElement('div');
    div.textContent = String(value).slice(0, 500);
    return div.innerHTML;
};
const safeIcon = (value = '') => {
    const icon = String(value).trim().slice(0, 10);
    return /^&#\d{3,7};$/.test(icon) ? icon : (icon && !/[<>&"]/.test(icon) ? icon : '&#10024;');
};
const sanitizeInput = (value, maxLength = 100) => String(value || '').trim().slice(0, maxLength);

const getCompanion = (id) => AVATARS.find(a => a.id === id) || AVATARS[0];
const avatarFace = (id) => getCompanion(id).face;

const emojiRules = [
    { keys: ['water', 'drink', 'hydrate'], icon: '💧' },
    { keys: ['read', 'book', 'study', 'learn'], icon: '📖' },
    { keys: ['run', 'walk', 'gym', 'exercise', 'workout', 'train'], icon: '🏃' },
    { keys: ['sleep', 'bed', 'rest'], icon: '😴' },
    { keys: ['food', 'junk', 'sugar', 'smoke', 'smoking', 'alcohol'], icon: '🚫' },
    { keys: ['plant', 'garden', 'nature'], icon: '🪴' },
    { keys: ['meditate', 'pray', 'mind', 'breath', 'calm'], icon: '🧘' },
    { keys: ['money', 'save', 'budget'], icon: '💰' },
    { keys: ['clean', 'tidy'], icon: '🧹' },
    { keys: ['music', 'practice', 'guitar', 'piano'], icon: '🎵' },
    { keys: ['speak', 'talk', 'language'], icon: '🗣️' },
    { keys: ['write', 'journal'], icon: '✍️' },
    { keys: ['code', 'program'], icon: '💻' },
    { keys: ['work', 'focus', 'deep'], icon: '🎯' }
];
const emojiBank = ['🌱', '🌻', '🌸', '🌷', '🪴', '🌿', '🍀', '🌳', '💧', '📖', '🏃', '💪', '🧘', '😴', '🚫', '🎯', '🔥', '💰', '🧹', '🎵', '☕', '💡', '🏆', '✍️', '💻', '🗣️', '🥗', '🚶'];

const suggestEmoji = (text) => {
    const lower = String(text).toLowerCase();
    const match = emojiRules.find(rule => rule.keys.some(k => lower.includes(k)));
    return match ? match.icon : '✨';
};

/* ----------------------------------------------------------------- boot */
document.addEventListener('DOMContentLoaded', () => {
    bindNavigation();
    bindSetup();
    bindLogin();
    bindHabitModal();
    bindDashboard();
    bindVip();
    bindReminders();
    bindProfile();
    bindCloud();
    bindDetail();
    bindAI();
    bindCalendar();
    bindAvatarPicker();
    bindCheckout();
    bindFocus();
    bindCongrats();
    injectArt();
    renderApp();
    initNotifications();
    setupCloud();
    setInterval(scheduleNotifications, 60000);

    // deep-link: ?action=add
    if (new URLSearchParams(location.search).get('action') === 'add' && getStore().user.setupComplete) {
        showView('dashboard-view');
        openAddModal();
    }
});

/* ----------------------------------------------------------------- CLOUD SYNC */
let cloudUser = null;
let pushTimer = null;

async function setupCloud() {
    const client = await initCloud();
    if (!client) { renderCloud(); return; }   // offline mode — app still works
    onAuthChange((session) => {
        if (session && session.user) handleSignedIn(session.user);
        else handleSignedOut();
    });
    const user = await getUser();
    if (user) handleSignedIn(user);
    else renderCloud();
}

async function handleSignedIn(user) {
    cloudUser = user;
    setCloudStatus(`Syncing ${user.email}…`);
    renderCloud();
    try {
        const remote = await pullState();
        if (remote && (Array.isArray(remote.habits) && remote.habits.length || (remote.user && remote.user.setupComplete))) {
            replaceStore(remote);          // cloud is the source of truth
        } else {
            await pushState(getStore());   // first sign-in: seed cloud with local data
        }
    } catch (e) { console.warn('sync failed', e); }
    renderApp();
    setCloudStatus(`✓ Synced as ${user.email}`);
    renderCloud();
}

function handleSignedOut() {
    cloudUser = null;
    setCloudStatus('Sign in to back up and sync your habits across devices & your phone.');
    renderCloud();
}

function scheduleCloudPush() {
    if (!cloudUser) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushState(getStore()); }, 1200);
}

function setCloudStatus(msg) { const el = $('#cloud-status'); if (el) el.textContent = msg; }

function renderCloud() {
    const signedIn = Boolean(cloudUser);
    if ($('#cloud-signedout')) $('#cloud-signedout').hidden = signedIn;
    if ($('#cloud-signedin')) $('#cloud-signedin').hidden = !signedIn;
    if (signedIn && $('#cloud-user-line')) $('#cloud-user-line').textContent = `Signed in as ${cloudUser.email}`;
}

function bindCloud() {
    const emailEl = $('#cloud-email');
    const passEl = $('#cloud-password');

    $('#cloud-google-btn').addEventListener('click', async () => {
        setCloudStatus('Redirecting to Google…');
        const r = await signInWithGoogle();
        if (!r.ok) setCloudStatus(`✗ ${r.message} — enable Google in your Supabase project to use this.`);
    });

    $('#cloud-signin-btn').addEventListener('click', async () => {
        const email = sanitizeInput(emailEl.value, 100);
        const password = passEl.value;
        if (!email || !password) { setCloudStatus('Enter your email and password.'); return; }
        setCloudStatus('Signing in…');
        const r = await signIn(email, password);
        if (!r.ok) setCloudStatus('✗ ' + r.message);
        else passEl.value = '';
    });

    $('#cloud-signup-btn').addEventListener('click', async () => {
        const email = sanitizeInput(emailEl.value, 100);
        const password = passEl.value;
        if (!email || !password) { setCloudStatus('Enter an email and a password (6+ chars).'); return; }
        if (password.length < 6) { setCloudStatus('Password must be at least 6 characters.'); return; }
        setCloudStatus('Creating account…');
        const r = await signUp(email, password);
        if (!r.ok) { setCloudStatus('✗ ' + r.message); return; }
        passEl.value = '';
        if (r.needsConfirm) setCloudStatus('📧 Account created! Check your email to confirm, then Sign In.');
    });

    $('#cloud-signout-btn').addEventListener('click', async () => {
        await signOut();
        setCloudStatus('Signed out. Your data stays on this device.');
    });
}

/* ----------------------------------------------------------------- nav */
function bindNavigation() {
    $$('.nav-btn[data-target]').forEach(btn => {
        btn.addEventListener('click', () => showView(btn.dataset.target));
    });
}

function showView(target) {
    $$('.nav-btn[data-target]').forEach(b => b.classList.toggle('active', b.dataset.target === target));
    $$('#main-content .view').forEach(v => v.classList.toggle('active', v.id === target));
    $('#main-content').scrollTop = 0;
    if (target === 'stats-view') renderStats();
    if (target === 'vip-view') renderVip();
    if (target === 'reminders-view') renderReminders();
    if (target === 'profile-view') renderProfile();
}

function showChrome(visible) {
    $('#login-view').classList.remove('active');
    $('#app-header').hidden = !visible;
    $('#app-nav').hidden = !visible;
    $('#setup-view').classList.toggle('active', !visible);
}

function showLogin() {
    $('#app-header').hidden = true;
    $('#app-nav').hidden = true;
    $('#setup-view').classList.remove('active');
    $$('#main-content .view').forEach(v => v.classList.remove('active'));
    $('#login-view').classList.add('active');
}

/* ----------------------------------------------------------------- login screen (after logout) */
function bindLogin() {
    const note = (m) => { const el = $('#login-note'); if (el) el.textContent = m; };
    const enterApp = () => { resumeSession(); $('#login-password').value = ''; note(''); showView('dashboard-view'); renderApp(); };

    $('#login-btn').addEventListener('click', async () => {
        const email = sanitizeInput($('#login-email').value, 100);
        const password = $('#login-password').value;
        if (!email || !password) { note('Enter your email and password.'); return; }
        note('Signing in…');
        const r = await loginAccount({ email, password });
        if (!r.ok) { note('✗ ' + r.message); return; }
        enterApp();
    });

    $('#login-create-btn').addEventListener('click', async () => {
        const email = sanitizeInput($('#login-email').value, 100);
        const password = $('#login-password').value;
        note('Creating account…');
        const r = await registerAccount({ email, password });
        if (!r.ok) { note('✗ ' + r.message); return; }
        enterApp();
    });

    $('#login-google-btn').addEventListener('click', async () => {
        note('Opening Google…');
        const r = await signInWithGoogle();
        if (!r.ok) note('✗ ' + r.message + ' (Google needs one-time setup — see GOOGLE-LOGIN-SETUP.md)');
    });

    $('#login-guest-btn').addEventListener('click', enterApp);
}

/* ----------------------------------------------------------------- onboarding */
let obSlide = 0;
const OB_COUNT = 6;

// Inject professional SVG artwork in place of emoji.
function injectArt() {
    const set = (sel, svg) => { const el = document.querySelector(sel); if (el) el.innerHTML = svg; };
    set('.ob-slide[data-slide="0"] .ob-illu', ART_GROWTH);
    set('.ob-slide[data-slide="1"] .ob-illu', ART_PROGRESS);
    set('.ob-slide[data-slide="2"] .ob-illu', ART_HABITS);
    set('.gender-card[data-gender="male"] .gc-illu', AVATAR_BOY);
    set('.gender-card[data-gender="female"] .gc-illu', AVATAR_GIRL);
    document.querySelectorAll('.brand-logo').forEach(el => { el.innerHTML = BRAND_MARK; });
    Object.keys(NAV_ICONS).forEach(t => set(`.nav-btn[data-target="${t}"] .nav-icon`, NAV_ICONS[t]));
}

function bindSetup() {
    $('#ob-dots').innerHTML = Array.from({ length: OB_COUNT })
        .map((_, i) => `<span class="ob-dot ${i === 0 ? 'active' : ''}"></span>`).join('');

    // account step (slide 3)
    const obAuthNote = (m) => { const el = $('#ob-auth-note'); if (el) el.textContent = m; };
    $('#ob-create').addEventListener('click', async () => {
        const email = sanitizeInput($('#ob-email').value, 100);
        const password = $('#ob-password').value;
        obAuthNote('Creating account…');
        const r = await registerAccount({ email, password });
        if (!r.ok) { obAuthNote('✗ ' + r.message); return; }
        $('#ob-password').value = '';
        obAuthNote('✓ Account created! Continue setup below.');
        goToSlide(4);
    });
    $('#ob-login').addEventListener('click', async () => {
        const email = sanitizeInput($('#ob-email').value, 100);
        const password = $('#ob-password').value;
        if (!email || !password) { obAuthNote('Enter your email and password.'); return; }
        obAuthNote('Signing in…');
        const r = await loginAccount({ email, password });
        if (!r.ok) { obAuthNote('✗ ' + r.message); return; }
        $('#ob-password').value = '';
        obAuthNote('✓ Signed in!');
        if (getStore().user.setupComplete) { showChrome(true); showView('dashboard-view'); renderApp(); }
        else goToSlide(4);
    });
    $('#ob-google').addEventListener('click', async () => {
        obAuthNote('Opening Google…');
        const r = await signInWithGoogle();
        if (!r.ok) obAuthNote('✗ ' + r.message + ' (Google needs one-time setup — see GOOGLE-LOGIN-SETUP.md)');
    });
    $('#ob-guest').addEventListener('click', () => goToSlide(4));

    // title / style selection (slide 4)
    $$('#setup-view .gender-card').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('#setup-view .gender-card').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            updateUser({ gender: btn.dataset.gender, avatar: btn.dataset.avatar, logoMode: btn.dataset.avatar });
        });
    });

    // mentor selection (slide 5, after gender)
    $('#ob-companions').addEventListener('click', (e) => {
        const card = e.target.closest('[data-avatar]');
        if (!card) return;
        updateUser({ avatar: card.dataset.avatar, logoMode: card.dataset.avatar });
        renderObCompanions();
    });

    $('#ob-skip').addEventListener('click', () => goToSlide(4));
    $('#ob-next').addEventListener('click', () => {
        if (obSlide === 4 && !sanitizeInput($('#setup-name').value, 50)) {
            $('#setup-name').focus();
            $('#setup-name').placeholder = 'Please enter your name first';
            return;
        }
        if (obSlide < OB_COUNT - 1) { goToSlide(obSlide + 1); return; }
        finishOnboarding();
    });
}

function goToSlide(n) {
    obSlide = Math.max(0, Math.min(OB_COUNT - 1, n));
    $$('#setup-view .ob-slide').forEach(s => s.classList.toggle('active', +s.dataset.slide === obSlide));
    $$('#ob-dots .ob-dot').forEach((d, i) => d.classList.toggle('active', i === obSlide));
    const last = obSlide === OB_COUNT - 1;
    $('#ob-skip').style.visibility = (obSlide >= 3) ? 'hidden' : 'visible';
    // the account slide has its own buttons — hide the bottom CTA there
    $('#ob-next').style.display = (obSlide === 3) ? 'none' : '';
    $('#ob-next').textContent = last ? 'Finish' : (obSlide === 0 ? 'Get Started' : 'Next');
    if (obSlide === 4) setTimeout(() => $('#setup-name').focus(), 150);
    if (obSlide === 5) renderObCompanions();
}

function renderObCompanions() {
    const store = getStore();
    const current = store.user.avatar;
    const want = store.user.gender || 'neutral';
    const choices = AVATARS.filter(a => a.tier !== 'vip')
        .sort((a, b) => genderRank(a.id, want) - genderRank(b.id, want));
    $('#ob-companions').innerHTML = choices.map(a => `
        <button type="button" class="ob-mentor ${current === a.id ? 'selected' : ''}" data-avatar="${a.id}">
            <span class="ob-mentor-art">${companionArt(a.id)}</span>
            <strong>${esc(a.name)}</strong>
            <small>${esc(a.tagline || '')}</small>
        </button>`).join('');
}

function finishOnboarding() {
    const name = sanitizeInput($('#setup-name').value, 50);
    if (!name) { goToSlide(4); return; }
    const store = getStore();
    if (!store.user.avatar) updateUser({ avatar: 'buddy', logoMode: 'buddy' });
    updateUser({ name, setupComplete: true });
    showChrome(true);
    showView('dashboard-view');
    renderApp();
    // Ask for notification permission now (within the user gesture) so reminders can fire.
    notificationManager.requestPermission().then(ok => {
        if (ok) { updateSettings({ notificationsEnabled: true }); scheduleNotifications(); }
    }).catch(() => {});
}

/* ----------------------------------------------------------------- dashboard interactions */
function bindDashboard() {
    // companion picker + habit toggling (event delegation on dashboard)
    $('#dashboard-view').addEventListener('click', (e) => {
        const chip = e.target.closest('.companion-chip[data-avatar]');
        if (chip) {
            const comp = getCompanion(chip.dataset.avatar);
            if (comp.tier === 'vip' && !isVip()) {
                flashAdvice('🔒 That companion is VIP. Unlock it in Menti VIP.');
                return;
            }
            updateUser({ avatar: comp.id, logoMode: comp.id });
            renderApp();
            return;
        }

        const del = e.target.closest('.habit-del[data-del]');
        if (del) {
            e.stopPropagation();
            if (confirm('Remove this habit? Your streak history will be lost.')) {
                deleteHabit(del.dataset.del);
                renderApp();
            }
            return;
        }

        // Checkbox → complete/uncomplete (points add/remove handled by scoring)
        const check = e.target.closest('.habit-check[data-toggle]');
        if (check) {
            completeHabit(check.dataset.toggle);
            return;
        }

        // Card body / streak → open the habit's detail + analytics
        const open = e.target.closest('[data-open]');
        if (open) {
            openDetail(open.dataset.open);
        }
    });

    $('#add-card-btn').addEventListener('click', openAddModal);

    $('#quick-ace-btn').addEventListener('click', () => {
        const store = getStore();
        const today = getTodayStr();
        const next = store.habits.find(h => h.frequency !== 'weekly' && !h.history[today])
            || store.habits.find(h => !h.history[today]);
        if (next) completeHabit(next.id);
    });
}

// Toggle a habit's completion for today, update score, refresh UI.
const congratsShown = new Set();
const CHEERS = ['Nice one! 🎉', 'Boom — done! 💪', 'Streak secured! 🔥', 'Love it! 🌟', 'Keep it rolling! ✨', "That's the way! 👏", 'Crushing it! ⚡'];
let cheerTimer = null;
function showCheer() {
    const t = $('#cheer-toast');
    if (!t) return;
    const store = getStore();
    t.innerHTML = `<span class="ct-face">${companionArt(store.user.avatar)}</span><strong>${CHEERS[Math.floor(Math.random() * CHEERS.length)]}</strong>`;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(cheerTimer);
    cheerTimer = setTimeout(() => t.classList.remove('show'), 1700);
}

function completeHabit(id) {
    const nowDone = toggleAce(id, getTodayStr());
    const stats = updatePointsAndLevel();
    checkMilestones(getStore().habits);
    renderApp();
    if ($('#detail-modal').classList.contains('active')) renderDetail(id);
    if (nowDone) showCheer();
    if (stats.is30DayHit && !congratsShown.has(id)) { congratsShown.add(id); showCongrats(); }
}

function flashAdvice(msg) {
    const el = $('#companion-advice');
    if (el) el.textContent = msg;
}

/* ----------------------------------------------------------------- Coach (built-in) */
function bindAI() {
    $('#ai-coach-btn').addEventListener('click', () => {
        const store = getStore();
        flashAdvice(coachLine(store, getCompanion(store.user.avatar)));
        const bubble = $('#companion-advice');
        if (bubble) { bubble.classList.remove('pulse'); void bubble.offsetWidth; bubble.classList.add('pulse'); }
    });

    $('#ai-suggest-btn').addEventListener('click', () => {
        const idea = suggestHabit();
        $('#habit-title').value = idea.title;
        $('#habit-desc').value = idea.desc;
        $('#habit-icon').value = idea.icon;
        if (idea.frequency === 'weekly') {
            const w = document.querySelector('input[name="habit-frequency"][value="weekly"]');
            if (w) w.checked = true;
        }
        renderEmojiSuggestions(idea.title);
    });
}

/* ----------------------------------------------------------------- add modal */
function openAddModal() {
    const store = getStore();
    if (!canAddHabit(store)) {
        showView('vip-view');
        $('#vip-status').textContent = `🔒 Free plan allows ${PLAN_LIMITS.freeHabitLimit} habits. Upgrade to VIP for unlimited.`;
        return;
    }
    renderEmojiSuggestions('');
    renderTemplates();
    $('#add-modal').classList.add('active');
    setTimeout(() => $('#habit-title').focus(), 100);
}
function closeAddModal() { $('#add-modal').classList.remove('active'); }

function renderTemplates() {
    const strip = $('#template-strip');
    if (!strip) return;
    const vip = isVip();
    strip.innerHTML = `<span class="tmpl-label">${vip ? '⚡ Quick add a starter pack:' : '🔒 Starter packs (VIP):'}</span>`
        + HABIT_TEMPLATES.map((t, i) => `<button type="button" class="tmpl-chip ${vip ? '' : 'locked'}" data-tmpl="${i}">${esc(t.name)}</button>`).join('');
}

function bindHabitModal() {
    const titleInput = $('#habit-title');
    const iconInput = $('#habit-icon');

    $('#cancel-add-btn').addEventListener('click', closeAddModal);
    $('#add-modal').addEventListener('click', (e) => { if (e.target.id === 'add-modal') closeAddModal(); });

    $('#template-strip').addEventListener('click', (e) => {
        const chip = e.target.closest('button[data-tmpl]');
        if (!chip) return;
        if (!isVip()) {
            closeAddModal();
            showView('vip-view');
            $('#vip-status').textContent = '🔒 Habit template packs are a VIP feature. Upgrade or redeem a code!';
            return;
        }
        const t = HABIT_TEMPLATES[+chip.dataset.tmpl];
        const palette = ['pink', 'coral', 'blue', 'mint', 'peach', 'purple', 'lemon', 'sky'];
        t.habits.forEach((hName, i) => addHabit({
            title: hName, desc: t.desc, icon: suggestEmoji(hName),
            color: palette[i % palette.length], type: 'build', frequency: 'daily', goalDays: 0
        }));
        closeAddModal();
        updatePointsAndLevel();
        renderApp();
    });

    titleInput.addEventListener('input', () => renderEmojiSuggestions(titleInput.value));
    $('#emoji-suggestions').addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-icon]');
        if (btn) iconInput.value = btn.dataset.icon;
    });

    $('#add-habit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = sanitizeInput(titleInput.value, 50);
        if (!title) { titleInput.focus(); return; }
        const type = (document.querySelector('input[name="habit-type"]:checked') || {}).value || 'build';
        const frequency = (document.querySelector('input[name="habit-frequency"]:checked') || {}).value || 'daily';
        const color = type === 'leave' ? 'leave' : (document.querySelector('input[name="color"]:checked') || {}).value || 'pink';
        const goalDays = parseInt($('#habit-goal').value, 10) || 0;
        const result = addHabit({
            title,
            desc: sanitizeInput($('#habit-desc').value, 200) || 'Building consistent routines...',
            icon: safeIcon(iconInput.value) !== '&#10024;' ? iconInput.value.trim() : suggestEmoji(title),
            color, type, frequency, goalDays,
            reminderTime: $('#habit-time').value
        });
        if (result.error) {
            $('#vip-status').textContent = result.error;
            closeAddModal();
            showView('vip-view');
            return;
        }
        e.target.reset();
        closeAddModal();
        updatePointsAndLevel();
        renderApp();
    });
}

function renderEmojiSuggestions(text) {
    const suggested = [...new Set([suggestEmoji(text), ...emojiBank])].slice(0, 24);
    $('#emoji-suggestions').innerHTML = suggested
        .map(icon => `<button type="button" data-icon="${esc(icon)}">${icon}</button>`).join('');
}

/* ----------------------------------------------------------------- HABIT DETAIL + ANALYTICS */
const GOAL_TITLES = { 7: '7-Day Kickstart', 21: '21-Day Challenge', 30: '30-Day Builder', 66: '66-Day Habit Lock-in', 90: '90-Day Transformation' };
let detailHabitId = null;

const localDateStr = (d) => new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

function openDetail(id) {
    detailHabitId = id;
    renderDetail(id);
    $('#detail-modal').classList.add('active');
}
function closeDetail() { $('#detail-modal').classList.remove('active'); detailHabitId = null; }

function bindDetail() {
    $('#detail-close').addEventListener('click', closeDetail);
    $('#detail-modal').addEventListener('click', (e) => { if (e.target.id === 'detail-modal') closeDetail(); });
    $('#detail-toggle').addEventListener('click', () => { if (detailHabitId) completeHabit(detailHabitId); });
    $('#detail-vip-note').addEventListener('click', (e) => {
        if (e.target.closest('[data-go-vip]')) { closeDetail(); showView('vip-view'); }
    });
    $('#detail-delete').addEventListener('click', () => {
        if (detailHabitId && confirm('Delete this habit and its history?')) {
            deleteHabit(detailHabitId);
            closeDetail();
            renderApp();
        }
    });
}

function renderDetail(id) {
    const store = getStore();
    const h = store.habits.find(x => x.id === id);
    if (!h) { closeDetail(); return; }

    const today = getTodayStr();
    const per = pointsPerCompletion(store);
    const completions = Object.keys(h.history || {}).length;
    const points = completions * per;
    const daysSince = Math.max(1, Math.round((new Date(today) - new Date(h.createdAt || today)) / 86400000) + 1);
    const consistency = Math.min(100, Math.round((completions / daysSince) * 100));
    const doneToday = Boolean(h.history && h.history[today]);
    const vip = isVip(store);

    $('#detail-icon').innerHTML = safeIcon(h.icon);
    $('#detail-icon').className = `detail-icon ${h.color || 'pink'}`;
    $('#detail-title').textContent = h.title;
    $('#detail-meta').textContent = `${h.type === 'leave' ? 'Avoid' : 'Build'} · ${h.frequency === 'weekly' ? 'Weekly' : 'Daily'}${h.reminderTime ? ' · ⏰ ' + h.reminderTime : ''}`;
    $('#detail-desc').textContent = h.desc || 'Building consistent routines...';

    $('#detail-stats').innerHTML = `
        <div class="dstat"><div class="dnum">${h.streak || 0}🔥</div><div class="dlbl">STREAK</div></div>
        <div class="dstat"><div class="dnum">${h.maxStreak || 0}</div><div class="dlbl">BEST</div></div>
        <div class="dstat"><div class="dnum">${consistency}%</div><div class="dlbl">CONSISTENCY</div></div>
        <div class="dstat"><div class="dnum">${points}</div><div class="dlbl">POINTS</div></div>`;

    // goal / repeat-period progress
    if (h.goalDays) {
        const prog = Math.min(completions, h.goalDays);
        $('#detail-goal-wrap').hidden = false;
        $('#detail-goal-title').textContent = GOAL_TITLES[h.goalDays] || `${h.goalDays}-Day Goal`;
        $('#detail-goal-count').textContent = `${prog}/${h.goalDays} days`;
        $('#detail-goal-fill').style.width = `${Math.round((prog / h.goalDays) * 100)}%`;
    } else {
        $('#detail-goal-wrap').hidden = true;
    }

    // activity chart — free: 14 days, VIP: 30 days
    const days = vip ? 30 : 14;
    const todayDate = new Date();
    let bars = '';
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(todayDate); d.setDate(todayDate.getDate() - i);
        const on = h.history && h.history[localDateStr(d)];
        bars += `<div class="chart-bar ${on ? 'on' : ''}"></div>`;
    }
    $('#detail-chart').innerHTML = bars;
    $('#detail-vip-note').innerHTML = vip
        ? `✨ <b>Insight:</b> ${consistency >= 70 ? 'Excellent consistency — keep the momentum!' : consistency >= 40 ? 'Solid progress. Aim for a 7-day streak next.' : 'Build momentum — small daily wins compound fast.'}`
        : `🔒 <span data-go-vip>Unlock 30-day analytics & deeper insights with VIP →</span>`;

    // this-week strip for this habit
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    let week = '';
    for (let i = 6; i >= 0; i--) {
        const d = new Date(todayDate); d.setDate(todayDate.getDate() - i);
        const on = h.history && h.history[localDateStr(d)];
        week += `<div class="calendar-day"><span class="day-label">${labels[d.getDay()]}</span><div class="day-indicator ${on ? 'aced' : ''} ${i === 0 ? 'active' : ''}">${on ? '✓' : d.getDate()}</div></div>`;
    }
    $('#detail-week').innerHTML = week;

    $('#detail-toggle').textContent = doneToday ? '✓ Done today (tap to undo)' : 'Mark Done Today';
    $('#detail-toggle').classList.toggle('btn-secondary', doneToday);
    $('#detail-toggle').classList.toggle('btn-primary', !doneToday);
}

/* ----------------------------------------------------------------- VIP */
function bindVip() {
    $$('.plan-card').forEach(card => {
        const go = () => openCheckout(card.dataset.plan);
        card.addEventListener('click', go);
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });

    $('#claim-weekly-btn').addEventListener('click', () => {
        const r = claimWeeklyVipBonus();
        $('#vip-status').textContent = r.claimed ? `⭐ Claimed ${r.points} bonus points!` : `⏳ ${r.reason}`;
        updatePointsAndLevel();
        renderApp();
    });

    $('#restore-purchase-btn').addEventListener('click', () => {
        const store = getStore();
        $('#vip-status').textContent = isVip(store)
            ? `✓ Restored: ${store.subscription.billingCycle || 'VIP'} plan is active.`
            : 'No VIP purchase found on this device.';
    });

    $('#theme-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-theme]');
        if (!btn) return;
        const theme = THEMES.find(t => t.id === btn.dataset.theme);
        if (theme.tier === 'vip' && !isVip()) {
            $('#vip-status').textContent = '🔒 That is a VIP theme. Choose a plan to unlock it.';
            return;
        }
        updateSettings({ theme: theme.id });
        renderApp();
        renderVip();
    });

    $('#avatar-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-avatar]');
        if (!btn) return;
        const comp = getCompanion(btn.dataset.avatar);
        if (comp.tier === 'vip' && !isVip()) {
            $('#vip-status').textContent = '🔒 That companion is VIP. Choose a plan to unlock it.';
            return;
        }
        updateUser({ avatar: comp.id, logoMode: comp.id });
        renderApp();
        renderVip();
    });
}

/* ----------------------------------------------------------------- checkout */
let checkoutPlan = null;
function openCheckout(plan) {
    checkoutPlan = plan;
    const price = plan === 'yearly' ? `$${PLAN_LIMITS.yearlyPrice} / year` : `$${PLAN_LIMITS.monthlyPrice} / month`;
    $('#checkout-summary').innerHTML = `<strong>Menti VIP — ${esc(plan)}</strong><span>${price}</span>`;
    $('#checkout-note').textContent = '🔒 Demo checkout — no real charge is made.';
    $('#checkout-note').style.color = '';
    $('#checkout-modal').classList.add('active');
}
function closeCheckout() { $('#checkout-modal').classList.remove('active'); }
function bindCheckout() {
    $('#checkout-cancel').addEventListener('click', closeCheckout);
    $('#checkout-modal').addEventListener('click', (e) => { if (e.target.id === 'checkout-modal') closeCheckout(); });
    $('#cc-num').addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    });
    $('#cc-exp').addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
        e.target.value = v;
    });
    $('#cc-cvc').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

    $('#checkout-pay').addEventListener('click', () => {
        const num = $('#cc-num').value.replace(/\s/g, '');
        const exp = $('#cc-exp').value;
        const cvc = $('#cc-cvc').value;
        const nm = $('#cc-name').value.trim();
        if (num.length < 15 || !/^\d{2}\/\d{2}$/.test(exp) || cvc.length < 3 || !nm) {
            $('#checkout-note').textContent = 'Please enter valid card details to continue.';
            $('#checkout-note').style.color = 'var(--accent-dark)';
            return;
        }
        const btn = $('#checkout-pay');
        btn.disabled = true; btn.textContent = 'Processing…';
        setTimeout(() => {
            activateSubscription(checkoutPlan);
            updatePointsAndLevel();
            ['cc-num', 'cc-exp', 'cc-cvc', 'cc-name'].forEach(id => { $('#' + id).value = ''; });
            btn.disabled = false; btn.textContent = 'Pay & Activate';
            closeCheckout();
            renderApp();
            renderVip();
            $('#vip-status').textContent = `👑 Payment successful — VIP ${checkoutPlan} is now active!`;
            showCongrats();
        }, 900);
    });
}

/* ----------------------------------------------------------------- reminders */
function bindReminders() {
    $('#enable-notifications-btn').addEventListener('click', async () => {
        const ok = await notificationManager.requestPermission();
        updateSettings({ notificationsEnabled: ok });
        $('#notif-note').textContent = ok
            ? '✓ Notifications enabled — reminders, milestones & achievements are on.'
            : '✗ Permission denied. Enable notifications in your browser settings.';
        if (ok) { scheduleNotifications(); notificationManager.sendNotification('Menti', { body: '🔔 Notifications are on! We\'ll keep your garden growing.' }); }
        renderReminders();
    });
}

/* ----------------------------------------------------------------- profile */
function applyPromo(code, noteSel) {
    const r = redeemPromoCode(code);
    const note = $(noteSel);
    if (note) note.textContent = r.ok ? r.message : `✗ ${r.message}`;
    if (r.ok) { updatePointsAndLevel(); renderApp(); renderVip(); }
    return r.ok;
}

function bindProfile() {
    $('#redeem-promo-btn').addEventListener('click', () => {
        const code = $('#promo-code').value;
        if (applyPromo(code, '#promo-note')) $('#promo-code').value = '';
    });

    $('#save-profile-btn').addEventListener('click', async () => {
        const name = sanitizeInput($('#profile-name').value, 50);
        const email = sanitizeInput($('#profile-email').value, 100);
        const password = $('#profile-password').value;

        // Secret: typing the promo code as your name unlocks a VIP day-pass.
        if (name && applyPromo(name, '#security-note')) { $('#profile-name').value = getStore().user.name || ''; return; }

        if (!name) { $('#security-note').textContent = 'Please enter your name.'; return; }

        if (password) {
            const r = await registerAccount({ name, email, password });
            $('#security-note').textContent = r.ok ? '✓ Saved securely with encrypted password.' : r.message;
            if (!r.ok) return;
        } else if (email) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('#security-note').textContent = 'Invalid email format.'; return; }
            updateUser({ name, email });
            $('#security-note').textContent = '✓ Profile saved.';
        } else {
            updateUser({ name });
            $('#security-note').textContent = '✓ Profile saved.';
        }
        $('#profile-password').value = '';
        renderApp();
    });

    $('#reset-logo-btn').addEventListener('click', () => {
        updateUser({ photo: '' });
        renderProfile();
    });

    $('#logout-btn').addEventListener('click', async () => {
        if (!confirm('Log out of Menti? Your saved habits stay safe on this device.')) return;
        try { await signOut(); } catch (e) { /* cloud sign-out best-effort */ }
        cloudUser = null;
        logout();
        renderApp();
    });
}

/* ----------------------------------------------------------------- FOCUS TIMER (VIP) */
let focusHabitId = null, focusTotal = 1500, focusLeft = 1500, focusTick = null, focusRunning = false;

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function renderFocus() {
    $('#focus-time').textContent = fmtTime(focusLeft);
    const pct = focusTotal ? (1 - focusLeft / focusTotal) * 360 : 0;
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ff4d6d';
    $('#focus-ring').style.background = `conic-gradient(${accent} ${pct}deg, var(--nav-border) ${pct}deg)`;
}

function stopFocusTick() { if (focusTick) { clearInterval(focusTick); focusTick = null; } }
function closeFocus() { stopFocusTick(); focusRunning = false; $('#focus-overlay').classList.remove('active'); }

function openFocus(id) {
    const h = getStore().habits.find(x => x.id === id);
    if (!h) return;
    focusHabitId = id;
    stopFocusTick();
    focusRunning = false;
    $('#focus-start').textContent = 'Start';
    $('#focus-habit').textContent = h.title;
    const sel = $('#focus-durations .sel');
    focusTotal = focusLeft = (sel ? +sel.dataset.min : 25) * 60;
    renderFocus();
    $('#focus-overlay').classList.add('active');
}

function startFocus() {
    if (focusRunning) { stopFocusTick(); focusRunning = false; $('#focus-start').textContent = 'Resume'; return; }
    focusRunning = true; $('#focus-start').textContent = 'Pause';
    focusTick = setInterval(() => {
        focusLeft--;
        if (focusLeft <= 0) {
            stopFocusTick(); focusRunning = false; renderFocus();
            const id = focusHabitId;
            closeFocus();
            const h = getStore().habits.find(x => x.id === id);
            if (h && !(h.history && h.history[getTodayStr()])) completeHabit(id);
            else fireConfetti();
            return;
        }
        renderFocus();
    }, 1000);
}

function bindFocus() {
    $('#detail-focus-btn').addEventListener('click', () => {
        if (!isVip()) {
            closeDetail();
            showView('vip-view');
            $('#vip-status').textContent = '⏱️ Focus Timer is a VIP feature — subscribe or redeem a code to unlock it.';
            return;
        }
        if (detailHabitId) openFocus(detailHabitId);
    });
    $('#focus-durations').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-min]');
        if (!b || focusRunning) return;
        $$('#focus-durations button').forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        focusTotal = focusLeft = (+b.dataset.min) * 60;
        renderFocus();
    });
    $('#focus-start').addEventListener('click', startFocus);
    $('#focus-close').addEventListener('click', closeFocus);
    $('#focus-overlay').addEventListener('click', (e) => { if (e.target.id === 'focus-overlay') closeFocus(); });
}

/* ----------------------------------------------------------------- congrats */
function bindCongrats() {
    $('#close-congrats-btn').addEventListener('click', () => $('#congratulation-overlay').classList.remove('active'));
}
function showCongrats() {
    $('#congratulation-overlay').classList.add('active');
    fireConfetti();
}

/* ----------------------------------------------------------------- RENDER */
function renderApp() {
    const store = getStore();
    const stats = updatePointsAndLevel();

    document.body.dataset.theme = store.settings.theme || 'garden';

    if (store.user.signedOut) { showLogin(); return; }
    if (!store.user.setupComplete) { showChrome(false); return; }
    showChrome(true);

    // Ensure a main view is visible on boot/reload (default to dashboard).
    if (!document.querySelector('#main-content .view.active')) {
        showView('dashboard-view');
    }

    // header
    $('#hello-line').textContent = store.user.name ? `Hi, ${store.user.name}` : 'Menti';
    $('#points-display').innerHTML =
        `🌿 ${stats.points.toLocaleString()} pts <span class="lvl">${esc(stats.level)}</span>${isVip(store) ? '<b class="crown">👑</b>' : ''}`;

    // companion
    const comp = getCompanion(store.user.avatar);
    $('#companion-avatar').innerHTML = companionArt(comp.id);
    $('#companion-name').textContent = comp.name;
    $('#companion-advice').textContent = companionAdvice(store, comp);
    renderCompanionPicker(store);

    // weekly ribbon
    $('#calendar-header').innerHTML = createCalendarHeader(store.habits);

    // habits
    const today = getTodayStr();
    const daily = store.habits.filter(h => h.frequency !== 'weekly');
    const weekly = store.habits.filter(h => h.frequency === 'weekly');

    $('#daily-grid').innerHTML = daily.length
        ? daily.map(h => createHabitCard(h, today)).join('')
        : `<p class="empty-hint">No daily habits yet — plant your first intention below. 🌱</p>`;

    $('#weekly-grid').innerHTML = weekly.length
        ? weekly.map(h => createHabitCard(h, today)).join('')
        : `<p class="empty-hint">No weekly habits yet.</p>`;

    // focus
    const dailyDone = daily.filter(h => h.history[today]).length;
    $('#focus-count').textContent = `🎯 ${dailyDone} / ${daily.length} Done`;
    const nextHabit = daily.find(h => !h.history[today]);
    const quickBtn = $('#quick-ace-btn');
    if (nextHabit) {
        quickBtn.disabled = false;
        quickBtn.textContent = `QUICK ACE: ${nextHabit.title}`;
        $('#focus-text').textContent = 'Select a habit below to mark it as completed.';
    } else if (daily.length) {
        quickBtn.disabled = true;
        quickBtn.textContent = 'ALL DONE 🎉';
        $('#focus-text').textContent = 'Every daily intention complete. Beautiful work!';
    } else {
        quickBtn.disabled = true;
        quickBtn.textContent = 'QUICK ACE';
        $('#focus-text').textContent = 'Plant a habit to begin your streak.';
    }

    // track-your-progress ring
    renderProgress(store);

    // vip nav dot
    $$('.nav-btn').forEach(b => { if (b.dataset.target === 'vip-view') b.classList.toggle('has-dot', !isVip(store)); });

    // sync to cloud (debounced) when signed in
    scheduleCloudPush();
}

function renderProgress(store) {
    const ring = $('#progress-ring');
    if (!ring) return;
    const todayDate = new Date();
    const dailyHabits = store.habits.filter(h => h.frequency !== 'weekly');
    let done = 0;
    let possible = dailyHabits.length * 7;
    for (let i = 0; i < 7; i++) {
        const d = new Date(todayDate); d.setDate(todayDate.getDate() - i);
        const ds = localDateStr(d);
        dailyHabits.forEach(h => { if (h.history && h.history[ds]) done++; });
    }
    const pct = possible ? Math.round((done / possible) * 100) : 0;
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ff4d6d';
    ring.style.background = `conic-gradient(${accent} ${pct * 3.6}deg, var(--nav-border) ${pct * 3.6}deg)`;
    $('#progress-pct').textContent = `${pct}%`;
    const bestStreak = store.habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
    $('#progress-info').innerHTML = `
        <strong>${done} / ${possible || 0} check-ins</strong>
        <small>this week${bestStreak ? ` · 🔥 ${bestStreak}-day best streak` : ''}</small>
        <small>${pct >= 80 ? 'Outstanding consistency! 🌟' : pct >= 50 ? 'Great momentum — keep going! 💪' : 'Every check-in counts. You\'ve got this! ✨'}</small>`;
}

function renderCompanionPicker(store) {
    const vip = isVip(store);
    const want = store.user.gender || 'neutral';
    const ordered = [...AVATARS].sort((a, b) => genderRank(a.id, want) - genderRank(b.id, want));
    $('#companion-picker').innerHTML = ordered.map(a => {
        const locked = a.tier === 'vip' && !vip;
        const selected = store.user.avatar === a.id;
        return `<button type="button" class="companion-chip ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}" data-avatar="${a.id}">
            <span class="face">${companionArt(a.id)}</span>
            ${locked ? '<span class="chip-lock">🔒</span>' : ''}
            <span class="nm">${esc(a.name)}</span>
        </button>`;
    }).join('');
}

function companionAdvice(store, comp) {
    const lines = comp.lines || ['Let\'s grow your habits today!'];
    if (!store.habits.length) return lines[0];
    const today = getTodayStr();
    const done = store.habits.filter(h => h.history[today]).length;
    if (done === store.habits.length) return `${comp.face} Every intention complete today. ${lines[1] || lines[0]}`;
    const best = [...store.habits].sort((a, b) => (b.streak || 0) - (a.streak || 0))[0];
    if (best && best.streak >= 7) return `🔥 ${best.title} is at ${best.streak} days! ${lines[2] || lines[0]}`;
    // rotate by day for variety, stable within a day
    const idx = new Date().getDate() % lines.length;
    return lines[idx];
}

let calRef = new Date();
function bindCalendar() {
    $('#cal-prev').addEventListener('click', () => { calRef.setMonth(calRef.getMonth() - 1); renderCalendar(); });
    $('#cal-next').addEventListener('click', () => { calRef.setMonth(calRef.getMonth() + 1); renderCalendar(); });
}
function renderCalendar() {
    if (!$('#cal-grid')) return;
    const store = getStore();
    const y = calRef.getFullYear(), m = calRef.getMonth();
    $('#cal-month').textContent = calRef.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const startDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const totalHabits = Math.max(1, store.habits.length);
    const todayStr = getTodayStr();

    let cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<span class="cal-dow">${d}</span>`).join('');
    for (let i = 0; i < startDay; i++) cells += `<span class="cal-cell empty"></span>`;
    for (let d = 1; d <= daysInMonth; d++) {
        const ds = localDateStr(new Date(y, m, d));
        let done = 0;
        store.habits.forEach(h => { if (h.history && h.history[ds]) done++; });
        const ratio = done / totalHabits;
        const lvl = done === 0 ? 0 : ratio >= 1 ? 4 : ratio >= 0.66 ? 3 : ratio >= 0.33 ? 2 : 1;
        cells += `<span class="cal-cell lvl-${lvl} ${ds === todayStr ? 'today' : ''}" title="${ds}: ${done} completed">${d}</span>`;
    }
    $('#cal-grid').innerHTML = cells;
}

function renderStats() {
    const store = getStore();
    const stats = updatePointsAndLevel();
    const totalAced = store.habits.reduce((s, h) => s + (h.totalAced || 0), 0);
    const bestStreak = store.habits.reduce((m, h) => Math.max(m, h.maxStreak || 0), 0);

    $('#stat-tiles').innerHTML = `
        <div class="stat-tile"><div class="num">${stats.points.toLocaleString()}</div><div class="lbl">TOTAL POINTS</div></div>
        <div class="stat-tile"><div class="num">${esc(stats.level)}</div><div class="lbl">CURRENT LEVEL</div></div>
        <div class="stat-tile"><div class="num">${store.habits.length}</div><div class="lbl">ACTIVE HABITS</div></div>
        <div class="stat-tile"><div class="num">${bestStreak}🔥</div><div class="lbl">BEST STREAK</div></div>`;

    const badges = [...(isVip(store) ? [{ id: 'vip-crown', name: 'VIP Crown', points: 0, icon: '👑' }] : []), ...BADGES];
    $('#badge-grid').innerHTML = badges.map(b => {
        const earned = stats.earnedBadges.includes(b.id);
        return `<div class="badge-card ${earned ? 'earned' : ''}">
            <span>${b.icon}</span><strong>${esc(b.name)}</strong><small>${b.points.toLocaleString()} pts</small>
        </div>`;
    }).join('');

    renderCalendar();

    $('#stats-table tbody').innerHTML = store.habits.length
        ? store.habits.map(h => `<tr>
            <td>${safeIcon(h.icon)} ${esc(h.title)}</td>
            <td>${h.type === 'leave' ? 'Leave' : 'Build'}</td>
            <td>${h.streak}</td><td>${h.maxStreak}</td><td>${h.totalAced}</td>
        </tr>`).join('')
        : `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary)">No habits yet</td></tr>`;
}

function renderVip() {
    const store = getStore();
    const vip = isVip(store);
    const remainMs = dayPassRemaining(store);
    $('#vip-status').textContent = vip
        ? (remainMs > 0
            ? `👑 VIP day-pass active — ${Math.ceil(remainMs / 3600000)}h left. All premium features unlocked!`
            : `👑 VIP ${store.subscription.billingCycle || 'plan'} active. All premium features unlocked!`)
        : '🎯 Upgrade — or redeem a code in Profile — to unlock everything below.';

    if ($('#vip-features')) {
        $('#vip-features').innerHTML = Object.values(VIP_FEATURES).map(f => `
            <div class="vip-feature ${vip ? 'on' : ''}">
                <span class="vf-icon">${f.icon}</span>
                <span class="vf-name">${esc(f.name)}</span>
                <span class="vf-check">${vip ? '✓' : '🔒'}</span>
            </div>`).join('');
    }

    $('#theme-grid').innerHTML = THEMES.map(t => {
        const locked = t.tier === 'vip' && !vip;
        return `<button type="button" class="theme-card ${store.settings.theme === t.id ? 'selected' : ''}" data-theme="${t.id}" style="--theme-accent:${t.accent}">
            <span class="sw"></span>
            <span class="ic">${locked ? '🔒' : '🎨'}</span>
            <strong>${esc(t.name)}</strong>
            <small>${esc(t.description)}</small>
        </button>`;
    }).join('');

    $('#avatar-grid').innerHTML = AVATARS.map(a => {
        const locked = a.tier === 'vip' && !vip;
        return `<button type="button" class="avatar-card ${store.user.avatar === a.id ? 'selected' : ''}" data-avatar="${a.id}">
            <span class="av-art">${companionArt(a.id)}</span>
            ${locked ? '<span class="av-lock">🔒</span>' : ''}
            <strong>${esc(a.name)}</strong>
            <small>${esc(a.tagline || '')}</small>
        </button>`;
    }).join('');

    // VIP-only action buttons (insert once)
    if (vip && !$('#streak-insurance-btn')) {
        $('#vip-actions').insertAdjacentHTML('afterbegin',
            `<button type="button" id="streak-insurance-btn" class="btn btn-secondary">🛡️ Use Streak Insurance</button>`);
        $('#streak-insurance-btn').addEventListener('click', () => {
            const r = useStreakInsurance();
            $('#vip-status').textContent = r.ok ? `🛡️ ${r.message}` : r.message;
            renderApp();
        });
    }
}

function renderReminders() {
    const store = getStore();
    $('#notif-note').textContent = store.settings.notificationsEnabled ? '✓ Notifications are currently ON.' : '';
    const timed = store.habits.filter(h => h.reminderTime);
    $('#reminders-list').innerHTML = timed.length
        ? timed.map(h => `<div class="habit-card ${esc(h.color)}">
            <div class="habit-check">⏰</div>
            <div class="habit-main">
                <div class="habit-title-row"><span class="habit-emoji">${safeIcon(h.icon)}</span><span class="habit-name">${esc(h.title)}</span></div>
                <div class="habit-sub">Reminder 1 hour before ${esc(h.reminderTime)}</div>
            </div>
            <span class="streak-pill">${esc(h.reminderTime)}</span>
        </div>`).join('')
        : `<p class="empty-hint">No timed reminders yet. Add a reminder time when creating a habit.</p>`;
}

function renderProfile() {
    const store = getStore();
    $('#profile-avatar').innerHTML = userPhotoHtml(store) + '<span class="avatar-edit">✎</span>';
    $('#profile-name').value = store.user.name || '';
    $('#profile-email').value = store.user.email || '';
}

/* ----------------------------------------------------------------- profile image picker */
function bindAvatarPicker() {
    $('#profile-avatar').addEventListener('click', openAvatarPicker);
    $('#avatar-picker-close').addEventListener('click', closeAvatarPicker);
    $('#avatar-picker').addEventListener('click', (e) => { if (e.target.id === 'avatar-picker') closeAvatarPicker(); });
    $$('#avatar-picker .ptab').forEach(b => b.addEventListener('click', () => switchPtab(b.dataset.tab)));
    $('#ptab-avatars').addEventListener('click', pickPhoto);
    $('#ptab-emoji').addEventListener('click', pickPhoto);
}
function openAvatarPicker() {
    const cur = getStore().user.photo;
    $('#ptab-avatars').innerHTML = AVATARS.map(a => `<button type="button" class="pick-av ${cur === a.id ? 'selected' : ''}" data-photo="${a.id}">${companionArt(a.id)}</button>`).join('');
    $('#ptab-emoji').innerHTML = PHOTO_EMOJIS.map(e => `<button type="button" class="pick-emoji" data-photo="${e}">${e}</button>`).join('');
    switchPtab('avatars');
    $('#avatar-picker').classList.add('active');
}
function closeAvatarPicker() { $('#avatar-picker').classList.remove('active'); }
function switchPtab(t) {
    $$('#avatar-picker .ptab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    ['avatars', 'emoji'].forEach(p => { const el = $('#ptab-' + p); if (el) el.hidden = p !== t; });
}
function pickPhoto(e) { const b = e.target.closest('[data-photo]'); if (b) setPhoto(b.dataset.photo); }
function setPhoto(v) { updateUser({ photo: v }); renderProfile(); closeAvatarPicker(); }

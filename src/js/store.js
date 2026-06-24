const STORAGE_KEY = 'menti_data_v2';
const LEGACY_STORAGE_KEY = 'menti_data';

const DEFAULT_STORE = {
    user: {
        name: '',
        email: '',
        gender: '',
        avatar: 'buddy',
        logoMode: 'buddy',
        photo: '',
        setupComplete: false,
        signedOut: false
    },
    account: {
        passwordHash: '',
        passwordUpdatedAt: '',
        credentialsByEmail: {}
    },
    subscription: {
        active: false,
        plan: 'free',
        billingCycle: null,
        paymentMethodSaved: false,
        startedAt: '',
        trialEndsAt: '',
        dayPassEndsAt: '',
        weeklyBonusClaimedAt: ''
    },
    settings: {
        theme: 'garden',
        notificationsEnabled: false
    },
    habits: [],
    points: 0,
    level: 'Seedling',
    earnedBadges: []
};

export const PLAN_LIMITS = {
    freeHabitLimit: 4,
    vipWeeklyPoints: 70,
    monthlyPrice: 4.99,
    yearlyPrice: 39.99,
    yearlyFreeMonths: 1
};

// Every feature listed here is actually implemented in the app.
export const VIP_FEATURES = {
    unlimitedHabits: { name: 'Unlimited Habits', icon: '♾️' },
    doublePoints: { name: 'Double Points (2× every check-in)', icon: '⚡' },
    advancedAnalytics: { name: '30-Day Analytics & Insights', icon: '📊' },
    premiumThemes: { name: 'Premium Energetic Themes', icon: '🎨' },
    exclusiveAvatars: { name: 'Exclusive Companions', icon: '🧑‍🚀' },
    habitTemplates: { name: 'Habit Templates Library', icon: '📚' },
    streakInsurance: { name: 'Streak Insurance (1×/month)', icon: '🛡️' },
    focusTimer: { name: 'Focus Timer (Pomodoro)', icon: '⏱️' },
    weeklyBonus: { name: 'Weekly Bonus Points', icon: '⭐' }
};

// Secret promo code → grants a 24-hour VIP day-pass.
export const PROMO_CODE = 'vipmenti';

export const HABIT_TEMPLATES = [
    { name: 'Morning Routine', habits: ['Meditation', 'Exercise', 'Healthy Breakfast'], desc: 'Build a strong morning foundation' },
    { name: 'Wellness Pack', habits: ['Drink Water', 'Exercise', 'Sleep 8h'], desc: 'Complete health habits' },
    { name: 'Productivity Pack', habits: ['Deep Work', 'Learn', 'Plan Tomorrow'], desc: 'Professional growth habits' },
    { name: 'Mindfulness', habits: ['Meditation', 'Journal', 'Gratitude'], desc: 'Mental health & awareness' },
    { name: 'Family Time', habits: ['Family Meal', 'Phone Call', 'Play/Laugh'], desc: 'Connection-focused habits' }
];

export const THEMES = [
    { id: 'energy', name: 'Energy', tier: 'free', accent: '#ff4d6d', description: 'Vibrant coral & pink' },
    { id: 'garden', name: 'Garden', tier: 'free', accent: '#f76b8a', description: 'Warm nature & growth' },
    { id: 'bloom', name: 'Bloom', tier: 'free', accent: '#ff6b9d', description: 'Soft pink & clean' },
    { id: 'aurora', name: 'Aurora', tier: 'vip', accent: '#7c3aed', description: 'Electric purple glow' },
    { id: 'sunset-glow', name: 'Sunset Glow', tier: 'vip', accent: '#fb6f3d', description: 'Fiery orange energy' },
    { id: 'ocean-breeze', name: 'Ocean Breeze', tier: 'vip', accent: '#0ea5e9', description: 'Cool focus blues' },
    { id: 'forest-sage', name: 'Forest Sage', tier: 'vip', accent: '#10b981', description: 'Fresh vivid greens' },
    { id: 'slate-pro', name: 'Slate Pro', tier: 'vip', accent: '#7aa2cf', description: 'Professional dark' },
    { id: 'midnight-elite', name: 'Midnight Elite', tier: 'vip', accent: '#8b5cf6', description: 'Premium dark mode' }
];

// Adult, professional companion characters. Each has a distinct "voice"
// used to generate advice in the dashboard speech bubble.
export const AVATARS = [
    {
        id: 'buddy', name: 'Buddy', tier: 'free', face: '🌱',
        tagline: 'Your friendly guide',
        lines: [
            'Every garden starts with a single drop. Let\'s water your first habit today! 🌿',
            'Small steps, steady growth. Pick one habit and begin.',
            'Consistency beats intensity. One day at a time, my friend.'
        ]
    },
    {
        id: 'wise', name: 'The Wise', tier: 'free', face: '🧘',
        tagline: 'Calm & grounded',
        lines: [
            'The wise tend their habits like a garden — patiently, daily.',
            'Discipline is remembering what you truly want. Begin now.',
            'A calm mind builds unstoppable routines. Breathe, then act.'
        ]
    },
    {
        id: 'elder', name: 'The Elder', tier: 'free', face: '🧓',
        tagline: 'Experienced mentor',
        lines: [
            'In all my years, the secret was simple: show up every day.',
            'Habits are the compound interest of self-improvement.',
            'You don\'t rise to your goals; you fall to your systems. Build good ones.'
        ]
    },
    {
        id: 'lady', name: 'The Strategist', tier: 'vip', face: '👩‍💼',
        tagline: 'Sharp & focused',
        lines: [
            'Prioritize ruthlessly. Which habit moves the needle today?',
            'Track it, measure it, improve it. Data drives discipline.',
            'A clear plan executed daily beats a perfect plan never started.'
        ]
    },
    {
        id: 'master', name: 'The Master', tier: 'vip', face: '🥋',
        tagline: 'Discipline & mastery',
        lines: [
            'Mastery is daily practice when no one is watching. Begin.',
            'The body achieves what the mind believes. Commit fully.',
            'Repetition is the mother of skill. Earn your streak.'
        ]
    },
    {
        id: 'zen', name: 'Zen Coach', tier: 'vip', face: '🧘‍♂️',
        tagline: 'Mindful & present',
        lines: [
            'Be present with each habit. Quality over speed.',
            'Let go of perfection. Progress is the only path.',
            'Today is the only day you can act. Make it count.'
        ]
    },
    {
        id: 'executive', name: 'The Executive', tier: 'vip', face: '👔',
        tagline: 'Strategic advisor',
        lines: [
            'Treat your goals like a business. Daily execution wins.',
            'Invest in your routines and the returns compound for life.',
            'Decide once, execute daily. Remove the friction.'
        ]
    },
    {
        id: 'coach', name: 'The Coach', tier: 'vip', face: '🧑‍🏫',
        tagline: 'Motivating mentor',
        lines: [
            'You\'ve got this. One rep, one day, one win at a time.',
            'Champions are built in the boring, consistent moments.',
            'Don\'t break the chain. Today\'s effort is tomorrow\'s strength.'
        ]
    }
];

export const getTodayStr = () => {
    const d = new Date();
    return new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
};

const hasCrypto = typeof crypto !== 'undefined' && crypto;

export const generateId = () => {
    if (hasCrypto && crypto.randomUUID) return crypto.randomUUID();
    if (hasCrypto && crypto.getRandomValues) {
        const a = new Uint8Array(8);
        crypto.getRandomValues(a);
        return Array.from(a).map(b => b.toString(16).padStart(2, '0')).join('') + Date.now().toString(36);
    }
    return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
};

const cloneDefault = () => JSON.parse(JSON.stringify(DEFAULT_STORE));

const HABIT_COLORS = ['pink', 'coral', 'blue', 'mint', 'peach', 'purple', 'lemon', 'sky', 'leave'];

const normalizeHabit = (habit) => ({
    id: habit.id || generateId(),
    title: habit.title || 'New Habit',
    desc: habit.desc || '',
    icon: habit.icon || '&#10024;',
    color: HABIT_COLORS.includes(habit.color) ? habit.color : (habit.type === 'leave' ? 'leave' : 'pink'),
    type: habit.type || 'build',
    frequency: habit.frequency === 'weekly' ? 'weekly' : 'daily',
    goalDays: Number.isFinite(+habit.goalDays) ? Math.max(0, Math.min(365, +habit.goalDays)) : 0,
    reminderTime: habit.reminderTime || '',
    streak: habit.streak || 0,
    maxStreak: habit.maxStreak || 0,
    totalAced: habit.totalAced || 0,
    history: habit.history || {},
    createdAt: habit.createdAt || getTodayStr()
});

const normalizeStore = (data) => {
    const store = { ...cloneDefault(), ...(data || {}) };
    store.user = { ...cloneDefault().user, ...(data?.user || {}) };
    store.account = { ...cloneDefault().account, ...(data?.account || {}) };
    store.account.credentialsByEmail = data?.account?.credentialsByEmail || {};
    store.subscription = { ...cloneDefault().subscription, ...(data?.subscription || {}) };
    store.settings = { ...cloneDefault().settings, ...(data?.settings || {}) };
    store.habits = Array.isArray(data?.habits) ? data.habits.map(normalizeHabit) : [];
    store.earnedBadges = Array.isArray(data?.earnedBadges) ? data.earnedBadges : [];
    return store;
};

// Safe storage wrapper: falls back to in-memory if localStorage is blocked
// (e.g. some mobile browsers in private mode), so the app never crashes.
let memoryStore = null;
const safeGet = (key) => {
    try { return localStorage.getItem(key); }
    catch (e) { return memoryStore; }
};
const safeSet = (key, value) => {
    try { localStorage.setItem(key, value); }
    catch (e) { memoryStore = value; }
};

export const getStore = () => {
    const data = safeGet(STORAGE_KEY) || safeGet(LEGACY_STORAGE_KEY);
    if (!data) return cloneDefault();
    try {
        return normalizeStore(JSON.parse(data));
    } catch (error) {
        console.warn('Menti store reset after invalid data', error);
        return cloneDefault();
    }
};

export const saveStore = (data) => {
    safeSet(STORAGE_KEY, JSON.stringify(normalizeStore(data)));
};

// Replace the whole local store (used when loading synced data from the cloud).
export const replaceStore = (data) => {
    const merged = normalizeStore(data);
    safeSet(STORAGE_KEY, JSON.stringify(merged));
    return merged;
};

export const isVip = (store = getStore()) => {
    const sub = store.subscription;
    if (!sub.active) return false;
    // Day-pass expires after 24h
    if (sub.dayPassEndsAt && Date.now() > new Date(sub.dayPassEndsAt).getTime()) return false;
    return true;
};

// Returns ms remaining on a day-pass (0 if none/expired).
export const dayPassRemaining = (store = getStore()) => {
    const ends = store.subscription.dayPassEndsAt;
    if (!ends) return 0;
    return Math.max(0, new Date(ends).getTime() - Date.now());
};

// Redeem the secret promo code for a 24-hour VIP day-pass.
export const redeemPromoCode = (code) => {
    if (String(code || '').trim().toLowerCase() !== PROMO_CODE) {
        return { ok: false, message: 'Invalid code.' };
    }
    const store = getStore();
    if (isVip(store) && !store.subscription.dayPassEndsAt) {
        return { ok: false, message: 'You already have full VIP — no day-pass needed.' };
    }
    const ends = new Date(Date.now() + 24 * 60 * 60 * 1000);
    store.subscription = {
        ...store.subscription,
        active: true,
        plan: 'vip',
        billingCycle: 'day-pass',
        dayPassEndsAt: ends.toISOString(),
        startedAt: store.subscription.startedAt || new Date().toISOString()
    };
    saveStore(store);
    return { ok: true, message: '🎉 VIP day-pass unlocked for 24 hours! Enjoy all premium features.' };
};

export const canAddHabit = (store = getStore()) => isVip(store) || store.habits.length < PLAN_LIMITS.freeHabitLimit;

export const updateUser = (updates) => {
    const store = getStore();
    store.user = { ...store.user, ...updates };
    saveStore(store);
};

export const updateSettings = (updates) => {
    const store = getStore();
    store.settings = { ...store.settings, ...updates };
    saveStore(store);
};

export const activateSubscription = (billingCycle) => {
    const store = getStore();
    const now = new Date();
    const trialEnds = new Date(now);
    if (billingCycle === 'yearly') trialEnds.setMonth(trialEnds.getMonth() + PLAN_LIMITS.yearlyFreeMonths);
    store.subscription = {
        ...store.subscription,
        active: true,
        plan: 'vip',
        billingCycle,
        paymentMethodSaved: true,
        startedAt: now.toISOString(),
        trialEndsAt: billingCycle === 'yearly' ? trialEnds.toISOString() : '',
        dayPassEndsAt: ''
    };
    saveStore(store);
};

export const claimWeeklyVipBonus = () => {
    const store = getStore();
    if (!isVip(store)) return { claimed: false, reason: 'VIP required' };
    const today = getTodayStr();
    const last = store.subscription.weeklyBonusClaimedAt;
    const daysSince = last ? Math.floor((new Date(today) - new Date(last)) / 86400000) : 999;
    if (daysSince < 7) return { claimed: false, reason: `${7 - daysSince} day(s) left` };
    store.subscription.weeklyBonusClaimedAt = today;
    store.points += PLAN_LIMITS.vipWeeklyPoints;
    saveStore(store);
    return { claimed: true, points: PLAN_LIMITS.vipWeeklyPoints };
};

const generateSalt = () => {
    if (hasCrypto && crypto.getRandomValues) {
        const arr = new Uint8Array(16);
        crypto.getRandomValues(arr);
        return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // fallback for environments without Web Crypto
    let s = '';
    for (let i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
};

// Non-crypto fallback hash (used only when crypto.subtle is unavailable,
// e.g. when the app is opened over plain http:// on a phone). Deterministic
// and salted, good enough to avoid storing the raw password.
const fallbackHashHex = (str) => {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const toHex = (n) => (n >>> 0).toString(16).padStart(8, '0');
    // repeat to produce a longer, sha-like hex string
    return (toHex(h1) + toHex(h2) + toHex(h1 ^ h2) + toHex(Math.imul(h1, 31) ^ h2)).slice(0, 64);
};

const hashPasswordWithSalt = async (password, salt) => {
    const input = `${salt}:menti:${password}`;
    if (hasCrypto && crypto.subtle) {
        try {
            const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
            return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {
            console.warn('crypto.subtle unavailable, using fallback hash', e);
        }
    }
    return fallbackHashHex(input);
};

export const validatePassword = (password) => {
    const pwd = String(password || '');
    const digitCount = (pwd.match(/\d/g) || []).length;
    if (pwd.length < 6) return 'Password must be at least 6 characters.';
    if (digitCount < 2) return 'Password must include at least 2 numbers.';
    return '';
};

const validateEmail = (email) => {
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(cleanEmail) ? cleanEmail : null;
};

export const registerAccount = async ({ name, email, password }) => {
    const cleanEmail = validateEmail(email);
    if (!cleanEmail) {
        return { ok: false, message: 'Enter a valid email address.' };
    }
    const passwordError = validatePassword(password);
    if (passwordError) return { ok: false, message: passwordError };

    const store = getStore();
    if (store.account.credentialsByEmail[cleanEmail]) {
        return { ok: false, message: 'This email already has an account — please Log In.' };
    }

    const salt = generateSalt();
    const hash = await hashPasswordWithSalt(password, salt);
    const nameClean = String(name || '').trim().slice(0, 50);

    store.user = { ...store.user, email: cleanEmail };
    if (nameClean) store.user.name = nameClean;
    store.account.credentialsByEmail[cleanEmail] = {
        passwordHash: hash,
        salt: salt,
        createdAt: new Date().toISOString(),
        lastAccessedAt: new Date().toISOString()
    };
    store.account.passwordHash = hash;
    store.account.salt = salt;
    store.account.passwordUpdatedAt = new Date().toISOString();
    saveStore(store);
    return { ok: true };
};

// Verify an email + password against the locally-stored account.
export const loginAccount = async ({ email, password }) => {
    const cleanEmail = validateEmail(email);
    if (!cleanEmail) return { ok: false, message: 'Enter a valid email address.' };
    const store = getStore();
    const cred = store.account.credentialsByEmail[cleanEmail];
    if (!cred) return { ok: false, message: 'No account found for this email — create one first.' };
    const hash = await hashPasswordWithSalt(password, cred.salt);
    if (hash !== cred.passwordHash) return { ok: false, message: 'Incorrect password. Please try again.' };
    cred.lastAccessedAt = new Date().toISOString();
    store.user = { ...store.user, email: cleanEmail, signedOut: false };
    saveStore(store);
    return { ok: true };
};

// Sign out of the current session and show the login screen again.
// Keeps saved habits + account credentials so the user can log back in.
export const logout = () => {
    const store = getStore();
    store.user = { ...store.user, email: '', signedOut: true };
    saveStore(store);
};

// Resume the app after the login screen (login success or "continue as guest").
export const resumeSession = () => {
    const store = getStore();
    store.user = { ...store.user, signedOut: false };
    saveStore(store);
};

export const addHabit = (habitParams) => {
    const store = getStore();
    if (!canAddHabit(store)) {
        return { error: `Free plan allows ${PLAN_LIMITS.freeHabitLimit} habits. Upgrade to VIP for unlimited habits.` };
    }
    const newHabit = normalizeHabit({
        ...habitParams,
        id: generateId(),
        history: {},
        createdAt: getTodayStr()
    });
    store.habits.push(newHabit);
    saveStore(store);
    return { habit: newHabit };
};

export const updateHabit = (id, updates) => {
    const store = getStore();
    const idx = store.habits.findIndex(h => h.id === id);
    if (idx !== -1) {
        store.habits[idx] = normalizeHabit({ ...store.habits[idx], ...updates });
        saveStore(store);
    }
};

const recalculateHabitStats = (habit) => {
    habit.totalAced = Object.keys(habit.history).length;
    let currentStreak = 0;
    const d = new Date();
    while (true) {
        const dStr = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        if (habit.history[dStr]) {
            currentStreak++;
            d.setDate(d.getDate() - 1);
        } else if (currentStreak === 0 && dStr === getTodayStr()) {
            d.setDate(d.getDate() - 1);
        } else {
            break;
        }
    }
    habit.streak = currentStreak;
    habit.maxStreak = Math.max(habit.maxStreak || 0, currentStreak);
};

export const toggleAce = (id, dateStr) => {
    const store = getStore();
    const idx = store.habits.findIndex(h => h.id === id);
    if (idx === -1) return false;
    const habit = store.habits[idx];
    const isAced = Boolean(habit.history[dateStr]);
    if (isAced) {
        delete habit.history[dateStr];
    } else {
        habit.history[dateStr] = true;
    }
    recalculateHabitStats(habit);
    saveStore(store);
    return !isAced;
};

export const deleteHabit = (id) => {
    const store = getStore();
    store.habits = store.habits.filter(h => h.id !== id);
    saveStore(store);
};

export const useStreakInsurance = () => {
    const store = getStore();
    if (!isVip(store)) return { ok: false, message: 'VIP required for streak insurance' };

    const today = getTodayStr();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = new Date(yesterday.getTime() - (yesterday.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    const lastInsuranceUse = store.subscription.lastInsuranceUseAt;
    const daysSince = lastInsuranceUse ? Math.floor((new Date(today) - new Date(lastInsuranceUse)) / 86400000) : 999;

    if (daysSince < 30) {
        return { ok: false, message: `Insurance resets in ${30 - daysSince} days. Use monthly.` };
    }

    let insured = 0;
    store.habits.forEach(h => {
        if (h.streak > 0 && !h.history[today] && !h.history[yesterdayStr]) {
            h.history[yesterdayStr] = true;
            recalculateHabitStats(h);
            insured++;
        }
    });

    if (insured > 0) {
        store.subscription.lastInsuranceUseAt = today;
        saveStore(store);
        return { ok: true, message: `Protected ${insured} habit${insured > 1 ? 's' : ''} from streak break!` };
    }
    return { ok: false, message: 'No active streaks to protect today.' };
};

export const exportHabitsData = () => {
    const store = getStore();
    const exportData = {
        exported: new Date().toISOString(),
        user: store.user,
        stats: { habits: store.habits.length, points: store.points, level: store.level },
        habits: store.habits
    };
    return JSON.stringify(exportData, null, 2);
};

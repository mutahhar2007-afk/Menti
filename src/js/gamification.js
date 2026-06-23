import { getStore, saveStore, getTodayStr, isVip, PLAN_LIMITS } from './store.js';

// Flat, reversible scoring: each completion is worth a fixed number of points.
// VIP members earn double. Because points are recomputed from current history
// on every change, UN-completing a habit automatically removes its points.
export const POINTS_PER_COMPLETION = 10;
export const VIP_POINTS_PER_COMPLETION = 20;

export const pointsPerCompletion = (store = getStore()) =>
    isVip(store) ? VIP_POINTS_PER_COMPLETION : POINTS_PER_COMPLETION;

export const BADGES = [
    { id: 'first-step', name: 'First Step', points: 100, icon: '&#127793;' },
    { id: 'steady-spark', name: 'Steady Spark', points: 1000, icon: '&#10024;' },
    { id: 'week-winner', name: 'Week Winner', points: 3000, icon: '&#128293;' },
    { id: 'habit-hero', name: 'Habit Hero', points: 7000, icon: '&#128170;' },
    { id: 'garden-keeper', name: 'Garden Keeper', points: 12000, icon: '&#129716;' },
    { id: 'focus-master', name: 'Focus Master', points: 20000, icon: '&#127919;' },
    { id: 'trail-blazer', name: 'Trail Blazer', points: 30000, icon: '&#128171;' },
    { id: 'legend', name: 'Menti Legend', points: 45000, icon: '&#127942;' },
    { id: 'cosmic-mentor', name: 'Cosmic Mentor', points: 60000, icon: '&#127775;' }
];

const getLevelName = (points) => {
    if (points < 200) return 'Seedling';
    if (points < 600) return 'Sprout';
    if (points < 1500) return 'Builder';
    if (points < 3500) return 'Gardener';
    if (points < 7000) return 'Mentor';
    if (points < 15000) return 'Champion';
    return 'Cosmic Mentor';
};

export const updatePointsAndLevel = () => {
    const store = getStore();
    const today = getTodayStr();
    const per = pointsPerCompletion(store);

    // Total completions across all habits → reversible points.
    let completions = 0;
    let is30DayHit = false;
    store.habits.forEach(h => {
        completions += Object.keys(h.history || {}).length;
        if ((h.streak === 30) && h.history?.[today]) is30DayHit = true;
    });

    let totalPoints = completions * per;
    // Small VIP welcome bonus + claimed weekly bonus (kept modest).
    if (isVip(store)) {
        totalPoints += 50;
        if (store.subscription.weeklyBonusClaimedAt) totalPoints += PLAN_LIMITS.vipWeeklyPoints;
    }

    store.points = totalPoints;                       // NOT clamped → can go down
    store.level = getLevelName(store.points);
    store.earnedBadges = BADGES.filter(b => store.points >= b.points).map(b => b.id);
    if (isVip(store)) store.earnedBadges.push('vip-crown');

    saveStore(store);

    return {
        points: store.points,
        level: store.level,
        earnedBadges: store.earnedBadges,
        nextBadge: BADGES.find(b => store.points < b.points),
        pointsPer: per,
        is30DayHit
    };
};

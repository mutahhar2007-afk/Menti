/* ==========================================================================
   MENTI — coach.js (filename kept as ai.js for import stability)
   Built-in smart Coach. Fully local — no external service, no API key.
   Generates contextual, persona-flavoured motivation from the user's data.
   ========================================================================== */

const todayStr = () => new Date().toISOString().split('T')[0];

/** A fresh, contextual coaching line in the companion's voice. */
export function coachLine(store, companion) {
    const habits = store.habits || [];
    const t = todayStr();
    const done = habits.filter(h => h.history && h.history[t]).length;
    const total = habits.length;
    const best = habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
    const hour = new Date().getHours();
    const name = (store.user && store.user.name) ? store.user.name : 'there';
    const pool = [];

    if (!total) {
        pool.push(`Let's plant your first habit, ${name}. Every strong routine starts with one small step.`);
    } else if (done === 0) {
        pool.push(`Fresh start, ${name}. Complete just one habit now and the momentum carries you.`);
        pool.push(`The hardest rep is the first. Pick the easiest habit and check it off.`);
    } else if (done < total) {
        pool.push(`${done} of ${total} done — you're rolling. One more turns a good day into a great one.`);
        pool.push(`Nice momentum, ${name}. Keep the streak alive with your next habit.`);
    } else {
        pool.push(`All ${total} done today, ${name}! This is exactly what consistency looks like. 🌟`);
        pool.push(`Perfect day complete. Rest well — you earned it.`);
    }

    if (best >= 30) pool.push(`A ${best}-day streak is elite. Guard that chain like treasure.`);
    else if (best >= 7) pool.push(`Your best streak is ${best} days. Don't break the chain today.`);

    if (hour < 11) pool.push(`Mornings set the tone — a small win now compounds all day.`);
    else if (hour >= 20) pool.push(`Before the day closes, secure one more habit. Finish strong.`);

    if (companion && Array.isArray(companion.lines)) pool.push(...companion.lines);

    return pool[Math.floor(Math.random() * pool.length)];
}

/** Curated habit ideas (no external service). */
const IDEAS = [
    { title: 'Drink Water', desc: '8 glasses through the day', icon: '💧', frequency: 'daily' },
    { title: 'Morning Walk', desc: '20 minutes outdoors', icon: '🚶', frequency: 'daily' },
    { title: 'Read 10 Pages', desc: 'Grow your mind daily', icon: '📖', frequency: 'daily' },
    { title: 'Meditate', desc: '5 minutes of calm', icon: '🧘', frequency: 'daily' },
    { title: 'Sleep by 11pm', desc: 'Protect your rest', icon: '😴', frequency: 'daily' },
    { title: 'Stretch', desc: 'Loosen up for 5 minutes', icon: '🤸', frequency: 'daily' },
    { title: 'No Sugar', desc: 'Skip the sweets today', icon: '🚫', frequency: 'daily' },
    { title: 'Gratitude Note', desc: 'Write one good thing', icon: '✍️', frequency: 'daily' },
    { title: 'Workout', desc: '30 minutes of training', icon: '💪', frequency: 'daily' },
    { title: 'Weekly Review', desc: 'Plan the week ahead', icon: '🗓️', frequency: 'weekly' },
    { title: 'Call Family', desc: 'Stay connected', icon: '📞', frequency: 'weekly' },
    { title: 'Deep Work', desc: '90 minutes, no distractions', icon: '🎯', frequency: 'daily' }
];

let ideaIdx = Math.floor(Math.random() * IDEAS.length);
/** Returns the next curated idea (cycles so repeated taps feel fresh). */
export function suggestHabit() {
    ideaIdx = (ideaIdx + 1) % IDEAS.length;
    return IDEAS[ideaIdx];
}

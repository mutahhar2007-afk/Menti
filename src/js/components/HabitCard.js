const esc = (value = '') => {
    if (value === null || value === undefined) return '';
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
};

const safeIcon = (value = '') => {
    const icon = String(value).trim().slice(0, 10);
    if (/^&#\d{3,7};$/.test(icon)) return icon;        // numeric HTML entity
    if (icon && !/[<>&"']/.test(icon)) return icon;     // plain emoji / short text
    return '&#10024;';
};

const COLORS = ['pink', 'coral', 'blue', 'mint', 'peach', 'purple', 'lemon', 'sky', 'leave'];

export const createHabitCard = (habit, todayStr) => {
    const aced = Boolean(habit.history && habit.history[todayStr]);
    const color = COLORS.includes(habit.color) ? habit.color : 'pink';
    const streak = habit.streak || 0;

    // Sub-line: description, plus a repeat-period chip when a goal is set.
    const periodChip = habit.goalDays
        ? `<span class="period-chip">${habit.goalDays}-day</span>`
        : (habit.frequency === 'weekly' ? `<span class="period-chip">weekly</span>` : '');

    return `
        <div class="habit-card ${color} ${aced ? 'aced' : ''}" data-id="${esc(habit.id)}">
            <button type="button" class="habit-check" data-toggle="${esc(habit.id)}" aria-label="Mark complete" aria-pressed="${aced}">✓</button>
            <div class="habit-main" data-open="${esc(habit.id)}" role="button" tabindex="0">
                <div class="habit-title-row">
                    <span class="habit-emoji">${safeIcon(habit.icon)}</span>
                    <span class="habit-name">${esc(habit.title)}</span>
                </div>
                <div class="habit-sub">${periodChip}${esc(habit.desc || 'Building consistent routines...')}</div>
            </div>
            <span class="streak-pill" data-open="${esc(habit.id)}">🔥 ${streak}</span>
            <button type="button" class="habit-del" data-del="${esc(habit.id)}" aria-label="Delete habit" title="Delete">✕</button>
        </div>
    `;
};

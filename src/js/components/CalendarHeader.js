export const createCalendarHeader = (habits = []) => {
    const today = new Date();
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

        let dailyAces = 0;
        habits.forEach(h => { if (h.history && h.history[dateStr]) dailyAces++; });

        const isAced = dailyAces > 0;
        const isToday = i === 0;

        days.push(`
            <div class="calendar-day">
                <span class="day-label">${labels[date.getDay()]}</span>
                <div class="day-indicator ${isAced ? 'aced' : ''} ${isToday ? 'active' : ''}">${isAced ? '✓' : date.getDate()}</div>
            </div>
        `);
    }

    return days.join('');
};

import { getStore, saveStore, getTodayStr, isVip } from './store.js';

const NOTIFICATION_TYPES = {
    REMINDER: 'reminder',
    MILESTONE: 'milestone',
    ACHIEVEMENT: 'achievement',
    STREAK: 'streak'
};

export const notificationManager = {
    async requestPermission() {
        // Notification API is unavailable on insecure (http) mobile contexts — fail gracefully.
        if (typeof Notification === 'undefined') return false;
        try {
            if (Notification.permission === 'granted') return true;
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        } catch (e) {
            console.warn('Notifications not available in this context', e);
            return false;
        }
    },

    async sendNotification(title, options = {}) {
        if (!this.canSendNotification()) return false;
        try {
            if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                navigator.serviceWorker.controller.postMessage({
                    type: 'SEND_NOTIFICATION',
                    title,
                    options
                });
            } else {
                new Notification(title, options);
            }
            return true;
        } catch (error) {
            console.warn('Notification failed:', error);
            return false;
        }
    },

    canSendNotification() {
        return typeof Notification !== 'undefined' &&
            Notification.permission === 'granted' &&
            getStore().settings.notificationsEnabled;
    },

    async sendHabitReminder(habit) {
        const title = `Time for: ${habit.title}`;
        const options = {
            tag: `habit-${habit.id}`,
            badge: 'src/assets/menti-logo.svg',
            icon: 'src/assets/menti-logo.svg',
            body: habit.desc || `Keep your streak at ${habit.streak}`,
            requireInteraction: false,
            data: { habitId: habit.id, type: NOTIFICATION_TYPES.REMINDER }
        };
        return this.sendNotification(title, options);
    },

    async sendMilestoneNotification(habit, milestone) {
        const titles = {
            7: `7-Day Streak! 🔥`,
            14: `Two Weeks! 💪`,
            30: `One Month! 🎉`,
            60: `60 Days! ⭐`,
            100: `100 Days! 👑`
        };

        const title = titles[milestone] || `${milestone} Days! 🏆`;
        const options = {
            tag: `milestone-${habit.id}-${milestone}`,
            badge: 'src/assets/menti-logo.svg',
            icon: 'src/assets/menti-logo.svg',
            body: `${habit.title} streak milestone reached!`,
            requireInteraction: true,
            data: { habitId: habit.id, type: NOTIFICATION_TYPES.MILESTONE, milestone }
        };
        return this.sendNotification(title, options);
    },

    async sendAchievementNotification(badge) {
        const title = `Achievement Unlocked! 🏅`;
        const options = {
            tag: `achievement-${badge.id}`,
            badge: 'src/assets/menti-logo.svg',
            icon: 'src/assets/menti-logo.svg',
            body: `${badge.name} - ${badge.points} points`,
            requireInteraction: true,
            data: { badgeId: badge.id, type: NOTIFICATION_TYPES.ACHIEVEMENT }
        };
        return this.sendNotification(title, options);
    },

    async sendDailyMotivation() {
        const store = getStore();
        const motivations = [
            'Your habits are building your future. Start strong today! 💪',
            'One day at a time. Make today count. 🎯',
            'Your streak matters. Keep going! 🔥',
            'Small daily wins create big life changes. ⭐',
            'You\'ve got this. Let\'s build today! 🚀'
        ];

        const today = getTodayStr();
        const todayCompleted = store.habits.filter(h => h.history[today]).length;

        const title = todayCompleted === 0
            ? `Let's Start: ${motivations[Math.floor(Math.random() * motivations.length)]}`
            : `Great Progress! ${todayCompleted} habits done today.`;

        const options = {
            tag: 'daily-motivation',
            badge: 'src/assets/menti-logo.svg',
            icon: 'src/assets/menti-logo.svg',
            body: 'Your day awaits. Build momentum. 💫',
            data: { type: 'motivation' }
        };
        return this.sendNotification(title, options);
    }
};

export const scheduleNotifications = () => {
    if (!notificationManager.canSendNotification()) return;

    const store = getStore();
    const now = new Date();
    const today = getTodayStr();

    // Check habit reminders (1 hour before scheduled time)
    store.habits.forEach(habit => {
        if (!habit.reminderTime || habit.history[today]) return;

        const [hours, minutes] = habit.reminderTime.split(':').map(Number);
        const reminderTime = new Date();
        reminderTime.setHours(hours - 1, minutes, 0);

        const timeUntilReminder = reminderTime - now;
        if (timeUntilReminder > 0 && timeUntilReminder < 60000) {
            const reminderKey = `${today}:${habit.id}`;
            if (habit.lastReminderKey !== reminderKey) {
                notificationManager.sendHabitReminder(habit);
                habit.lastReminderKey = reminderKey;
                saveStore(store);
            }
        }
    });

    // Daily motivation at 8 AM
    if (now.getHours() === 8 && now.getMinutes() < 5) {
        const lastMotivation = localStorage.getItem('lastMotivationDate');
        if (lastMotivation !== today) {
            notificationManager.sendDailyMotivation();
            localStorage.setItem('lastMotivationDate', today);
        }
    }
};

export const checkMilestones = (habits) => {
    const milestones = [7, 14, 30, 60, 100];
    const store = getStore();

    habits.forEach(habit => {
        const previousStreak = habit.streak - 1;
        const newStreak = habit.streak;

        milestones.forEach(milestone => {
            if (previousStreak < milestone && newStreak >= milestone) {
                const notified = store.settings.notifiedMilestones || {};
                const key = `${habit.id}-${milestone}`;
                if (!notified[key]) {
                    notificationManager.sendMilestoneNotification(habit, milestone);
                    notified[key] = true;
                    store.settings.notifiedMilestones = notified;
                }
            }
        });
    });
};

export const initNotifications = async () => {
    const store = getStore();
    if (!store.settings.notificationsEnabled) return;

    const hasPermission = await notificationManager.requestPermission();
    if (hasPermission) {
        scheduleNotifications();
        setInterval(scheduleNotifications, 60000);
    }
};

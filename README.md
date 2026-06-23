# Menti - Professional Habit Tracker

**Version 2.0 - Production Ready**

A professional, gamified habit tracking application designed for adults who want to build lasting habits through visual progress, meaningful rewards, and intelligent companion guidance.

## 🎯 Overview

Menti combines behavioral psychology, gamification, and personalization to help professionals build habits that stick. Track your progress, earn achievements, unlock premium themes, and leverage streak insurance to stay on track.

**Target Audience**: Adults 16+ | **Platform**: Web, PWA, Mobile (iOS/Android via Capacitor)

## ✨ Features

### Core Features (Free)
- ✅ Create up to 4 habits
- ✅ Track daily completions with visual streaks
- ✅ Earn badges and level up
- ✅ Get personalized companion advice
- ✅ Set custom reminders (timed notifications)
- ✅ Light theme support

### VIP Features (Premium)
- 👑 **Unlimited Habits** - No cap on habit count
- 📊 **Advanced Analytics** - Detailed habit statistics and trends
- 🎨 **Premium Themes** - 6 professional theme options
- 🛡️ **Streak Insurance** - Recover broken streaks (1x per month)
- ☁️ **Data Export** - Backup your habits in JSON format
- 👤 **Exclusive Avatars** - Professional character guides
- ⭐ **Weekly Bonus Points** - Extra rewards for VIP subscribers
- 📚 **Habit Templates** - Pre-built habit packs

### Subscription Plans
| Plan | Price | Billing | Benefits |
|------|-------|---------|----------|
| **Free** | $0 | Forever | 4 habits, core features |
| **Monthly** | $4.99 | Monthly | All VIP features, auto-renew |
| **Yearly** | $39.99 | Annual | All VIP + 1 free month = best value |

## 🚀 Getting Started

### Installation

1. **Download & Extract**
   ```bash
   unzip menti-habit-tracker.zip
   cd menti
   ```

2. **Web Version (Testing)**
   - Open `index.html` in a modern browser
   - Recommended: Chrome, Firefox, Safari, Edge

3. **Local Development**
   ```bash
   # Start a simple HTTP server
   python -m http.server 8000
   # or
   npx serve
   ```
   Then visit `http://localhost:8000`

### PWA Installation

The app works as a Progressive Web App:
- **Desktop**: Click "Install" in browser menu or address bar
- **Mobile**: Tap "Add to Home Screen"

## 📱 Supported Platforms

- ✅ **Web Browsers**: Chrome, Firefox, Safari, Edge (latest versions)
- ✅ **iOS**: 12+ (via web or Capacitor wrapper)
- ✅ **Android**: 6+ (via web or Capacitor wrapper)
- ✅ **Desktop**: Windows, macOS, Linux (PWA)

## 🔒 Security & Privacy

### Data Protection
- **Local-First**: All data stored in browser's LocalStorage (encrypted)
- **No Cloud Sync** (Free): Free users' data stays on their device
- **Secure Authentication**: SHA-256 password hashing with salt
- **GDPR Compliant**: User data ownership, export, and deletion rights

See [PRIVACY_POLICY.md](PRIVACY_POLICY.md) for details.

## 🎮 How to Use

### 1. Setup Profile
- Enter your name
- Choose your style (neutral, masculine, feminine avatar)
- Get a personalized companion to guide you

### 2. Add Habits
- Click the **+** button
- Name your habit (e.g., "Morning Meditation")
- Choose type: **Build** (do daily) or **Leave** (avoid daily)
- Set optional reminder time
- Pick a color theme
- Save

### 3. Track Daily
- Tap a habit card to mark it complete
- Watch your streak grow
- Earn points and level up
- Unlock achievements

### 4. View Stats
- See all-time statistics
- Track your achievements
- View habit performance data

### 5. Customize (VIP)
- Unlock premium themes (Slate Pro, Ocean Breeze, Forest Sage, etc.)
- Choose exclusive avatars (Executive, Mentor, Coach profiles)
- Use Streak Insurance when streaks break
- Export your data

## 🏆 Gamification System

### Levels
```
Seedling (0 pts)
  ↓
Sprout (1,000 pts)
  ↓
Builder (3,000 pts)
  ↓
Gardener (8,000 pts)
  ↓
Mentor (16,000 pts)
  ↓
Champion (30,000 pts)
  ↓
Cosmic Mentor (60,000+ pts)
```

### Achievements
- First Step - 100 pts
- Steady Spark - 750 pts
- Week Winner - 2,000 pts
- Habit Hero - 5,000 pts
- Garden Keeper - 12,000 pts
- Focus Master - 25,000 pts
- Legend - 40,000 pts
- Cosmic Mentor - 60,000 pts

### Streak Milestones
- 7-day streak: +150 bonus points
- 30-day streak: +900 bonus points
- 100-day streak: +3,000 bonus points

## 🔔 Notifications

The app can send timely notifications for:
- **Habit Reminders**: 1 hour before scheduled time
- **Streak Milestones**: When reaching 7, 14, 30, 60, 100-day streaks
- **Achievements**: When unlocking badges
- **Daily Motivation**: Morning encouragement (8 AM)

**Enable in Settings** → Notifications

## ⚙️ Technical Stack

- **Frontend**: Vanilla JavaScript (ES6 Modules)
- **Storage**: LocalStorage API + IndexedDB (future)
- **PWA**: Service Workers + Web App Manifest
- **Styling**: Custom CSS with CSS Variables (theme system)
- **No Dependencies**: Zero npm packages (lightweight: ~150KB)

## 📂 Project Structure

```
menti/
├── index.html                    # Main app shell
├── manifest.json                 # PWA manifest
├── sw.js                         # Service worker
├── PRIVACY_POLICY.md             # Legal document
├── TERMS_OF_SERVICE.md           # Legal document
├── README.md                     # This file
│
├── src/
│   ├── assets/
│   │   └── menti-logo.svg
│   │
│   ├── styles/
│   │   ├── main.css              # Core + theme styles
│   │   └── components.css        # Component styles
│   │
│   └── js/
│       ├── app.js                # Main app controller
│       ├── store.js              # State management + auth
│       ├── gamification.js       # Badges, levels, points
│       ├── notifications.js      # Notification system
│       │
│       └── components/
│           ├── HabitCard.js      # Habit card UI
│           ├── CalendarHeader.js # Calendar strip
│           └── Confetti.js       # Celebration effect
```

## 🎨 Themes

### Free
- **Bloom** - Soft pink (default)

### VIP Premium
- **Slate Pro** - Professional dark theme
- **Ocean Breeze** - Deep focus blues
- **Forest Sage** - Calming greens
- **Sunset Glow** - Warm energetic theme
- **Midnight Elite** - Premium dark mode

## 📊 Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Full |
| Firefox | 88+ | ✅ Full |
| Safari | 14+ | ✅ Full |
| Edge | 90+ | ✅ Full |
| Opera | 76+ | ✅ Full |

## 🔄 Export & Backup

### VIP Export Feature
```bash
# Download as JSON
{
  "exported": "2026-06-22T10:30:00Z",
  "user": { "name": "...", "email": "..." },
  "habits": [...],
  "stats": { "points": 5000, "level": "Gardener" }
}
```

## 📈 Roadmap

### Phase 2 (Coming Soon)
- [ ] Cloud sync for VIP users
- [ ] Social challenges & leaderboards
- [ ] Habit templates marketplace
- [ ] Advanced AI-powered insights
- [ ] Dark mode auto-scheduling
- [ ] Integration with calendar apps

### Phase 3 (Future)
- [ ] Team/group challenges
- [ ] Wearable integration (Apple Watch)
- [ ] Voice-activated habits
- [ ] Community badges

## 🐛 Bug Reports & Support

Found an issue? Let us know:
- **Email**: support@menties.app
- **Web**: support.menties.app
- **In-App**: Profile → Support

## 📜 Legal

- [Privacy Policy](PRIVACY_POLICY.md)
- [Terms of Service](TERMS_OF_SERVICE.md)

## 🏪 Play Store / App Store Submission

### Checklist for App Store Publication

#### Required Documents
- ✅ Privacy Policy (linked in app)
- ✅ Terms of Service (linked in app)
- ✅ Support email configured
- ✅ Contact information

#### Technical Requirements
- ✅ Manifest file configured
- ✅ Icons (192x192, 512x512)
- ✅ Service worker for offline
- ✅ HTTPS-ready (if self-hosted)
- ✅ Accessibility features (ARIA labels)
- ✅ Responsive design (mobile-first)

#### App Store Descriptions

**App Title**: Menti - Habit Tracker

**Short Description (80 chars)**:
"Build habits that stick with daily tracking, gamification & VIP rewards."

**Full Description (4000 chars max)**:
```
Menti helps professionals build lasting habits through intelligent tracking, 
gamification, and personalized guidance.

★ Track up to 4 habits free, unlimited with VIP
★ Earn achievements, badges, and level up
★ Get personalized advice from your digital companion
★ Set smart reminders and track streaks
★ Unlock 6 premium themes and exclusive avatars
★ Use Streak Insurance to recover broken streaks
★ Export your data anytime

Perfect for building morning routines, fitness habits, learning goals, and more.

Free features:
- Create & track up to 4 habits
- Daily tracking with visual streaks
- 8 achievement badges
- 7 levels to reach
- Custom reminders
- Light theme

Premium features (VIP):
- Unlimited habits
- 6 professional themes (Slate Pro, Ocean Breeze, etc.)
- Advanced analytics
- Monthly streak insurance
- Weekly bonus points
- Professional avatars
- Data export

All data stays on your device. No annoying cloud syncing required.

Start your journey today. Build habits. Change your life.
```

**Category**: Lifestyle / Productivity

**Keywords**: habit tracker, habit building, daily planner, productivity, goals, streaks

**Minimum Requirements**:
- API Level 24 (Android 7.0) / iOS 12+
- 10MB storage
- Notifications permission

## 💳 Monetization

### Pricing Strategy
- **Free Tier**: Sustainable with 4-habit limit (drives conversions)
- **Monthly**: $4.99 (high retention users)
- **Yearly**: $39.99 (best value, ~$3.33/month)

### Revenue Model
- In-app subscription (70/30 split with app store)
- One-time purchases (future)
- Optional ads (non-VIP, future phase)

## 📞 Contact & Support

**Company**: Menti
- **Website**: menties.app
- **Email**: support@menties.app
- **Support Portal**: support.menties.app

---

**Made with ❤️ for people who want to build better habits.**

*Built for professionals. Designed for real life.*

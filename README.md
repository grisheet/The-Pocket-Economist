# The Pocket Economist 📊

Your Personal Economic Intelligence Platform — making financial literacy accessible to everyone.

## What This App Does

- **Personalized Economic News** — Aggregates news from multiple sources, uses AI to explain how each story affects YOU based on your profile
- **Smart Financial Tools** — Budget tracking, 6 financial calculators, bill reminders, goal tracking
- **Financial Literacy** — Interactive lessons, quizzes, myth busters, streak-based learning
- **Misinformation Shield** — Source bias indicators, fact-checking alerts

## Quick Start

### Prerequisites
- Node.js v18+ (you have v22 ✓)
- Expo Go app on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))

### 1. Install dependencies
```bash
cd pocket-economist
npm install
```

### 2. Add your API keys
Open `constants/config.ts` and replace the placeholder values:
```typescript
OPENAI_API_KEY: 'sk-your-key-here',  // from platform.openai.com
NEWS_API_KEY: 'your-key-here',        // from newsapi.org
```

### 3. Run the app
```bash
npx expo start
```

This shows a QR code in your terminal. Scan it with:
- **Android**: Open Expo Go app → scan QR code
- **iPhone**: Open Camera app → scan QR code → tap the Expo link

The app will load on your phone! 🎉

## Project Structure
```
pocket-economist/
├── app/
│   ├── _layout.tsx          # Root layout (routing logic)
│   ├── (auth)/
│   │   ├── _layout.tsx      # Auth stack layout
│   │   ├── index.tsx        # Welcome screen
│   │   └── onboarding.tsx   # Multi-step profile setup
│   └── (tabs)/
│       ├── _layout.tsx      # Tab bar layout
│       ├── index.tsx        # Dashboard / Home
│       ├── news.tsx         # Economic News Feed
│       ├── finance.tsx      # Personal Finance Hub
│       ├── learn.tsx        # Financial Literacy
│       └── profile.tsx      # Profile & Settings
├── components/              # Shared components (add here)
├── constants/
│   ├── theme.ts             # Colors, spacing, fonts
│   └── config.ts            # API keys (don't commit!)
├── lib/
│   ├── storage.ts           # AsyncStorage helpers
│   ├── news-api.ts          # News fetching + AI analysis
│   └── lessons.ts           # Lesson content + quizzes
└── assets/                  # Images, fonts
```

## API Keys

| Service | Purpose | Get it at | Cost |
|---------|---------|-----------|------|
| OpenAI | "Impact on You" AI analysis | [platform.openai.com](https://platform.openai.com) | ~$5-10/month |
| NewsAPI | Economic news feed | [newsapi.org](https://newsapi.org) | Free (100 req/day) |

**Without API keys**, the app still works using built-in mock data — perfect for development.

## Tech Stack
- **React Native** + **Expo SDK 54**
- **TypeScript**
- **Expo Router** (file-based navigation)
- **AsyncStorage** (local data persistence)
- **OpenAI API** (GPT-4o-mini for personalized analysis)
- **NewsAPI** (real-time economic news)

## Next Steps (Roadmap)
- [ ] Add Plaid integration for bank account linking
- [ ] Build notification system (bill reminders, daily briefings)
- [ ] Add more lessons and quiz content
- [ ] Implement user authentication (Supabase)
- [ ] Add community features
- [ ] Submit to Google Play Store and Apple App Store

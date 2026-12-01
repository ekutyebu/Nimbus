# Nimbus

A mobile app for learning AWS, built with React Native and Expo.

## Overview

Nimbus is a gamified learning platform that helps users study for AWS certifications through lessons, adventures, and a progression system with XP, levels, badges, and streaks.

## Tech Stack

- **Mobile App:** React Native 0.88 + Expo SDK 58 + TypeScript
- **Navigation & Animations:** React Navigation 7, React Native Reanimated 4, Expo Haptics
- **Backend Microservices:** Python 3.12 + FastAPI (`backend/`)
- **Database:** Amazon DynamoDB (DynamoDB Local via Docker for dev & CI)
- **Offline Cache:** AsyncStorage
- **Testing & CI:** Jest (`jest-expo`) + `fast-check`, Pytest + `moto`, GitHub Actions

## Getting Started

### Mobile App (Expo SDK 58)

```bash
npm install
npx expo start --lan   # Mobile (Expo Go) on same Wi-Fi
npm run web            # Web preview (http://localhost:8081)
```

### Microservices + DynamoDB Local (Optional — app works offline-first without it)

```bash
docker-compose up --build
```

Then set `EXPO_PUBLIC_API_URL=http://localhost:8000` in `.env`.

### Tests

```bash
npx tsc --noEmit
npm test -- --watchAll=false
pytest backend/tests -v
```

## Project Structure

```
├── assets/          # Images, icons, avatars
├── components/      # Reusable UI components
├── constants/       # App-wide constants
├── contexts/        # React contexts (User, Theme, Lesson, Social)
├── data/            # Static data (lessons, roles)
├── hooks/           # Custom hooks
├── navigation/      # Stack and tab navigators, route types
├── screens/         # All app screens
├── services/        # Auth and API services
├── types/           # Shared TypeScript types
├── utils/           # Utility functions
├── App.tsx          # Root component
└── index.ts         # Entry point
```

## Key Features

- Role-based or service-based learning paths
- Daily lessons and adventure challenges
- XP, levels, and streak tracking
- Level badges awarded on level-up
- Leaderboard and social features (follow, friends)
- Dark and light theme support
- Profile customization with avatars

## Environment Variables

Copy `.env.example` to `.env` and fill in the required values.

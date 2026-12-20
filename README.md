# GigTask — Task Manager for Gig Workers

A cross-platform **React Native (Expo + TypeScript)** task management mobile app built for the **WhatBytes React Native Developer Intern** assignment. Designed with **Clean Architecture**, **unidirectional state management**, **Material Design 3**, **Firebase Authentication + Cloud Firestore**, and **offline-first AsyncStorage caching**.

---

## Features Implemented

### 1. User Authentication
- Email & password **Sign Up** and **Sign In** using **Firebase Authentication**
- Friendly, specific error messages for invalid credentials (`auth/invalid-credential`, `auth/wrong-password`, `auth/user-not-found`, `auth/email-already-in-use`, `auth/weak-password`, `auth/too-many-requests`, `auth/network-request-failed`)
- Real-time client-side form validation (email format, password length, password confirmation)
- Persistent auth sessions via AsyncStorage (native) / browser storage (web)
- Safe sign-out confirmation dialog

### 2. Task Management (CRUD)
- **Create, View, Edit, and Delete** tasks
- Fields: **Title**, **Description**, **Due Date** (quick-pick chips + native DatePicker + manual `YYYY-MM-DD`), and **Priority** (`low`, `medium`, `high`)
- **One-tap Complete / Incomplete** toggle with optimistic UI updates and rollback on error
- **Delete with Undo** snackbar
- **Cloud Firestore persistence** under `users/{uid}/tasks/{taskId}` mirrored to **AsyncStorage** for instant offline-first startup
- **Local Demo Mode fallback**: when Firebase `.env` keys are omitted, the app runs seamlessly against persistent `AsyncStorage` with realistic preloaded sample gig-worker tasks so reviewers can test immediately

### 3. Task Filtering, Search & Sorting
- Always sorted by **due date (earliest to latest)**; ties break by priority (`high` → `medium` → `low`) then title
- Filter chips for **Priority** (`All`, `High`, `Medium`, `Low`)
- Filter chips for **Status** (`All`, `Incomplete`, `Completed`)
- Instant **search** across task titles and descriptions
- One-tap **Reset filters** when filters are active
- **Shift Progress Header** displaying completion rate, due today, high-priority pending, and overdue counts

### 4. Material Design 3 UI
- Built with **React Native Paper (MD3)**
- Responsive spacing, safe-area insets, keyboard avoidance for both **iOS and Android**
- Semantic color coding for priorities and overdue states
- Clear empty states, pull-to-refresh, loading indicators, and snackbar feedback

---

## Architecture & State Management

> **Note on State Management:** The assignment mentions *BLoC/Riverpod* (which are Flutter libraries). For React Native, this project implements **Clean Architecture** paired with **Zustand** stores structured around explicit immutable state slices and event/action handlers — following the same unidirectional data flow and strict separation of UI from business logic as BLoC/Riverpod.

```mermaid
flowchart TD
    UI["Presentation Layer<br/>(Screens & Components)"] --> Store["State Management<br/>(Zustand BLoC-style Stores)"]
    Store --> UseCases["Domain Layer<br/>(Use Cases & Pure Logic)"]
    UseCases --> RepoInterface["Domain Repository Interfaces<br/>(AuthRepository, TaskRepository)"]
    RepoImpl["Data Layer<br/>(Repository Implementations)"] -. implements .-> RepoInterface
    RepoImpl --> Firebase["Firebase Auth & Cloud Firestore"]
    RepoImpl --> Local["AsyncStorage<br/>(Offline Cache & Demo Mode)"]
```

### Folder Structure

```text
gigtask-app/
├── src/
│   ├── core/
│   │   ├── config/firebase.ts       # Firebase init (env-driven) & mode detection
│   │   ├── errors/AppError.ts       # Typed errors + Firebase error code mapper
│   │   ├── theme/theme.ts           # Material 3 palette, spacing, priority tokens
│   │   └── utils/                   # Date helpers (timezone-safe) & validators
│   ├── domain/                      # Pure TypeScript (zero framework imports)
│   │   ├── entities/                # Task, TaskFilter, TaskStats, AuthUser
│   │   ├── repositories/            # AuthRepository, TaskRepository interfaces
│   │   └── usecases/                # Auth & Task use cases + filter/sort logic
│   ├── data/
│   │   ├── datasources/             # Firebase Auth, Firestore, AsyncStorage, seed data
│   │   ├── mappers/                 # Firestore DTO <-> Domain Task mapper
│   │   └── repositories/            # Offline-first repo implementations
│   ├── di/container.ts              # Dependency Injection wiring root
│   └── presentation/
│       ├── state/                   # Platform-agnostic store factories + hooks
│       ├── navigation/              # AuthStack, Bottom Tabs, AppStack
│       ├── screens/                 # Login, Register, TaskList, TaskForm, TaskDetail, Profile
│       └── components/              # TaskCard, FilterBar, SummaryHeader, DatePickerField, etc.
├── __tests__/                       # Unit tests (filtering, sorting, validators, errors, store)
├── .env.example                     # Firebase environment template
└── App.tsx
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- Expo Go app on iOS/Android (or an emulator/simulator)

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Run in Local Demo Mode (No Setup Required)
```bash
npx expo start
```
Scan the QR code in Expo Go (or press `a` for Android emulator / `i` for iOS simulator).
Sign up with any email/password — sample gig-worker tasks are preloaded and saved locally via AsyncStorage.

### 3. Connect Real Firebase Authentication & Cloud Firestore
1. Create a Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a **Cloud Firestore** database.
4. Copy `.env.example` to `.env` and fill in your Firebase Web App config values:
   ```bash
   cp .env.example .env
   ```
5. Apply these **Firestore Security Rules** so each user can only access their own tasks:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/tasks/{taskId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
6. Restart Metro cleanly:
   ```bash
   npx expo start -c
   ```
The **Profile** tab will automatically switch to displaying **`Firebase Auth + Cloud Firestore`**.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start Expo dev server |
| `npm run android` | Launch on Android emulator/device |
| `npm run ios` | Launch on iOS simulator/device |
| `npm run typecheck` | Run TypeScript strict type-checking (`tsc --noEmit`) |
| `npm test` | Run Jest unit test suite |

---

## Tech Stack
- **React Native** `0.88` + **Expo** `SDK 58` + **TypeScript** (strict mode)
- **React Navigation** v7 (Native Stack + Bottom Tabs)
- **React Native Paper** v5 (Material Design 3)
- **Zustand** v5 (Clean Architecture unidirectional state stores)
- **Firebase JS SDK** (Email/Password Auth + Cloud Firestore)
- **AsyncStorage** (offline cache + local demo persistence)
- **Jest** + **ts-jest** (unit testing)

---

## Assignment Submission Checklist
- [ ] Push this repo to GitHub (verify `.env` is NOT committed!)
- [ ] Connect your Firebase project & record a short 60–90s demo video showing Sign Up, invalid credentials error, CRUD, toggle completion, filtering, sorting, and Profile
- [ ] Double-check `README.md` includes your GitHub link / demo video link / APK link (optional EAS preview build)
- [ ] Attach your **resume** to the email
- [ ] Use **Reply All** when sending your submission
- [ ] Submit before **20th Dec 2026 EOD**

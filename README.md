# Pulse — Mini Social Post App

Pulse is a small social app. Users create an account, post text or images, see a public feed,
like posts and comment on them.

- **Apps:** React Native CLI for Android/iOS, with a React Native Web build for browsers. No Expo or TailwindCSS.
- **Backend:** Node.js + Express REST API with JWT auth.
- **Database:** MongoDB (Atlas compatible) through Mongoose. Only two collections: `users` and `posts`.

The UI takes inspiration from the Social page of the TaskPlanet app: a card feed with a create-post
box on top, filter chips and a bottom tab bar. Pulse uses its own name, indigo/teal palette,
Ionicons icons and layout.

## Repository layout

```
.
├── backend/                 Express API
│   ├── src/
│   │   ├── config/          env, MongoDB, Cloudinary
│   │   ├── controllers/     auth and post logic
│   │   ├── middleware/      auth, validation, errors
│   │   ├── models/          User, Post (the only 2 collections)
│   │   ├── routes/          /api/auth, /api/posts
│   │   ├── utils/           ApiError, asyncHandler, serializers
│   │   ├── app.js           Express app factory
│   │   └── server.js        startup
│   ├── tests/               API smoke tests (in-memory MongoDB)
│   ├── render.yaml          Render blueprint
│   └── .env.example
└── frontend/                React Native CLI app and Vite web app
    ├── index.web.js         browser entry point
    ├── vite.config.js       React Native Web configuration
    ├── vercel.json          Vercel build and SPA routing
    ├── App.tsx
    ├── src/
    │   ├── api/             axios client + auth/posts API
    │   ├── components/      PostCard, CommentItem, CreatePostBox, FilterChips, Skeleton, ...
    │   ├── context/         AuthContext
    │   ├── hooks/           useAuth, useFeed
    │   ├── navigation/      RootNavigator (auth stack / app stack), AppTabs
    │   ├── screens/         Login, Signup, Feed, CreatePost, PostDetail, Profile
    │   ├── theme/           colors (light + dark), spacing, typography
    │   ├── types/           shared TypeScript types
    │   └── utils/           time, avatar, validation
    └── .env.example
```

## Features

- **Auth:** signup (username, email, password, confirm), login, auto-login on relaunch, logout.
  Passwords are hashed with bcrypt. JWT is stored in AsyncStorage. Friendly inline errors.
- **Create post:** text, image (gallery via `react-native-image-picker`), or both. The Post
  button is disabled until text or an image exists. Image preview with a remove button.
  Image limit 5 MB. Upload is multipart to the backend, which sends it to Cloudinary and saves
  only the URL. If Cloudinary keys are missing, the backend stores a base64 data URL instead.
- **Feed:** public feed of all users, newest first. Server-side filters: All Posts, Most Liked,
  Most Commented. Infinite scroll with 10 posts per page, pull-to-refresh, loading footer,
  empty state and skeleton loaders. New posts appear at the top at once.
- **Likes:** heart toggle updates the UI first (optimistic) and rolls back on API failure.
  One like per user. Liker usernames and ids are stored in the post. Tap the like count to see
  who liked.
- **Comments:** tap the comment icon to open the post detail screen. New comments show at once,
  with the commenter's username and time. Failures roll back and give the text back.
- **Theme:** light mode by default, dark mode toggle in Profile, colors come from
  `src/theme/colors.ts` only.

## Local setup

### 1. Backend

```bash
cd backend
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm install
npm run dev                 # http://localhost:5000
npm test                    # API smoke tests with an in-memory MongoDB
```

Health check: `GET http://localhost:5000/health`.

### 2. Frontend

Requirements: Node 22+, JDK 17 and Android Studio with the Android SDK (for Android); Xcode +
CocoaPods (for iOS). The web build runs in a modern browser.

```bash
cd frontend
npm install
# Web: http://localhost:5173
npm run web
# Production web build
npm run build:web
# Android emulator: API_BASE_URL is http://10.0.2.2:5000/api in debug builds
npm run android             # or: npm run ios (then: cd ios && pod install)
```

For native development, API URLs are configured in `src/config.ts`. For web development,
`src/config.web.ts` uses `http://localhost:5000/api`; set `VITE_API_BASE_URL` when deploying the
web app to point to the deployed backend.

Checks:

```bash
npm run typecheck           # tsc --noEmit
npm test                    # unit tests for validation, time and avatar helpers
npm run lint
```

## Environment variables (backend)

See `backend/.env.example`.

| Name | Purpose |
| --- | --- |
| `PORT` | Server port (Render sets this) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | Local MongoDB or MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign tokens (required in production) |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `CORS_ORIGIN` | `*` or a comma separated list of origins |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional. Without them images fall back to base64 data URLs |

The frontend has no `.env` at runtime. API URLs live in `frontend/src/config.ts`.

## API

All responses use `{ success, data, message }`.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/health` | - | Health check for Render |
| POST | `/api/auth/signup` | - | `{ username, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | - | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/posts?page=1&limit=10&sort=latest\|liked\|commented` | optional | Public feed → `{ items, page, limit, total, hasMore, sort }` |
| GET | `/api/posts/:id` | optional | Post with full comments |
| POST | `/api/posts` | Bearer | multipart: `text?`, `image?` (one is required) |
| POST | `/api/posts/:id/like` | Bearer | Toggle like → `{ liked, likesCount, likedBy }` |
| POST | `/api/posts/:id/comments` | Bearer | `{ text }` → `{ comment, commentsCount }` |

Validation uses `express-validator`. The API also uses helmet, CORS, compression and rate limiting.

## Data models (2 collections)

**users:** `{ _id, username (unique, case-insensitive), email (unique), passwordHash, createdAt }`

**posts:** `{ _id, author: { userId, username }, text, imageUrl, likes: [{ userId, username, createdAt }], comments: [{ _id, userId, username, text, createdAt }], likesCount, commentsCount, createdAt, updatedAt }`

Indexes on `createdAt`, `likesCount` and `commentsCount` support the three feed sorts.

## Deployment

### Database — MongoDB Atlas

1. Create a free Atlas cluster.
2. Create a database user and allow network access (Render's IPs or `0.0.0.0/0`).
3. Copy the connection string and use it as `MONGODB_URI` (for example `mongodb+srv://user:pass@cluster.mongodb.net/pulse`).

### Backend — Render

Use the blueprint (`backend/render.yaml`) or create a Web Service manually:

- Root directory: `backend`
- Build command: `npm ci --omit=dev`
- Start command: `npm start`
- Health check path: `/health`
- Env vars: `MONGODB_URI`, `JWT_SECRET` (Render can generate it), optional Cloudinary keys.

Backend URL: `https://<your-service>.onrender.com`.

### Web app — Vercel

Deploy the `frontend` directory as the project root (or set the Vercel root directory to
`frontend` while this is a monorepo). The included `vercel.json` configures the Vite build and
client-side navigation rewrites.

- Build command: `npm run build:web`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://<your-service>.onrender.com/api`
- Configure the backend's `CORS_ORIGIN` to allow the Vercel site origin.

### Mobile app — release APK

The Android release APK is the native deliverable:

```bash
cd frontend
# 1. Put your Render URL in src/config.ts -> PROD_API_URL
# 2. Build the release APK
cd android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

The template signs release builds with the debug keystore. Make your own keystore before you
publish the APK. iOS: `cd ios && pod install`, then build with Xcode.

The app needs the Ionicons font in release builds. `android/app/build.gradle` already applies
`react-native-vector-icons/fonts.gradle`, and iOS `Info.plist` already lists `Ionicons.ttf`.

## Screenshots

Add screenshots of the login, feed, create post and post detail screens here after the first run
on a device or emulator. They are not included yet because the app was not run on a device
during this build.

## Delivery status

Work offline and checked here:

- `backend`: API smoke tests pass (signup, login, validation, text-only/image-only/both posts,
  pagination, sort, like toggle, comments, only two collections).
- `frontend`: TypeScript type check and unit tests pass; JS bundle builds with Metro.

Not done in this environment (no Android SDK, JDK, GitHub or Render credentials here):

- Android APK build (`./gradlew assembleRelease`) and a run on a device or emulator.
- MongoDB Atlas cluster, Render deployment and public GitHub repository push.

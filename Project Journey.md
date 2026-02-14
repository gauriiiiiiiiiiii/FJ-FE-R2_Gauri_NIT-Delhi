# 🚗 RideShare — Project Journey

> **A modern ride-sharing web application** built with Next.js 14, TypeScript, Tailwind CSS, Leaflet Maps, Socket.IO, and Stripe Integration.

---

## 📋 README

### Tech Stack
| Technology | Purpose |
|---|---|
| **Next.js 16 (App Router)** | React framework with SSR/SSG |
| **TypeScript** | End-to-end type safety |
| **Tailwind CSS v4** | Utility-first styling (Olive/Green theme) |
| **Zustand** | Lightweight state management |
| **Leaflet + OpenStreetMap** | Interactive maps (free, no key) |
| **DummyJSON API** | User authentication |
| **Stripe** | Payment integration (sandbox) |
| **Socket.IO** | Live chat (client-side simulation) |
| **Lucide React** | Icon library |
| **React Hot Toast** | Notification toasts |
| **Framer Motion** | Animations |

### Setup & Run
```bash
cd rideshare
npm install
cp .env.local.example .env.local   # add your keys
npm run dev                         # http://localhost:3000
```

### Demo Credentials
| Field | Value |
|---|---|
| Username | `emilys` |
| Password | `emilyspass` |

> **Note:** DummyJSON returns "Emily Johnson" — the app overrides this to display **Gauri Sharma** with Indian locale (₹ INR, Delhi locations).

### Folder Structure
```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Landing page
│   ├── layout.tsx          # Root layout with Providers
│   ├── globals.css         # Tailwind + Olive theme
│   ├── login/              # Login page
│   ├── register/           # Registration page
│   └── dashboard/          # Protected dashboard
│       ├── page.tsx        # Ride Booking (main)
│       ├── layout.tsx      # Auth guard + Navbar
│       ├── history/        # Ride History
│       ├── profile/        # Profile Management
│       ├── payments/       # Payment Methods
│       ├── ride-share/     # Ride Sharing
│       ├── feedback/       # Rating & Feedback
│       ├── chat/           # Live Chat (Socket.IO)
│       ├── loyalty/        # Loyalty Program
│       └── notifications/  # Notification Center
├── components/
│   ├── Providers.tsx       # Toast + Theme provider
│   ├── layout/Navbar.tsx   # Navigation bar
│   └── booking/MapView.tsx # Leaflet map component
├── store/                  # Zustand state stores
│   ├── authStore.ts        # Auth state
│   ├── rideStore.ts        # Rides state
│   ├── notificationStore.ts
│   └── themeStore.ts       # Dark mode
├── types/index.ts          # TypeScript interfaces
├── lib/
│   ├── api.ts              # DummyJSON API client
│   └── utils.ts            # Helper functions
└── data/mockData.ts        # Mock data for demos
```

---

## 🛤️ Development Journey

---

### Step 1 — Project Setup & Folder Structure
**What:** Initialized Next.js 16 project with TypeScript, Tailwind CSS v4, ESLint, App Router, and src directory.

**Code Explanation:**
- `npx create-next-app@latest rideshare --typescript --tailwind --eslint --app --src-dir` scaffolds the project
- Installed additional dependencies: `leaflet`, `react-leaflet`, `@stripe/stripe-js`, `socket.io-client`, `zustand`, `react-hot-toast`, `lucide-react`, `framer-motion`

**Decisions:**
- Used App Router (not Pages) for modern Next.js patterns
- Chose Zustand over Redux for simpler, lighter state management
- Leaflet + OpenStreetMap for maps (free, no API key required)
- Tailwind CSS v4 with `@theme` directive for custom olive/green palette

**APIs:** None at this step

---

### Step 2 — User Authentication *(Day 1-3, Task 1)*
**What:** Implemented login, register, and session management using DummyJSON Auth API.

**Code Explanation:**
- `src/lib/api.ts` — API client with `authAPI.login()`, `authAPI.getMe()`, `authAPI.refreshTokens()`
- `src/store/authStore.ts` — Zustand store with `login`, `register`, `logout`, `updateProfile`, `fetchUser` actions
- `src/app/login/page.tsx` — Login form with error handling, show/hide password, demo credentials hint
- `src/app/register/page.tsx` — Registration form (simulated via DummyJSON login since no real register endpoint)

**APIs Used:**
| Endpoint | Method | Description |
|---|---|---|
| `/auth/login` | POST | Login with username/password, returns JWT tokens |
| `/auth/me` | GET | Get current user with Bearer token |
| `/auth/refresh` | POST | Refresh expired tokens |

**Decisions:**
- Zustand `persist` middleware saves auth state to localStorage for session persistence
- Token refresh is handled in `fetchUser()` fallback
- Registration simulates account creation since DummyJSON doesn't support real signup

---

### Step 3 — Ride Booking *(Day 1-3, Task 2)*
**What:** Full ride booking system with interactive map, location selection, ride type choice, and fare estimation.

**Code Explanation:**
- `src/components/booking/MapView.tsx` — Leaflet map with click-to-select pickup/destination, custom markers (green for pickup, red for destination, blue for driver), route polyline, reverse geocoding via Nominatim
- `src/app/dashboard/page.tsx` — Main booking page with location inputs, quick-pick popular locations, ride type selector (Economy/Premium/XL), fare breakdown, book/cancel/complete flow
- `src/lib/utils.ts` — `calculateDistance()` (Haversine formula), `estimateFare()` with per-km/per-min rates
- `src/store/rideStore.ts` — `calculateFares()`, `bookRide()`, `cancelRide()`, `completeRide()` actions

**APIs Used:**
| API | Purpose |
|---|---|
| OpenStreetMap Tiles | Map rendering (free) |
| Nominatim Reverse Geocoding | Convert lat/lng clicks to addresses |

**Decisions:**
- Used `next/dynamic` with `ssr: false` for Leaflet (requires DOM)
- Custom `L.divIcon` for styled markers instead of default Leaflet icons
- Fare estimated locally using Haversine distance × rate tables per ride type
- Popular locations pre-seeded for quick selection (Delhi landmarks)
- Currency: INR (₹) via `Intl.NumberFormat('en-IN')`, fare rates in Rupees
- Map centered on New Delhi [28.6139, 77.2090]

---

### Step 4 — Ride History *(Day 1-3, Task 3)*
**What:** Ride history page with filtering, search, statistics summary, and detailed ride cards.

**Code Explanation:**
- `src/app/dashboard/history/page.tsx` — Filterable list of all rides with status badges, driver info, fare, ratings
- `src/data/mockData.ts` — Pre-seeded mock ride history with varied statuses, types, drivers
- Stats summary cards: Total Rides, Completed, Total Spent, Avg Rating

**Decisions:**
- Filter by status (all/completed/cancelled/in-progress)  
- Search by location or driver name
- Visual status badges with color coding

---

### Step 5 — Profile Management *(Day 1-3, Task 4)*
**What:** User profile view and edit form with ride statistics dashboard.

**Code Explanation:**
- `src/app/dashboard/profile/page.tsx` — Profile card with avatar, edit form for name/email/phone/address, ride stats grid
- Uses `authStore.updateProfile()` to update user data in Zustand state

**Decisions:**
- Profile updates are local (DummyJSON PUT simulated)
- Stats computed from ride history in real-time

---

### Step 6 — Payment Integration *(Day 1-3, Task 5)*
**What:** Payment methods management with add, remove, set default functionality. Stripe SDK integrated.

**Code Explanation:**
- `src/app/dashboard/payments/page.tsx` — Card list with brand detection (Visa/Mastercard), add form, delete, set default
- `@stripe/stripe-js` and `@stripe/react-stripe-js` installed for Stripe integration
- `.env.local` has `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` placeholder

**APIs Used:**
| API | Purpose |
|---|---|
| Stripe.js | Client-side payment processing (sandbox) |

**Decisions:**
- Card brand auto-detected from first digit (4=Visa, else=Mastercard)
- Default card highlighted with ring border
- Stripe security notice displayed to users

---

### Step 7 — Ride Sharing *(Day 1-3, Task 6)*
**What:** Ride sharing feature to add co-riders and automatically split fares.

**Code Explanation:**
- `src/app/dashboard/ride-share/page.tsx` — Active rides list with "Add Rider" button, modal form, fare recalculation
- `rideStore.addSharedRider()` — Updates ride's `sharedWith` array and recalculates individual fare shares

**Decisions:**
- Fare splits evenly among all riders (original booker + shared riders)
- Modal overlay for adding shared riders
- Past shared rides section for history

---

### Step 8 — Feedback System *(Day 1-3, Task 7)*
**What:** Star rating and comment system for completed rides.

**Code Explanation:**
- `src/app/dashboard/feedback/page.tsx` — Unrated rides grid, interactive 5-star rating with hover effect, comment textarea
- `rideStore.rateRide()` — Updates ride's `rating` and `feedback` fields

**Decisions:**
- Star labels: Poor/Fair/Good/Great/Excellent
- Unrated rides highlighted for action
- Past reviews displayed with driver avatar

---

### Step 9 — Notification System *(Day 1-3, Task 8)*
**What:** Toast notifications via React Hot Toast + persistent notification center via Zustand.

**Code Explanation:**
- `src/store/notificationStore.ts` — `addNotification()`, `markAsRead()`, `markAllAsRead()`, `clearAll()`
- `src/app/dashboard/notifications/page.tsx` — Full notification list with type badges, read/unread states
- `src/components/Providers.tsx` — React Hot Toast configured with olive theme colors
- Notifications triggered throughout the app (login, ride events, payment changes, feedback)

**Decisions:**
- Dual notification system: ephemeral toasts + persistent notification center
- Unread count badge in navbar
- Color-coded type badges (success/error/info/warning)

---

### Step 10 — Live Chat *(Day 4, Task 1)*
**What:** Real-time chat between user and driver using Socket.IO architecture.

**Code Explanation:**
- `src/app/dashboard/chat/page.tsx` — Chat UI with message bubbles, typing indicator, driver avatar
- Messages simulated locally with mock driver responses (Socket.IO client installed, architecture ready for real backend)
- `socket.io-client` package installed for production Socket.IO integration

**APIs Used:**
| API | Purpose |
|---|---|
| Socket.IO Client | Real-time bidirectional communication |

**Decisions:**
- Chat only available during active rides
- Driver responses simulated with random delays (1.5-3.5s) for realistic feel
- Typing indicator with animated bouncing dots
- Phone/Video call buttons as UI placeholders

---

### Step 11 — Dark Mode *(Day 4, Task 2)*
**What:** Light/dark mode toggle with persistent preference.

**Code Explanation:**
- `src/store/themeStore.ts` — Zustand store with `isDark` state and `toggleTheme()` action, persisted to localStorage
- `src/app/globals.css` — CSS custom properties for both light (`:root`) and dark (`.dark`) themes
- Toggle in Navbar (Sun/Moon icons)
- `Providers.tsx` syncs `isDark` → `document.documentElement.classList`

**Decisions:**
- CSS custom properties for theme switching (no Tailwind dark: prefix needed for custom styles)
- Smooth 0.3s transition on background/color changes
- Theme persisted across sessions

---

### Step 12 — Mobile Responsiveness *(Day 4, Task 3)*
**What:** Fully responsive design across all screen sizes.

**Code Explanation:**
- Tailwind responsive utilities used throughout: `sm:`, `md:`, `lg:` breakpoints
- Navbar collapses to hamburger menu on mobile
- Grid layouts adapt: 1-col mobile → 2-col tablet → 3-col desktop
- Map and booking panels stack vertically on mobile

**Decisions:**
- Mobile-first approach
- Hamburger menu with animated slide-down on mobile
- Touch-friendly tap targets (min 44px)

---

### Step 13 — TypeScript End-to-End *(Day 4, Task 4)*
**What:** Complete TypeScript type safety across the entire codebase.

**Code Explanation:**
- `src/types/index.ts` — 25+ interfaces/types: `User`, `Ride`, `Driver`, `Vehicle`, `Location`, `FareEstimate`, `PaymentMethod`, `ChatMessage`, `AppNotification`, `LoyaltyProfile`, `Reward`, store state types, etc.
- All components, stores, API functions, and utilities fully typed
- `tsconfig.json` with `strict: true`

**Decisions:**
- Centralized types in single file for easy imports
- Union types for enums (`RideType`, `RideStatus`, `NotificationType`)
- Generic API request function with type parameter

---

### Part B — Additional Features

#### Real-Time Ride Tracking
- Map shows driver location with custom blue marker
- Route visualization between pickup and destination
- `MapView` component accepts `driverLocation` prop for tracking

#### Loyalty Program
- `src/app/dashboard/loyalty/page.tsx` — Points, tier progression (Bronze → Platinum), redeemable rewards
- Progress bar to next tier
- Point-based reward redemption system

#### Accessibility
- Semantic HTML with proper headings, labels, and ARIA attributes
- `aria-label` on icon buttons
- Keyboard navigable interface
- Screen-reader friendly text alternatives

---

### Deployment Configuration
**Platform:** Vercel (recommended for Next.js)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Environment Variables to set in Vercel:**
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_SOCKET_URL`

---

## 📊 Tasks Completed

### Part A — Basic Tasks ✅
- [x] User Authentication (DummyJSON API)
- [x] Ride Booking (Leaflet map, fare estimation)
- [x] Ride History (filterable, searchable)
- [x] Profile Management (edit, statistics)
- [x] Payment Integration (Stripe sandbox)
- [x] Ride Sharing (co-riders, fare split)
- [x] Feedback System (star rating, comments)
- [x] Notification System (toasts + center)
- [x] Live Chat (Socket.IO architecture)
- [x] Dark Mode (persisted toggle)
- [x] Mobile Responsiveness (all breakpoints)
- [x] TypeScript Support (end-to-end strict)

### Part B — Additional Features ✅
- [x] Real-Time Ride Tracking (map markers)
- [x] Loyalty Program (points, tiers, rewards)
- [x] Accessibility Features (ARIA, keyboard nav)

---

## 🎨 Design Decisions
- **Color Theme:** Olive/Green (#6d7c48 primary, #8a9a5d accent)
- **Typography:** Inter font, clean hierarchy
- **Shadows:** Soft, subtle box-shadows
- **Border Radius:** 12-16px for modern card feel
- **Spacing:** Consistent 4/6/8px grid
- **Animations:** Fade-in, slide-up transitions

---

*Built with ❤️ using Next.js, TypeScript, and Tailwind CSS*

# 🚗 RideShare — Modern Ride-Sharing Web Application

A full-featured ride-sharing frontend built with **Next.js 16**, **TypeScript**, and **Tailwind CSS v4**. Localized for the Indian market with Delhi landmarks, INR currency, and Indian driver profiles.

---

## 📋 Features Implemented (PDF Requirements Mapping)

| # | PDF Requirement | Status | Implementation Details |
|---|----------------|--------|----------------------|
| 1 | **User Authentication** | ✅ | Login/Register via DummyJSON API, JWT tokens, auto-refresh, persistent sessions (Zustand) |
| 2 | **Ride Booking with Map** | ✅ | Leaflet/OpenStreetMap, click-to-select, reverse geocoding (Nominatim), popular Delhi locations |
| 3 | **Ride History** | ✅ | Full ride log with status badges, fare breakdown, rating display, filter/search |
| 4 | **User Profile Management** | ✅ | View/edit profile, avatar, address, phone — persisted to store |
| 5 | **Payment Integration (Stripe)** | ✅ | Real Stripe Elements (`@stripe/react-stripe-js`), `CardElement`, `createPaymentMethod`, test keys |
| 6 | **Ride Sharing / Carpooling** | ✅ | Browse/post shared rides, join rides, split fare display |
| 7 | **Feedback & Rating System** | ✅ | Star rating + text feedback per ride, ride summary before rating |
| 8 | **Notifications** | ✅ | In-app notification center, unread badges, mark read/dismiss, notification types |
| 9 | **Real-time Chat (Socket.IO)** | ✅ | `socket.io-client` with real connection attempt + graceful fallback to simulation |
| 10 | **Dark Mode** | ✅ | System-aware + manual toggle, CSS custom properties, persisted preference |
| 11 | **Mobile Responsive** | ✅ | Hamburger menu, responsive grids, touch-friendly targets, `whitespace-nowrap` nav |
| 12 | **TypeScript (Strict)** | ✅ | `"strict": true`, comprehensive interfaces in `types/index.ts`, zero `any` |
| 13 | **Real-time Driver Tracking** | ✅ | Simulated driver movement on map (`setInterval` interpolation toward pickup) |
| 14 | **Loyalty / Rewards Program** | ✅ | Points, tiers (Silver/Gold/Platinum), rewards catalog, progress tracking |
| 15 | **AI Assistant (OpenAI)** | ✅ | AI ride assistant with OpenAI API integration + smart local fallback responses |
| 16 | **Accessibility (WCAG)** | ✅ | Skip-to-content, `aria-label`, `htmlFor`, `role`, `aria-live`, `aria-expanded`, keyboard nav |
| 17 | **Page Transitions** | ✅ | framer-motion `AnimatePresence` + page transition wrapper |
| 18 | **Form Validations** | ✅ | Client-side validation on login (username length, password length) and register (email regex, password match) |
| 19 | **Unit & Integration Tests** | ✅ | Vitest + Testing Library, 30 tests passing (utils unit + ride store integration) |

---

## 🛠 Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Next.js 16.1.6 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 with `@theme` custom palette |
| State Management | Zustand (persisted with `zustand/middleware`) |
| Maps | Leaflet + OpenStreetMap + Nominatim geocoding |
| Payments | Stripe Elements (`@stripe/react-stripe-js`) |
| Real-time | Socket.IO Client (`socket.io-client`) |
| AI | OpenAI GPT-3.5-turbo API (with local fallback) |
| Animations | framer-motion |
| Icons | lucide-react |
| Toasts | react-hot-toast |
| Testing | Vitest + @testing-library/react + jsdom |
| Auth API | DummyJSON (https://dummyjson.com) |

---

## 📁 Project Structure

```
rideshare/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (skip-to-content, providers)
│   │   ├── page.tsx                # Landing/redirect page
│   │   ├── globals.css             # Tailwind v4 with @theme olive palette
│   │   ├── login/page.tsx          # Login form with validation
│   │   ├── register/page.tsx       # Registration form with validation
│   │   └── dashboard/
│   │       ├── layout.tsx          # Auth guard + Navbar + PageTransition
│   │       ├── page.tsx            # Ride booking + map + fare estimates + driver tracking
│   │       ├── history/page.tsx    # Ride history log
│   │       ├── profile/page.tsx    # User profile management
│   │       ├── payments/page.tsx   # Stripe Elements payment methods
│   │       ├── ride-share/page.tsx # Carpooling / shared rides
│   │       ├── feedback/page.tsx   # Rate & review rides
│   │       ├── chat/page.tsx       # Socket.IO real-time chat
│   │       ├── loyalty/page.tsx    # Rewards & loyalty program
│   │       ├── notifications/page.tsx # Notification center
│   │       └── ai-assistant/page.tsx  # OpenAI-powered ride assistant
│   ├── components/
│   │   ├── Providers.tsx           # Theme + toast providers
│   │   ├── layout/Navbar.tsx       # Top navigation bar
│   │   ├── booking/MapView.tsx     # Leaflet map component
│   │   └── motion/PageTransition.tsx # framer-motion page wrapper
│   ├── store/
│   │   ├── authStore.ts            # Authentication state (Zustand)
│   │   ├── rideStore.ts            # Ride booking/history state
│   │   ├── notificationStore.ts    # Notifications state
│   │   └── themeStore.ts           # Dark mode preference
│   ├── lib/
│   │   ├── api.ts                  # DummyJSON API client
│   │   └── utils.ts                # Utility functions (currency, distance, fare, etc.)
│   ├── data/
│   │   └── mockData.ts             # Delhi locations, drivers, vehicles, loyalty data
│   ├── types/
│   │   └── index.ts                # All TypeScript interfaces
│   └── __tests__/
│       ├── setup.ts                # Test setup (jest-dom)
│       ├── utils.test.ts           # Unit tests for utility functions (22 tests)
│       └── rideStore.test.ts       # Integration tests for ride store (8 tests)
├── .env.local                      # API keys (Stripe, Socket, OpenAI)
├── vitest.config.ts                # Vitest configuration
├── tsconfig.json                   # TypeScript config (strict)
├── tailwind.config.ts              # Tailwind v4 config
└── package.json                    # Scripts: dev, build, test, lint
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ 
- **npm** 9+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd rideshare

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials
| Field | Value |
|-------|-------|
| Username | `emilys` |
| Password | `emilyspass` |

### Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=https://dummyjson.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_key_here
```

---

## 🧪 Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch
```

**Test coverage:** 30 tests across 2 test suites:
- `utils.test.ts` — 22 unit tests (generateId, formatCurrency, calculateDistance, estimateFare, clamp, getInitials)
- `rideStore.test.ts` — 8 integration tests (bookRide, cancelRide, completeRide, rateRide, calculateFares)

---

## 🏗 Build for Production

```bash
npm run build
npm start
```

---

## 🇮🇳 Indian Localization

- **User:** Gauri Sharma (overrides DummyJSON default)
- **Currency:** ₹ INR with `en-IN` locale formatting
- **Locations:** India Gate, Connaught Place, Red Fort, Lotus Temple, Qutub Minar, Chandni Chowk, Hauz Khas, Karol Bagh
- **Map center:** Delhi [28.6139, 77.2090]
- **Drivers:** Arjun Sharma, Sneha Gupta, Rahul Verma, Priya Patel, Vikram Singh
- **Vehicle plates:** Delhi format (DL-XX-XX-XXXX)

---

## 📝 Key Implementation Notes

1. **DummyJSON API:** Real REST API for auth — login returns JWT tokens, `/auth/me` fetches profile. Registration simulates with fallback credentials since DummyJSON doesn't support real sign-up.

2. **Stripe Integration:** Uses Stripe Elements in test mode. The `CardElement` renders a real Stripe-hosted input. `createPaymentMethod` generates real test payment method IDs.

3. **Socket.IO:** Client attempts real WebSocket connection to `NEXT_PUBLIC_SOCKET_URL`. On connection failure (expected in demo), gracefully falls back to simulated driver responses.

4. **OpenAI:** AI assistant page calls OpenAI API when key is configured. Falls back to comprehensive local response engine covering fares, routes, peak hours, safety, loyalty, and ride sharing.

5. **Real-time Tracking:** After booking, driver location is simulated via `setInterval` interpolating from a random nearby point toward the pickup location, rendered as a car marker on the Leaflet map.

6. **Dark Mode:** Implemented via CSS custom properties (`--bg`, `--fg`, `--card-bg`, etc.) toggled by a `.dark` class on `<html>`. Persisted in Zustand store.

---

## 📄 License

This project was built as an academic assignment submission.


# 💎 LocalGems — React + Vite

A community talent discovery platform built with **React 18 + Vite**.

## Features

- **Discover** — Browse and filter local talent by skill, level, and search
- **Talent Profiles** — Full profile page with About / Reviews / Portfolio tabs
- **Bookings** — Book talent with a 2-step modal; track status (Pending / Confirmed / Completed / Cancelled)
- **Reviews** — Star-rating system with review form; per-talent rating breakdown
- **Messages** — Real-time-style chat with simulated talent replies
- **Members** — Public community directory with messaging
- **Admin Panel** — Manage talent, events, bookings, reviews, users, and reports

## Project Structure

```
src/
├── App.jsx                      # Root router + global state
├── main.jsx                     # React entry point
├── styles/
│   └── global.css               # All shared CSS
├── data/
│   ├── talents.js               # Talent data + filter constants
│   ├── events.js                # Event requests data
│   ├── users.js                 # Mock user data
│   ├── bookings.js              # Mock bookings data
│   └── reviews.js               # Mock reviews data
├── components/
│   ├── Navbar.jsx               # Top navigation bar
│   ├── TalentCard.jsx           # Talent grid card
│   ├── TalentModal.jsx          # Quick-view talent modal
│   ├── BookingModal.jsx         # 2-step booking modal
│   ├── LoginModal.jsx           # Login / Register modal
│   ├── ReviewModal.jsx          # Star-rating review form
│   ├── StarRating.jsx           # Read-only star display
│   └── Toast.jsx                # Auto-dismiss notification
└── pages/
    ├── HomePage.jsx             # Landing page with hero + featured
    ├── DiscoverPage.jsx         # Filterable talent grid
    ├── EventsPage.jsx           # Event requests listing
    ├── TalentProfilePage.jsx    # Full talent profile (tabs)
    ├── BookingsPage.jsx         # User bookings with filters
    ├── MessagesPage.jsx         # Chat interface
    ├── UsersPage.jsx            # Community members directory
    └── admin/
        ├── AdminPanel.jsx       # Admin shell + sidebar
        ├── AdminOverview.jsx    # Dashboard stats + activity
        ├── AdminTalents.jsx     # Talent management table
        ├── AdminEvents.jsx      # Event status management
        ├── AdminBookings.jsx    # Booking management table
        ├── AdminReviews.jsx     # Review moderation table
        ├── AdminUsers.jsx       # User management + suspend
        ├── AdminReports.jsx     # Analytics bar charts
        └── AdminSettings.jsx    # Platform config + toggles
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage Tips

- Click the **☰ hamburger** icon (top-left) to enter the **Admin Panel**
- Click **Login / Join Free** to authenticate (any name/email works)
- After logging in, **Bookings** and **Messages** tabs appear in the navbar
- Click **View Profile** on any talent card to see the full profile page
- Completed bookings show a **⭐ Review** button in the Bookings page

## Environment variables

Create a `.env` file in the project root (or copy `.env.example`) to override API endpoints used by the frontend.

Required/optional vars:
- `VITE_API_URL` — base URL used by most API calls (default in `.env.example`: `http://localhost:5000/api`).
- `VITE_STATS_URL` — base URL for the stats endpoint (used for `POST /users/stats`). If your backend exposes stats without the `/api` prefix set this to e.g. `http://localhost:5000`.

Example:
```
VITE_API_URL=http://localhost:5000/api
VITE_STATS_URL=http://localhost:5000
```

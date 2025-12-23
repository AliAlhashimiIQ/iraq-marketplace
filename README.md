# Iraq Marketplace MVP

A lean MVP Iraq-focused classifieds marketplace mobile app built with Expo React Native and Supabase.

## Tech Stack

- **Frontend**: Expo React Native + TypeScript
- **Styling**: NativeWind (Tailwind for RN)
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **Forms**: React Hook Form + Zod validation
- **Data Fetching**: TanStack Query
- **Backend**: Supabase (Auth, Postgres, Storage, Realtime)
- **Localization**: Arabic (Iraqi) default with RTL + English toggle

## Features

- ✅ Email/password authentication with session persistence
- ✅ Listings CRUD (create, edit, delete)
- ✅ Feed with pagination, pull-to-refresh
- ✅ Search with filters (category, city, condition, price)
- ✅ Sorting (newest, price low-high, price high-low)
- ✅ Image upload (up to 8 images per listing)
- ✅ Favorites (save/unsave listings)
- ✅ Messaging with Realtime subscription
- ✅ Report listing functionality
- ✅ Bump listing (24h cooldown)
- ✅ Arabic/English language toggle with RTL support

## Project Structure

```
iraq-marketplace/
├── App.tsx                     # Entry point with providers
├── src/
│   ├── api/                    # Supabase API functions
│   │   ├── auth.ts
│   │   ├── listings.ts
│   │   ├── favorites.ts
│   │   ├── messages.ts
│   │   ├── reports.ts
│   │   └── storage.ts
│   ├── components/             # Reusable UI components
│   ├── context/               # React contexts (Auth, I18n)
│   ├── hooks/                 # Custom hooks with TanStack Query
│   ├── lib/                   # Utilities (supabase, i18n, format, constants)
│   ├── navigation/            # Navigation structure
│   ├── screens/               # Screen components
│   └── types/                 # TypeScript interfaces
└── supabase/
    └── migrations/            # SQL migrations
        ├── 0001_init.sql      # Schema + RLS policies
        └── 0002_seed.sql      # Seed data (categories, attributes)
```

## Setup Instructions

### 1. Supabase Project Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migrations in order:
   - Copy contents of `supabase/migrations/0001_init.sql` and execute
   - Copy contents of `supabase/migrations/0002_seed.sql` and execute
3. Create a Storage bucket:
   - Go to Storage → New Bucket
   - Name: `listing-images`
   - Make it **Public**
4. Copy your project URL and anon key from Settings → API

### 2. Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Add your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the App

```bash
npx expo start
```

Scan the QR code with Expo Go app (iOS/Android) or use a simulator.

## Database Schema

### Core Tables
- `profiles` - User profiles linked to auth.users
- `categories` - Hierarchical categories with Arabic/English names
- `listings` - Classified listings with all details
- `listing_images` - Images for listings (stored in Supabase Storage)
- `favorites` - User saved listings
- `reports` - Reported listings
- `conversations` - Messaging threads
- `messages` - Individual messages

### Attribute Tables (for future Sahibinden-like features)
- `category_attributes` - Dynamic attributes per category
- `attribute_options` - Options for select-type attributes
- `listing_attribute_values` - Attribute values for listings

### Security (RLS Policies)
All tables have Row Level Security enabled:
- Listings: Public read (active only), owners can CRUD
- Favorites: Only owner can read/write
- Messages: Only participants can read/write
- Reports: Authenticated users can create, read own

## Iraqi Context

- **Cities**: Baghdad, Basra, Mosul, Erbil, Najaf, Karbala, Kirkuk, Sulaymaniyah, etc.
- **Currency**: IQD (default), USD supported
- **Language**: Arabic default with RTL, English toggle available

## Next Steps to Become Fully Sahibinden-like

1. **Dynamic Attribute UI**
   - Fetch category attributes when category selected
   - Render dynamic form fields based on data_type
   - Display attributes on listing detail

2. **Category-Specific Forms**
   - Specialized forms for Cars, Real Estate, Jobs
   - Hierarchical categories (make → model → variant)

3. **Search Improvements**
   - Full-text search with PostgreSQL tsvector
   - Filter by attributes
   - Saved searches with notifications

4. **Additional Features**
   - Phone verification via OTP
   - Push notifications
   - Image optimization
   - Promoted listings
   - Admin panel
   - Analytics

## License

MIT

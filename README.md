# StayHere.ai (V1 Stable)

StayHere.ai is an AI-powered travel planning platform that generates personalized trip itineraries based on user preferences.

## Features

- **AI Trip Generation**: Create detailed day-by-day itineraries.
- **Real-time Pricing**: Integration with flight and hotel data.
- **User Accounts**: Save and manage your trips.
- **Partner System**: Affiliate program for travel influencers.
- **PDF Export**: Download your itineraries for offline use.

## Getting Started

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Set up environment variables**:
    Copy `.env.example` to `.env` and fill in the required keys (Supabase, OpenAI, etc.).

3.  **Initialize Database**:
    ```bash
    npx tsx scripts/setup-db.ts
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `pages/`: Application routes and views.
- `components/`: Reusable UI components (V2 components in `components/trip-v2`).
- `lib/`: Core logic, services, and utilities.
- `scripts/`: Database setup and validation scripts.
- `types/`: TypeScript definitions.

## Documentation

- [Admin Partner Guide](./ADMIN_PARTNER_GUIDE.md)


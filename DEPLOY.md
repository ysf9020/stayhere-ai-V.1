# How to Deploy StayHere.ai to Vercel

This guide will help you deploy your application to a live URL using Vercel, the best platform for Next.js apps.

## Prerequisites
- A [GitHub](https://github.com/) account.
- A [Vercel](https://vercel.com/) account.

## Step 1: Push your code to GitHub
1.  Initialize a git repository if you haven't already (you likely have).
2.  Commit your changes:
    ```bash
    git add .
    git commit -m "Ready for deployment"
    ```
3.  Create a new repository on GitHub.
4.  Push your code:
    ```bash
    git remote add origin <your-github-repo-url>
    git branch -M main
    git push -u origin main
    ```

## Step 2: Import Project to Vercel
1.  Log in to your Vercel dashboard.
2.  Click **"Add New..."** -> **"Project"**.
3.  Select your GitHub repository (`stayhereai`).
4.  Click **"Import"**.

## Step 3: Configure Environment Variables
**CRITICAL STEP**: You must add the following environment variables in the Vercel "Environment Variables" section before clicking Deploy. Copy the values from your local `.env.local` file.

| Variable Name | Description |
| :--- | :--- |
| `OPENAI_API_KEY` | Your OpenAI API Key |
| `AI_INTEGRATIONS_OPENAI_API_KEY` | Same as above (for integration) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key |
| `SESSION_SECRET` | Secret for session signing |
| `DATABASE_URL` | PostgreSQL Connection String |
| `AMADEUS_API_KEY` | Amadeus Flight API Key |
| `AMADEUS_API_SECRET` | Amadeus Flight API Secret |
| `GOOGLE_PLACES_API_KEY` | Google Places API Key |
| `VIATOR_API_KEY` | Viator API Key |
| `VIATOR_SANDBOX_KEY` | Viator Sandbox Key |
| `VIATOR_PARTNER_ID` | Viator Partner ID |
| `RAPIDAPI_KEY` | RapidAPI Key |

## Step 4: Deploy
1.  Leave the **Build and Output Settings** as default (Framework Preset: Next.js).
2.  Click **"Deploy"**.
3.  Wait for the build to complete.
4.  **Success!** Your app is now live at `https://your-project-name.vercel.app`.

## Troubleshooting
- **Build Fails?** Check the "Build Logs" in Vercel.
- **App Crashes?** Check the "Runtime Logs" and ensure all Environment Variables are correct.

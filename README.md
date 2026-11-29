# HekaMama (prototype)

Vite + React + TypeScript + Supabase. **All data is fictional/test data. This is not a clinical service.**

## Run
```bash
npm install
npm run dev      # http://localhost:5173
```
`.env.local` holds your Supabase URL and *publishable* key (see `.env.example`). It is git-ignored.
Never put a `service_role` key in this project.

## Implemented
- Email sign-up/sign-in (Supabase Auth); a `profiles` row is created automatically
- Cycle tracker: log/delete periods; average cycle and period length, next period, ovulation and fertile window (estimates only)
- Blood pressure log with severity flags
- Assistant with scripted triage (swap `src/lib/triage.ts` for a real AI API); chats saved to `chat_messages`
- Learn library read from `learn_articles`

## Database
Schema and row-level security are already applied in Supabase (profiles, cycle_logs, daily_logs, bp_readings, appointments, medical_records, messages, chat_messages, sharing_consents, doctors, learn_articles, facilities_demo). Users can only access their own rows.

## Not built yet
Calendar grid, pregnancy tracker, EPDS wellbeing, C-section monitor, EMR dashboard, emergency demo, partner mode, voice, offline sync, Kinyarwanda UI, MediCare screens.

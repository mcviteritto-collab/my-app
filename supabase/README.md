# Server setup for accounts and Friends

1. In the project folder, run `npx eas-cli@latest integrations:supabase:connect`.
   It signs you in to Supabase (or has you create a free account), creates the project,
   installs @supabase/supabase-js and saves EXPO_PUBLIC_SUPABASE_URL and
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY for your builds.
2. Open the project (`npx eas-cli@latest integrations:supabase:dashboard`), go to SQL Editor, paste
   `migrations/20261210000000_friends.sql` and run it once.
3. Email confirmation: new Supabase projects make people tap a link in an email before their first log-in.
   Either turn it off (Authentication → Sign In / Providers → Email → Confirm email) or set your website
   as the Site URL (Authentication → URL Configuration) so the link lands somewhere friendly.
4. Reports from members show up in Table Editor → reports. Apple expects you to act on them promptly.

Without step 1 the app keeps working with on-phone accounts and the Friends tab says "Coming soon".

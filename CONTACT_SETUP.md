# Contact Form Setup

The form sends messages through a Supabase Edge Function and Resend. Mail credentials stay in Supabase; do not put them in `supabase.js` or other browser files.

## Configure the services

1. Create a Supabase project and copy its project URL and anon/public key from Project Settings > API.
2. Replace `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `supabase.js` with those project values.
3. Create a Resend account and verify a sender domain. Choose a sender address on that verified domain.
4. Install and authenticate the Supabase CLI, then link this folder to the project:

   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   ```

5. Add the Resend API key and verified sender address as server-side function secrets, then deploy:

   ```sh
   supabase secrets set RESEND_API_KEY=re_your_key CONTACT_FROM_EMAIL="Deep Sarkhel <contact@your-verified-domain.com>"
   supabase functions deploy send-contact
   ```

`send-contact` delivers messages to `deepsarkhel5@gmail.com`; visitor replies go to the email address entered in the form. Keep `RESEND_API_KEY` private. The Supabase URL and anon key are public client settings, not secrets.

The function is public so visitors can submit without an account. Before a high-traffic launch, add a CAPTCHA or server-side rate limiting to reduce spam.
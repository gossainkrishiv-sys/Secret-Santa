# Secret Santa Wishlist — setup

This is a public, shared wishlist website. Everyone uses the same URL; entries are stored in Supabase, not in an individual browser, so all visitors see the same list. New entries appear live.

## 1. Create the shared database
1. Go to https://supabase.com and create a free project.
2. Open **SQL Editor → New query**.
3. Paste all the contents of `setup.sql` and run it. This creates the table and public read/insert permissions.

## 2. Connect the website
1. In Supabase, open **Project Settings → API** (or **Data API**).
2. Copy the **Project URL** and the **anon/public key**. Never use the `service_role` key in a website.
3. Open `index.html` and replace:
   - `YOUR_SUPABASE_URL` with your Project URL
   - `YOUR_SUPABASE_ANON_KEY` with your anon/public key

## 3. Publish it for everybody
1. Create a free account at https://app.netlify.com/drop
2. Drag the whole `secret_santa_wishlist` folder onto the page (or deploy it from GitHub).
3. Netlify gives you a public website URL. Share that URL with everyone.

## Important
- This setup is intentionally public: anyone who has the URL can view the wishlists and submit entries.
- There is no login and no edit/delete feature. Public submissions can be spammed; use this for a trusted group and avoid personal information.
- If you need to correct or remove an entry, use the Supabase Table Editor.
- To reduce spam or let each person edit only their own entry, add authentication or an invite code before sharing widely.

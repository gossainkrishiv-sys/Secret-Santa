# 🎅 Secret Santa Wishlist

A dark-themed, animated Secret Santa wishlist. Everyone adds their name, interest category, the product they want, its cost and a link, and everyone can browse the wishes.

## Features
- 🌙 Dark theme with animated snowfall, shimmering title and card hover effects
- 🏷️ Interest categories (Robotics, Gaming, Books, Music, …) with filter chips
- 🔍 Search by name or product
- 💰 Cost per gift in ₹ plus a running total budget
- 🔗 Clickable product links (only http/https links are allowed)
- ♿ Respects "reduce motion" accessibility settings

## Run locally
Just open `index.html` in a browser. No build step needed.

## Publish on GitHub Pages
1. Create a new repo on GitHub (e.g. `secret-santa-wishlist`) and upload `index.html`, `style.css`, `script.js` and `README.md`.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site will be live at `https://<your-username>.github.io/secret-santa-wishlist/`.

## Important: where data is stored
This version saves wishes in each visitor's browser (`localStorage`). That means:
- Everyone on the **same browser/device** sees the same list.
- Other people on **other devices** will not see your entries yet.

To let everyone see everyone's wishes live, the data needs a shared backend. Good free options:
- **Firebase Firestore** (real-time database, works with static sites)
- **Supabase** (Postgres with a JS client)

Swap the `loadWishes` / `saveWishes` functions in `script.js` for calls to your backend and the rest of the app stays the same.

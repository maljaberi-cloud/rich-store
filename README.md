# Rich (`ريتش`) — Free HTTPS Smart Store Redirect Page

Lightweight, zero-dependency, **\$0/forever** smart-redirect landing page so shared Rich store links are **100% clickable inside WhatsApp, Instagram, Snapchat, and SMS** before you purchase a custom domain.

## How It Works
1. A buyer or merchant shares a store link like:
   `https://<your-free-domain>/?id=<store_uuid>`
   *(Also supports `/store/<store_uuid>` or `/s/<store_uuid>` on Vercel.)*
2. The page loads Rich's live store name, verified badge, bio, and logo directly from Supabase and automatically launches the Rich app straight into `newstoreeeT`:
   - **iOS:** `richapp://rich.app/newstoreeeT?storeId=<store_uuid>`
   - **Android:** Chrome `intent://` deep link targeting `com.mycompany.rich2026818` with clean fallback (no broken browser error page if the app isn't installed).
3. If the visitor doesn't have Rich installed yet, they see a clean branded Arabic card with **"فتح المتجر في تطبيق ريتش"** + App Store / Google Play download buttons.

## Deploy Free in 60 Seconds (Pick Any One)
- **Option 1 — Vercel (Recommended, free HTTPS + `/s/:id` pretty URLs):**
  Deploy this folder (`rich_store_links`) via [vercel.com/new](https://vercel.com/new) (or `npx vercel --prod` inside `rich_store_links`). You immediately get a clean HTTPS URL like `https://rich-store-links.vercel.app`.
- **Option 2 — Cloudflare Pages (Free drag-and-drop):**
  Go to Cloudflare Dashboard → **Workers & Pages → Create → Pages → Direct Upload**, drag the `rich_store_links` folder in, and get `https://<project>.pages.dev` (automatically applies `_headers`).
- **Option 3 — GitHub Pages (Free inside your existing repo):**
  Put these files in a `store/` folder on your GitHub Pages repo so links work at `https://<user>.github.io/<repo>/store/?id=<store_uuid>`.

## Connect to Your Rich App (1 Line in Supabase)
Once deployed, paste your live HTTPS URL into `public.platform_settings.share_base_url`:

```sql
UPDATE public.platform_settings
SET share_base_url = 'https://your-deployed-url.vercel.app'
WHERE key = 'global';
```

Every Rich app user immediately starts sharing clickable HTTPS links — **no App Store or Play Store rebuild needed**. When you later buy a custom domain (e.g. `richye.com`), attach it to the same host and update `share_base_url` in one second.

## Optional: Add App Store / Google Play URLs
Open `app.js` and fill in `iosAppStoreUrl` and `androidPlayStoreUrl` inside `CONFIG` once your store listings are live.

# Zeina store (KOPA demo)

React + Vite storefront and admin console on Supabase. Deployed on Vercel project `kopa-demo-store`.

## Update flow
1. Edit files in `src/`.
2. `npm install` (first time), then `npm run build` to check it compiles.
3. Deploy: `npx vercel --prod` from this folder, or push to a Git repo connected to Vercel.

## Where things live
- `src/content/defaults.js`  editable marketing text (admin: Site tab overrides it, table `site_content`)
- `src/lib/strings.js`       fixed storefront text, Arabic and English
- `src/admin/adminLang.jsx`  admin console text
- `src/pages/`               storefront pages; `src/admin/` admin tabs
- `src/styles/`              base.css (tokens), store.css, admin.css
- `vercel.json`              security headers (the admin preview needs frame-ancestors 'self')

## Database (Supabase project jecmnpuxmklvbwhfvajr)
Tables: settings, categories, products, orders, order_items, order_events, admins, shipping_rates, site_content.
Functions: place_order, track_order, set_order_status, is_admin. All tables use Row Level Security.

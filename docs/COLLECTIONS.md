# Curated sections and articles

U Akciji and Popularno are separate from product categories. Open /admin/akcija and /admin/popularno to edit titles, visibility, product selection, ordering and sale percentages. The first six sale products (five popular products) appear on the homepage; dedicated pages paginate the full selection. Draft products stay hidden. Catalogs without collection metadata start with six available products in U Akciji, retaining existing discount percentages or using sample discounts from 10% to 25%. Saved selections, including intentionally empty ones, are preserved. The bundled demo contains six sale products.

Before deploying, rerun supabase/products.sql in the Supabase SQL editor to update save_admin_content so it persists collections metadata. This preserves products, catalog content and admin users. Deploy the frontend together with that database change. No remote database changes were performed locally.

Manage articles at /admin/clanci. The homepage and /clanci paginate articles six at a time. Existing /savjeti links remain supported.

Five additional sample articles are included in public/catalog.json. To add the same editable articles to an existing live catalog, run supabase/seed-articles.sql in the Supabase SQL Editor. It appends only missing article IDs and preserves existing articles and all other catalog data.

Dark theme: use the persistent theme toggle in the lower-right corner; the initial theme follows the system. Both admin and storefront support dark mode. Sale and popular homepage rows use compact cards with horizontal scrolling on narrow screens. All discounted products show a circular percentage badge and regular/current prices; individual product editing also accepts a new discount percentage.

The five prepared articles now initialize in the live catalog read path as well as the demo. Apply the latest products.sql when deploying to persist articleSeedVersion during admin saves, so intentionally deleted starter articles stay deleted. Existing article IDs and edits are preserved.


## Homepage carousel

The main image now cycles through three slides every 6.5 seconds. The first slide uses the existing catalog hero image. Edit campaign images, captions, and destinations in src/lib/hero-slides.ts. This is frontend campaign content; there is no new admin editor or SQL migration. Arrow keys, swipe gestures, arrows and slide selectors allow manual navigation. Hover pauses temporarily; keyboard focus or manual navigation stops autoplay until Play is selected. Hidden tabs and reduced-motion preferences disable automatic rotation.

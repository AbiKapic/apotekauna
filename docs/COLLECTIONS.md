# Curated sections and articles

U Akciji and Popularno are separate from product categories. Open /admin/akcija and /admin/popularno to edit titles, visibility, product selection, ordering and sale percentages. The first six sale products (five popular products) appear on the homepage; dedicated pages paginate the full selection. Draft products stay hidden. Catalogs without collection metadata start with six available products in U Akciji, retaining existing discount percentages or using a starter 10% discount. Saved selections, including intentionally empty ones, are preserved. The bundled demo contains six sale products.

Before deploying, rerun supabase/products.sql in the Supabase SQL editor to update save_admin_content so it persists collections metadata. This preserves products, catalog content and admin users. Deploy the frontend together with that database change. No remote database changes were performed locally.

Manage articles at /admin/clanci. The homepage and /clanci paginate articles six at a time. Existing /savjeti links remain supported.

Five additional sample articles are included in public/catalog.json. To add the same editable articles to an existing live catalog, run supabase/seed-articles.sql in the Supabase SQL Editor. It appends only missing article IDs and preserves existing articles and all other catalog data.

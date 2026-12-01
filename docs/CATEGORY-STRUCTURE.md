# Category structure — step one

The supplied Zdravlje list is implemented as one parent with 15 subcategories. Existing category IDs and product assignments are preserved; matching Imunitet and Vitamini i minerali categories become children of Zdravlje. Other existing categories stay in place. Products are not automatically reclassified. The homepage lists main categories; the category directory groups subcategories under their parent. Parent product filters include descendants. Admin category editing supports choosing a parent and blocks cycles and deleting parents with children.

The loader initializes the supplied structure for existing catalogs and the bundled demo. Rerun the current supabase/products.sql before saving admin changes to persist categorySeedVersion, which prevents removed starter categories from being recreated. No remote database mutation has been performed.

Upotrebna forma, Starosna dob i spol, Sastojci and Alergeni are separate filter dimensions. They have not been added as categories or activated as filters in this step. Reference product counts, prices and products are not imported. No regulatory eligibility is inferred from category placement.

Only Zdravlje is confirmed from the user's full list. Other reference branches remain pending exact lists; docs/reference-categories.json records the partial reference inventory.

## Additional supplied branches

Added Aparati i pomagala (9 subcategories), Sport i rekreacija (8), and Ljepota i njega (7), for 39 confirmed subcategories across four main groups including Zdravlje. Names follow the user-supplied lists, including Aminokiseline i Proteini. Initialization now uses categorySeedVersion 2; prior health edits and deletions are preserved. Existing Njega i ljepota and Zaštita od sunca IDs are reused for Ljepota i njega and Sunce i more so product assignments keep working. Other legacy groups remain available. Same-named categories in different branches, such as Vitamini i minerali and Ostalo, have separate IDs. No filter counts, products or eligibility decisions are imported. The previously updated products.sql already persists this seed version. No remote database changes have been performed.

## Legacy standalone cleanup

Version 3 removes old standalone roots without children while protecting the four supplied main groups and all subcategories. Products assigned to removed roots move to the general Zdravlje group without changing publication status, prices or other data. The admin retains the original database product baseline so its next save sends those category changes together with metadata in the existing save transaction. The local public demo is updated; no live records are changed until an authorized admin saves. Cleanup runs only once, so newly created standalone categories remain possible afterward.

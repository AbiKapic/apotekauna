# Product categorization

The audit covers 2,456 local import records in imports/products.json. It uses product-name evidence, a small amount of previously cached manufacturer information, and the 39 supplied subcategories. No online request or scraping is performed by the classifier or audit script. The original source VRSTA/GRUPE values are not treated as reliable webshop categories.

## Review and apply

1. Run the updated supabase/products.sql before deploying this feature. It preserves product provenance and now saves review_flags, including manual category confirmations.
2. Open /admin/razvrstavanje. It reads the actual connected catalog, including drafts, and shows current categories, suggested categories and reasons. The live totals can differ from the older local import.
3. Click a product name to edit it. Select a category and confirm it using the category-confirmation checkbox. Changing the selected category also confirms it. Confirmed assignments receive category_manual and are preserved by later passes.
4. Primijeni razvrstavanje saves category assignments and review flags in the existing version-checked transaction. Unsupported names go to Zdravlje > Ostalo with category_review; they are not presented as verified specific assignments. The original publication status, prices, images and source identifiers remain unchanged.
5. In product management use Kategorija za pregled, or filter the categorization screen to Ručni pregled, to complete the unresolved cases.

No live database updates have been performed by this local task. A local preview remains connected to the live database, so saving in admin persists live changes.

## Offline audit

Run npm run audit:categories (or node scripts/categorize-products.mjs). Optional arguments select an input JSON file and output directory. It writes imports/categorization/summary.json, assignments.json, report.html and apply-categories.sql. These private files are git-ignored and excluded from the website build/source download. The report includes every record, not only matched names. It is searchable and filterable.

The SQL file is an optional alternative to the admin action. First save the new category metadata in admin. SQL verifies all target category IDs exist, uses an exact ID/name/barcode guard, skips category_manual records, preserves other review flags, and changes only category, review flags and updated_at. The result shows absent IDs and names/barcodes changed since import; use the admin tool for those records. Do not import the old draft status or prices from products.json.

## Accuracy limits

A proposal is a merchandising classification, not pharmacist approval or regulatory clearance. Generic ingredients and foods without a stated indication use the general Ostalo group rather than inventing a disease claim. A dose such as 100 mg is not read as magnesium. Topical vitamin products are not classified as oral vitamins. Baby supplements are not put into baby equipment merely because their name says baby. Medication-style names without sufficient indication remain in the review queue. Regulatory review flags are partial prompts; absence of a flag is not clearance. Status is never automatically changed or approved.

Two explicit cached manufacturer distinctions used: Femmabiotic is grouped under urogenital rather than digestive probiotics, and Miocystinn under hormonal/metabolic support. Evidence is in the previously saved imports/hemofarm-official-details.json; no new fetch was made. Other product-name families are rule-based proposals and require review where unsupported.

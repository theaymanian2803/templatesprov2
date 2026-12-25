# Template package vs source code split (2026-12-24)

## Intent

The marketplace (`www.unccode.site`) currently hands every buyer one file: the full
source zip. The owner wants a $49 website/template package as the standard purchase and
the source code as a separate **+$49** add-on that can be bought with the template or
later from the downloads page.

## Decisions

- `templates.price` remains the website template price ($49). New
  `templates.source_price` (default 49) is the source add-on price.
- `template_downloads` gets a second artifact column, `package_file_url` (prebuilt
  deployable website files). `source_file_url` keeps the source zip.
- `order_items.license_type` values:
  - `regular` — template package only
  - `extended` — template package + source code (price = `price + source_price`)
  - `source` — source-code add-on bought later (price = `source_price`)
- All-Access Pass grants **template packages only**; source code is still a paid add-on.
- Entitlement is resolved server-side in `src/server/entitlements.ts`:
  - package: completed order item for the template, or an All-Access Pass
  - source: completed order item with `license_type` in (`extended`, `source`)
- `recordDownload({ templateId, kind })` returns the gated URL for `package` or `source`
  and records the download with its `kind`.
- Preview page: checkbox "Include source code (+$49)" and two buy buttons; owned
  templates show package download, plus source download or "Add source code" link.
- Cart shows the per-item license and lets you toggle the source add-on.
- Downloads page shows "Download template files", and either "Download source code" or
  "Add source code" (links to the template page).
- Admin Template form gains `Source code add-on price` and a second file upload for the
  website package; existing source upload becomes the source-code zip.

## Non-goals

- Licensing activation (next task).
- Building/uploading the 30 website packages (owner uploads them per template; a helper
  build step can follow).

/**
 * "Admin features" live in one text column (`admin_description`), one feature
 * per line. The admin edits them as rows and the template page prints them as a
 * table, so both sides go through these two functions instead of re-inventing
 * the split.
 *
 * Records written before this format exist as a single paragraph: they parse to
 * a single row and keep rendering, without a migration.
 */
export const adminFeatureRows = (text?: string | null): string[] =>
  (text ?? '')
    .split('\n')
    .map((row) => row.trim())
    .filter(Boolean)

export const adminFeaturesText = (rows: string[]): string | null => {
  const kept = rows.map((row) => row.trim()).filter(Boolean)
  return kept.length ? kept.join('\n') : null
}

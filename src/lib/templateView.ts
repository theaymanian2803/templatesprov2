/**
 * Prefer fresh query data (including `null` for a deleted template) once it
 * exists; otherwise fall back to the template supplied by the route loader.
 */
export function pickTemplate<T>(
  queryTemplate: T | null | undefined,
  loaderTemplate: T | null | undefined,
): T | null {
  if (queryTemplate !== undefined) return queryTemplate
  return loaderTemplate ?? null
}

/**
 * Normalizes whitespace and checks if a search query matches any of the provided fields.
 * Handles leading/trailing spaces, collapsed internal spaces, space-stripped codes/numbers,
 * and multi-word queries across multiple fields.
 */
export function matchesSearchQuery(
  query: string,
  fields: Array<string | null | undefined>
): boolean {
  const normalized = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return true;

  const compactQuery = normalized.replace(/\s+/g, "");
  const tokens = normalized.split(" ");

  const normalizedFields = fields.map((f) =>
    (f ?? "").toLowerCase().replace(/\s+/g, " ").trim()
  );

  // Match whole normalized phrase or space-collapsed value (e.g. "071 1234" -> "0711234")
  const directOrCompactMatch = normalizedFields.some(
    (field) =>
      field.includes(normalized) ||
      field.replace(/\s+/g, "").includes(compactQuery)
  );
  if (directOrCompactMatch) return true;

  // Match all space-separated tokens across the record's searchable fields
  return tokens.every((token) =>
    normalizedFields.some(
      (field) =>
        field.includes(token) || field.replace(/\s+/g, "").includes(token)
    )
  );
}

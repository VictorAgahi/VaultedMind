/**
 * A multi-select value is stored as a JSON array of the picked options.
 * A plain string (a value saved before the field became multi-select) reads as one option.
 */
export function parseMultiSelectValue(
  raw: string | null | undefined,
): string[] {
  const trimmed = raw?.trim() ?? '';
  if (trimmed === '') return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed: string[] | string = JSON.parse(trimmed) as
        | string[]
        | string;
      if (Array.isArray(parsed)) {
        return uniqueOptions(
          parsed.filter((item): item is string => typeof item === 'string'),
        );
      }
    } catch {
      return [trimmed];
    }
  }
  return [trimmed];
}

/** No option picked serializes to an empty value, like any cleared field. */
export function serializeMultiSelectValue(options: readonly string[]): string {
  const unique = uniqueOptions(options);
  return unique.length === 0 ? '' : JSON.stringify(unique);
}

function uniqueOptions(options: readonly string[]): string[] {
  return [...new Set(options.map((option) => option.trim()).filter(Boolean))];
}

import { serializeMultiSelectValue } from './multi-select-value.js';

function splitOn(cell: string, separator: string): string[] {
  return cell
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Turns a CSV cell into the stored value of a multi-select field.
 * ";" is the separator ("Stress; Insomnie"). A comma only splits the cell when every piece is a
 * declared option, so an option that contains a comma is never cut in two.
 */
export function parseImportedMultiSelect(
  cell: string,
  options: readonly string[],
): string {
  const trimmed = cell.trim();
  if (trimmed.includes(';')) {
    return serializeMultiSelectValue(splitOn(trimmed, ';'));
  }
  const byComma = splitOn(trimmed, ',');
  const allKnown =
    byComma.length > 1 && byComma.every((piece) => options.includes(piece));
  return serializeMultiSelectValue(allKnown ? byComma : [trimmed]);
}

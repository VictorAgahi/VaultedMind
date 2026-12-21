import { FieldType } from "@/types";

/**
 * Une valeur de sélection multiple est stockée en tableau JSON des options choisies.
 * Une valeur simple (enregistrée avant le passage en sélection multiple) se lit comme une option.
 */
export function parseMultiSelectValue(raw: string | null | undefined): string[] {
  const trimmed = raw?.trim() ?? "";
  if (trimmed === "") return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as string[] | string;
      if (Array.isArray(parsed)) {
        return uniqueOptions(parsed.filter((item): item is string => typeof item === "string"));
      }
    } catch {
      return [trimmed];
    }
  }
  return [trimmed];
}

export function serializeMultiSelectValue(options: readonly string[]): string {
  const unique = uniqueOptions(options);
  return unique.length === 0 ? "" : JSON.stringify(unique);
}

/** Texte lisible d'une valeur de sélection multiple : "Stress, Insomnie". */
export function formatMultiSelectValue(raw: string | null | undefined): string {
  return parseMultiSelectValue(raw).join(", ");
}

function uniqueOptions(options: readonly string[]): string[] {
  return [...new Set(options.map((option) => option.trim()).filter(Boolean))];
}

interface ChoiceFieldShape {
  fieldType: FieldType;
  optionsOrder?: string[];
}

/** Champ texte avec une liste d'options : candidat au passage en sélection multiple. */
export function canBecomeMultiSelect(field: ChoiceFieldShape): boolean {
  return field.fieldType === FieldType.STRING && (field.optionsOrder ?? []).some((option) => option.trim() !== "");
}

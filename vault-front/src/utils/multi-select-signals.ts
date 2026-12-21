import { CustomField, DailyLog, FieldType } from "@/types";
import { parseMultiSelectValue } from "@/utils/multi-select";

/**
 * Pour les analyses, un champ à sélection multiple n'est pas une échelle : chaque option
 * devient une variable oui/non (un signal par option). L'identifiant d'une telle variable
 * est "<id du champ>::option::<option>".
 */
export const OPTION_SEPARATOR = "::option::";

export const isOptionSignalId = (fieldId: string): boolean => fieldId.includes(OPTION_SEPARATOR);

/** Remplace chaque champ MULTI_SELECT par un champ oui/non par option ; les autres champs sont inchangés. */
export function expandMultiSelectFields(fields: CustomField[]): CustomField[] {
  return fields.flatMap((field) => {
    if (field.fieldType !== FieldType.MULTI_SELECT) return [field];
    return (field.optionsOrder ?? [])
      .filter((option) => option.trim() !== "")
      .map((option) => ({
        ...field,
        id: `${field.id}${OPTION_SEPARATOR}${option}`,
        name: `${field.name} : ${option}`,
        fieldType: FieldType.BOOLEAN,
        optionsOrder: [],
      }));
  });
}

/**
 * 1 si l'option est cochée ce jour-là, 0 sinon. Un jour où le champ n'est pas renseigné
 * vaut null (non renseigné, pas un "non") pour ne pas fausser les corrélations.
 */
export function getOptionSignalValue(log: DailyLog, signalId: string): number | null {
  const separatorAt = signalId.indexOf(OPTION_SEPARATOR);
  if (separatorAt < 0) return null;
  const baseId = signalId.slice(0, separatorAt);
  const option = signalId.slice(separatorAt + OPTION_SEPARATOR.length);
  const picked = parseMultiSelectValue(log.fieldValues?.find((v) => v.customFieldId === baseId)?.value);
  if (picked.length === 0) return null;
  return picked.includes(option) ? 1 : 0;
}

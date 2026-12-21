import { apiService } from "@/services/api.service";
import type { CustomField } from "@/types";

/** Passe un champ à choix en sélection multiple ; son historique devient une option cochée par jour. */
export function convertFieldToMultiSelect(fieldId: string): Promise<CustomField> {
  return apiService.post<CustomField>(`/health/custom-fields/${fieldId}/convert-to-multi-select`);
}

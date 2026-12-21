"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useAuth } from "@/context/auth-context";
import { apiService } from "@/services/api.service";
import { convertFieldToMultiSelect } from "@/services/custom-field-conversion";
import { canBecomeMultiSelect } from "@/utils/multi-select";
import { SETTINGS_ROUTES } from "@/components/settings/settings-routes";
import type { CustomField } from "@/types";

const APP_ROUTES = ["/dashboard", "/import", "/fields", "/analytics", "/profile", "/integrations", ...SETTINGS_ROUTES];
const MAX_PREVIEWED_OPTIONS = 4;

type Answer = "yes" | "no";

async function markPromptDone(): Promise<void> {
  await apiService.patch("/users/me/preferences", { multiSelectPromptDone: true });
}

/**
 * Proposition unique, après la mise à jour : pour chaque champ à choix, passer ou non en sélection multiple.
 * Une fois validée ou ignorée, elle ne revient plus (drapeau enregistré sur le compte).
 */
export function MultiSelectUpgradePrompt() {
  const pathname = usePathname();
  const { user, refreshUser } = useAuth();
  const [candidates, setCandidates] = React.useState<CustomField[]>([]);
  const [answers, setAnswers] = React.useState<Record<string, Answer>>({});
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const checked = React.useRef(false);

  const pending = user?.preferences?.multiSelectPromptDone === false;
  const onAppRoute = APP_ROUTES.includes(pathname);

  React.useEffect(() => {
    if (!pending || !onAppRoute || checked.current) return;
    checked.current = true;
    const load = async () => {
      try {
        const fields = await apiService.get<CustomField[]>("/health/custom-fields");
        const eligible = fields.filter((field) => field.isActive && canBecomeMultiSelect(field));
        if (eligible.length === 0) {
          // Rien à proposer : la question ne se posera jamais, même si un champ à choix est créé plus tard
          await markPromptDone();
          await refreshUser();
          return;
        }
        setCandidates(eligible);
        setOpen(true);
      } catch {
        // Hors ligne ou erreur passagère : la proposition reviendra au prochain chargement
        checked.current = false;
      }
    };
    void load();
  }, [pending, onAppRoute, refreshUser]);

  const allAnswered = candidates.every((field) => answers[field.id] !== undefined);
  const yesCount = candidates.filter((field) => answers[field.id] === "yes").length;

  const finish = async (convert: boolean) => {
    setSaving(true);
    setError(null);
    const toConvert = convert ? candidates.filter((field) => answers[field.id] === "yes") : [];
    const converted: string[] = [];
    try {
      for (const field of toConvert) {
        await convertFieldToMultiSelect(field.id);
        converted.push(field.id);
      }
      await markPromptDone();
      setOpen(false);
      await refreshUser();
    } catch (err) {
      // Les champs déjà convertis sortent de la liste ; les autres restent à valider
      setCandidates((previous) => previous.filter((field) => !converted.includes(field.id)));
      setError((err as Error).message || "La conversion n'a pas pu être enregistrée. Réessayez.");
    } finally {
      if (converted.length > 0) window.dispatchEvent(new CustomEvent("vaultedmind:fields-updated"));
      setSaving(false);
    }
  };

  if (!open || !onAppRoute) return null;

  return (
    <Dialog open fullWidth maxWidth="sm" aria-labelledby="multi-select-upgrade-title">
      <DialogTitle id="multi-select-upgrade-title">Nouveau : la sélection multiple</DialogTitle>
      <DialogContent sx={{ display: "grid", gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Un champ à choix peut maintenant accepter plusieurs réponses le même jour (par exemple « Stress » et « Fatigue »).
          Vos journées déjà saisies gardent leur réponse. Cette question ne vous sera posée qu&apos;une fois ; vous pourrez
          aussi changer un champ plus tard depuis « Mes champs ».
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        {candidates.map((field) => {
          const options = (field.optionsOrder ?? []).filter((option) => option.trim() !== "");
          const hidden = options.length - MAX_PREVIEWED_OPTIONS;
          return (
            <Box
              key={field.id}
              sx={{ p: 1.5, borderRadius: 3, border: "1px solid var(--mui-palette-divider)", display: "grid", gap: 1 }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{field.name}</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {options.slice(0, MAX_PREVIEWED_OPTIONS).map((option) => (
                  <Chip key={option} label={option} size="small" variant="outlined" />
                ))}
                {hidden > 0 && <Chip label={`+${hidden}`} size="small" variant="outlined" />}
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
                <Typography variant="body2">Passer ce champ en sélection multiple ?</Typography>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  color="primary"
                  value={answers[field.id] ?? null}
                  onChange={(_, value: Answer | null) => {
                    if (value) setAnswers((previous) => ({ ...previous, [field.id]: value }));
                  }}
                  aria-label={`Passer ${field.name} en sélection multiple`}
                  disabled={saving}
                >
                  <ToggleButton value="yes" sx={{ px: 2 }}>Oui</ToggleButton>
                  <ToggleButton value="no" sx={{ px: 2 }}>Non</ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Box>
          );
        })}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={() => void finish(false)} disabled={saving}>
          Ignorer
        </Button>
        <Button variant="contained" onClick={() => void finish(true)} disabled={saving || !allAnswered}>
          {saving ? "Enregistrement..." : yesCount > 0 ? `Valider (${yesCount} à convertir)` : "Valider"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export const DISORDER_LABELS: Record<string, string> = {
  depression: "Trastorno Depresivo Mayor",
  anxiety: "Trastorno de Ansiedad Generalizada",
  tlp: "Trastorno Límite de la Personalidad",
  subclinical: "Malestar emocional no clínico"
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Fácil",
  low: "Fácil",
  medium: "Media",
  hard: "Difícil",
  high: "Difícil"
};

export const RESISTANCE_LABELS: Record<string, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta"
};

export const MODE_LABELS: Record<string, string> = {
  guided: "Guiado",
  training: "Guiado",
  blind: "Ciego"
};

export function getDisorderLabel(val: string | null | undefined): string {
  if (!val) return "Paciente Desconocido (Caso Ciego)";
  const normalized = val.toLowerCase().trim();
  return DISORDER_LABELS[normalized] || val;
}

export function getDifficultyLabel(val: string | null | undefined): string {
  if (!val) return "-";
  const normalized = val.toLowerCase().trim();
  return DIFFICULTY_LABELS[normalized] || val;
}

export function getResistanceLabel(val: string | null | undefined): string {
  if (!val) return "-";
  const normalized = val.toLowerCase().trim();
  return RESISTANCE_LABELS[normalized] || val;
}

export function getModeLabel(val: string | null | undefined): string {
  if (!val) return "-";
  const normalized = val.toLowerCase().trim();
  return MODE_LABELS[normalized] || val;
}

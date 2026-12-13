export function normalizeImmatriculation(raw) {
  return raw
    .trim()
    .replace(/\s+/g, "")
    .replace(/\s*-\s*/g, "-")
    .toUpperCase();
}

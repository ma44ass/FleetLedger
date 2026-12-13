import { ZodError } from "zod";
import { VEHICULE_ERRORS } from "../constants/vehicule.constants.js";

export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation échouée.",
      details: err.issues.map((issue) => ({
        champ: issue.path.join(".") || "global",
        message: issue.message,
      })),
    });
  }

  if (err?.code === "P2002") {
    const targets = Array.isArray(err?.meta?.target)
      ? err.meta.target
      : [String(err?.meta?.target ?? "")];

    const isImmatriculation = targets.some((t) =>
      t.toLowerCase().includes("immatriculation"),
    );

    return res.status(409).json({
      error: isImmatriculation
        ? VEHICULE_ERRORS.IMMATRICULATION_DOUBLON
        : "Un enregistrement avec cette valeur existe déjà.",
    });
  }

  if (
    typeof err?.statusCode === "number" &&
    err.statusCode >= 400 &&
    err.statusCode < 600
  ) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  console.error(err);
  return res.status(500).json({
    error: "Erreur interne du serveur.",
  });
}

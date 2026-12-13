import { z } from "zod";

import {
  BOITES_VITESSE,
  CARBURANTS,
  ETATS_ACHAT,
  PLATE_REGEX,
  VEHICULE_STATUS,
} from "../constants/vehicule.constants.js";

export function normalizeImmatriculation(raw) {
  return raw
    .trim()
    .replace(/\s+/g, "")
    .replace(/\s*-\s*/g, "-")
    .toUpperCase();
}

const currentYear = new Date().getFullYear();

const vehiculeBaseSchema = z.object({
  immatriculation: z
    .string({ error: "L'immatriculation est obligatoire." })
    .transform(normalizeImmatriculation)
    .refine((val) => PLATE_REGEX.test(val), {
      message:
        "L'immatriculation doit respecter le format NNNNN-A-NN (1 ou 2 chiffres à la fin).",
    }),
  marque: z.string().trim().min(1, { error: "La marque est obligatoire." }),
  modele: z.string().trim().min(1, { error: "Le modèle est obligatoire." }),
  annee: z.coerce
    .number()
    .int()
    .min(1980, { error: "L'année du véhicule est invalide." })
    .max(currentYear + 1, {
      error: "L'année ne peut pas être trop loin dans le futur.",
    }),
  couleur: z.string().trim().min(1).optional().nullable(),
  carburant: z.enum(CARBURANTS),
  boiteVitesse: z.enum(BOITES_VITESSE),
  etatAchat: z.enum(ETATS_ACHAT),
  dateAchat: z.coerce.date(),
  garantieExpireLe: z.coerce.date().optional().nullable(),
  assuranceExpireLe: z.coerce.date(),
  kilometrage: z.coerce
    .number()
    .int()
    .min(0, { error: "Le kilométrage doit être supérieur ou égal à 0." })
    .default(0),
  prochaineVidangeKm: z.coerce
    .number()
    .int()
    .min(0, { error: "Le kilométrage doit être supérieur ou égal à 0." })
    .optional()
    .nullable(),
  statut: z.enum(VEHICULE_STATUS).default("ACTIVE"),
});

const vidangeErrorConfig = {
  message:
    "Le kilométrage de prochaine vidange doit être supérieur ou égal au kilométrage.",
  path: ["prochaineVidangeKm"],
};

export const createVehiculeSchema = vehiculeBaseSchema.refine(
  (data) =>
    data.prochaineVidangeKm == null ||
    data.prochaineVidangeKm >= data.kilometrage,
  vidangeErrorConfig,
);

const updateKilometrageSchema = z.coerce
  .number()
  .int()
  .min(0, { error: "Le kilométrage doit être supérieur ou égal à 0." })
  .optional();

export const updateVehiculeSchema = vehiculeBaseSchema
  .omit({ kilometrage: true })
  .partial()
  .extend({
    kilometrage: updateKilometrageSchema,
  })
  .refine(
    (data) =>
      data.prochaineVidangeKm == null ||
      data.kilometrage == null ||
      data.prochaineVidangeKm >= data.kilometrage,
    vidangeErrorConfig,
  );

export const vehiculeIdParamSchema = z.object({
  id: z.uuid({ error: "L'identifiant du véhicule (UUID) est invalide." }),
});

const booleanQueryParam = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((val) => val === true || val === "true")
  .optional()
  .default(false);

export const listVehiculesQuerySchema = z.object({
  includeArchived: booleanQueryParam,
  statut: z.enum(VEHICULE_STATUS).optional(),
});

import { z } from "zod";
import {
  MAINTENANCE_TYPES,
  MAINTENANCE_ERRORS,
  MAINTENANCE_STATUS,
} from "../constants/maintenance.constants.js";
import {
  PLATE_REGEX,
  VEHICULE_ERRORS,
} from "../constants/vehicule.constants.js";
import { normalizeImmatriculation } from "../utils/immatriculation.js";

const optionalCoercedDate = (message) =>
  z.coerce
    .date({ error: message })
    .refine((date) => !Number.isNaN(date.getTime()), {
      message,
    })
    .optional();

const prochaineVidangeKmSchema = z.coerce
  .number()
  .int()
  .min(0, {
    error:
      "Le kilométrage de prochaine vidange doit être supérieur ou égal à 0.",
  })
  .optional()
  .nullable();

const maintenanceBaseSchema = z.object({
  type: z.enum(MAINTENANCE_TYPES, {
    error: "Le type de maintenance est invalide.",
  }),
  sousType: z
    .string()
    .trim()
    .min(1, { error: "Le sous-type ne peut pas être vide." })
    .max(120, { error: "Le sous-type ne doit pas dépasser 120 caractères." })
    .optional()
    .nullable(),
  dateIntervention: z.coerce
    .date({
      error: "La date d'intervention est invalide.",
    })
    .refine((date) => !Number.isNaN(date.getTime()), {
      message: "La date d'intervention est invalide.",
    }),
  dateEcheance: optionalCoercedDate(
    "La date d'échéance est invalide.",
  ).nullable(),
  kilometrageIntervention: z.coerce
    .number()
    .int()
    .min(0, {
      error: "Le kilométrage d'intervention doit être supérieur ou égal à 0.",
    })
    .optional()
    .nullable(),
  prochaineVidangeKm: prochaineVidangeKmSchema,
  cout: z.coerce
    .number()
    .min(0, { error: "Le coût doit être supérieur ou égal à 0." }),
  notes: z
    .string()
    .trim()
    .min(1, { error: "Les notes ne peuvent pas être vides." })
    .max(1000, { error: "Les notes ne doivent pas dépasser 1000 caractères." })
    .optional()
    .nullable(),
});

const withMaintenanceRefinements = (schema) =>
  schema
    .refine(
      (data) =>
        data.dateEcheance == null ||
        data.dateIntervention == null ||
        data.dateEcheance >= data.dateIntervention,
      {
        path: ["dateEcheance"],
        message:
          "La date d'échéance doit être postérieure ou égale à la date d'intervention.",
      },
    )
    .refine(
      (data) =>
        data.prochaineVidangeKm == null ||
        data.type === undefined ||
        data.type === "VIDANGE",
      {
        path: ["prochaineVidangeKm"],
        message: MAINTENANCE_ERRORS.PROCHAINE_VIDANGE_TYPE_INVALIDE,
      },
    )
    .refine(
      (data) =>
        data.prochaineVidangeKm == null ||
        data.kilometrageIntervention == null ||
        data.prochaineVidangeKm >= data.kilometrageIntervention,
      {
        path: ["prochaineVidangeKm"],
        message: MAINTENANCE_ERRORS.VIDANGE_INFERIEURE_KILOMETRAGE,
      },
    );

export const createMaintenanceSchema = withMaintenanceRefinements(
  maintenanceBaseSchema.extend({
    immatriculation: z
      .string({ error: VEHICULE_ERRORS.VEHICULE_INTROUVABLE })
      .transform(normalizeImmatriculation)
      .refine((val) => PLATE_REGEX.test(val), {
        message:
          "L'immatriculation doit respecter le format NNNNN-A-NN (1 ou 2 chiffres à la fin).",
      }),
    kilometrageIntervention: z.coerce
      .number({ error: "Le kilométrage d'intervention est obligatoire." })
      .int({ error: "Le kilométrage d'intervention doit être un entier." })
      .min(0, {
        error: "Le kilométrage d'intervention doit être supérieur ou égal à 0.",
      }),
    cout: maintenanceBaseSchema.shape.cout.default(0),
  }),
);

export const updateMaintenanceSchema = withMaintenanceRefinements(
  maintenanceBaseSchema.partial(),
);

export const maintenanceIdParamsSchema = z.object({
  id: z.uuid({ error: MAINTENANCE_ERRORS.MAINTENANCE_INTROUVABLE }),
});

export const listMaintenancesQuerySchema = z
  .object({
    immatriculation: z
      .string()
      .transform(normalizeImmatriculation)
      .refine((val) => PLATE_REGEX.test(val), {
        message:
          "L'immatriculation doit respecter le format NNNNN-A-NN (1 ou 2 chiffres à la fin).",
      })
      .optional(),
    type: z.enum(MAINTENANCE_TYPES).optional(),
    statut: z.enum(MAINTENANCE_STATUS).optional(),
    dateFrom: optionalCoercedDate("La date de début (dateFrom) est invalide."),
    dateTo: optionalCoercedDate("La date de fin (dateTo) est invalide."),
    echeanceBefore: optionalCoercedDate(
      "La date d'échéance maximale (echeanceBefore) est invalide.",
    ),
    echeanceAfter: optionalCoercedDate(
      "La date d'échéance minimale (echeanceAfter) est invalide.",
    ),
    page: z.coerce
      .number()
      .int({ error: "Le numéro de page doit être un entier." })
      .min(1, { error: "Le numéro de page doit être supérieur ou égal à 1." })
      .default(1),
    limit: z.coerce
      .number()
      .int({ error: "La limite doit être un entier." })
      .min(1, { error: "La limite doit être supérieure ou égale à 1." })
      .max(100, { error: "La limite ne doit pas dépasser 100." })
      .default(20),
  })
  .refine(
    (data) =>
      data.dateFrom == null ||
      data.dateTo == null ||
      data.dateTo >= data.dateFrom,
    {
      path: ["dateTo"],
      message:
        "La date de fin doit être postérieure ou égale à la date de début.",
    },
  )
  .refine(
    (data) =>
      data.echeanceAfter == null ||
      data.echeanceBefore == null ||
      data.echeanceBefore >= data.echeanceAfter,
    {
      path: ["echeanceBefore"],
      message:
        "La date d'échéance maximale doit être postérieure ou égale à la date d'échéance minimale.",
    },
  );

import { VEHICULE_ERRORS } from "../constants/vehicule.constants.js";
import { updateVehiculeSchema } from "../schemas/vehicule.schema.js";

function createServiceError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function createVehiculeService(prisma) {
  //Helper to check the existence of the vehicule
  async function findExistingVehicule(
    id,
    { includeMaintenances = false, client = prisma } = {},
  ) {
    const vehicule = await client.vehicule.findUnique({
      where: { id },
      ...(includeMaintenances
        ? {
            include: {
              maintenances: {
                orderBy: { dateIntervention: "desc" },
              },
            },
          }
        : {}),
    });

    if (!vehicule) {
      throw createServiceError(VEHICULE_ERRORS.VEHICULE_INTROUVABLE, 404);
    }

    return vehicule;
  }

  async function createVehicule(data) {
    const isArchived = data.statut === "ARCHIVED";

    return prisma.vehicule.create({
      data: {
        ...data,
        archivedAt: isArchived ? new Date() : null,
      },
    });
  }

  async function listVehicules({ includeArchived = false, statut } = {}) {
    const where = {};

    if (statut) {
      where.statut = statut;
    } else if (!includeArchived) {
      where.statut = { not: "ARCHIVED" };
    }

    return prisma.vehicule.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  }

  async function getVehiculeById(id) {
    return findExistingVehicule(id, { includeMaintenances: true });
  }

  async function updateVehicule(id, patch) {
    const existing = await findExistingVehicule(id);

    if (existing.statut === "ARCHIVED") {
      throw createServiceError(
        VEHICULE_ERRORS.VEHICULE_ARCHIVE_LECTURE_SEULE,
        400,
      );
    }

    const parsedPatch = updateVehiculeSchema.parse(patch);

    if (
      parsedPatch.kilometrage !== undefined &&
      parsedPatch.kilometrage < existing.kilometrage
    ) {
      throw createServiceError(VEHICULE_ERRORS.KILOMETRAGE_DIMINUE, 400);
    }

    const effectiveKilometrage =
      parsedPatch.kilometrage !== undefined
        ? parsedPatch.kilometrage
        : existing.kilometrage;

    const effectiveProchaineVidangeKm =
      parsedPatch.prochaineVidangeKm !== undefined
        ? parsedPatch.prochaineVidangeKm
        : existing.prochaineVidangeKm;

    if (
      effectiveProchaineVidangeKm != null &&
      effectiveProchaineVidangeKm < effectiveKilometrage
    ) {
      throw createServiceError(
        VEHICULE_ERRORS.VIDANGE_INFERIEURE_KILOMETRAGE,
        400,
      );
    }

    const dataToUpdate = { ...parsedPatch };

    if (parsedPatch.statut === "ARCHIVED" && !existing.archivedAt) {
      dataToUpdate.archivedAt = new Date();
    }

    return prisma.vehicule.update({
      where: { id },
      data: dataToUpdate,
    });
  }

  async function archiveVehicule(id) {
    const existing = await findExistingVehicule(id);

    if (existing.statut === "ARCHIVED") {
      return existing;
    }
    const archivedAt = new Date();

    return prisma.$transaction(async (tx) => {
      const updatedVehicule = await tx.vehicule.update({
        where: { id },
        data: {
          statut: "ARCHIVED",
          archivedAt,
        },
      });

      await tx.maintenance.updateMany({
        where: {
          vehiculeId: existing.id,
          statut: { not: "ARCHIVED" },
        },
        data: {
          statut: "ARCHIVED",
          archivedAt,
        },
      });
      return updatedVehicule;
    });
  }

  return {
    createVehicule,
    listVehicules,
    getVehiculeById,
    updateVehicule,
    archiveVehicule,
  };
}

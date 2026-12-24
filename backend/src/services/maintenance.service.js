import {
  DEFAULT_VIDANGE_INTERVAL_KM,
  MAINTENANCE_ERRORS,
} from "../constants/maintenance.constants.js";
import { VEHICULE_ERRORS } from "../constants/vehicule.constants.js";

import { prisma } from "../db/prisma.js";

/*HELPERS*/

function createServiceError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function serializeMaintenance(record, extra = {}) {
  //extra : an optional object for extra response metadata
  // that isn't stored directly on the Maintenance database row.
  //// e.g. { prochaineVidangeCalculee: true
  //  =>  will be used by frontend to display that nextvidange was auto calculated}
  return {
    ...record,
    cout: record.cout != null ? Number(record.cout) : 0,
    ...extra,
  };
}

function resolveVidangeTarget({
  type,
  prochaineVidangeKm,
  kilometrageIntervention,
  fallbackKm = null,
}) {
  if (type !== "VIDANGE") {
    return {
      nextVidangeKm: null,
      prochaineVidangeCalculee: false,
      shouldUpdateVehicule: false,
    };
  }

  if (prochaineVidangeKm !== undefined) {
    // the case where the caller explicitly passed prochaineVidangeKm on a
    // VIDANGE maintenance instead of leaving it out for auto-calculation
    return {
      nextVidangeKm: prochaineVidangeKm,
      prochaineVidangeCalculee: false,
      shouldUpdateVehicule: prochaineVidangeKm != null,
    };
  }

  const baseKm = kilometrageIntervention ?? fallbackKm;
  if (baseKm != null) {
    return {
      nextVidangeKm: baseKm + DEFAULT_VIDANGE_INTERVAL_KM,
      prochaineVidangeCalculee: true,
      shouldUpdateVehicule: true,
    };
  }

  return {
    nextVidangeKm: null,
    prochaineVidangeCalculee: false,
    shouldUpdateVehicule: false,
  };
}

const VEHICULE_SELECT = {
  id: true,
  immatriculation: true,
  kilometrage: true,
  prochaineVidangeKm: true,
  statut: true,
};

function assertVehiculeWritable(vehicule) {
  if (!vehicule) {
    throw createServiceError(VEHICULE_ERRORS.VEHICULE_INTROUVABLE, 404);
  }
  if (vehicule.statut === "ARCHIVED") {
    throw createServiceError(
      VEHICULE_ERRORS.VEHICULE_ARCHIVE_LECTURE_SEULE,
      409,
    );
  }
}

function assertValidVidangeTarget(nextVidangeKm, km) {
  if (nextVidangeKm != null && nextVidangeKm < km) {
    throw createServiceError(
      MAINTENANCE_ERRORS.VIDANGE_INFERIEURE_KILOMETRAGE,
      400,
    );
  }
}

async function syncVehiculeAfterMaintenance(tx, { vehicule, km, vidange }) {
  const vehiculeUpdates = {};
  if (km > vehicule.kilometrage) {
    vehiculeUpdates.kilometrage = km;
  }

  if (vidange.shouldUpdateVehicule) {
    vehiculeUpdates.prochaineVidangeKm = vidange.nextVidangeKm;
  }

  if (Object.keys(vehiculeUpdates).length === 0) {
    return vehicule;
  }

  return tx.vehicule.update({
    where: { id: vehicule.id },
    data: vehiculeUpdates,
    select: VEHICULE_SELECT,
  });
}

const MAINTENANCE_UPDATE_FIELDS = [
  "type",
  "sousType",
  "dateIntervention",
  "dateEcheance",
  "kilometrageIntervention",
  "cout",
  "notes",
];

function buildMaintenanceUpdateData(data) {
  const updateData = {};
  for (const field of MAINTENANCE_UPDATE_FIELDS) {
    if (data[field] !== undefined) {
      updateData[field] = data[field];
    }
  }
  return updateData;
}

/*SERVICES*/

export async function createMaintenance(data) {
  return prisma.$transaction(async (tx) => {
    const vehicule = await tx.vehicule.findUnique({
      where: { immatriculation: data.immatriculation },
      select: VEHICULE_SELECT,
    });

    assertVehiculeWritable(vehicule);

    const km = data.kilometrageIntervention;
    const vidange = resolveVidangeTarget({
      type: data.type,
      prochaineVidangeKm: data.prochaineVidangeKm,
      kilometrageIntervention: km,
    });

    assertValidVidangeTarget(vidange.nextVidangeKm, km);

    const maintenance = await tx.maintenance.create({
      data: {
        vehiculeId: vehicule.id,
        type: data.type,
        sousType: data.sousType ?? null,
        dateIntervention: data.dateIntervention,
        dateEcheance: data.dateEcheance ?? null,
        kilometrageIntervention: km,
        cout: data.cout ?? 0,
        notes: data.notes ?? null,
      },
      include: {
        vehicule: {
          select: VEHICULE_SELECT,
        },
      },
    });

    maintenance.vehicule = await syncVehiculeAfterMaintenance(tx, {
      vehicule,
      km,
      vidange,
    });

    return serializeMaintenance(maintenance, {
      prochaineVidangeCalculee: vidange.prochaineVidangeCalculee,
    });
  });
}

export async function listMaintenances(filters = {}) {
  const {
    immatriculation,
    type,
    statut = "ACTIVE",
    dateFrom,
    dateTo,
    page = 1,
    limit = 20,
  } = filters;
  const where = {statut};

  if (immatriculation) {
    where.vehicule = {
      immatriculation: immatriculation.trim().toUpperCase(),
    };
  }

  if (type) {
    where.type = type;
  }

  if (dateFrom || dateTo) {
    where.dateIntervention = {};
    if (dateFrom) {
      where.dateIntervention.gte = new Date(dateFrom);
    }
    if (dateTo) {
      where.dateIntervention.lte = new Date(dateTo);
    }
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    prisma.maintenance.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ dateIntervention: "desc" }, { id: "desc" }],
      include: {
        vehicule: {
          select: {
            id: true,
            immatriculation: true,
            kilometrage: true,
            prochaineVidangeKm: true,
            statut: true,
          },
        },
      },
    }),
    prisma.maintenance.count({ where }),
  ]);

  return {
    data: items.map((item) => serializeMaintenance(item)),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
}

export async function getMaintenanceByid(id) {
  const maintenance = await prisma.maintenance.findUnique({
    where: { id },
    include: {
      vehicule: {
        select: {
          id: true,
          immatriculation: true,
          kilometrage: true,
          prochaineVidangeKm: true,
          statut: true,
        },
      },
    },
  });

  if (!maintenance) {
    throw createServiceError(MAINTENANCE_ERRORS.MAINTENANCE_INTROUVABLE, 404);
  }

  return serializeMaintenance(maintenance);
}

export async function updateMaintenance(id, data) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.maintenance.findUnique({
      where: { id },
      include: {
        vehicule: {
          select: VEHICULE_SELECT,
        },
      },
    });
    if (!existing) {
      throw createServiceError(MAINTENANCE_ERRORS.MAINTENANCE_INTROUVABLE, 404);
    }

    assertVehiculeWritable(existing.vehicule);

    const effectiveType = data.type ?? existing.type;
    const effectiveKm =
      data.kilometrageIntervention ?? existing.kilometrageIntervention;

    let vidangeInputKm = null;

    if (data.prochaineVidangeKm !== undefined) {
      vidangeInputKm = data.prochaineVidangeKm;
    } else if (effectiveType === "VIDANGE" && existing.type !== "VIDANGE") {
      vidangeInputKm = undefined;
    }

    const vidange = resolveVidangeTarget({
      type: effectiveType,
      prochaineVidangeKm: vidangeInputKm,
      kilometrageIntervention: effectiveKm,
    });

    const candidateNextVidange =
      vidange.nextVidangeKm ?? existing.vehicule.prochaineVidangeKm;
    assertValidVidangeTarget(candidateNextVidange, effectiveKm);

    const updatedMaintenance = await tx.maintenance.update({
      where: { id },
      data: buildMaintenanceUpdateData(data),
      include: {
        vehicule: {
          select: VEHICULE_SELECT,
        },
      },
    });

    updatedMaintenance.vehicule = await syncVehiculeAfterMaintenance(tx, {
      vehicule: existing.vehicule,
      km: effectiveKm,
      vidange,
    });

    return serializeMaintenance(updatedMaintenance, {
      prochaineVidangeCalculee: vidange.prochaineVidangeCalculee,
    });
  });
}

export async function archiveMaintenance(id){
  const existing = await prisma.maintenance.findUnique({
    where : {id},
    include: {
      vehicule : {
        select : VEHICULE_SELECT,
      },
    },
  });

  if(!existing){
    throw createServiceError(MAINTENANCE_ERRORS.MAINTENANCE_INTROUVABLE, 404);
  }

  assertVehiculeWritable(existing.vehicule);

  if(existing.statut === "ARCHIVED"){
    return  serializeMaintenance(existing);
  }

  const archived = await prisma.maintenance.update({
    where: {id},
    data : {
      statut: "ARCHIVED",
      archivedAt: new Date(),
    },
    include : {
      vehicule : {
        select: VEHICULE_SELECT,
      },
    },
  });

  return serializeMaintenance(archived);
}

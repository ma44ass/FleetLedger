import { DEFAULT_VIDANGE_INTERVAL_KM, MAINTENANCE_ERRORS } from "../constants/maintenance.constants";
import { VEHICULE_ERRORS } from "../constants/vehicule.constants";

import { prisma } from "../db/prisma.js";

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

function resolveVidangeTarget({type, prochaineVidangeKm,kilometrageIntervention,fallbackKm = null}){
  if(type !== "VIDANGE"){
    return {
      nextVidangeKm : null,
      prochaineVidangeCalculee: false,
      shouldUpdateVehicule: false,
    };
  }

  if(prochaineVidangeKm !== undefined){
    // the case where the caller explicitly passed prochaineVidangeKm on a 
    // VIDANGE maintenance instead of leaving it out for auto-calculation
    return{
      nextVidangeKm: prochaineVidangeKm,
      prochaineVidangeCalculee:false,
      shouldUpdateVehicule: prochaineVidangeKm != null,
    }
  }

  const baseKm = kilometrageIntervention ?? fallbackKm;
  if(baseKm != null){
    return {
      nextVidangeKm: baseKm + DEFAULT_VIDANGE_INTERVAL_KM,
      prochaineVidangeCalculee :true,
      shouldUpdateVehicule: true
    };
  }

  return {
    nextVidangeKm : null,
    prochaineVidangeCalculee: false,
    shouldUpdateVehicule: false
  }
}

export async function createMaintenance(data){

  return prisma.$transaction(async (tx) => {

    const vehicule = await tx.vehicule.findUnique({
      where: { immatriculation : data.immatriculation}
    });

    if(!vehicule){
      throw createServiceError(VEHICULE_ERRORS.VEHICULE_INTROUVABLE, 404);
    }

    if(vehicule.statut === "ARCHIVED"){
      throw createServiceError(VEHICULE_ERRORS.VEHICULE_ARCHIVE_LECTURE_SEULE, 409);
    }

    const km = data.kilometrageIntervention;
    const vidange = resolveVidangeTarget({
      type: data.type,
      prochaineVidangeKm: data.prochaineVidangeKm,
      kilometrageIntervention: km,
    });

    if(vidange.nextVidangeKm != null && vidange.nextVidangeKm < km){
      throw createServiceError(
        MAINTENANCE_ERRORS.VIDANGE_INFERIEURE_KILOMETRAGE,400);
    }

    const maintenance = await tx.maintenance.create({
      data : {
        vehiculeId: vehicule.id,
        type: data.type,
        sousType: data.sousType ?? null,
        dateIntervention: data.dateIntervention,
        dateEcheance: data.dateEcheance ?? null,
        kilometrageIntervention: km,
        cout: data.cout ?? 0,
        notes: data.notes ?? null,
      },
      include : {
        vehicule: {
          select : {
            id: true,
            immatriculation: true,
            kilometrage: true,
            prochaineVidangeKm: true,
            statut: true,
          },
        },
      },
    });

    const vehiculeUpdates = {};
    if(km > vehicule.kilometrage){
      vehiculeUpdates.kilometrage = km;
    }

    if(vidange.shouldUpdateVehicule){
      vehiculeUpdates.prochaineVidangeKm = vidange.nextVidangeKm;
    }

    if(Object.keys(vehiculeUpdates).length > 0){

      maintenance.vehicule = await tx.vehicule.update({
        where : {id: vehicule.id},
        data : vehiculeUpdates,
        select : {
          id: true,
          immatriculation: true,
          kilometrage:true,
          prochaineVidangeKm: true,
          statut: true
        },
      });
    }

    return serializeMaintenance(maintenance, {
      prochaineVidangeCalculee: vidange.prochaineVidangeCalculee,
    });
  });
}

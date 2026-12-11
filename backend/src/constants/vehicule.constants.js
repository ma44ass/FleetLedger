export const CARBURANTS = ["DIESEL", "ESSENCE", "HYBRIDE", "ELECTRIQUE"];
export const ETATS_ACHAT = ["NEUF", "OCCASION"];
export const VEHICULE_STATUS = [
  "ACTIVE",
  "IN_MAINTENANCE",
  "OUT_OF_SERVICE",
  "ARCHIVED",
];
export const BOITES_VITESSE = ["MANUELLE", "AUTOMATIQUE"];

export const PLATE_REGEX = /^\d{5}-[A-Z]-\d{1,2}$/;

export const VEHICULE_ERRORS = {
  KILOMETRAGE_DIMINUE:
    "Le kilométrage ne peut pas être inférieur au kilométrage actuel.",
  VIDANGE_INFERIEURE_KILOMETRAGE:
    "Le kilométrage de prochaine vidange doit être supérieur ou égal au kilométrage.",
  VEHICULE_ARCHIVE_LECTURE_SEULE:
    "Ce véhicule est archivé et en lecture seule.",
  VEHICULE_INTROUVABLE: "Véhicule introuvable.",
  IMMATRICULATION_DOUBLON:
    "Un véhicule avec cette immatriculation existe déjà.",
  VALIDATION_ECHOUEE: "La validation des données a échoué.",
  ERREUR_SERVEUR: "Erreur interne du serveur.",
};

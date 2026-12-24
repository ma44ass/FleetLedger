export const MAINTENANCE_TYPES = [
  "VIDANGE",
  "PNEUS",
  "FREINS",
  "BATTERIE",
  "DISTRIBUTION",
  "CLIMATISATION",
  "VISITE_TECHNIQUE",
  "ASSURANCE",
  "VIGNETTE",
  "REPARATION",
  "AUTRE",
];

export const DEFAULT_VIDANGE_INTERVAL_KM = 10000;

export const MAINTENANCE_SOUS_TYPE_SUGGESTIONS = {
  VIDANGE: [
    "Huile moteur + filtre à huile",
    "Vidange complète (huile + tous filtres)",
    "Huile de boîte de vitesses",
  ],
  PNEUS: [
    "Remplacement pneus avant",
    "Remplacement pneus arrière",
    "4 pneus",
    "Parallélisme / équilibrage",
    "Réparation crevaison",
  ],
  FREINS: [
    "Plaquettes de frein avant",
    "Plaquettes de frein arrière",
    "Disques et plaquettes",
    "Liquide de frein",
  ],
  BATTERIE: ["Remplacement batterie", "Alternateur / circuit de charge"],
  DISTRIBUTION: ["Kit de distribution + pompe à eau", "Courroie d'accessoires"],
  CLIMATISATION: [
    "Recharge gaz climatisation",
    "Filtre d'habitacle",
    "Compresseur / condenseur",
  ],
  VISITE_TECHNIQUE: ["Visite technique périodique", "Contre-visite technique"],
  ASSURANCE: ["Renouvellement annuel", "Extension garantie / tous risques"],
  VIGNETTE: ["Vignette annuelle"],
  REPARATION: [
    "Embrayage",
    "Suspension / amortisseurs",
    "Échappement",
    "Carrosserie / vitrage",
    "Éclairage / ampoules",
  ],
  AUTRE: ["Diagnostic électronique", "Nettoyage / entretien général"],
};

export const MAINTENANCE_STATUS = ["ACTIVE", "ARCHIVED"]

export const MAINTENANCE_ERRORS = {
  MAINTENANCE_INTROUVABLE: "Intervention de maintenance introuvable.",
  PROCHAINE_VIDANGE_TYPE_INVALIDE:
    "Le kilométrage de prochaine vidange n'est autorisé que pour une maintenance de type VIDANGE.",
  VIDANGE_INFERIEURE_KILOMETRAGE:
    "Le kilométrage de prochaine vidange doit être supérieur ou égal au kilométrage d'intervention.",
};

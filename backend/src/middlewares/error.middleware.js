import { ZodError } from "zod";
import { VEHICULE_ERRORS } from "../constants/vehicule.constants.js";

export function errorHandler(err,req,res,next){
    if(err instanceof ZodError){
        return res.status(400).json({
            error: VEHICULE_ERRORS.VALIDATION_ECHOUEE,
            details : err.issues.map((issue) => ({
                champ: issue.path.join(".") || "global",
                message: issue.message,
            })),
        });
    }

    if(err?.code === "P2002"){
        return res.status(409).json({
            error: VEHICULE_ERRORS.IMMATRICULATION_DOUBLON,
        });
    }

    if(typeof err?.statusCode === "number"){
        return res.status(err.statusCode).json({
            error: err.message,
        });
    }

    console.error(err);
    return res.status(500).json({
        error: VEHICULE_ERRORS.ERREUR_SERVEUR
    });
}


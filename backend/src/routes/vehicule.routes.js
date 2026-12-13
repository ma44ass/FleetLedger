import {Router} from "express";

export function createVehiculeRouter(vehiculeController){
    const router = Router();

    router.post("/",vehiculeController.create);
    router.get("/",vehiculeController.list);
    router.get("/:id",vehiculeController.getById);
    router.patch("/:id",vehiculeController.update);
    router.patch("/:id/archive",vehiculeController.archive);

    return router;
}
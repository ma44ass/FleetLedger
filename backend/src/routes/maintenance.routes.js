import { Router } from "express";

import {
  createMaintenanceSchema,
  listMaintenancesQuerySchema,
  maintenanceIdParamsSchema,
  updateMaintenanceSchema,
} from "../schemas/maintenance.schema.js";
import { validateRequest } from "../middlewares/validate.middleware.js";

export function createMaintenanceRouter(maintenanceController) {
  const router = Router();

  router.post(
    "/",
    validateRequest({ body: createMaintenanceSchema }),
    maintenanceController.create,
  );
  router.get(
    "/",
    validateRequest({ query: listMaintenancesQuerySchema }),
    maintenanceController.list,
  );
  router.get(
    "/:id",
    validateRequest({ params: maintenanceIdParamsSchema }),
    maintenanceController.getById,
  );
  router.patch(
    "/:id",
    validateRequest({
      params: maintenanceIdParamsSchema,
      body: updateMaintenanceSchema,
    }),
    maintenanceController.update,
  );
  router.patch(
    "/:id/archive",
    validateRequest({ params: maintenanceIdParamsSchema }),
    maintenanceController.archive,
  );

  return router;
}

export function createMaintenanceController(maintenanceService) {
  return {
    async create(req, res, next) {
      try {
        const maintenance = await maintenanceService.createMaintenance(
          req.body,
        );
        return res.status(201).json(maintenance);
      } catch (error) {
        return next(error);
      }
    },

    async list(req, res, next) {
      try {
        const filters = req.validated?.query ?? req.query;
        const results = await maintenanceService.listMaintenances(filters);
        return res.status(200).json(results);
      } catch (error) {
        return next(error);
      }
    },

    async getById(req, res, next) {
      try {
        const maintenance = await maintenanceService.getMaintenanceByid(
          req.params.id,
        );
        return res.status(200).json(maintenance);
      } catch (error) {
        return next(error);
      }
    },

    async update(req, res, next) {
      try {
        const maintenance = await maintenanceService.updateMaintenance(
          req.params.id,
          req.body,
        );
        return res.status(200).json(maintenance);
      } catch (error) {
        return next(error);
      }
    },

    async archive(req, res, next) {
      try {
        const maintenance = await maintenanceService.archiveMaintenance(
          req.params.id,
        );
        return res.status(200).json(maintenance);
      } catch (error) {
        return next(error);
      }
    },
  };
}


import {
  createVehiculeSchema,
  listVehiculesQuerySchema,
  updateVehiculeSchema,
  vehiculeIdParamSchema,
} from "../schemas/vehicule.schema.js";

export function createVehiculeController(vehiculeService) {
  async function create(req, res, next) {
    try {
      const parsed = createVehiculeSchema.safeParse(req.body);
      if (!parsed.success) {
        return next(parsed.error);
      }
      const vehicule = await vehiculeService.createVehicule(parsed.data);
      return res.status(201).json({ data: vehicule });
    } catch (err) {
      return next(err);
    }
  }

  async function list(req, res, next) {
    try {
      const parsedQuery = listVehiculesQuerySchema.safeParse(req.query);
      if (!parsedQuery.success) {
        return next(parsedQuery.error);
      }
      const vehicules = await vehiculeService.listVehicules(parsedQuery.data);
      return res.status(200).json({ data: vehicules });
    } catch (err) {
      return next(err);
    }
  }

  async function getById(req, res, next) {
    try {
      const parsedParams = vehiculeIdParamSchema.safeParse(req.params);
      if (!parsedParams.success) {
        return next(parsedParams.error);
      }

      const vehicule = await vehiculeService.getVehiculeById(
        parsedParams.data.id,
      );
      return res.status(200).json({ data: vehicule });
    } catch (err) {
      return next(err);
    }
  }

  async function update(req, res, next) {
    try {
      const parsedParams = vehiculeIdParamSchema.safeParse(req.params);
      if (!parsedParams.success) {
        return next(parsedParams.error);
      }

      const parsedBody = updateVehiculeSchema.safeParse(req.body);
      if (!parsedBody.success) {
        return next(parsedBody.error);
      }

      const vehicule = await vehiculeService.updateVehicule(
        parsedParams.data.id,
        parsedBody.data,
      );
      return res.status(200).json({ data: vehicule });
    } catch (err) {
      return next(err);
    }
  }

  async function archive(req, res, next) {
    try {
      const parsedParams = vehiculeIdParamSchema.safeParse(req.params);
      if (!parsedParams.success) {
        return next(parsedParams.error);
      }

      const vehicule = await vehiculeService.archiveVehicule(
        parsedParams.data.id,
      );
      return res.status(200).json({ data: vehicule });
    } catch (err) {
      return next(err);
    }
  }

  return {
    create,
    list,
    update,
    getById,
    archive,
  };
}

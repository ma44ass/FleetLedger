import express from "express";
import { createVehiculeService } from "./services/vehicule.service.js";
import { createVehiculeController } from "./controllers/vehicule.controller.js";
import { createVehiculeRouter } from "./routes/vehicule.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";



export function createApp(prisma){
  const app = express();
  app.use(express.json());

  const vehiculeService = createVehiculeService(prisma);
  const vehiculeController = createVehiculeController(vehiculeService);
  const vehiculeRouter = createVehiculeRouter(vehiculeController);

  app.get("/health", (req,res) => {
    res.status(200).json({status: "ok"});
  });

  app.use("/api/vehicules", vehiculeRouter);

  app.use(errorHandler);
  
  return app;
}


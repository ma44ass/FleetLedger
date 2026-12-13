import "dotenv/config";
import { prisma } from "./db/prisma.js"
import { createApp } from "./app.js";


const port = process.env.PORT;
const app = createApp(prisma);



const server = app.listen(port, () => {
  console.log(`FleetLedger API running on http://localhost:${port}`);
});

async function shutdown(signal){
  console.log(`${signal} received. Closing server and Prisma connection...`);
  server.close(async() => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
import "dotenv/config";
import app from "./app.js";

const port = process.env.PORT;

app.listen(port, () => {
  console.log(`FleetLedger API running on http://localhost:${port}`);
});
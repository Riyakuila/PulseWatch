import { app } from "./app";
import { env } from "./config/env";

app.listen(Number(env.PORT), () => {
  console.log(`PulseWatch API running on http://localhost:${env.PORT}`);
});
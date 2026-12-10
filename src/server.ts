import app from "./app";
import config from "./config";
import { initDB } from "./db";

const main = async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`The Express server is running on the port ${config.port}`);
  });
};

// Vercel invokes the exported Express app as a serverless handler; only bind a port locally.
if (!process.env.VERCEL) {
  main();
}

export default app;



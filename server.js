/**
 * Starts the website: `npm start`, after `npm run build`.
 *
 * Node.js hosts (GoDaddy Node.js Hosting and others) run `npm run build`, then `npm start`, and tell the app
 * which port to use in PORT. Locally it runs at http://localhost:3000. See server/app.js for what it serves.
 *
 * Settings, all optional: PORT (default 3000), HOST (default 0.0.0.0, every network interface), and
 * SITE_DIR (default dist/site).
 */
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { createApp } from "./server/app.js";

const siteDir = resolve(process.env.SITE_DIR ?? join(import.meta.dirname, "dist", "site"));
if (!existsSync(join(siteDir, "index.html"))) {
  console.error(`There is no built site in ${siteDir}. Run "npm run build" first.`);
  process.exit(1);
}

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST ?? "0.0.0.0";
const server = createServer(createApp(siteDir));

server.on("error", (error) => {
  console.error("The website could not start:", error.message);
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`SHRON Ventures website running on port ${port}, serving ${siteDir}`);
});

// Finish the requests in progress when the host stops or restarts the app.
const stop = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 10_000).unref();
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);

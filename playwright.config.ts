import { defineConfig } from "@playwright/test";

const external = process.env.BASE_URL;
const port = Number(process.env.PORT ?? 3000);

/** Tests run against the production build. Set BASE_URL to use a server that is already running. */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  timeout: 45_000,
  use: { baseURL: external ?? `http://localhost:${port}`, trace: "off", locale: "de-CH" },
  webServer: external ? undefined : { command: "npm start", port, reuseExistingServer: true, timeout: 30_000 },
});

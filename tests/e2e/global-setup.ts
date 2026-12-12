import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { join } from "node:path";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

const rootDirectory = join(import.meta.dirname, "../..");
const serverReadyTimeoutMs = 30_000;
const buildEnvironmentDefaults = {
  NUXT_PUBLIC_SITE_URL: "https://example.test",
  NUXT_PUBLIC_UPTIME_KUMA_URL: "https://status.example.test",
};

function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      probe.close(() => {
        if (address && typeof address === "object") {
          resolve(address.port);
        } else {
          reject(new Error("Could not read the free port"));
        }
      });
    });
  });
}

async function isServerReady(baseUrl: string): Promise<boolean> {
  try {
    return (await fetch(baseUrl)).ok;
  } catch {
    return false;
  }
}

async function waitForServer(baseUrl: string): Promise<void> {
  const deadline = Date.now() + serverReadyTimeoutMs;
  while (Date.now() < deadline) {
    if (await isServerReady(baseUrl)) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`The server did not answer on ${baseUrl} in time`);
}

/**
 * Builds the site (unless E2E_SKIP_BUILD is set) and serves it on a free port.
 * @param project - The Vitest project, used to share the base URL with the tests.
 * @returns A teardown function that stops the server.
 * @throws Error when the build fails or the server does not answer in time.
 */
export default async function setup(project: TestProject): Promise<() => void> {
  if (!process.env.E2E_SKIP_BUILD) {
    execFileSync("npx", ["nuxt", "build"], {
      cwd: rootDirectory,
      stdio: "inherit",
      env: { ...buildEnvironmentDefaults, ...process.env },
    });
  }

  const port = await findFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server: ChildProcess = spawn("node", [".output/server/index.mjs"], {
    cwd: rootDirectory,
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
    stdio: "inherit",
  });

  await waitForServer(baseUrl);
  project.provide("baseUrl", baseUrl);

  return () => {
    server.kill();
  };
}

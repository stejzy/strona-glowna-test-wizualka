import { registerHooks } from "node:module";
import { parentPort, workerData } from "node:worker_threads";

// Resolve Next's @/ alias when testing the real handlers without a running server.
const aliases = registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    const suffix = specifier === "@/lib/notifications" ? "/index.ts" : ".ts";
    return next(new URL("../src/" + specifier.slice(2) + suffix, import.meta.url).href, context);
  },
});
export const route = await import("../src/app/api/rozmowy/route.ts");
aliases.deregister();

if (parentPort && workerData?.testPath) {
  process.env.K3FLOW_DB_PATH = workerData.testPath;
  const origin = "https://k3flow.pl";
  parentPort.on("message", async ({ method, body, headers }) => {
    const response = await route[method](new Request(origin + "/api/rozmowy", {
      method, headers: { origin, "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    }));
    parentPort.postMessage({ status: response.status, data: await response.json() });
  });
  parentPort.postMessage("ready");
}

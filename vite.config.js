import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, "");
  return {
    publicDir: false,
    server: {
      proxy: {
        "/api": {
          target: process.env.SCRIBEEDGE_API_TARGET ||
            env.SCRIBEEDGE_API_TARGET ||
            "http://127.0.0.1:8000",
          changeOrigin: true
        }
      }
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(projectRoot, "index.html"),
          workspace: resolve(projectRoot, "public/index.html")
        },
        plugins: [
          {
            name: "emit-service-worker",
            generateBundle(_options, bundle) {
              const precacheUrls = [
                "/",
                ...Object.keys(bundle)
                  .filter((fileName) => /\.(html|js|css)$/.test(fileName))
                  .map((fileName) => `/${fileName}`)
              ];
              const serviceWorker = readFileSync(
                resolve(projectRoot, "public/sw.js"),
                "utf8"
              ).replace("__PRECACHE_URLS__", JSON.stringify(precacheUrls));

              this.emitFile({
                type: "asset",
                fileName: "sw.js",
                source: serviceWorker
              });
            }
          }
        ]
      }
    }
  };
});

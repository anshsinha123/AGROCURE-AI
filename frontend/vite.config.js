import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

const frontendDir = fileURLToPath(new URL(".", import.meta.url));

function getApiBaseUrl(value, mode) {
  const configuredUrl = value.trim();
  if (!configuredUrl) {
    if (mode === "production") {
      throw new Error("VITE_API_URL must be set to the production API origin for production builds.");
    }
    return "";
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(configuredUrl);
  } catch {
    throw new Error("VITE_API_URL must be a valid absolute URL, such as https://api.example.com.");
  }

  if (
    !["http:", "https:"].includes(parsedUrl.protocol) ||
    parsedUrl.username ||
    parsedUrl.password ||
    parsedUrl.pathname !== "/" ||
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new Error("VITE_API_URL must contain only the API origin, without credentials, path, query, or fragment.");
  }
  if (mode === "production" && parsedUrl.protocol !== "https:") {
    throw new Error("VITE_API_URL must use HTTPS in production.");
  }

  return parsedUrl.origin;
}

function apiBasePlugin(apiBaseUrl) {
  return {
    name: "agrocure-api-base",
    transformIndexHtml(html) {
      const bootstrap = `<script>
        (() => {
          const apiBase = ${JSON.stringify(apiBaseUrl)};
          window.agrocureApiUrl = (path) => {
            const isBackendPath = typeof path === "string" &&
              (path.startsWith("/api/") || path === "/handbook.pdf");
            return isBackendPath && apiBase ? new URL(path, apiBase).toString() : path;
          };
          window.agrocureApiFetch = (path, options) =>
            window.fetch(window.agrocureApiUrl(path), options);
          window.agrocureAssetUrl = (path) => {
            if (
              typeof path !== "string" ||
              !apiBase ||
              !/^\\/static\\/(?:avatars|team|uploads)\\//.test(path)
            ) {
              return path;
            }
            return new URL(path, apiBase).toString();
          };
        })();
      </script>`;

      return html.replace("</head>", `${bootstrap}\n</head>`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, frontendDir, "VITE_");
  const defaultApiUrl = mode === "development" ? "http://127.0.0.1:5000" : "";
  const apiBaseUrl = getApiBaseUrl(env.VITE_API_URL || defaultApiUrl, mode);

  return {
    plugins: [apiBasePlugin(apiBaseUrl)],
    build: {
      rolldownOptions: {
        input: {
          main: resolve(frontendDir, "index.html"),
          admin: resolve(frontendDir, "admin.html"),
        },
      },
    },
  };
});

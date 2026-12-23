import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

function configuredApiOrigin(): string {
    try {
        const url = new URL(process.env.VITE_API_BASE || "");
        return url.protocol === "https:" ? url.origin : "https://api.gadhoneycom.tech";
    } catch {
        return "https://api.gadhoneycom.tech";
    }
}

const productionCsp: Plugin = {
    name: "production-csp",
    apply: "build",
    transformIndexHtml() {
        return [
            {
                tag: "meta",
                attrs: {
                    "http-equiv": "Content-Security-Policy",
                    content: `default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' https://www.clarity.ms; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: blob: ${configuredApiOrigin()}; connect-src 'self' ${configuredApiOrigin()} https://www.clarity.ms https://*.clarity.ms; manifest-src 'self'; worker-src 'self' blob:`,
                },
                injectTo: "head-prepend",
            },
        ];
    },
};

// https://vite.dev/config/
export default defineConfig({
    base: process.env.VITE_BASE_PATH || "/",
    plugins: [react(), productionCsp],
    resolve: {
        alias: {
            src: fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    server: {
        host: "127.0.0.1",
        port: 5173,
        // Dev only: lets a phone on the LAN (dev:lan) reach the local API
        // and product uploads through the storefront origin.
        proxy: {
            "/api": "http://127.0.0.1:4000",
            "/uploads": "http://127.0.0.1:4000",
        },
    },
    preview: {
        host: "127.0.0.1",
    },
    build: {
        target: "esnext",
    },
});

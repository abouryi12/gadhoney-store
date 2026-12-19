import { defineConfig } from "vite";
import reactRefresh from "@vitejs/plugin-react-refresh";
import tsconfigPaths from "vite-plugin-tsconfig-paths";

// https://vitejs.dev/config/
export default defineConfig({
    base: process.env.VITE_BASE_PATH || "/",
    plugins: [reactRefresh(), tsconfigPaths()],
    server: {
        host: true,
        port: 5173,
    },
    resolve: {
        alias: [],
    },
    build: {
        target: "esnext",
    },
});

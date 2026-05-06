import "dotenv/config";
import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
// import { createServer } from "./backend/src"; // Removed Node backend

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  root: "frontend",
  server: {
    host: "::",
    port: 8080,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
    fs: {
      allow: ["..", "../frontend/src/shared"],
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "backend/**"],
    },
  },
  build: {
    outDir: "../dist/spa",
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./frontend/src"),
      "@shared": path.resolve(__dirname, "./frontend/src/shared"),
    },
  },
}));

/* 
function expressPlugin(): Plugin {
  ...
}
*/

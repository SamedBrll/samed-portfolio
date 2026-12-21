import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      // fy/: the flipbook opened by typing "fy" in the terminal
      input: { main: "index.html", fy: "fy/index.html" },
    },
  },
});

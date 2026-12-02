import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import path from "path";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: "./tsconfig.app.json",
      outDirs: ["dist"],
      insertTypesEntry: true,
      entryRoot: "src",
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, "src/index.ts"),
      name: "WebUi",
      formats: ["es", "umd"],
      fileName: (format) => `index.${format === "es" ? "js" : "umd.cjs"}`,
      cssFileName: "web-ui",
    },
    rollupOptions: {
      external: [
        "vue",
        "axios",
        "luxon",
        "@lucide/vue",
        "@vuepic/vue-datepicker",
        "v3-infinite-loading",
        "vue-final-modal",
      ],
      output: {
        exports: "named",
        globals: {
          vue: "Vue",
          axios: "axios",
          luxon: "luxon",
          "@lucide/vue": "LucideVue",
          "@vuepic/vue-datepicker": "VueDatePicker",
          "v3-infinite-loading": "InfiniteLoading",
          "vue-final-modal": "VueFinalModal",
        },
      },
    },
  },
});

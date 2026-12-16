import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    server: {
        allowedHosts: ["localhost", ".ngrok-free.app"],
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    // Shiki core + WASM into its own chunk
                    if (
                        id.includes("shiki/dist/core") ||
                        id.includes("shiki/wasm")
                    ) {
                        return "shiki-core";
                    }
                    // Each Shiki language grammar into its own lazy chunk
                    if (
                        id.includes("shiki/dist/langs") ||
                        id.includes("@shikijs")
                    ) {
                        return "shiki-langs";
                    }
                    // Shiki themes together
                    if (id.includes("shiki/dist/themes")) {
                        return "shiki-themes";
                    }
                    // markdown-it and plugins together
                    if (
                        id.includes("markdown-it") ||
                        id.includes("markdown-it-anchor") ||
                        id.includes("markdown-it-task-lists")
                    ) {
                        return "markdown";
                    }
                    // Vue ecosystem
                    if (
                        id.includes("node_modules/vue") ||
                        id.includes("node_modules/@vue")
                    ) {
                        return "vue";
                    }
                    // Radix / Reka UI primitives
                    if (
                        id.includes("node_modules/radix-vue") ||
                        id.includes("node_modules/reka-ui")
                    ) {
                        return "ui-primitives";
                    }
                    // Lucide icons
                    if (id.includes("node_modules/lucide-vue-next")) {
                        return "icons";
                    }
                    // Pinia
                    if (id.includes("node_modules/pinia")) {
                        return "pinia";
                    }
                    // Ollama SDK + axios
                    if (
                        id.includes("node_modules/ollama") ||
                        id.includes("node_modules/axios")
                    ) {
                        return "api";
                    }
                },
            },
        },
        // Raise warning threshold — Shiki lang grammars are legitimately large
        chunkSizeWarningLimit: 700,
    },
});

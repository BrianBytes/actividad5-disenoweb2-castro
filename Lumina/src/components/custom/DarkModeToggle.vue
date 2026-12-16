
<template>
    <button
        @click="isDark = !isDark"
        class="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground/60 hover:text-foreground hover:bg-accent transition-all duration-150"
        :title="isDark ? 'Cambiar al modo claro' : 'Cambiar al modo oscuro'"
        :aria-label="isDark ? 'Activar modo claro' : 'Activar modo oscuro'"
    >
        <Sun v-if="isDark" class="w-4 h-4" />
        <Moon v-else class="w-4 h-4" />
    </button>
</template>

<script setup>
import { useDark } from "@vueuse/core";
import { Sun, Moon } from "lucide-vue-next";

const isDark = useDark({
    selector: "html",
    attribute: "class",
    valueDark: "dark",
    valueLight: "",
    storageKey: "lumina-color-scheme",
});
</script>

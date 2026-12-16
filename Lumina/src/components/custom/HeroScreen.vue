
<template>
    <div
        class="flex flex-col items-center justify-center h-full px-6 select-none"
    >
        <!-- Logotipo -->
        <div class="flex flex-col items-center gap-4 mb-10">
            <div
                class="flex items-center justify-center w-12 h-12 rounded-2xl bg-foreground text-background shadow-sm"
            >
                <Sparkles class="w-5 h-5" />
            </div>
            <div class="text-center">
                <h1
                    class="text-2xl font-semibold tracking-tight text-foreground"
                >
                    ¿En qué puedo ayudarte?
                </h1>
                <p
                    class="text-sm text-muted-foreground mt-1.5 max-w-xs leading-relaxed"
                >
                    Desarrollado con Ollama: privado, rápido y ejecutado
                    completamente en tu computadora.
                </p>
            </div>
        </div>

        <!-- Sugerencias de preguntas -->
        <div class="w-full max-w-2xl">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                <button
                    v-for="suggestion in suggestions"
                    :key="suggestion.label"
                    class="group flex items-start gap-3 rounded-xl border border-border bg-card hover:bg-accent hover:border-border/80 px-4 py-3.5 text-left transition-all duration-150 cursor-pointer"
                    @click="emit('suggestion', suggestion.label)"
                >
                    <div
                        class="flex items-center justify-center w-7 h-7 rounded-lg bg-muted group-hover:bg-background transition-colors duration-150 shrink-0 mt-0.5"
                    >
                        <component
                            :is="suggestion.icon"
                            class="w-3.5 h-3.5 text-muted-foreground"
                        />
                    </div>
                    <div class="flex-1 min-w-0">
                        <p
                            class="text-sm font-medium text-foreground leading-snug"
                        >
                            {{ suggestion.label }}
                        </p>
                        <p
                            class="text-xs text-muted-foreground mt-0.5 leading-snug"
                        >
                            {{ suggestion.sub }}
                        </p>
                    </div>
                </button>
            </div>
        </div>

        <!-- Instrucción de uso -->
        <p class="mt-8 text-xs text-muted-foreground/50 select-none">
            Selecciona un modelo en la barra superior y comienza a escribir.
        </p>
    </div>
</template>

<script setup>
import {
    Sparkles,
    Code2,
    FileText,
    Lightbulb,
    Bug,
    Mail,
    BookOpen,
} from "lucide-vue-next";

const emit = defineEmits(["suggestion"]);

const suggestions = [
    {
        icon: Code2,
        label: "Crear un extractor web con Python",
        sub: "Extraer datos automáticamente de páginas web",
    },
    {
        icon: Lightbulb,
        label: "Explicar la computación cuántica",
        sub: "De forma sencilla y sin tecnicismos",
    },
    {
        icon: Bug,
        label: "Ayudarme a corregir mi código",
        sub: "Pega tu fragmento de código",
    },
    {
        icon: FileText,
        label: "Resumir los principios SOLID",
        sub: "Con ejemplos prácticos",
    },
    {
        icon: Mail,
        label: "Redactar un correo profesional",
        sub: "Tono claro y conciso",
    },
    {
        icon: BookOpen,
        label: "¿Qué es el sistema de préstamos de Rust?",
        sub: "Explicación del concepto de propiedad",
    },
];
</script>

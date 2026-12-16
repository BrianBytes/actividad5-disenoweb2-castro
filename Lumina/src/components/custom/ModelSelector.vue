
<template>
    <div class="flex items-center">
        <Select v-model="selectedModel">
            <SelectTrigger
                class="h-8 w-auto min-w-0 max-w-52 border-0 bg-transparent shadow-none px-2 gap-1.5 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-accent focus:ring-0 focus:ring-offset-0 transition-all duration-150 rounded-lg"
            >
                <div class="flex items-center gap-2 min-w-0">
                    <!-- Indicador de estado -->
                    <span
                        class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-300"
                        :class="
                            allModels.length > 0
                                ? 'bg-emerald-500'
                                : 'bg-muted-foreground/40'
                        "
                    />
                    <SelectValue
                        placeholder="Seleccionar modelo"
                        class="truncate text-sm"
                    />
                </div>
            </SelectTrigger>

            <SelectContent class="min-w-56 p-1">
                <SelectGroup>
                    <SelectLabel
                        class="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest px-2 py-1.5"
                    >
                        Modelos de Ollama
                    </SelectLabel>

                    <SelectItem
                        v-for="model in allModels"
                        :key="model.name"
                        :value="model.name"
                        class="rounded-lg px-2 py-2 cursor-pointer"
                    >
                        <div
                            class="flex items-center justify-between gap-3 w-full"
                        >
                            <span class="text-sm font-medium truncate">
                                {{ modelBaseName(model.name) }}
                            </span>
                            <span
                                v-if="modelTag(model.name)"
                                class="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0"
                            >
                                {{ modelTag(model.name) }}
                            </span>
                        </div>
                    </SelectItem>

                    <!-- Mensaje cuando no hay modelos disponibles -->
                    <div
                        v-if="allModels.length === 0"
                        class="flex flex-col items-center gap-1 py-5 px-2 text-center"
                    >
                        <div
                            class="w-7 h-7 rounded-full bg-muted flex items-center justify-center mb-0.5"
                        >
                            <Bot class="w-3.5 h-3.5 text-muted-foreground/50" />
                        </div>
                        <p class="text-xs font-medium text-muted-foreground">
                            No se encontraron modelos
                        </p>
                        <p class="text-[11px] text-muted-foreground/60">
                            ¿Ollama está ejecutándose?
                        </p>
                    </div>
                </SelectGroup>
            </SelectContent>
        </Select>
    </div>
</template>

<script setup>
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useChatStore } from "@/stores/ChatStore";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Bot } from "lucide-vue-next";

const chatStore = useChatStore();
const { selectedModel, allModels } = storeToRefs(chatStore);

// "llama3.2:3b" -> base: "llama3.2", etiqueta: "3b"
const modelBaseName = (name) => name?.split(":")[0] ?? name;
const modelTag = (name) => name?.split(":")[1] ?? null;

onMounted(() => chatStore.fetchModels());
</script>

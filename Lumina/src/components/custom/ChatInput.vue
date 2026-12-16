
<template>
    <div class="shrink-0 px-4 pb-5 pt-2 bg-background">
        <div class="max-w-3xl mx-auto">
            <div
                class="relative flex flex-col rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 focus-within:border-foreground/25 focus-within:shadow-lg focus-within:shadow-black/5"
            >
                <!-- Campo de escritura -->
                <Textarea
                    ref="textareaRef"
                    v-model="promptMessage"
                    placeholder="Escribe un mensaje para Lumina…"
                    :rows="1"
                    class="resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-4 pt-4 pb-2 text-sm leading-relaxed placeholder:text-muted-foreground/45 max-h-52 min-h-0 overflow-y-auto"
                    @keydown.enter.exact.prevent="handleSend"
                    @keydown.enter.shift.exact="() => {}"
                    @input="autoResize"
                />

                <!-- Barra inferior de herramientas -->
                <div
                    class="flex items-center justify-between px-2.5 pb-2.5 pt-1 gap-2"
                >
                    <!-- Selector de modelos -->
                    <div class="flex items-center gap-1 min-w-0 flex-1">
                        <Select v-model="selectedModel">
                            <SelectTrigger
                                class="h-7 w-auto max-w-44 border-0 bg-transparent shadow-none px-2 gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent focus:ring-0 focus:ring-offset-0 transition-all duration-150 rounded-lg"
                            >
                                <div class="flex items-center gap-1.5 min-w-0">
                                    <span
                                        class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-300"
                                        :class="
                                            allModels.length > 0
                                                ? 'bg-emerald-500'
                                                : 'bg-muted-foreground/30'
                                        "
                                    />

                                    <SelectValue
                                        placeholder="Seleccionar modelo"
                                        class="truncate"
                                    />
                                </div>
                            </SelectTrigger>

                            <SelectContent class="min-w-52 p-1" side="top">
                                <SelectGroup>
                                    <SelectLabel
                                        class="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest px-2 py-1.5"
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
                                            <span
                                                class="text-sm font-medium truncate"
                                            >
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
                                        <p
                                            class="text-xs font-medium text-muted-foreground"
                                        >
                                            No se encontraron modelos
                                        </p>

                                        <p
                                            class="text-[11px] text-muted-foreground/50"
                                        >
                                            ¿Ollama está ejecutándose?
                                        </p>
                                    </div>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    <!-- Acciones -->
                    <div class="flex items-center gap-1.5 shrink-0">
                        <!-- Indicación para insertar una nueva línea -->
                        <span
                            class="text-[11px] text-muted-foreground/30 select-none hidden md:block mr-1"
                        >
                            <kbd class="font-sans">⇧ Enter</kbd> Nueva línea
                        </span>

                        <!-- Botón para detener la generación -->
                        <button
                            v-if="isStreaming"
                            @click="handleStop"
                            class="flex items-center justify-center w-8 h-8 rounded-xl border border-border bg-background hover:bg-accent text-foreground transition-all duration-150 active:scale-95"
                            title="Detener generación"
                        >
                            <Square class="w-3 h-3 fill-current" />
                        </button>

                        <!-- Botón para enviar el mensaje -->
                        <button
                            v-else
                            @click="handleSend"
                            :disabled="!canSend"
                            class="flex items-center justify-center w-8 h-8 rounded-xl bg-foreground text-background disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-150 hover:opacity-80 active:scale-95"
                            title="Enviar (Enter)"
                        >
                            <ArrowUp class="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, nextTick, watch, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useChatStore } from "@/stores/ChatStore";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowUp, Square } from "lucide-vue-next";

const chatStore = useChatStore();
const { promptMessage, isStreaming, selectedModel, allModels } =
    storeToRefs(chatStore);

const textareaRef = ref(null);

const canSend = computed(() => promptMessage.value.trim().length > 0);

const modelBaseName = (name) => name?.split(":")[0] ?? name;
const modelTag = (name) => name?.split(":")[1] ?? null;

const getTextareaEl = () => {
    if (!textareaRef.value) return null;
    if (textareaRef.value.$el) {
        return textareaRef.value.$el.tagName === "TEXTAREA"
            ? textareaRef.value.$el
            : textareaRef.value.$el.querySelector("textarea");
    }
    return textareaRef.value;
};

// Ajustar automáticamente la altura del campo de escritura
const autoResize = () => {
    const el = getTextareaEl();
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 208)}px`;
};

// Restablecer la altura del campo de escritura
const resetHeight = () => {
    const el = getTextareaEl();
    if (!el) return;
    el.style.height = "auto";
};

// Enviar mensaje al chatbot
const handleSend = () => {
    if (!canSend.value || isStreaming.value) return;
    const text = promptMessage.value.trim();
    promptMessage.value = "";
    nextTick(resetHeight);
    chatStore.sendMessage(text);
};

// Detener la generación de la respuesta
const handleStop = () => {
    chatStore.stopStreaming();
};

watch(
    () => promptMessage.value,
    (val) => {
        if (!val) nextTick(resetHeight);
        else nextTick(autoResize);
    },
);

onMounted(() => chatStore.fetchModels());
</script>

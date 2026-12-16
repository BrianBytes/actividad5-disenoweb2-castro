
<template>
    <div class="flex-1 overflow-y-auto overflow-x-hidden" ref="scrollContainer">
        <!-- Pantalla de bienvenida cuando no hay mensajes -->
        <div
            v-if="chatRoomMessages.length === 0 && !isStreaming"
            class="h-full"
        >
            <HeroScreen @suggestion="handleSuggestion" />
        </div>

        <!-- Historial de mensajes -->
        <div v-else class="max-w-3xl mx-auto px-4 py-8">
            <TransitionGroup
                name="message"
                tag="div"
                class="flex flex-col gap-8"
            >
                <div
                    v-for="(message, index) in chatRoomMessages"
                    :key="`${message.id ?? index}-${message.role}`"
                >
                    <!-- Mensaje del usuario -->
                    <div
                        v-if="message.role === 'user'"
                        class="flex justify-end"
                    >
                        <div
                            class="max-w-[75%] rounded-2xl bg-secondary text-secondary-foreground px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
                        >
                            {{ message.content }}
                        </div>
                    </div>

                    <!-- Mensaje de la inteligencia artificial -->
                    <div v-else class="flex justify-start">
                        <div class="flex items-start gap-3 w-full min-w-0">
                            <!-- Avatar -->
                            <div
                                class="flex items-center justify-center w-6 h-6 rounded-full bg-foreground text-background shrink-0 mt-0.5"
                            >
                                <Sparkles class="w-3 h-3" />
                            </div>

                            <!-- Contenido y opciones -->
                            <div class="flex-1 min-w-0 pt-0.5">
                                <!-- Contenido del mensaje -->
                                <div
                                    class="text-sm leading-relaxed text-foreground"
                                >
                                    <MarkdownMessage
                                        :content="message.content"
                                    />
                                </div>

                                <!-- Información y acciones del mensaje -->
                                <div
                                    class="flex items-center gap-2 mt-2.5 flex-wrap"
                                >
                                    <!-- Estadísticas de la respuesta -->
                                    <template v-if="message.metrics">
                                        <span
                                            class="inline-flex items-center gap-1 text-[11px] text-muted-foreground/50 font-medium tabular-nums"
                                            title="Tiempo de respuesta"
                                        >
                                            <Clock class="w-3 h-3 shrink-0" />
                                            {{ message.metrics.timeTaken }}s
                                        </span>

                                        <span
                                            class="text-border text-[10px] select-none"
                                        >·</span>

                                        <span
                                            class="inline-flex items-center gap-1 text-[11px] text-muted-foreground/50 font-medium tabular-nums"
                                            title="Cantidad aproximada de tokens"
                                        >
                                            <Hash class="w-3 h-3 shrink-0" />
                                            {{ message.metrics.tokenCount }}
                                            tokens
                                        </span>

                                        <span
                                            class="text-border text-[10px] select-none"
                                        >·</span>

                                        <span
                                            class="inline-flex items-center gap-1 text-[11px] text-muted-foreground/50 font-medium tabular-nums"
                                            title="Velocidad de generación"
                                        >
                                            <Zap class="w-3 h-3 shrink-0" />
                                            {{ message.metrics.tokenSpeed }} t/s
                                        </span>

                                        <!-- Separador de acciones -->
                                        <span
                                            class="w-px h-3 bg-border/70 shrink-0 mx-0.5"
                                        />
                                    </template>

                                    <!-- Copiar respuesta -->
                                    <button
                                        @click="
                                            copyMessage(
                                                message.content,
                                                message.id ?? index,
                                            )
                                        "
                                        class="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground/45 hover:text-foreground transition-colors duration-150 select-none"
                                        :title="
                                            copiedId === (message.id ?? index)
                                                ? '¡Copiado!'
                                                : 'Copiar respuesta'
                                        "
                                    >
                                        <CheckCheck
                                            v-if="
                                                copiedId ===
                                                (message.id ?? index)
                                            "
                                            class="w-3.5 h-3.5 text-emerald-500"
                                        />
                                        <Copy v-else class="w-3.5 h-3.5" />

                                        {{
                                            copiedId === (message.id ?? index)
                                                ? "Copiado"
                                                : "Copiar"
                                        }}
                                    </button>

                                    <!-- Regenerar última respuesta -->
                                    <button
                                        v-if="
                                            isLastAssistant(index) &&
                                            !isStreaming
                                        "
                                        @click="handleRetry"
                                        class="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground/45 hover:text-foreground transition-colors duration-150 select-none"
                                        title="Generar nuevamente la respuesta"
                                    >
                                        <RotateCcw class="w-3.5 h-3.5" />
                                        Regenerar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </TransitionGroup>

            <!-- Respuesta generada en tiempo real -->
            <div v-if="isStreaming" class="flex justify-start mt-8">
                <div class="flex items-start gap-3 w-full min-w-0">
                    <!-- Avatar -->
                    <div
                        class="flex items-center justify-center w-6 h-6 rounded-full bg-foreground text-background shrink-0 mt-0.5"
                    >
                        <Sparkles class="w-3 h-3" />
                    </div>

                    <div class="flex-1 min-w-0 pt-0.5">
                        <!-- Indicador de espera de la primera respuesta -->
                        <div
                            v-if="!modelResponse"
                            class="flex items-center gap-1 h-5"
                        >
                            <span
                                v-for="n in 3"
                                :key="n"
                                class="w-1.5 h-1.5 rounded-full bg-muted-foreground/35 animate-bounce"
                                :style="{
                                    animationDelay: `${(n - 1) * 0.15}s`,
                                }"
                            />
                        </div>

                        <!-- Contenido de la respuesta en tiempo real -->
                        <div
                            v-else
                            class="text-sm leading-relaxed text-foreground"
                        >
                            <MarkdownMessage
                                :content="modelResponse"
                                :streaming="true"
                            />
                        </div>

                        <!-- Estadísticas durante la generación -->
                        <div
                            v-if="modelResponse && streamMetrics.tokenCount > 0"
                            class="flex items-center gap-2 mt-2.5 flex-wrap"
                        >
                            <span
                                class="inline-flex items-center gap-1 text-[11px] text-muted-foreground/60 font-medium tabular-nums"
                                title="Tiempo transcurrido"
                            >
                                <Clock class="w-3 h-3 shrink-0" />
                                {{ streamMetrics.elapsed }}s
                            </span>

                            <span class="text-border text-[10px] select-none">
                                ·
                            </span>

                            <span
                                class="inline-flex items-center gap-1 text-[11px] text-muted-foreground/60 font-medium tabular-nums"
                                title="Tokens generados hasta el momento"
                            >
                                <Hash class="w-3 h-3 shrink-0" />
                                {{ streamMetrics.tokenCount }} tokens
                            </span>

                            <span class="text-border text-[10px] select-none">
                                ·
                            </span>

                            <span
                                class="inline-flex items-center gap-1 text-[11px] text-muted-foreground/60 font-medium tabular-nums"
                                title="Velocidad actual de generación"
                            >
                                <Zap class="w-3 h-3 shrink-0" />
                                {{ streamMetrics.tokenSpeed }} t/s
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Referencia para desplazamiento automático -->
            <div ref="scrollAnchor" class="h-6" />
        </div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useChatStore } from "@/stores/ChatStore";
import {
    Sparkles,
    Clock,
    Hash,
    Zap,
    Copy,
    CheckCheck,
    RotateCcw,
} from "lucide-vue-next";
import HeroScreen from "./HeroScreen.vue";
import MarkdownMessage from "./MarkdownMessage.vue";

// Conexión con el almacenamiento de conversaciones
const chatStore = useChatStore();
const { chatRoomMessages, modelResponse, isStreaming, streamMetrics } =
    storeToRefs(chatStore);

// Referencias para el desplazamiento automático
const scrollContainer = ref(null);
const scrollAnchor = ref(null);

// Enviar una pregunta sugerida
const handleSuggestion = (text) => chatStore.sendMessage(text);

// Volver a generar la última respuesta
const handleRetry = () => chatStore.retryLastMessage();

// Desplazar la conversación hacia el último mensaje
const scrollToBottom = (behavior = "smooth") => {
    nextTick(() => {
        if (scrollAnchor.value) {
            scrollAnchor.value.scrollIntoView({ behavior, block: "end" });
        } else if (scrollContainer.value) {
            scrollContainer.value.scrollTop =
                scrollContainer.value.scrollHeight;
        }
    });
};

// Actualizar desplazamiento cuando llegan nuevos mensajes
watch(
    () => chatRoomMessages.value.length,
    () => scrollToBottom("smooth"),
);

watch(
    () => modelResponse.value,
    () => scrollToBottom("instant"),
);

watch(
    () => chatRoomMessages.value,
    () => scrollToBottom("instant"),
    { deep: false },
);

// Comprobar si el mensaje corresponde a la última respuesta de la IA
const isLastAssistant = (index) => {
    const msgs = chatRoomMessages.value;

    for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === "assistant") return i === index;
    }

    return false;
};

// Funcionalidad para copiar mensajes
const copiedId = ref(null);
let copyTimer = null;

const copyMessage = async (content, id) => {
    try {
        await navigator.clipboard.writeText(content);
        copiedId.value = id;

        clearTimeout(copyTimer);

        copyTimer = setTimeout(() => {
            copiedId.value = null;
        }, 2000);
    } catch {
        // El portapapeles no está disponible
    }
};
</script>

<style scoped>
/* Animaciones de entrada y salida de los mensajes */
.message-enter-active {
    transition:
        opacity 0.25s ease,
        transform 0.25s ease;
}

.message-enter-from {
    opacity: 0;
    transform: translateY(8px);
}

.message-leave-active {
    transition: opacity 0.15s ease;
}

.message-leave-to {
    opacity: 0;
}
</style>

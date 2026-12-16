
import { defineStore } from "pinia";
import { ref } from "vue";
import { toast } from "vue-sonner";
import {
    getChatrooms,
    createChatroom,
    storeMessage,
    getMessages,
    renameChatroom,
    deleteChatroom,
    getModels,
    generateTitle,
    sendChatMessage,
} from "@/service/api";

export const useChatStore = defineStore("chat", () => {
    // ── Estado de los modelos ─────────────────────────────────────────────────
    const allModels = ref([]);
    const selectedModel = ref("");

    // ── Estado de las conversaciones ─────────────────────────────────────────
    const chatRooms = ref([]);
    const chatRoomId = ref(null);
    const chatRoomTitle = ref("");
    const chatRoomMessages = ref([]);

    // ── Estado de la generación de respuestas ────────────────────────────────
    const promptMessage = ref("");
    const modelResponse = ref("");
    const isStreaming = ref(false);

    // Métricas en tiempo real durante la generación; se actualizan con cada token
    const streamMetrics = ref({ tokenCount: 0, tokenSpeed: 0, elapsed: 0 });

    // Indicador mutable compartido con el ciclo de generación activo.
    const _abort = { requested: false };

    // ── Modelos ───────────────────────────────────────────────────────────────

    const fetchModels = async () => {
        try {
            const { models } = await getModels();
            allModels.value = models ?? [];
            if (allModels.value.length > 0 && !selectedModel.value) {
                selectedModel.value = allModels.value[0].name;
            }
        } catch {
            toast.error("No se pudieron cargar los modelos", {
                description: "Asegúrate de que Ollama esté en ejecución en tu equipo.",
                duration: 5000,
            });
        }
    };

    // ── Mensajería ────────────────────────────────────────────────────────────

    /**
     * Envía un mensaje del usuario y recibe la respuesta del asistente en tiempo real.
     * @param {string} content
     */
    const sendMessage = async (content) => {
        if (!content || isStreaming.value) return;

        _abort.requested = false;
        isStreaming.value = true;
        modelResponse.value = "";
        streamMetrics.value = { tokenCount: 0, tokenSpeed: 0, elapsed: 0 };

        let accumulated = "";
        let tokenCount = 0;
        const startTime = performance.now();

        // Actualiza las métricas de tiempo y velocidad cada 200 ms
        const ticker = setInterval(() => {
            const elapsed = (performance.now() - startTime) / 1000;
            streamMetrics.value = {
                tokenCount,
                tokenSpeed:
                    elapsed > 0 ? +(tokenCount / elapsed).toFixed(1) : 0,
                elapsed: +elapsed.toFixed(1),
            };
        }, 200);

        try {
            // Agrega inmediatamente el mensaje del usuario a la interfaz
            chatRoomMessages.value.push({ role: "user", content });

            // Crea una conversación automáticamente si todavía no existe.
            // La generación del título se realiza en segundo plano para no retrasar la respuesta.
            if (!chatRoomId.value) {
                // Crea la conversación con un título provisional
                const room = await createChatroom(
                    "Nueva conversación",
                    selectedModel.value,
                );
                chatRooms.value.unshift(room);
                chatRoomId.value = room.id;
                chatRoomTitle.value = room.title;

                // Genera el título definitivo en segundo plano y lo actualiza cuando esté listo
                generateTitle(content, selectedModel.value)
                    .then(({ title }) => {
                        const trimmed = title?.trim().split("\n")[0].trim();
                        if (!trimmed) return;
                        const idx = chatRooms.value.findIndex(
                            (r) => r.id === room.id,
                        );
                        if (idx !== -1) chatRooms.value[idx].title = trimmed;
                        if (chatRoomId.value === room.id)
                            chatRoomTitle.value = trimmed;
                        // Intenta actualizar el título en el servidor
                        renameChatroom(room.id, trimmed).catch(() => {});
                    })
                    .catch(() => {});
            }

            // Guarda el mensaje del usuario en segundo plano sin detener la generación
            storeMessage(chatRoomId.value, "user", content).catch(() => {});

            // ── Inicia la generación de la respuesta ───────────────────────
            await sendChatMessage(
                chatRoomMessages.value,
                selectedModel.value,
                _abort,
                (token) => {
                    accumulated += token;
                    // Calcula la cantidad aproximada de tokens separando por espacios
                    tokenCount = accumulated
                        .trim()
                        .split(/\s+/)
                        .filter(Boolean).length;
                    modelResponse.value = accumulated;
                },
            );

            // Calcula las métricas finales
            const finalElapsed = (performance.now() - startTime) / 1000;
            const finalTokens = accumulated
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;
            const finalSpeed =
                finalElapsed > 0 ? +(finalTokens / finalElapsed).toFixed(1) : 0;

            const metrics = {
                timeTaken: +finalElapsed.toFixed(2),
                tokenCount: finalTokens,
                tokenSpeed: finalSpeed,
            };

            // Guarda y agrega la respuesta del asistente junto con sus métricas
            if (accumulated) {
                await storeMessage(
                    chatRoomId.value,
                    "assistant",
                    accumulated,
                    metrics,
                );
                chatRoomMessages.value.push({
                    role: "assistant",
                    content: accumulated,
                    metrics,
                });
            }

            if (_abort.requested) {
                toast.info("Generación detenida", { duration: 2000 });
            }
        } catch (err) {
            if (_abort.requested) {
                if (accumulated && chatRoomId.value) {
                    const finalElapsed = (performance.now() - startTime) / 1000;
                    const finalTokens = accumulated
                        .trim()
                        .split(/\s+/)
                        .filter(Boolean).length;
                    const abortMetrics = {
                        timeTaken: +finalElapsed.toFixed(2),
                        tokenCount: finalTokens,
                        tokenSpeed:
                            finalElapsed > 0
                                ? +(finalTokens / finalElapsed).toFixed(1)
                                : 0,
                    };
                    try {
                        await storeMessage(
                            chatRoomId.value,
                            "assistant",
                            accumulated,
                            abortMetrics,
                        );
                        chatRoomMessages.value.push({
                            role: "assistant",
                            content: accumulated,
                            metrics: abortMetrics,
                        });
                    } catch {
                        // Intenta guardar la respuesta sin interrumpir el proceso
                    }
                }
                toast.info("Generación detenida", { duration: 2000 });
            } else {
                toast.error("Ocurrió un error", {
                    description: err.message,
                    duration: 4000,
                });
            }
        } finally {
            clearInterval(ticker);
            isStreaming.value = false;
            modelResponse.value = "";
            _abort.requested = false;
            streamMetrics.value = { tokenCount: 0, tokenSpeed: 0, elapsed: 0 };
        }
    };

    // ── Historial ─────────────────────────────────────────────────────────────

    const fetchChatHistory = async () => {
        try {
            chatRooms.value = await getChatrooms();
        } catch (err) {
            toast.error("No se pudo cargar el historial de conversaciones", {
                description: err.message,
                duration: 4000,
            });
        }
    };

    const fetchChatMessages = async (chatroomId) => {
        try {
            chatRoomId.value = chatroomId;
            const room = chatRooms.value.find((r) => r.id === chatroomId);
            chatRoomTitle.value = room?.title ?? "";
            chatRoomMessages.value = await getMessages(chatroomId);
        } catch (err) {
            toast.error("No se pudieron cargar los mensajes", {
                description: err.message,
                duration: 4000,
            });
        }
    };

    // ── Modificaciones ────────────────────────────────────────────────────────

    const startNewChat = () => {
        _abort.requested = true;
        chatRoomId.value = null;
        chatRoomTitle.value = "";
        chatRoomMessages.value = [];
        modelResponse.value = "";
        promptMessage.value = "";
        isStreaming.value = false;
        streamMetrics.value = { tokenCount: 0, tokenSpeed: 0, elapsed: 0 };
    };

    const renameChatRoom = async (chatroomId, newTitle) => {
        try {
            const updated = await renameChatroom(chatroomId, newTitle);
            const idx = chatRooms.value.findIndex((r) => r.id === chatroomId);
            if (idx !== -1) chatRooms.value[idx].title = updated.title;
            if (chatRoomId.value === chatroomId)
                chatRoomTitle.value = updated.title;
            toast.success("Conversación renombrada", { duration: 2500 });
        } catch (err) {
            toast.error("No se pudo renombrar la conversación", {
                description: err.message,
                duration: 4000,
            });
        }
    };

    const deleteChatRoom = async (chatroomId) => {
        try {
            await deleteChatroom(chatroomId);
            chatRooms.value = chatRooms.value.filter(
                (r) => r.id !== chatroomId,
            );
            if (chatRoomId.value === chatroomId) startNewChat();
            toast.success("Conversación eliminada", { duration: 2500 });
        } catch (err) {
            toast.error("No se pudo eliminar la conversación", {
                description: err.message,
                duration: 4000,
            });
        }
    };

    const retryLastMessage = async () => {
        // Busca el último mensaje del usuario
        const messages = chatRoomMessages.value;
        if (messages.length === 0 || isStreaming.value) return;

        // Elimina el último mensaje del asistente si existe
        const last = messages[messages.length - 1];
        if (last.role === "assistant") {
            chatRoomMessages.value = messages.slice(0, -1);
        }

        // Busca el último mensaje del usuario
        const lastUser = [...chatRoomMessages.value]
            .reverse()
            .find((m) => m.role === "user");
        if (!lastUser) return;

        // Elimina también el último mensaje del usuario, ya que sendMessage lo agregará nuevamente
        chatRoomMessages.value = chatRoomMessages.value.filter(
            (m) => m !== lastUser,
        );

        await sendMessage(lastUser.content);
    };

    return {
        // Estado
        allModels,
        selectedModel,
        promptMessage,
        chatRooms,
        chatRoomId,
        chatRoomTitle,
        chatRoomMessages,
        modelResponse,
        isStreaming,
        streamMetrics,
        // Acciones
        fetchModels,
        sendMessage,
        stopStreaming: () => {
            _abort.requested = true;
        },
        fetchChatHistory,
        fetchChatMessages,
        startNewChat,
        renameChatRoom,
        deleteChatRoom,
        retryLastMessage,
    };
});

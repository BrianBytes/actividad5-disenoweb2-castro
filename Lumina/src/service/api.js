
import axios from "axios";
import { Ollama } from "ollama/browser";

// ── Clientes y conexiones ──────────────────────────────────────────────────────

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const OLLAMA_HOST =
    import.meta.env.VITE_OLLAMA_HOST || "http://localhost:11434";

const http = axios.create({
    baseURL: API_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

const ollama = new Ollama({ host: OLLAMA_HOST });

// ── Ollama — conexión directa mediante el SDK ──────────────────────────────────

/**
 * Obtiene todos los modelos de Ollama disponibles localmente.
 * @returns {Promise<{ models: Array }>}
 */
export const getModels = async () => {
    const response = await ollama.list();
    return response; // { models: [...] }
};

/**
 * Genera un título breve de cuatro palabras para una conversación nueva.
 * Utiliza ollama.generate (sin transmisión en tiempo real).
 * @param {string} prompt
 * @param {string} model
 * @returns {Promise<{ title: string }>}
 */
export const generateTitle = async (prompt, model) => {
    const response = await ollama.generate({
        model,
        prompt: `Genera un título breve de cuatro palabras para este mensaje: "${prompt}". Responde ÚNICAMENTE con el título, sin puntuación, comillas ni palabras adicionales.`,
        stream: false,
    });
    const title = response.response?.trim().split("\n")[0].trim() || "Nueva conversación";
    return { title };
};

/**
 * Recibe una respuesta de Ollama directamente mediante el SDK.
 * Ejecuta onChunk(token: string) cada vez que llega un nuevo token.
 * Comprueba abortFlag.requested antes de procesar cada token.
 *
 * @param {Array<{ role: string, content: string }>} messages
 * @param {string} model
 * @param {{ requested: boolean }} abortFlag - Indicador compartido para detener la generación
 * @param {(token: string) => void} onChunk
 */
export const sendChatMessage = async (messages, model, abortFlag, onChunk) => {
    const stream = await ollama.chat({
        model,
        messages,
        stream: true,
    });

    for await (const chunk of stream) {
        // Comprueba si se solicitó detener la generación antes de procesar cada token
        if (abortFlag?.requested) break;

        const token = chunk.message?.content;
        if (token) onChunk(token);
    }
};

// ── Almacenamiento — API REST del backend ─────────────────────────────────────

// Conversaciones

export const getChatrooms = async () => {
    const { data } = await http.get("/chatrooms");
    return data;
};

export const createChatroom = async (title, model) => {
    const { data } = await http.post("/chatrooms", { title, model });
    return data;
};

export const renameChatroom = async (chatroomId, title) => {
    const { data } = await http.put(`/chatrooms/${chatroomId}`, { title });
    return data;
};

export const deleteChatroom = async (chatroomId) => {
    const { data } = await http.delete(`/chatrooms/${chatroomId}`);
    return data;
};

// Mensajes

export const getMessages = async (chatroomId) => {
    const { data } = await http.get(`/chatrooms/${chatroomId}/messages`);
    return data;
};

export const storeMessage = async (
    chatroomId,
    role,
    content,
    metrics = null,
) => {
    const { data } = await http.post(`/chatrooms/${chatroomId}/messages`, {
        role,
        content,
        ...(metrics ? { metrics } : {}),
    });
    return data;
};

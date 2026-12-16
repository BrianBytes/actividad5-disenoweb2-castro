
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { getDb, queryAll, queryOne, run, parseMessageRow } from "./db.js";

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "OPTIONS", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization", "x-requested-with"],
        credentials: false,
    }),
);

// ── Conversaciones ───────────────────────────────────────────────────────────

// GET /chatrooms
app.get("/chatrooms", async (_req, res) => {
    try {
        const db = await getDb();
        const rows = queryAll(
            db,
            "SELECT * FROM chatrooms ORDER BY updated_at DESC",
        );
        res.json(rows);
    } catch (err) {
        console.error("[GET /chatrooms]", err.message);
        res.status(500).json({ error: "No se pudieron obtener las conversaciones." });
    }
});

// POST /chatrooms
app.post("/chatrooms", async (req, res) => {
    const { title, model } = req.body;
    if (!title) return res.status(400).json({ error: "El título es obligatorio." });
    try {
        const db = await getDb();
        const id = uuidv4();
        run(db, "INSERT INTO chatrooms (id, title, model) VALUES (?, ?, ?)", [
            id,
            title,
            model || null,
        ]);
        const room = queryOne(db, "SELECT * FROM chatrooms WHERE id = ?", [id]);
        res.status(201).json(room);
    } catch (err) {
        console.error("[POST /chatrooms]", err.message);
        res.status(500).json({ error: "No se pudo crear la conversación." });
    }
});

// PUT /chatrooms/:id
app.put("/chatrooms/:id", async (req, res) => {
    const { id } = req.params;
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: "El título es obligatorio." });
    try {
        const db = await getDb();
        run(db, "UPDATE chatrooms SET title = ? WHERE id = ?", [title, id]);
        const room = queryOne(db, "SELECT * FROM chatrooms WHERE id = ?", [id]);
        if (!room)
            return res.status(404).json({ error: "No se encontró la conversación." });
        res.json(room);
    } catch (err) {
        console.error("[PUT /chatrooms/:id]", err.message);
        res.status(500).json({ error: "No se pudo renombrar la conversación." });
    }
});

// DELETE /chatrooms/:id
app.delete("/chatrooms/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const db = await getDb();
        const existing = queryOne(db, "SELECT id FROM chatrooms WHERE id = ?", [
            id,
        ]);
        if (!existing)
            return res.status(404).json({ error: "No se encontró la conversación." });
        run(db, "DELETE FROM messages WHERE chatroom_id = ?", [id]);
        run(db, "DELETE FROM chatrooms WHERE id = ?", [id]);
        res.json({ success: true });
    } catch (err) {
        console.error("[DELETE /chatrooms/:id]", err.message);
        res.status(500).json({ error: "No se pudo eliminar la conversación." });
    }
});

// ── Mensajes ─────────────────────────────────────────────────────────────────

// GET /chatrooms/:id/messages
app.get("/chatrooms/:id/messages", async (req, res) => {
    const { id: chatroom_id } = req.params;
    try {
        const db = await getDb();
        const rows = queryAll(
            db,
            "SELECT * FROM messages WHERE chatroom_id = ? ORDER BY created_at ASC",
            [chatroom_id],
        );
        // Convierte el JSON de las métricas de cada mensaje antes de devolverlo
        res.json(rows.map(parseMessageRow));
    } catch (err) {
        console.error("[GET /chatrooms/:id/messages]", err.message);
        res.status(500).json({ error: "No se pudieron obtener los mensajes." });
    }
});

// POST /chatrooms/:id/messages
app.post("/chatrooms/:id/messages", async (req, res) => {
    const { id: chatroom_id } = req.params;
    const { role, content, metrics } = req.body;

    if (!role || !content)
        return res
            .status(400)
            .json({ error: "El rol y el contenido son obligatorios." });

    // Convierte el objeto de métricas en una cadena JSON (o null para mensajes del usuario)
    const metricsJson =
        metrics && typeof metrics === "object" ? JSON.stringify(metrics) : null;

    try {
        const db = await getDb();
        const id = uuidv4();
        run(
            db,
            "INSERT INTO messages (id, chatroom_id, role, content, metrics) VALUES (?, ?, ?, ?, ?)",
            [id, chatroom_id, role, content, metricsJson],
        );
        const row = queryOne(db, "SELECT * FROM messages WHERE id = ?", [id]);
        res.status(201).json(parseMessageRow(row));
    } catch (err) {
        console.error("[POST /chatrooms/:id/messages]", err.message);
        res.status(500).json({ error: "No se pudo guardar el mensaje." });
    }
});

// ── Estado del servidor ──────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Inicio del servidor ──────────────────────────────────────────────────────

async function start() {
    try {
        await getDb();
        app.listen(port, () => {
            console.log(
                `✦ API de almacenamiento de Lumina → http://localhost:${port}`,
            );
        });
    } catch (err) {
        console.error("Error al iniciar el servidor:", err);
        process.exit(1);
    }
}

start();

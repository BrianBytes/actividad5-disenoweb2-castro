
import { createRequire } from "module";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "chat.db");

let _db = null;

export async function getDb() {
    if (_db) return _db;

    const initSqlJs = require("sql.js");
    const SQL = await initSqlJs();

    let db;
    if (fs.existsSync(DB_PATH)) {
        const fileBuffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }

    db.run("PRAGMA foreign_keys = ON;");

    // Crear las tablas de la base de datos
    db.run(`
        CREATE TABLE IF NOT EXISTS chatrooms (
            id          TEXT PRIMARY KEY,
            title       TEXT NOT NULL,
            model       TEXT,
            created_at  TEXT DEFAULT (datetime('now')),
            updated_at  TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS messages (
            id           TEXT PRIMARY KEY,
            chatroom_id  TEXT NOT NULL,
            role         TEXT CHECK (role IN ('user', 'assistant', 'system')),
            content      TEXT NOT NULL,
            metrics      TEXT DEFAULT NULL,
            created_at   TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (chatroom_id) REFERENCES chatrooms (id) ON DELETE CASCADE
        );

        CREATE TRIGGER IF NOT EXISTS update_chatroom_timestamp
        AFTER INSERT ON messages
        FOR EACH ROW
        BEGIN
            UPDATE chatrooms SET updated_at = datetime('now') WHERE id = NEW.chatroom_id;
        END;
    `);

    // Migración: agrega la columna metrics a las bases de datos anteriores
    try {
        db.run("ALTER TABLE messages ADD COLUMN metrics TEXT DEFAULT NULL;");
    } catch {
        // La columna ya existe, por lo que no es necesario agregarla nuevamente
    }

    _db = db;
    return db;
}

export function saveDb() {
    if (!_db) return;
    const data = _db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
}

export function queryAll(db, sql, params = []) {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
        rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
}

export function queryOne(db, sql, params = []) {
    const rows = queryAll(db, sql, params);
    return rows.length > 0 ? rows[0] : null;
}

export function run(db, sql, params = []) {
    db.run(sql, params);
    saveDb();
}

/**
 * Convierte la cadena JSON de las métricas de un mensaje en un objeto.
 * Devuelve el registro con metrics como objeto (o null si no existe).
 */
export function parseMessageRow(row) {
    if (!row) return null;
    return {
        ...row,
        metrics: row.metrics ? JSON.parse(row.metrics) : null,
    };
}


import MarkdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";
import markdownItTaskLists from "markdown-it-task-lists";
import { createHighlighter } from "shiki";

// ── Instancia única de Shiki ──────────────────────────────────────────────────
let _highlighterPromise = null;

function getHighlighter() {
    if (!_highlighterPromise) {
        _highlighterPromise = createHighlighter({
            themes: ["github-light", "github-dark"],
            langs: [
                "javascript",
                "typescript",
                "jsx",
                "tsx",
                "vue",
                "html",
                "css",
                "scss",
                "python",
                "bash",
                "sh",
                "shell",
                "json",
                "yaml",
                "toml",
                "xml",
                "markdown",
                "sql",
                "rust",
                "go",
                "java",
                "kotlin",
                "swift",
                "c",
                "cpp",
                "csharp",
                "ruby",
                "php",
                "r",
                "dockerfile",
                "nginx",
                "diff",
                "plaintext",
            ],
        });
    }
    return _highlighterPromise;
}

// Inicializa el resaltador inmediatamente para que esté listo al enviar un mensaje
getHighlighter().catch(() => {});

// ── Fragmentos HTML compartidos ────────────────────────────────────────────────
const COPY_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;

function copyButton(rawCode) {
    return `<button class="md-copy-btn" data-code="${encodeURIComponent(rawCode)}" title="Copiar código">${COPY_ICON}<span class="md-copy-label">Copiar</span></button>`;
}

// ── Estructura HTML de los bloques de código ──────────────────────────────────
// Envuelve tanto los bloques provisionales como los resaltados por Shiki
function codeBlockHtml(lang, innerCode, isPlaceholder = false) {
    const displayLang = lang || "plaintext";
    const codeClass = isPlaceholder ? "plain-code" : "shiki-code";
    return `<div class="md-code-block">
  <div class="md-code-header">
    <span class="md-code-lang">${displayLang}</span>
    ${copyButton(innerCode)}
  </div>
  <div class="md-code-body"><pre><code class="${codeClass}">${innerCode}</code></pre></div>
</div>`;
}

// ── Procesador asíncrono de bloques de código con Shiki ────────────────────────
async function shikiFence(highlighter, rawCode, lang) {
    const supported = highlighter.getLoadedLanguages();
    const resolvedLang = supported.includes(lang) ? lang : "plaintext";

    const shikiHtml = highlighter.codeToHtml(rawCode, {
        lang: resolvedLang,
        themes: { light: "github-light", dark: "github-dark" },
        // Genera variables CSS --shiki-light y --shiki-dark para cada elemento
        // Esto permite cambiar el tema mediante la clase .dark en <html>
        defaultColor: false,
    });

    // Shiki genera <pre><code>…</code></pre>; solamente necesitamos los elementos internos
    const match = shikiHtml.match(/<code[^>]*>([\s\S]*?)<\/code>/);
    const inner = match ? match[1] : escapeHtml(rawCode);

    return `<div class="md-code-block">
  <div class="md-code-header">
    <span class="md-code-lang">${lang || "plaintext"}</span>
    ${copyButton(rawCode)}
  </div>
  <div class="md-code-body"><pre><code class="shiki-code">${inner}</code></pre></div>
</div>`;
}

// ── Procesador síncrono de bloques de código ───────────────────────────────────
// Se utiliza durante la generación de respuestas y no requiere Shiki
function plainFence(rawCode, lang) {
    return codeBlockHtml(lang, escapeHtml(rawCode), true);
}

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// ── Configuración de markdown-it ───────────────────────────────────────────────
function buildMd() {
    const md = new MarkdownIt({
        html: false,
        linkify: true,
        typographer: true,
        highlight: null, // Los bloques de código se procesan por separado
    });

    md.use(markdownItTaskLists, { enabled: true, label: true });

    md.use(markdownItAnchor, {
        permalink: markdownItAnchor.permalink.linkInsideHeader({
            symbol: `<span class="md-anchor" aria-hidden="true">#</span>`,
            placement: "after",
        }),
        slugify: (s) =>
            s
                .toLowerCase()
                .trim()
                .replace(/\s+/g, "-")
                .replace(/[^\w-]/g, ""),
    });

    // Abre los enlaces en una pestaña nueva
    const defaultLink =
        md.renderer.rules.link_open ||
        ((tokens, idx, options, _env, self) =>
            self.renderToken(tokens, idx, options));

    md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        tokens[idx].attrSet("target", "_blank");
        tokens[idx].attrSet("rel", "noopener noreferrer");
        return defaultLink(tokens, idx, options, env, self);
    };

    return md;
}

const _md = buildMd();

// ── API pública ────────────────────────────────────────────────────────────────

/**
 * Convierte Markdown en una cadena HTML.
 *
 * @param {string} text
 * @param {object} [opts]
 * @param {boolean} [opts.streaming=false]
 *   Cuando es true, utiliza un procesamiento síncrono y rápido.
 *   Cuando es false, utiliza el resaltado de sintaxis completo de Shiki.
 *
 * @returns {string | Promise<string>}
 */
export function renderMarkdown(text, { streaming = false } = {}) {
    if (!text) return streaming ? "" : Promise.resolve("");
    return streaming ? renderSync(text) : renderAsync(text);
}

// ── Procesamiento síncrono durante la generación ───────────────────────────────
// Se ejecuta con cada nuevo token recibido.
// Utiliza bloques de código simples para evitar esperas durante la generación.
function renderSync(text) {
    _md.renderer.rules.fence = (tokens, idx) => {
        const token = tokens[idx];
        const lang = token.info.trim().split(/\s+/)[0] || "";
        return plainFence(token.content, lang);
    };

    const html = _md.render(text);
    delete _md.renderer.rules.fence;
    return html;
}

// ── Procesamiento asíncrono de la respuesta final ──────────────────────────────
// Se ejecuta cuando termina la generación o al cargar mensajes guardados.
// Procesa los bloques de código con Shiki en paralelo.
async function renderAsync(text) {
    const highlighter = await getHighlighter();

    const jobs = [];
    let idx = 0;

    _md.renderer.rules.fence = (tokens, tokenIdx) => {
        const token = tokens[tokenIdx];
        const lang = token.info.trim().split(/\s+/)[0] || "";
        const code = token.content;
        const placeholder = `%%FENCE_${idx++}%%`;
        jobs.push({
            placeholder,
            promise: shikiFence(highlighter, code, lang),
        });
        return placeholder;
    };

    let html = _md.render(text);
    delete _md.renderer.rules.fence;

    if (jobs.length > 0) {
        const rendered = await Promise.all(jobs.map((j) => j.promise));
        jobs.forEach(({ placeholder }, i) => {
            html = html.replace(placeholder, rendered[i]);
        });
    }

    return html;
}

// ── Eventos de los botones para copiar código ──────────────────────────────────

/**
 * Asigna los eventos de copiado a todos los botones .md-copy-btn del contenedor.
 * Se puede ejecutar varias veces sin duplicar eventos.
 *
 * @param {HTMLElement|null} containerEl
 */
export function attachCopyHandlers(containerEl) {
    if (!containerEl) return;

    containerEl.querySelectorAll(".md-copy-btn").forEach((btn) => {
        if (btn.dataset.bound) return;
        btn.dataset.bound = "1";

        btn.addEventListener("click", async () => {
            const code = decodeURIComponent(btn.dataset.code || "");
            const label = btn.querySelector(".md-copy-label");

            const set = (txt, ok = false) => {
                if (label) label.textContent = txt;
                btn.dataset.copied = ok ? "1" : "";
            };

            try {
                await navigator.clipboard.writeText(code);
                set("¡Copiado!", true);
            } catch {
                try {
                    const ta = Object.assign(
                        document.createElement("textarea"),
                        {
                            value: code,
                            style: "position:fixed;opacity:0;pointer-events:none",
                        },
                    );
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand("copy");
                    document.body.removeChild(ta);
                    set("¡Copiado!", true);
                } catch {
                    set("Error al copiar");
                }
            }

            setTimeout(() => set("Copiar"), 2000);
        });
    });
}

<template>
    <div
        ref="containerRef"
        class="md-prose"
        :class="{ 'is-streaming': streaming }"
        v-html="rendered"
    />
</template>

<script setup>
import { ref, shallowRef, watch, nextTick } from "vue";
import { renderMarkdown, attachCopyHandlers } from "@/composables/useMarkdown";

const props = defineProps({
    content: { type: String, required: true, default: "" },
    streaming: { type: Boolean, default: false },
});

const containerRef = ref(null);
const rendered = shallowRef("");

const attachHandlers = () =>
    nextTick(() => attachCopyHandlers(containerRef.value));

// ── During streaming: sync render every content change — instant, no Shiki ───
watch(
    () => props.content,
    (text) => {
        if (!props.streaming) return;
        rendered.value = renderMarkdown(text, { streaming: true });
        // no copy handlers needed mid-stream
    },
    { immediate: true },
);

// ── When streaming ends: run the full async Shiki render once ─────────────────
watch(
    () => props.streaming,
    async (isStreaming) => {
        if (isStreaming) return; // only act on transition streaming → done
        rendered.value = await renderMarkdown(props.content, {
            streaming: false,
        });
        attachHandlers();
    },
);

// ── For non-streaming messages (loaded from history): async render immediately ─
watch(
    () => props.content,
    async (text) => {
        if (props.streaming) return;
        rendered.value = await renderMarkdown(text, { streaming: false });
        attachHandlers();
    },
    { immediate: true },
);
</script>

<style>
/* =============================================================================
   SHIKI DUAL-THEME  —  github-light / github-dark
   Shiki emits CSS custom properties when defaultColor:false is set.
   We map them to the right palette per mode here.
   The class names match what Shiki generates for the "github-light" /
   "github-dark" theme pair.
============================================================================= */

/* Light — github-light is the default */
.md-prose .shiki-code {
    --shiki-light-bg: #ffffff;
    --shiki-dark-bg: #0d1117;
}
/* Shiki inlines style="--shiki-light:#hex;--shiki-dark:#hex" on each span.
   We apply the right variable per mode. */
.md-prose .shiki-code span {
    color: var(--shiki-light);
    background-color: var(--shiki-light-bg, transparent);
}
.dark .md-prose .shiki-code span {
    color: var(--shiki-dark);
    background-color: var(--shiki-dark-bg, transparent);
}

/* =============================================================================
   CODE BLOCK SHELL
============================================================================= */

.md-prose .md-code-block {
    margin: 1rem 0;
    border-radius: 0.625rem;
    overflow: hidden;
    border: 1px solid #d0d7de;
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.06);
    font-size: 0; /* collapse whitespace between header and body */
}
.dark .md-prose .md-code-block {
    border-color: #30363d;
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.25);
}

/* Header */
.md-prose .md-code-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0 0.875rem;
    height: 2.25rem;
    background-color: #f6f8fa;
    border-bottom: 1px solid #d0d7de;
    user-select: none;
    font-size: 1rem; /* reset font-size:0 from parent */
}
.dark .md-prose .md-code-header {
    background-color: #161b22;
    border-bottom-color: #30363d;
}

/* Language label */
.md-prose .md-code-lang {
    flex: 1;
    font-size: 0.68rem;
    font-family:
        ui-monospace, "JetBrains Mono", "Fira Code", "Consolas", monospace;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #57606a;
}
.dark .md-prose .md-code-lang {
    color: #8b949e;
}

/* Copy button */
.md-prose .md-copy-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.6rem;
    height: 1.5rem;
    font-size: 0.69rem;
    font-weight: 500;
    font-family: ui-sans-serif, system-ui, sans-serif;
    line-height: 1;
    white-space: nowrap;
    flex-shrink: 0;
    border-radius: 0.375rem;
    background-color: #ffffff;
    color: #57606a;
    border: 1px solid #d0d7de;
    cursor: pointer;
    transition:
        background-color 0.12s ease,
        color 0.12s ease,
        transform 0.1s ease;
}
.dark .md-prose .md-copy-btn {
    background-color: #21262d;
    color: #8b949e;
    border-color: #30363d;
}
.md-prose .md-copy-btn:hover {
    background-color: #f3f4f6;
    color: #24292f;
}
.dark .md-prose .md-copy-btn:hover {
    background-color: #30363d;
    color: #e6edf3;
}
.md-prose .md-copy-btn:active {
    transform: scale(0.94);
}
.md-prose .md-copy-btn[data-copied="1"] {
    color: #1a7f37;
    border-color: #b4f4c8;
    background-color: #dafbe1;
}
.dark .md-prose .md-copy-btn[data-copied="1"] {
    color: #3fb950;
    border-color: #1a4d2e;
    background-color: #0d2b1a;
}
.md-prose .md-copy-btn svg {
    flex-shrink: 0;
}

/* Code body */
.md-prose .md-code-body {
    font-size: 1rem; /* reset font-size:0 from wrapper */
    overflow: hidden;
}
.md-prose .md-code-body pre {
    margin: 0 !important;
    padding: 0 !important;
    border-radius: 0 !important;
    background: none !important;
    overflow-x: auto;
}
.md-prose .md-code-body pre::-webkit-scrollbar {
    height: 4px;
}
.md-prose .md-code-body pre::-webkit-scrollbar-track {
    background: transparent;
}
.md-prose .md-code-body pre::-webkit-scrollbar-thumb {
    background-color: #d0d7de;
    border-radius: 9999px;
}
.dark .md-prose .md-code-body pre::-webkit-scrollbar-thumb {
    background-color: #30363d;
}
.md-prose .md-code-body pre code.shiki-code {
    display: block !important;
    padding: 0.9rem 1.125rem !important;
    margin: 0 !important;
    font-size: 0.8125rem !important;
    line-height: 1.65 !important;
    font-family:
        ui-monospace, "JetBrains Mono", "Fira Code", "Cascadia Code",
        "Consolas", monospace !important;
    tab-size: 2;
    background-color: #ffffff !important;
    border-radius: 0 !important;
    overflow: visible; /* scrolling is on the <pre> */
    -webkit-overflow-scrolling: touch;
}
.dark .md-prose .md-code-body pre code.shiki-code {
    background-color: #0d1117 !important;
}

/* Plain code — used during streaming (no Shiki, instant sync render) */
.md-prose .md-code-body pre code.plain-code {
    display: block !important;
    padding: 0.9rem 1.125rem !important;
    margin: 0 !important;
    font-size: 0.8125rem !important;
    line-height: 1.65 !important;
    font-family:
        ui-monospace, "JetBrains Mono", "Fira Code", "Cascadia Code",
        "Consolas", monospace !important;
    tab-size: 2;
    background-color: #ffffff !important;
    color: #24292e !important;
    border-radius: 0 !important;
    overflow: visible;
    white-space: pre;
    -webkit-overflow-scrolling: touch;
}
.dark .md-prose .md-code-body pre code.plain-code {
    background-color: #0d1117 !important;
    color: #c9d1d9 !important;
}

/* =============================================================================
   INLINE CODE
============================================================================= */

.md-prose code:not(.shiki-code) {
    background-color: hsl(var(--muted));
    color: hsl(var(--foreground));
    padding: 0.15em 0.45em;
    border-radius: 0.3rem;
    font-size: 0.82em;
    font-family:
        ui-monospace, "JetBrains Mono", "Fira Code", "Consolas", monospace;
    border: 1px solid hsl(var(--border));
    word-break: break-all;
}

/* =============================================================================
   PROSE
============================================================================= */

.md-prose {
    line-height: 1.75;
    color: inherit;
    word-break: break-word;
    overflow-wrap: break-word;
}

.md-prose > :first-child {
    margin-top: 0 !important;
}
.md-prose > :last-child {
    margin-bottom: 0 !important;
}

/* Paragraphs */
.md-prose p {
    margin: 0.6rem 0;
}

/* Headings */
.md-prose h1,
.md-prose h2,
.md-prose h3,
.md-prose h4,
.md-prose h5,
.md-prose h6 {
    font-weight: 700;
    line-height: 1.3;
    margin-top: 1.5rem;
    margin-bottom: 0.4rem;
    color: hsl(var(--foreground));
    letter-spacing: -0.015em;
    position: relative;
}
.md-prose h1:first-child,
.md-prose h2:first-child,
.md-prose h3:first-child {
    margin-top: 0;
}
.md-prose h1 {
    font-size: 1.5rem;
    border-bottom: 1px solid hsl(var(--border));
    padding-bottom: 0.3rem;
}
.md-prose h2 {
    font-size: 1.25rem;
    border-bottom: 1px solid hsl(var(--border));
    padding-bottom: 0.25rem;
}
.md-prose h3 {
    font-size: 1.1rem;
}
.md-prose h4 {
    font-size: 1rem;
}
.md-prose h5 {
    font-size: 0.9rem;
}
.md-prose h6 {
    font-size: 0.85rem;
    color: hsl(var(--muted-foreground));
}

/* Heading anchor */
.md-prose .md-anchor {
    display: none;
    margin-left: 0.4rem;
    font-weight: 400;
    color: hsl(var(--muted-foreground));
    text-decoration: none;
    font-size: 0.9em;
    opacity: 0.6;
}
.md-prose h1:hover .md-anchor,
.md-prose h2:hover .md-anchor,
.md-prose h3:hover .md-anchor,
.md-prose h4:hover .md-anchor {
    display: inline;
}

/* Lists */
.md-prose ul {
    list-style-type: disc;
    padding-left: 1.5rem;
    margin: 0.5rem 0;
}
.md-prose ol {
    list-style-type: decimal;
    padding-left: 1.5rem;
    margin: 0.5rem 0;
}
.md-prose ul ul,
.md-prose ol ol,
.md-prose ul ol,
.md-prose ol ul {
    padding-left: 1.25rem;
    margin: 0.2rem 0;
}
.md-prose li {
    margin-bottom: 0.3rem;
    line-height: 1.65;
}
.md-prose li p {
    margin: 0;
}

/* Task lists */
.md-prose .task-list-item {
    list-style: none;
    padding-left: 0;
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
}
.md-prose .task-list-item input[type="checkbox"] {
    margin-top: 0.25rem;
    flex-shrink: 0;
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 0.2rem;
    accent-color: hsl(var(--foreground));
    cursor: default;
}
.md-prose ul.contains-task-list {
    padding-left: 0.25rem;
}

/* Blockquote */
.md-prose blockquote {
    border-left: 3px solid hsl(var(--border));
    padding: 0.5rem 0 0.5rem 1rem;
    margin: 0.875rem 0;
    color: hsl(var(--muted-foreground));
    background-color: hsl(var(--muted) / 0.5);
    border-radius: 0 0.375rem 0.375rem 0;
    font-style: italic;
}
.md-prose blockquote p {
    margin: 0;
}
.md-prose blockquote > :first-child {
    margin-top: 0;
}
.md-prose blockquote > :last-child {
    margin-bottom: 0;
}

/* Tables */
.md-prose table {
    width: 100%;
    border-collapse: collapse;
    margin: 1rem 0;
    font-size: 0.875rem;
    border-radius: 0.5rem;
    overflow: hidden;
    border: 1px solid hsl(var(--border));
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
}
.md-prose table::-webkit-scrollbar {
    height: 4px;
}
.md-prose table::-webkit-scrollbar-track {
    background: transparent;
}
.md-prose table::-webkit-scrollbar-thumb {
    background-color: hsl(var(--border));
    border-radius: 9999px;
}
.md-prose thead {
    position: sticky;
    top: 0;
    z-index: 1;
}
.md-prose th {
    background-color: hsl(var(--muted));
    color: hsl(var(--foreground));
    font-weight: 600;
    padding: 0.55rem 0.875rem;
    text-align: left;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid hsl(var(--border));
    white-space: nowrap;
}
.md-prose td {
    padding: 0.5rem 0.875rem;
    border-bottom: 1px solid hsl(var(--border));
    vertical-align: top;
}
.md-prose tr:last-child td {
    border-bottom: none;
}
.md-prose tbody tr:hover td {
    background-color: hsl(var(--muted) / 0.4);
}

/* Horizontal rule */
.md-prose hr {
    border: none;
    border-top: 1px solid hsl(var(--border));
    margin: 1.25rem 0;
}

/* Links */
.md-prose a {
    color: hsl(var(--foreground));
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 1px;
    text-decoration-color: hsl(var(--muted-foreground));
    transition: text-decoration-color 0.15s ease;
}
.md-prose a:hover {
    text-decoration-color: hsl(var(--foreground));
}

/* Strong / Em */
.md-prose strong {
    font-weight: 600;
    color: hsl(var(--foreground));
}
.md-prose em {
    font-style: italic;
    color: hsl(var(--muted-foreground));
}

/* =============================================================================
   STREAMING CURSOR
============================================================================= */

.md-prose.is-streaming p:last-of-type::after {
    content: "▋";
    display: inline-block;
    margin-left: 0.1em;
    color: hsl(var(--muted-foreground));
    animation: md-blink 0.7s steps(1) infinite;
    vertical-align: baseline;
}

@keyframes md-blink {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0;
    }
}
</style>

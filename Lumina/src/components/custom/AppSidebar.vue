
<template>
    <Sidebar collapsible="offcanvas">
        <!-- Encabezado -->
        <SidebarHeader class="px-3 pt-4 pb-3">
            <div class="flex items-center justify-between px-1 mb-3">
                <div class="flex items-center gap-2.5">
                    <div
                        class="flex items-center justify-center w-7 h-7 rounded-lg bg-sidebar-foreground text-sidebar shrink-0"
                    >
                        <Sparkles class="w-3.5 h-3.5" />
                    </div>
                    <span
                        class="font-semibold text-sm tracking-tight text-sidebar-foreground"
                    >
                        Lumina
                    </span>
                </div>
            </div>

            <button
                class="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-150 group"
                @click="handleNewChat"
            >
                <SquarePen
                    class="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110"
                />
                <span>Nuevo chat</span>
                <div class="ml-auto flex items-center">
                    <kbd
                        class="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-sidebar-border bg-sidebar-accent px-1.5 font-mono text-[10px] font-medium text-sidebar-foreground/40"
                    >
                        ⌘ N
                    </kbd>
                </div>
            </button>
        </SidebarHeader>

        <!-- Historial de conversaciones -->
        <SidebarContent class="px-3">
            <SidebarGroup class="p-0">
                <SidebarGroupLabel
                    class="text-[10px] font-semibold text-sidebar-foreground/35 uppercase tracking-widest px-1 mb-1.5 mt-1"
                >
                    Historial de conversaciones
                </SidebarGroupLabel>

                <SidebarGroupContent>
                    <SidebarMenu class="gap-0.5">
                        <TransitionGroup
                            name="chat-list"
                            tag="div"
                            class="flex flex-col gap-0.5"
                        >
                            <SidebarMenuItem
                                v-for="room in chatRooms"
                                :key="room.id"
                            >
                                <div
                                    class="group/item flex items-center gap-2.5 w-full rounded-lg px-2.5 py-2 cursor-pointer transition-all duration-150 select-none"
                                    :class="[
                                        chatRoomId === room.id
                                            ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm'
                                            : 'text-sidebar-foreground/65 hover:text-sidebar-foreground hover:bg-sidebar-accent/60',
                                    ]"
                                    @click="handleSelectRoom(room)"
                                >
                                    <MessageSquare
                                        class="w-3.5 h-3.5 shrink-0"
                                        :class="
                                            chatRoomId === room.id
                                                ? 'text-sidebar-foreground'
                                                : 'text-sidebar-foreground/40'
                                        "
                                    />

                                    <span
                                        class="flex-1 truncate text-xs leading-snug"
                                    >
                                        {{ room.title }}
                                    </span>

                                    <!-- Acciones disponibles al pasar el cursor -->
                                    <div
                                        class="flex items-center gap-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity duration-150 shrink-0"
                                        :class="{
                                            'opacity-100':
                                                chatRoomId === room.id,
                                        }"
                                        @click.stop
                                    >
                                        <RenameDialog :chatroom="room" />
                                        <DeleteDialog :chatroom="room" />
                                    </div>
                                </div>
                            </SidebarMenuItem>
                        </TransitionGroup>

                        <!-- Mensaje cuando no existen conversaciones -->
                        <div
                            v-if="chatRooms.length === 0"
                            class="flex flex-col items-center gap-1.5 px-2 py-8 text-center"
                        >
                            <div
                                class="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center mb-1"
                            >
                                <MessageSquare
                                    class="w-4 h-4 text-sidebar-foreground/30"
                                />
                            </div>

                            <p
                                class="text-xs font-medium text-sidebar-foreground/50"
                            >
                                Todavía no hay conversaciones
                            </p>

                            <p
                                class="text-[11px] text-sidebar-foreground/30 leading-snug"
                            >
                                Comienza un nuevo chat desde el botón superior
                            </p>
                        </div>
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        </SidebarContent>

        <!-- Pie del menú lateral -->
        <SidebarFooter class="px-3 pb-4 pt-2">
            <div
                class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 bg-sidebar-accent/50"
            >
                <div
                    class="flex items-center justify-center w-7 h-7 rounded-full bg-sidebar-accent text-sidebar-foreground shrink-0 text-xs font-semibold border border-sidebar-border"
                >
                    L
                </div>

                <div class="flex-1 min-w-0">
                    <p
                        class="text-xs font-medium text-sidebar-foreground truncate leading-tight"
                    >
                        Usuario local
                    </p>

                    <p
                        class="text-[11px] text-sidebar-foreground/40 truncate leading-tight mt-0.5"
                    >
                        Ollama · localhost
                    </p>
                </div>

                <div
                    class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                    title="Conectado"
                />
            </div>
        </SidebarFooter>
    </Sidebar>
</template>

<script setup>
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useChatStore } from "@/stores/ChatStore";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { MessageSquare, Sparkles, SquarePen } from "lucide-vue-next";
import RenameDialog from "./RenameDialog.vue";
import DeleteDialog from "./DeleteDialog.vue";

const chatStore = useChatStore();
const { chatRooms, chatRoomId } = storeToRefs(chatStore);

const handleNewChat = () => chatStore.startNewChat();
const handleSelectRoom = (room) => chatStore.fetchChatMessages(room.id);

onMounted(() => chatStore.fetchChatHistory());
</script>

<style scoped>
/* Animaciones de entrada y salida del historial */
.chat-list-enter-active,
.chat-list-leave-active {
    transition: all 0.2s ease;
}

.chat-list-enter-from {
    opacity: 0;
    transform: translateX(-8px);
}

.chat-list-leave-to {
    opacity: 0;
    transform: translateX(-8px);
}

.chat-list-move {
    transition: transform 0.2s ease;
}
</style>

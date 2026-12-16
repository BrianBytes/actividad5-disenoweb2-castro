
<template>
    <Tooltip>
        <TooltipTrigger as-child>
            <button
                class="inline-flex items-center justify-center w-5 h-5 rounded-md text-sidebar-foreground/30 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-150"
                @click.stop="openDialog"
            >
                <Pencil class="w-3 h-3" />
            </button>
        </TooltipTrigger>
        <TooltipContent side="top">Renombrar</TooltipContent>
    </Tooltip>

    <AlertDialog :open="isOpen" @update:open="isOpen = $event">
        <AlertDialogContent class="sm:max-w-md" @open-auto-focus.prevent>
            <AlertDialogHeader>
                <AlertDialogTitle>Renombrar conversación</AlertDialogTitle>
                <AlertDialogDescription>
                    Asigna un nuevo nombre a esta conversación.
                </AlertDialogDescription>
            </AlertDialogHeader>

            <div class="py-2">
                <Input
                    ref="inputRef"
                    v-model="newTitle"
                    placeholder="Introduce un nuevo nombre…"
                    class="w-full"
                    @keydown.enter.prevent="handleRename"
                    @keydown.escape.prevent="isOpen = false"
                />
            </div>

            <AlertDialogFooter>
                <AlertDialogCancel @click="isOpen = false">
                    Cancelar
                </AlertDialogCancel>
                <AlertDialogAction
                    :disabled="!canRename"
                    class="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                    @click="handleRename"
                >
                    Renombrar
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>

<script setup>
import { ref, computed, nextTick, watch } from "vue";
import { useChatStore } from "@/stores/ChatStore";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Pencil } from "lucide-vue-next";

const props = defineProps({
    chatroom: {
        type: Object,
        required: true,
    },
});

const chatStore = useChatStore();

const isOpen = ref(false);
const newTitle = ref("");
const inputRef = ref(null);

const canRename = computed(
    () =>
        newTitle.value.trim().length > 0 &&
        newTitle.value.trim() !== props.chatroom.title,
);

const openDialog = () => {
    newTitle.value = props.chatroom.title;
    isOpen.value = true;
    nextTick(() => {
        const el = inputRef.value?.$el ?? inputRef.value;
        el?.focus();
        el?.select();
    });
};

const handleRename = async () => {
    if (!canRename.value) return;
    await chatStore.renameChatRoom(props.chatroom.id, newTitle.value.trim());
    isOpen.value = false;
};

// Restablecer el nombre cuando se vuelva a abrir la ventana
watch(isOpen, (val) => {
    if (val) newTitle.value = props.chatroom.title;
});
</script>

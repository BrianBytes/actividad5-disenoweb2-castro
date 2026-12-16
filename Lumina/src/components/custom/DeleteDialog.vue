
<template>
    <Tooltip>
        <TooltipTrigger as-child>
            <button
                class="inline-flex items-center justify-center w-5 h-5 rounded-md text-sidebar-foreground/30 hover:text-destructive hover:bg-destructive/10 transition-all duration-150"
                @click.stop="isOpen = true"
            >
                <Trash2 class="w-3 h-3" />
            </button>
        </TooltipTrigger>
        <TooltipContent side="top">Eliminar</TooltipContent>
    </Tooltip>

    <AlertDialog :open="isOpen" @update:open="isOpen = $event">
        <AlertDialogContent class="sm:max-w-md">
            <AlertDialogHeader>
                <AlertDialogTitle>Eliminar conversación</AlertDialogTitle>
                <AlertDialogDescription>
                    ¿Estás seguro de que deseas eliminar
                    <span class="font-medium text-foreground">
                        "{{ chatroom.title }}"
                    </span>?
                    Esta acción no se puede deshacer y todos los mensajes
                    se eliminarán permanentemente.
                </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
                <AlertDialogCancel @click="isOpen = false">
                    Cancelar
                </AlertDialogCancel>
                <AlertDialogAction
                    class="bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive"
                    @click="handleDelete"
                >
                    Eliminar
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>

<script setup>
import { ref } from "vue";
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Trash2 } from "lucide-vue-next";

const props = defineProps({
    chatroom: {
        type: Object,
        required: true,
    },
});

const chatStore = useChatStore();
const isOpen = ref(false);

const handleDelete = async () => {
    await chatStore.deleteChatRoom(props.chatroom.id);
    isOpen.value = false;
};
</script>

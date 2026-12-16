<template>
    <SidebarProvider>
        <AppSidebar />
        <SidebarInset class="overflow-hidden">
            <AppHeader />
            <ChatRoom />
            <ChatInput />
        </SidebarInset>
    </SidebarProvider>
</template>

<script setup>
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/components/custom/AppSidebar.vue";
import AppHeader from "@/components/custom/AppHeader.vue";
import ChatRoom from "@/components/custom/ChatRoom.vue";
import ChatInput from "@/components/custom/ChatInput.vue";
</script>

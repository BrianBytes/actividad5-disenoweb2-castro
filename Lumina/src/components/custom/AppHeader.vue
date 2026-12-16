<template>
    <header
        class="flex h-12 shrink-0 items-center justify-between gap-3 px-3 bg-background/95 backdrop-blur-md sticky top-0 z-50"
    >
        <!-- Left: sidebar trigger -->
        <div class="flex items-center gap-2">
            <SidebarTrigger
                class="text-muted-foreground/60 hover:text-foreground hover:bg-accent transition-all duration-150 rounded-md w-8 h-8 flex items-center justify-center"
            />
        </div>

        <!-- Right: dark mode toggle -->
        <DarkModeToggle />
    </header>

    <!-- Subtle divider line -->
    <div class="h-px bg-border/50 shrink-0" />
</template>

<script setup>
import { SidebarTrigger } from "@/components/ui/sidebar";
import DarkModeToggle from "./DarkModeToggle.vue";
</script>

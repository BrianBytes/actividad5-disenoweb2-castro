<template>
    <Toaster rich-colors position="top-right" />
    <RouterView />
</template>

<script setup>
import { Toaster } from "@/components/ui/sonner";
import { RouterView } from "vue-router";
</script>

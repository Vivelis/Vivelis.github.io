<script setup lang="ts">
defineProps<{
  stack: string[];
}>();
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li
      v-for="technology in stack"
      :key="technology"
      class="text-sm font-medium px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20"
    >
      {{ technology }}
    </li>
  </ul>
</template>

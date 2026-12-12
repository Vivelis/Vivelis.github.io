<script setup lang="ts">
defineProps<{
  images: string[];
  projectTitle: string;
}>();
</script>

<template>
  <ul class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <li v-for="(image, index) in images" :key="image">
      <img
        :src="image"
        :alt="`${projectTitle} - ${index + 1}`"
        loading="lazy"
        decoding="async"
        class="w-full aspect-[3/2] rounded-xl border border-default object-cover object-top"
      />
    </li>
  </ul>
</template>

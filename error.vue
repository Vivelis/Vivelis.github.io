<script setup lang="ts">
import type { NuxtError } from "#app";

const QUIP_COUNT = 5;
const MAX_DISPLAYED_PATH_LENGTH = 40;

const props = defineProps<{
  error: NuxtError;
}>();

const { t, locale } = useI18n();
const localePath = useLocalePath();
const route = useRoute();

const isNotFound = computed(() => props.error.statusCode === 404);
const title = computed(() => t(isNotFound.value ? "error-page-title-404" : "error-page-title-generic"));
const message = computed(() => t(isNotFound.value ? "error-page-message-404" : "error-page-message-generic"));
const languageTag = computed(() => getLanguageTag(isSiteLocale(locale.value) ? locale.value : "fr"));

const quipNumber = useState("error-quip-number", () => Math.floor(Math.random() * QUIP_COUNT) + 1);
const quip = computed(() => t(`error-page-quip-${quipNumber.value}`));

const displayedPath = computed(() => shortenPath(route.path, MAX_DISPLAYED_PATH_LENGTH));
const terminalCommand = computed(() => (isNotFound.value ? `cd ${displayedPath.value}` : "./portfolio"));
const terminalOutput = computed(() =>
  isNotFound.value
    ? t("error-page-terminal-404", { path: displayedPath.value })
    : t("error-page-terminal-generic"),
);

useHead({ htmlAttrs: { lang: languageTag } });
useSeoMeta({
  title: () => `${title.value} | Macéo Jalbert`,
  description: message,
  robots: "noindex, follow",
});

function leaveErrorPage(event: MouseEvent, destination: string): void {
  if (!isPlainLeftClick(event)) {
    return;
  }
  event.preventDefault();
  clearError({ redirect: destination });
}
</script>

<template>
  <div class="bg-primary min-h-screen text-primary flex flex-col justify-between">
    <Navigation />

    <main class="max-w-4xl mx-auto px-6 py-16 flex-grow w-full text-center">
      <img src="/logo.svg" alt="" class="floating-logo mx-auto mb-4 h-20 w-20" />
      <p class="glitch" :data-text="error.statusCode" aria-hidden="true">{{ error.statusCode }}</p>
      <h1 class="text-3xl md:text-4xl font-bold text-heading mt-2 mb-3">{{ title }}</h1>
      <p class="text-secondary text-lg leading-relaxed">{{ message }}</p>
      <p v-if="isNotFound" class="text-accent italic mt-3 mb-10">{{ quip }}</p>
      <div v-else class="mb-10" />

      <ErrorTerminal :command="terminalCommand" :output="terminalOutput" :exit-code="error.statusCode" />

      <div class="mt-10 flex flex-wrap justify-center gap-3">
        <a :href="localePath('/')" class="btn btn-primary" @click="leaveErrorPage($event, localePath('/'))">
          {{ t("error-page-home") }}
        </a>
        <a
          :href="`${localePath('/')}#projects`"
          class="btn btn-secondary"
          @click="leaveErrorPage($event, `${localePath('/')}#projects`)"
        >
          {{ t("error-page-projects") }}
        </a>
      </div>
    </main>

    <Footer />
  </div>
</template>

<style scoped>
.glitch {
  position: relative;
  display: inline-block;
  font-family: var(--font-mono);
  font-size: clamp(5rem, 18vw, 9rem);
  font-weight: 800;
  line-height: 1;
  color: var(--ctp-teal);
}

.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.glitch::before {
  color: var(--ctp-mauve);
  animation: glitch-top 3s infinite steps(1);
}

.glitch::after {
  color: var(--ctp-sky);
  animation: glitch-bottom 3s infinite steps(1);
}

@keyframes glitch-top {
  0%, 88%, 100% { transform: none; clip-path: inset(0 0 100% 0); }
  90% { transform: translate(-6px, -2px); clip-path: inset(10% 0 55% 0); }
  94% { transform: translate(5px, 1px); clip-path: inset(35% 0 30% 0); }
  97% { transform: translate(-3px, 0); clip-path: inset(5% 0 70% 0); }
}

@keyframes glitch-bottom {
  0%, 89%, 100% { transform: none; clip-path: inset(100% 0 0 0); }
  91% { transform: translate(6px, 2px); clip-path: inset(60% 0 10% 0); }
  95% { transform: translate(-5px, -1px); clip-path: inset(40% 0 35% 0); }
  98% { transform: translate(3px, 0); clip-path: inset(75% 0 5% 0); }
}

.floating-logo {
  animation: float 3.5s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(-4deg); }
  50% { transform: translateY(-10px) rotate(4deg); }
}

@media (prefers-reduced-motion: reduce) {
  .glitch::before,
  .glitch::after,
  .floating-logo {
    animation: none;
  }
}
</style>

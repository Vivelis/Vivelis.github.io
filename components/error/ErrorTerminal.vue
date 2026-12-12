<script setup lang="ts">
defineProps<{
  command: string;
  output: string;
  exitCode: number;
}>();
</script>

<template>
  <div class="terminal" role="img" :aria-label="`${command} ${output}`">
    <div class="terminal-bar">
      <span class="dot dot-red" />
      <span class="dot dot-yellow" />
      <span class="dot dot-green" />
      <span class="terminal-title">bash</span>
    </div>
    <div class="terminal-body" aria-hidden="true">
      <p><span class="prompt">$</span> {{ command }}</p>
      <p class="output-error">{{ output }}</p>
      <p><span class="prompt">$</span> echo $?</p>
      <p>{{ exitCode }}<span class="cursor" /></p>
    </div>
  </div>
</template>

<style scoped>
.terminal {
  max-width: 34rem;
  margin: 0 auto;
  text-align: left;
  border-radius: 0.75rem;
  overflow: hidden;
  border: 1px solid var(--ctp-surface0);
  background: var(--ctp-crust);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  font-family: var(--font-mono);
}

.terminal-bar {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.9rem;
  background: var(--ctp-mantle);
  border-bottom: 1px solid var(--ctp-surface0);
}

.dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 9999px;
}
.dot-red { background: var(--ctp-red); }
.dot-yellow { background: #f9e2af; }
.dot-green { background: var(--ctp-green); }

.terminal-title {
  margin-left: auto;
  font-size: 0.75rem;
  color: var(--ctp-overlay0);
}

.terminal-body {
  padding: 1rem 1.1rem;
  font-size: 0.85rem;
  line-height: 1.7;
  color: var(--ctp-text);
  word-break: break-all;
}

.prompt { color: var(--ctp-green); }
.output-error { color: var(--ctp-red); }

.cursor {
  display: inline-block;
  width: 0.5rem;
  height: 1em;
  margin-left: 0.25rem;
  vertical-align: text-bottom;
  background: var(--ctp-teal);
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  50% { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .cursor { animation: none; }
}
</style>

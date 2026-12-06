<script setup lang="ts">
/**
 * Consent card, bottom right (Figma: Handoff v3.2, ConsentCard.vue spec).
 * Not a modal: no focus trap, reachable with Tab after the page content.
 * "Not now" and "Allow" look identical on purpose (no nudging).
 * Shows on the first visit after 1 s; the fade is skipped with reduced motion.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useConsent } from '../composables/useConsent'

const { status, decide } = useConsent()
const visible = ref(false)
let timer: number | undefined

onMounted(() => {
  if (status.value === null) timer = window.setTimeout(() => (visible.value = true), 1000)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <Transition name="fade">
    <section v-if="visible && status === null" class="consent" role="region" aria-label="Analytics consent">
      <h2 class="title">Curious UX designer here.</h2>
      <p class="body">
        May I follow how you explore this page? Seeing where people click and get stuck is the exciting part of my
        job. Anonymous, via PostHog, hosted in the EU.
      </p>
      <div class="actions">
        <a href="#/legal" class="privacy">Privacy</a>
        <button type="button" class="btn" @click="decide('denied')">Not now</button>
        <button type="button" class="btn" @click="decide('granted')">Allow</button>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.consent {
  position: fixed;
  right: 48px;
  bottom: 48px;
  z-index: 50; /* above all tiles, below the Tech Stack modal (top layer) */
  width: 340px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 20px 20px;
  border: 1px solid var(--color-border-control);
  border-radius: 12px;
  background: var(--color-surface);
}
.title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}
.body {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--slate-300);
}
.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.privacy {
  margin-right: auto;
  font-size: 12px;
  color: var(--color-accent);
}
.btn {
  min-height: 24px; /* WCAG 2.5.8 */
  padding: 4px 12px;
  border: 1px solid var(--color-border-control);
  border-radius: 6px;
  background: var(--slate-800);
  color: var(--color-text);
  font: 500 12px var(--font-sans);
  cursor: pointer;
}
.btn:hover {
  background: var(--slate-700);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 300ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
:global([data-motion='reduced']) .fade-enter-active,
:global([data-motion='reduced']) .fade-leave-active {
  transition: none;
}

/* Tablet: same card, page padding is 32 there */
@media (max-width: 1199px) {
  .consent {
    right: 32px;
    bottom: 32px;
  }
}
/* Mobile: full width at the bottom, bigger buttons */
@media (max-width: 767px) {
  .consent {
    left: 16px;
    right: 16px;
    bottom: calc(16px + env(safe-area-inset-bottom));
    width: auto;
  }
  .btn {
    min-height: 44px;
    padding: 0 20px;
  }
}
</style>

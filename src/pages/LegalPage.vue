<script setup lang="ts">
/**
 * /legal: Imprint & Privacy on one page (Figma: Handoff v3.2, "Page · /legal").
 * The switch withdraws consent as easily as it was given and writes the
 * same value as the consent card.
 */
import { computed } from 'vue'
import { useConsent } from '../composables/useConsent'
import { useRoute } from '../composables/useRoute'

const { status, decide } = useConsent()
const { go } = useRoute()
const on = computed(() => status.value === 'granted')
</script>

<template>
  <article class="legal">
    <a href="#/" class="back mono" @click.prevent="go('#/')"><span aria-hidden="true">←</span> Back</a>
    <h1>Imprint &amp; Privacy</h1>

    <div class="cols">
      <section aria-labelledby="imprint">
        <h2 id="imprint">Imprint</h2>
        <!-- TODO Alicia: fill in the real address and email -->
        <p>
          Alicia Schramek<br />
          [Street + number]<br />
          [Postcode] [City]<br />
          Germany
        </p>
        <p>Email: [address]</p>
        <p>Responsible for content: Alicia Schramek, address as above.</p>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy">Privacy</h2>
        <p class="intro">
          This site uses PostHog, hosted in the EU, to see anonymously how visitors explore the page, but only if you
          allow it. Change it any time.
        </p>
        <div class="toggle">
          <button
            type="button"
            role="switch"
            class="switch"
            :aria-checked="on"
            aria-label="Analytics (PostHog)"
            @click="decide(on ? 'denied' : 'granted')"
          >
            <span class="knob" />
          </button>
          <span class="state" aria-hidden="true">{{ on ? 'Allowed' : 'Not allowed' }}</span>
        </div>
        <p class="hosting">
          Hosting: GitHub Pages (GitHub Inc.). GitHub may log your IP address when the page is delivered. No other
          cookies or trackers.
        </p>
      </section>
    </div>
  </article>
</template>

<style scoped>
.legal {
  padding: 32px 24px 0; /* "← Back" at y 96, text edge x 72 */
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
  font-size: 13px;
  color: var(--color-text-muted);
  text-decoration: none;
}
.back:hover {
  text-decoration: underline;
}
h1 {
  margin: 16px 0 36px;
  font-size: 40px;
  line-height: 52px;
  font-weight: 600;
  color: var(--color-text);
}
.cols {
  display: grid;
  grid-template-columns: 380px 420px;
  column-gap: 68px; /* second column at x 520 */
}
h2 {
  margin: 0 0 11px;
  font-size: 18px;
  line-height: 23px;
  font-weight: 600;
  color: var(--color-text);
}
p {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-muted);
}
.intro {
  max-width: 340px;
}
.toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}
.switch {
  position: relative;
  flex: none;
  width: 36px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 11px;
  background: var(--slate-600);
  cursor: pointer;
  transition: background 200ms ease;
}
.knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--slate-50);
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.switch[aria-checked='true'] {
  background: var(--indigo-500);
}
.switch[aria-checked='true'] .knob {
  transform: translateX(14px);
}
.state {
  font-size: 14px;
  color: var(--slate-50);
}
:global([data-motion='reduced']) .switch,
:global([data-motion='reduced']) .knob {
  transition: none;
}
</style>

<script setup lang="ts">
import { profile } from '~/data/profile'

// 'edge' = tall cards for the right-hand drawer (icon rail on the left is what
// peeks out). 'pill' = compact buttons for small screens.
defineProps<{ variant: 'edge' | 'pill' }>()
</script>

<template>
  <a
    v-for="l in profile.links"
    :key="l.label"
    class="lk"
    :class="variant"
    :data-k="l.kind"
    :href="l.href"
    target="_blank"
    rel="noopener"
    :aria-label="`${l.label} (opens in a new tab)`"
  >
    <span class="rail">
      <i
        :class="l.icon"
        aria-hidden="true"
      />
    </span>
    <span class="tx">
      <span class="nm">{{ l.label }}</span>
      <span class="hd">{{ l.handle }}</span>
      <i
        v-if="variant === 'edge'"
        class="fa-solid fa-arrow-up-right-from-square go"
        aria-hidden="true"
      />
    </span>
  </a>
</template>

<style scoped>
.lk {
  color: #fff;
}

.lk[data-k='li'] { background: var(--li); }
.lk[data-k='gh'] { background: var(--gh); }
.lk[data-k='cv'] { background: var(--cv); color: var(--accent-ink); }

/* ---- edge: a tall card; the 4.4em icon rail is what peeks out of the drawer ---- */
.edge {
  flex: 1;
  display: grid;
  grid-template-columns: var(--peek) 1fr;
  min-height: 0;
  transition: filter 0.3s ease;
}

.edge + .edge {
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}

.edge:hover {
  filter: brightness(1.08);
}

.edge .rail {
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.14);
  font-size: 1.7em;
}

.edge .tx {
  position: relative;
  display: grid;
  align-content: start;
  gap: 0.25em;
  padding: 1.4em 1.4em 1.2em;
}

.edge .nm {
  font-size: 1.7em;
  font-weight: 600;
  line-height: 1.1;
}

.edge .hd {
  font-size: 0.8em;
  opacity: 0.85;
  word-break: break-all;
}

.edge .go {
  position: absolute;
  right: 1.4em;
  bottom: 1.2em;
  font-size: 1.1em;
  transition: transform 0.35s var(--ease-out);
}

.edge:hover .go {
  transform: translate(0.2em, -0.2em);
}

/* ---- pill: small screens ---- */
.pill {
  display: inline-flex;
  align-items: center;
  gap: 0.55em;
  padding: 0.5em 1em 0.5em 0.85em;
  border-radius: 99em;
  font-size: 0.85em;
  font-weight: 600;
}

.pill .rail {
  display: grid;
  place-items: center;
}

.pill .tx .hd {
  display: none;
}
</style>

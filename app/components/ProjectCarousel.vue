<script setup lang="ts">
import type { Project } from '~/types'

const props = defineProps<{ projects: Project[], halted?: boolean }>()
const emit = defineEmits<{ open: [project: Project] }>()

const index = ref(0)
const hovering = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

function go(to: number) {
  const n = props.projects.length
  index.value = (to + n) % n
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') go(index.value + 1)
  else if (e.key === 'ArrowLeft') go(index.value - 1)
}

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    if (!hovering.value && !props.halted) go(index.value + 1)
  }, 5500)
})

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section
    class="carousel"
    aria-roledescription="carousel"
    aria-label="Projects"
    tabindex="0"
    @keydown="onKey"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
    @focusin="hovering = true"
    @focusout="hovering = false"
  >
    <article
      v-for="(p, i) in projects"
      :key="p.slug"
      class="slide"
      :class="{ on: i === index, portrait: p.portrait }"
      role="group"
      aria-roledescription="slide"
      :aria-label="`${i + 1} of ${projects.length}`"
      :aria-hidden="i !== index"
      :inert="i !== index"
    >
      <img
        class="bg"
        :src="p.image"
        alt=""
        decoding="async"
        :loading="i === 0 ? 'eager' : 'lazy'"
      >
      <div class="shade" />
      <img
        class="fg"
        :src="p.image"
        :alt="p.alt"
        decoding="async"
        :loading="i === 0 ? 'eager' : 'lazy'"
      >

      <div class="info">
        <span class="role">{{ p.role }}</span>
        <h2>{{ p.title }}</h2>
        <p>{{ p.description }}</p>
        <button
          type="button"
          class="open"
          @click="emit('open', p)"
        >
          View project <i
            class="fa-solid fa-arrow-right"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>

    <div class="controls">
      <button
        type="button"
        class="arrow"
        aria-label="Previous project"
        @click="go(index - 1)"
      >
        <i
          class="fa-solid fa-chevron-left"
          aria-hidden="true"
        />
      </button>
      <div class="dots">
        <button
          v-for="(p, i) in projects"
          :key="p.slug"
          type="button"
          class="dot"
          :class="{ on: i === index }"
          :aria-label="`Show ${p.title}`"
          :aria-current="i === index"
          @click="go(i)"
        />
      </div>
      <button
        type="button"
        class="arrow"
        aria-label="Next project"
        @click="go(index + 1)"
      >
        <i
          class="fa-solid fa-chevron-right"
          aria-hidden="true"
        />
      </button>
    </div>
  </section>
</template>

<style scoped>
.carousel {
  position: relative;
  overflow: hidden;
  background: var(--card-2);
}

.carousel:focus-visible {
  outline-offset: -4px;
}

.slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.6s ease;
}

.slide.on {
  opacity: 1;
  pointer-events: auto;
}

/* each slide's layers arrive on their own beat: backdrop eases out of a slow
   zoom, the screenshot glides in from the right, the title card rises last */
.bg {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  object-fit: cover;
  filter: blur(1.6em) saturate(1.15);
  transform: scale(1.12);
  transition: transform 7s var(--ease-out);
}

.on .bg {
  transform: none;
}

.shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--banner-shade), transparent 75%);
}

.fg {
  position: absolute;
  right: 6%;
  top: 9%;
  bottom: 22%;
  width: 52%;
  height: 69%;
  object-fit: contain;
  filter: drop-shadow(0 0.6em 1.2em rgba(0, 0, 0, 0.35));
  transform: translateX(3em) scale(0.96);
  transition: transform 0.9s var(--ease-out);
}

.on .fg {
  transform: none;
  transition-delay: 0.1s;
}

.portrait .fg {
  width: 30%;
  right: 12%;
}

.info {
  position: absolute;
  left: 4%;
  top: 11%;
  max-width: 36%;
  padding: 1em 1.3em 1.1em;
  background: var(--card);
  border-radius: 1.2em;
  box-shadow: 0 0.6em 1.6em rgba(0, 0, 0, 0.18);
  opacity: 0;
  transform: translateY(1.2em);
  transition: opacity 0.4s ease, transform 0.5s var(--ease-out);
}

.on .info {
  opacity: 1;
  transform: none;
  transition-duration: 0.6s, 0.8s;
  transition-delay: 0.25s;
}

.role {
  font-size: 0.68em;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--accent);
}

h2 {
  font-size: 1.9em;
  line-height: 1.1;
  font-weight: 700;
  margin: 0.15em 0 0.35em;
  color: var(--accent);
}

p {
  font-size: 0.8em;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.open {
  margin-top: 0.8em;
  padding: 0.5em 1.1em;
  border-radius: 99em;
  background: var(--accent);
  color: var(--accent-ink);
  font-size: 0.8em;
  font-weight: 600;
  transition: transform 0.2s var(--ease-out), box-shadow 0.2s ease;
}

.open:hover {
  transform: translateX(0.2em);
  box-shadow: 0 0.3em 0.9em color-mix(in srgb, var(--accent) 45%, transparent);
}

.open:active {
  transform: scale(0.95);
}

.open i {
  transition: transform 0.25s var(--ease-out);
}

.open:hover i {
  transform: translateX(0.25em);
}

.controls {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 3.2em;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.9em;
  z-index: 2;
}

.arrow {
  width: 2.1em;
  height: 2.1em;
  border-radius: 50%;
  background: var(--card);
  font-size: 0.85em;
  display: grid;
  place-items: center;
  box-shadow: 0 0.2em 0.7em rgba(0, 0, 0, 0.2);
  transition: transform 0.2s var(--ease-out);
}

.arrow:hover {
  transform: scale(1.12);
}

.arrow:active {
  transform: scale(0.9);
}

.dots {
  display: flex;
  gap: 0.45em;
  padding: 0.5em 0.8em;
  border-radius: 99em;
  background: var(--card);
}

.dot {
  width: 0.55em;
  height: 0.55em;
  border-radius: 50%;
  background: var(--line);
  transition: transform 0.25s ease, background 0.25s ease;
}

.dot.on {
  transform: scale(1.5);
  background: var(--accent);
}

@media (max-width: 760px) {
  .info {
    left: 4%;
    max-width: 62%;
    top: 8%;
    padding: 0.8em 1em;
  }

  h2 {
    font-size: 1.4em;
  }

  p {
    display: none;
  }

  .fg {
    width: 62%;
    right: 3%;
    top: 36%;
    bottom: 18%;
    height: auto;
  }

  .portrait .fg {
    width: 30%;
    right: 6%;
    top: 30%;
  }

  .controls {
    bottom: 3em;
  }
}
</style>

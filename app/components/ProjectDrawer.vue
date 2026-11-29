<script setup lang="ts">
import type { Project } from '~/types'

const props = defineProps<{ project: Project | null }>()
const emit = defineEmits<{ close: [] }>()

const dlg = ref<HTMLDialogElement>()

// Keep showing the last project while the drawer slides out, otherwise the
// content would vanish the instant the parent clears it.
const last = ref<Project | null>(null)
const project = computed(() => props.project ?? last.value)
const hero = computed(() => project.value?.dossier?.screens?.[0]?.image ?? project.value?.image)

watch(() => props.project, (p) => {
  const el = dlg.value
  if (p) last.value = p
  if (!el) return
  if (p && !el.open) el.showModal()
  else if (!p && el.open) el.close()
})

function onBackdrop(e: MouseEvent) {
  if (e.target === dlg.value) emit('close')
}
</script>

<template>
  <dialog
    ref="dlg"
    class="drawer"
    aria-label="Project details"
    @click="onBackdrop"
    @close="emit('close')"
  >
    <article
      v-if="project"
      :key="project.slug"
      class="body"
    >
      <button
        type="button"
        class="x"
        aria-label="Close"
        @click="emit('close')"
      >
        <i
          class="fa-solid fa-xmark"
          aria-hidden="true"
        />
      </button>

      <div
        class="hero"
        :class="{ portrait: project.portrait }"
      >
        <img
          class="hero-bg"
          :src="hero"
          alt=""
        >
        <img
          class="hero-img"
          :src="hero"
          :alt="project.alt"
        >
      </div>

      <div class="text">
        <p class="role">
          {{ project.role }}<template v-if="project.dossier">
            · {{ project.dossier.status }}
          </template>
        </p>
        <h2>{{ project.title }}</h2>
        <p class="lead">
          {{ project.dossier?.subtitle ?? project.description }}
        </p>

        <dl
          v-if="project.dossier"
          class="facts"
        >
          <div>
            <dt>Timeline</dt>
            <dd>{{ project.dossier.timeline }}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{{ project.dossier.type }}</dd>
          </div>
        </dl>

        <ul
          v-if="project.dossier"
          class="chips"
        >
          <li
            v-for="t in project.dossier.techStack"
            :key="t"
          >
            {{ t }}
          </li>
        </ul>
      </div>
    </article>
  </dialog>
</template>

<style scoped>
/* docked to the right edge; the portfolio stays visible behind a light scrim */
.drawer {
  margin: 0 0 0 auto;
  width: min(30rem, 100%);
  max-width: 100%;
  height: 100dvh;
  max-height: 100dvh;
  padding: 0;
  border: 0;
  border-radius: 1.8rem 0 0 1.8rem;
  background: var(--card);
  color: var(--ink);
  box-shadow: var(--shadow);
  overflow: auto;

  transform: translateX(100%);
  transition:
    transform 0.4s ease-in,
    overlay 0.4s allow-discrete,
    display 0.4s allow-discrete;
}

.drawer[open] {
  transform: none;
  transition-duration: 0.6s, 0.6s, 0.6s;
  transition-timing-function: var(--ease-out), ease, ease;
}

@starting-style {
  .drawer[open] {
    transform: translateX(100%);
  }
}

.drawer::backdrop {
  background: rgba(5, 15, 25, 0);
  transition:
    background 0.4s ease,
    overlay 0.4s allow-discrete,
    display 0.4s allow-discrete;
}

.drawer[open]::backdrop {
  background: rgba(5, 15, 25, 0.42);
}

@starting-style {
  .drawer[open]::backdrop {
    background: rgba(5, 15, 25, 0);
  }
}

.body {
  position: relative;
  display: grid;
  align-content: start;
}

/* content settles in after the panel lands */
.body > *,
.text > * {
  animation: rise 0.6s var(--ease-out) both;
}

.text > :nth-child(1) { animation-delay: 0.18s; }
.text > :nth-child(2) { animation-delay: 0.23s; }
.text > :nth-child(3) { animation-delay: 0.28s; }
.text > :nth-child(4) { animation-delay: 0.33s; }
.text > :nth-child(5) { animation-delay: 0.38s; }

/* the text wrapper itself must not animate on top of its children */
.body > .text {
  animation: none;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(0.8rem);
  }
}

.x {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 2;
  width: 2.4rem;
  height: 2.4rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--card);
  box-shadow: 0 0.2rem 0.8rem rgba(0, 0, 0, 0.2);
  transition: transform 0.2s var(--ease-out);
}

.x:hover {
  transform: rotate(90deg);
}

.hero {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--card-2);
}

.hero-bg {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  object-fit: cover;
  filter: blur(1.4rem) saturate(1.15);
  opacity: 0.8;
}

.hero-img {
  position: absolute;
  inset: 8%;
  width: 84%;
  height: 84%;
  object-fit: contain;
  filter: drop-shadow(0 0.6rem 1.2rem rgba(0, 0, 0, 0.35));
}

.text {
  display: grid;
  gap: 0.9rem;
  padding: 1.6rem 1.8rem 2.2rem;
}

.role {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent);
}

h2 {
  font-size: 2rem;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.lead {
  color: var(--muted);
  font-size: 0.95rem;
}

.facts {
  display: flex;
  gap: 2rem;
}

dt {
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

dd {
  font-size: 0.9rem;
  font-weight: 600;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  list-style: none;
}

.chips li {
  padding: 0.3rem 0.85rem;
  border-radius: 99rem;
  background: var(--card-2);
  font-size: 0.8rem;
}

/* phones: a bottom sheet instead of a side panel */
@media (max-width: 760px) {
  .drawer {
    margin: auto 0 0;
    width: 100%;
    height: auto;
    max-height: 90dvh;
    border-radius: 1.8rem 1.8rem 0 0;
    transform: translateY(100%);
  }

  .drawer[open] {
    transform: none;
  }

  @starting-style {
    .drawer[open] {
      transform: translateY(100%);
    }
  }

  .hero {
    aspect-ratio: 16 / 10;
  }
}
</style>

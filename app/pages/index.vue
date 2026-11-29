<script setup lang="ts">
import type { Project } from '~/types'
import { projects } from '~/data/projects'
import { experience } from '~/data/experience'
import { skills } from '~/data/skills'
import { profile } from '~/data/profile'

const openProject = ref<Project | null>(null)

// Small screens can't fit every block at once, so one block is shown at a time.
const tabs = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'tools', label: 'Tools' },
] as const
const tab = ref<(typeof tabs)[number]['id']>('about')

// Idle hint: until the visitor has opened a side flap once this session, the
// strips nudge outward every few seconds so they notice something is tucked in.
const hinted = ref(false)

onMounted(() => {
  try {
    hinted.value = sessionStorage.getItem('flap-hinted') === '1'
  }
  catch {
    // blocked storage: the hint just keeps pulsing until they open one
  }
})

function hint() {
  if (hinted.value) return
  hinted.value = true
  try {
    sessionStorage.setItem('flap-hinted', '1')
  }
  catch {
    // same as above
  }
}

const heading = `${profile.name} — ${profile.role}`
useHead({ title: heading })
</script>

<template>
  <main class="stage">
    <div
      class="card"
      :class="{ hinted }"
    >
      <ThemeToggle class="theme" />

      <ProjectCarousel
        class="banner"
        :projects="projects"
        :halted="!!openProject"
        @open="openProject = $event"
      />

      <section class="sheet">
        <header class="head">
          <!-- hover (or focus, or tap) the photo to read about me -->
          <div
            class="photo"
            tabindex="0"
            role="button"
            aria-label="About me"
            aria-describedby="bio-text"
          >
            <img
              class="avatar"
              :src="profile.photo"
              :alt="profile.name"
            >
            <i
              class="fa-solid fa-comment-dots badge"
              aria-hidden="true"
            />
          </div>
          <div class="who">
            <h1>{{ profile.firstName }}<br>{{ profile.lastName }}</h1>
            <p>{{ profile.role }} · {{ profile.location }}</p>
          </div>
          <p
            id="bio-text"
            class="bio-bubble"
          >
            <span class="hey">Hey!</span>
            {{ profile.bio[0] }} {{ profile.bio[1] }}
          </p>
        </header>

        <!-- small screens have no hover, so the links sit in plain view -->
        <div class="mlinks">
          <LinkCards variant="pill" />
        </div>

        <div
          class="tabs"
          role="tablist"
          :style="{ '--i': tabs.findIndex(t => t.id === tab) }"
        >
          <button
            v-for="t in tabs"
            :key="t.id"
            type="button"
            role="tab"
            :aria-selected="tab === t.id"
            :class="{ on: tab === t.id }"
            @click="tab = t.id"
          >
            {{ t.label }}
          </button>
        </div>

        <div class="cols">
          <!-- on wide screens the bio shows when you hover the photo, so this column is just Education & Skills -->
          <div
            class="col about"
            :class="{ on: tab === 'about' }"
          >
            <AboutContent />
          </div>

          <div
            class="col"
            :class="{ on: tab === 'experience' }"
          >
            <h2>Experience</h2>
            <ol class="timeline">
              <li
                v-for="e in experience"
                :key="e.date + e.title"
                tabindex="0"
              >
                <time>{{ e.date }}</time>
                <b>{{ e.title }} <i
                  class="fa-solid fa-chevron-down"
                  aria-hidden="true"
                /></b>
                <span>{{ e.company }}</span>
                <div class="more">
                  <p>{{ e.description }}</p>
                </div>
              </li>
            </ol>
          </div>

          <div
            class="col"
            :class="{ on: tab === 'tools' }"
          >
            <h2>Softwares</h2>
            <ul class="tools">
              <li
                v-for="s in skills"
                :key="s.name"
              >
                <img
                  :src="`/assets/icons/${s.icon}`"
                  :alt="s.name"
                  width="32"
                  height="32"
                  loading="lazy"
                >
                <span>{{ s.name }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- link flap: tucked into the card's right edge, a strip peeks out until hover/focus -->
      <nav
        class="flap flap-r"
        tabindex="0"
        aria-label="Links"
        @pointerenter="hint"
        @focusin="hint"
      >
        <LinkCards variant="edge" />
      </nav>
    </div>

    <ProjectDrawer
      :project="openProject"
      @close="openProject = null"
    />
  </main>
</template>

<style scoped>
.stage {
  position: relative;
  z-index: 1; /* above the ambient water canvas on <body> */
  height: 100dvh;
  padding: clamp(0.5rem, 2vh, 1.25rem) 1rem;
  display: grid;
  place-items: center;
}

/* everything inside scales with viewport height so it always fits one screen */
.card {
  --peek: 4.4em; /* the strip of the link flap that always shows */
  position: relative;
  width: min(100%, 110em);
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 2em;
  background: var(--card);
  box-shadow: var(--shadow);
  font-size: clamp(11px, 1.7vh, 17px);
  animation: card-in 0.8s var(--ease-out) both;
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(1.5em) scale(0.98);
  }
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(1em);
  }
}

.theme {
  position: absolute;
  top: 1em;
  right: calc(var(--peek) + 1em); /* clear of the link flap's strip */
  z-index: 3; /* under the flap, so it covers the toggle cleanly when open */
}

.banner {
  flex: 0 0 45%;
}

.sheet {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  margin-top: -2.2em;
  padding: 0 calc(var(--peek) + 2em) 1.6em 2.4em; /* clear of the link flap's strip on the right */
  display: flex;
  flex-direction: column;
  background: var(--card);
  border-radius: 2.2em 2.2em 0 0;
}

.head {
  display: flex;
  align-items: flex-end;
  gap: 1.4em;
  margin-top: -3.2em;
}

.avatar {
  width: 8.4em;
  height: 8.4em;
  flex: none;
  border-radius: 50%;
  object-fit: cover;
  background: var(--card-2);
  border: 0.4em solid var(--card);
}

.who {
  flex: none;
  min-width: 0;
}

.photo {
  position: relative;
  flex: none;
  border-radius: 50%;
  cursor: pointer;
  outline-offset: 0.3em;
}

.photo .avatar {
  transition: box-shadow 0.35s ease;
}

.photo:hover .avatar,
.photo:focus-visible .avatar {
  box-shadow: 0 0 0 0.3em color-mix(in srgb, var(--accent) 40%, transparent);
}

/* small "talk" badge: the cue that the photo does something */
.badge {
  position: absolute;
  right: 0.1em;
  bottom: 0.5em;
  width: 2em;
  height: 2em;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-ink);
  font-size: 0.95em;
  box-shadow: 0 0.2em 0.6em rgba(0, 0, 0, 0.25);
  transition: transform 0.35s var(--ease-out);
}

.photo:hover .badge,
.photo:focus-visible .badge {
  transform: scale(1.2) rotate(-8deg);
}

/* the description of me: slides out beside the name while the photo is hovered */
.bio-bubble {
  flex: 1;
  max-width: 52em;
  align-self: flex-end;
  margin: 0 0 0.6em 0.6em;
  padding: 0.9em 1.3em;
  font-size: 0.86em;
  line-height: 1.5;
  border-radius: 1.2em;
  background: var(--card-2);
  box-shadow: 0 0.6em 1.6em rgba(0, 0, 0, 0.14);
  opacity: 0;
  transform: translateX(-3em);
  pointer-events: none;
  transition: opacity 0.35s ease, transform 0.55s var(--ease-out);
}

.photo:hover ~ .bio-bubble,
.photo:focus ~ .bio-bubble {
  opacity: 1;
  transform: none;
}

.hey {
  font-family: var(--font-script);
  font-size: 1.7em;
  font-weight: 700;
  color: var(--accent);
  line-height: 1;
  margin-right: 0.15em;
}

h1 {
  font-size: 2.4em;
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.who p {
  margin-top: 0.3em;
  font-size: 0.85em;
  color: var(--muted);
}

.mlinks,
.tabs {
  display: none;
}

.cols {
  flex: 1;
  min-height: 0;
  margin-top: 1.4em;
  display: grid;
  grid-template-columns: 1fr 1.1fr 1.3fr; /* Education & Skills | Experience | Softwares */
  gap: 2em;
  overflow: hidden;
}

.col {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  /* columns rise in one after another on load; on small screens the same
     animation replays each time a tab's block is shown */
  animation: rise-in 0.7s var(--ease-out) both;
}

.col:nth-child(1) { animation-delay: 0.3s; }
.col:nth-child(2) { animation-delay: 0.4s; }
.col:nth-child(3) { animation-delay: 0.5s; }

/* thin dividers between the three columns; the bio lives in the photo bubble here */
.col + .col {
  padding-left: 2em;
  border-left: 1px solid var(--line);
}

.col :deep(.bio) {
  display: none;
}

h2 {
  font-size: 1.5em;
  line-height: 1.1;
  font-weight: 600;
  margin-bottom: 0.4em;
}

/* ---- side flaps ---- */
.flap {
  --w: 23em;
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 4;
  width: var(--w);
  display: flex;
  transition: transform 0.7s var(--ease-out), box-shadow 0.5s ease;
}

/* closed = only the --peek strip shows. The soft shadow it casts onto the card
   is the "something is tucked in here" cue (same depth cue as the receding card). */
.flap-r {
  --x: calc(var(--w) - var(--peek));
  right: 0;
  flex-direction: column;
  transform: translateX(var(--x));
  box-shadow: -1em 0 2.4em rgba(0, 0, 0, 0.26), -0.25em 0 0.7em rgba(0, 0, 0, 0.14);
}

.flap:hover,
.flap:focus-within {
  transform: none;
}

.flap-r:hover,
.flap-r:focus-within {
  box-shadow: -1.6em 0 3.4em rgba(0, 0, 0, 0.34), -0.3em 0 0.9em rgba(0, 0, 0, 0.18);
}

/* the rest of the card dims a touch while a flap is open */
.card::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: rgba(5, 15, 25, 0);
  transition: background 0.5s ease;
}

.card:has(.flap:hover)::after,
.card:has(.flap:focus-within)::after {
  background: rgba(5, 15, 25, 0.16);
}

/* links only work once the flap is open, so a first tap on a touch screen opens
   it instead of jumping straight to a site */
.flap-r :deep(.lk) {
  pointer-events: none;
}

.flap-r:hover :deep(.lk),
.flap-r:focus-within :deep(.lk) {
  pointer-events: auto;
}

/* idle hint: until they've opened the flap once, its strip nudges out and the
   rails glow, then rest for a few seconds */
@keyframes nudge-r {
  0%, 36%, 100% { transform: translateX(var(--x)); }
  8%, 24% { transform: translateX(calc(var(--x) - 1.3em)); }
  16% { transform: translateX(var(--x)); }
}

@keyframes rail-glow {
  0%, 36%, 100% { filter: none; }
  8%, 24% { filter: brightness(1.35) saturate(1.2); }
  16% { filter: none; }
}

.card:not(.hinted) .flap-r:not(:hover):not(:focus-within) {
  animation: nudge-r 7s var(--ease-out) 3.15s infinite;
}

.card:not(.hinted) .flap-r:not(:hover):not(:focus-within) :deep(.rail) {
  animation: rail-glow 7s ease 3s infinite;
}

@media (prefers-reduced-motion: reduce) {
  .flap,
  .flap-r :deep(.rail) {
    animation: none !important;
  }
}

.timeline {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75em;
  padding-left: 1em;
  border-left: 2px solid var(--line);
}

.timeline li {
  position: relative;
  display: flex;
  flex-direction: column;
  font-size: 0.82em;
  line-height: 1.35;
}

.timeline li::before {
  content: '';
  position: absolute;
  left: calc(-1em - 0.3em - 1px);
  top: 0.35em;
  width: 0.6em;
  height: 0.6em;
  border-radius: 50%;
  background: var(--accent);
  transition: transform 0.35s var(--ease-out);
}

/* hover (or keyboard focus, or a tap on touch screens) opens the description */
.timeline li {
  cursor: default;
  outline-offset: 0.4em;
  border-radius: 0.4em;
}

.timeline li:hover::before,
.timeline li:focus-within::before {
  transform: scale(1.5);
}

.timeline b {
  transition: color 0.25s ease;
}

.timeline li:hover b,
.timeline li:focus-within b {
  color: var(--accent);
}

.timeline b i {
  margin-left: 0.35em;
  font-size: 0.7em;
  color: var(--muted);
  opacity: 0.7;
  display: inline-block;
  transition: transform 0.35s var(--ease-out), color 0.25s ease;
}

.timeline li:hover b i,
.timeline li:focus-within b i {
  transform: rotate(180deg);
  color: var(--accent);
}

/* 0fr -> 1fr animates the real height, so the entries below glide down */
.more {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 0.4s var(--ease-out), opacity 0.3s ease;
}

.more p {
  min-height: 0;
  overflow: hidden;
  color: var(--muted);
  font-size: 0.95em;
}

/* spacing lives inside the clipped content, so it collapses to nothing when closed */
.more p::before {
  content: '';
  display: block;
  height: 0.3em;
}

.timeline li:hover .more,
.timeline li:focus-within .more {
  grid-template-rows: 1fr;
  opacity: 1;
}

.timeline time {
  font-size: 0.82em;
  letter-spacing: 0.06em;
  color: var(--accent);
  font-weight: 600;
}

.timeline span {
  color: var(--muted);
}

.tools {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.4em, 1fr));
  gap: 0.6em;
}

.tools li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25em;
  padding: 0.55em 0.2em 0.4em;
  border-radius: 0.9em;
  background: var(--tile);
  border: 1px solid var(--line);
  font-size: 0.62em;
  text-align: center;
  line-height: 1.2;
}

.tools img {
  width: 2.8em;
  height: 2.8em;
}

/* ---- small screens: one block at a time, selected with tabs ---- */
@media (max-width: 760px) {
  .stage {
    padding: 0;
  }

  .card {
    width: 100%;
    border-radius: 0;
    font-size: clamp(11px, 1.7vh, 14px);
  }

  .banner {
    flex-basis: 38%;
  }

  .sheet {
    padding: 0 1.2em 1em;
  }

  .cols {
    grid-template-columns: none;
  }

  .head {
    gap: 0.9em;
    align-items: flex-start;
    margin-top: -2.6em;
  }

  .who {
    padding-top: 3.4em;
  }

  .avatar {
    width: 6.4em;
    height: 6.4em;
  }

  h1 {
    font-size: 1.9em;
  }

  /* no hover on phones: the flap gives way to the tabs and a visible link row,
     and the bio moves into the About tab */
  .flap,
  .card::after,
  .bio-bubble,
  .badge {
    display: none;
  }

  .col + .col {
    padding-left: 0;
    border-left: 0;
  }

  .col :deep(.bio) {
    display: block;
  }

  .theme {
    right: 1em;
  }

  .mlinks {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
    margin-top: 0.9em;
  }

  .tabs {
    position: relative;
    display: flex;
    margin-top: 1em;
    padding: 0.25em;
    border-radius: 99em;
    background: var(--card-2);
  }

  /* one pill that slides under the selected tab */
  .tabs::before {
    content: '';
    position: absolute;
    top: 0.25em;
    bottom: 0.25em;
    left: 0.25em;
    width: calc((100% - 0.5em) / 3);
    border-radius: 99em;
    background: var(--accent);
    transform: translateX(calc(var(--i, 0) * 100%));
    transition: transform 0.45s var(--ease-out);
  }

  .tabs button {
    position: relative;
    flex: 1;
    padding: 0.45em 0;
    border-radius: 99em;
    font-size: 0.85em;
    font-weight: 600;
    color: var(--muted);
    transition: color 0.3s ease;
  }

  .tabs button.on {
    color: var(--accent-ink);
  }

  .cols {
    display: block;
    margin-top: 1em;
  }

  .col {
    display: none;
  }

  .col.on {
    display: block;
  }

  .col:nth-child(n) {
    animation-delay: 0s;
    animation-duration: 0.5s;
  }

  .tools {
    grid-template-columns: repeat(auto-fill, minmax(4.8em, 1fr));
  }
}
</style>

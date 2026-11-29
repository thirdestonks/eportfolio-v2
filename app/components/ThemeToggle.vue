<script setup lang="ts">
// Theme is applied to <html data-theme> by the inline script in nuxt.config.ts
// before first paint; this only flips it and remembers the choice.
// The flip is a water ripple that spreads out of the button and bends the page
// as it passes (utils/waterRipple.ts). Reduced-motion users just switch.
const dark = ref(false)

onMounted(() => {
  dark.value = document.documentElement.dataset.theme === 'dark'
})

function apply(next: 'dark' | 'light') {
  dark.value = next === 'dark'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('theme', next)
  }
  catch {
    // private mode / blocked storage — theme still applies for this visit
  }
}

async function toggle(e: MouseEvent) {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(next)

  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  try {
    await waterRippleSwitch(box.left + box.width / 2, box.top + box.height / 2, () => apply(next))
  }
  catch {
    // the ripple is decoration: whatever went wrong, the theme must still switch
    if (document.documentElement.dataset.theme !== next) apply(next)
  }
}
</script>

<template>
  <button
    class="toggle"
    type="button"
    :aria-pressed="dark"
    aria-label="Dark mode"
    title="Switch light / dark"
    @click="toggle"
  >
    <svg
      class="sun"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="4"
      />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
    <svg
      class="moon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  </button>
</template>

<style scoped>
.toggle {
  position: relative;
  width: 2.6rem;
  height: 2.6rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--card);
  color: var(--ink);
  box-shadow: 0 0.2rem 0.8rem rgba(0, 0, 0, 0.18);
  transition: transform 0.25s var(--ease-out);
}

.toggle:hover {
  transform: scale(1.1);
}

.toggle:active {
  transform: scale(0.92);
}

/* both icons stacked; the active one spins in, the other spins out */
.toggle svg {
  grid-area: 1 / 1;
  transition: transform 0.55s var(--ease-out), opacity 0.3s ease;
}

.moon {
  opacity: 0;
  transform: rotate(-90deg) scale(0.4);
}

[data-theme='dark'] .sun {
  opacity: 0;
  transform: rotate(90deg) scale(0.4);
}

[data-theme='dark'] .moon {
  opacity: 1;
  transform: none;
}
</style>

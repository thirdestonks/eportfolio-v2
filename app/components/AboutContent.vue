<script setup lang="ts">
import { profile } from '~/data/profile'
</script>

<template>
  <div class="about">
    <!-- wide screens show this when you hover the photo instead (see pages/index.vue) -->
    <h2>Education &amp; Skills</h2>

    <h3>Education</h3>
    <p class="edu">
      {{ profile.education.degree }}<br>
      <span>{{ profile.education.school }} · {{ profile.education.note }}</span>
    </p>

    <h3>Skills</h3>
    <ul class="chips">
      <li
        v-for="s in profile.skills"
        :key="s"
      >
        {{ s }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.about > h2 {
  font-size: 1.5em;
  line-height: 1.1;
  font-weight: 600;
  margin-bottom: 0.2em;
}

.bio {
  font-size: 0.86em;
  color: var(--muted);
  margin-bottom: 1em;
}

.hey {
  font-family: var(--font-script);
  font-size: 1.7em;
  font-weight: 700;
  color: var(--accent);
  line-height: 1;
  margin-right: 0.15em;
}

h3 {
  margin: 0.9em 0 0.4em;
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
}

.edu {
  font-size: 0.86em;
}

.edu span {
  color: var(--muted);
}

.chips {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5em;
}

.chips li {
  padding: 0.35em 0.8em;
  border: 1px solid var(--line);
  border-radius: 0.5em;
  font-size: 0.78em;
  line-height: 1.3;
  transition: border-color 0.25s ease, color 0.25s ease;
}

.chips li:hover {
  border-color: var(--accent);
  color: var(--accent);
}
</style>

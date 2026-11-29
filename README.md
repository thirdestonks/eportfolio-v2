# Thirde Aguilera — Portfolio

A no-scroll, single-screen portfolio built with Nuxt 4. A project carousel sits on top, the profile below, and every project opens in a side drawer. It has a light and a dark theme.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static build -> .output/public
pnpm lint
```

## Edit the content

All text lives in `app/data/`, so you rarely touch a component:

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, role, photo, bio, education, skills list, links |
| `projects.ts` | Carousel slides and the project drawer (image, summary, tech stack) |
| `experience.ts` | Work history; each description appears when you hover an entry |
| `skills.ts` | Tool icons in the Softwares grid (icons are in `public/assets/icons`) |

Project and profile images go in `public/images`.

## How it's put together

- `app/pages/index.vue` — the single page and its layout
- `app/components/ProjectCarousel.vue` — the banner carousel
- `app/components/LinkCards.vue` — LinkedIn / GitHub / Resume. On wide screens they live in a flap tucked into the card's right edge (a strip peeks out and pulses until it's been opened once this session, then it slides out on hover). On phones they become a row of buttons.
- `app/components/AboutContent.vue` — Education & Skills. The bio ("Hey! ...") appears beside your name when you hover (or tap) the photo; on phones it sits in the About tab.
- `app/components/ProjectDrawer.vue` — the project side drawer (bottom sheet on phones)
- `app/components/ThemeToggle.vue` + `app/utils/waterRipple.ts` — the light/dark switch. A frozen copy of the old theme is laid over the page and erased by a wave that also bends the page behind it (`backdrop-filter: url()`, Chrome/Edge; other browsers get a plain flood).
- `app/components/WaterBackground.client.vue` — the ambient water behind the card
- `app/assets/css/main.css` — theme tokens (`:root` is light, `[data-theme='dark']` is dark)

Visitors who prefer reduced motion get an instant theme switch and a still background.

## Deploy

`render.yaml` is a Render static-site blueprint that publishes `.output/public`.

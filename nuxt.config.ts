// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/fonts'],

  ssr: true,
  devtools: { enabled: true },

  app: {
    head: {
      title: 'Thirde Aguilera',
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        {
          name: 'description',
          content:
            'Thirde Aguilera — Full Stack Software Engineer based in Manila, Philippines.',
        },
      ],
      // Resolve light/dark before first paint so there's no flash of the wrong theme.
      script: [
        {
          tagPosition: 'head',
          innerHTML:
            `try{var t=localStorage.getItem('theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`,
        },
      ],
      link: [{ rel: 'icon', href: '/images/profile-icon2.png', type: 'image/png' }],
    },
  },

  css: ['~/assets/css/main.css'],

  compatibilityDate: '2025-07-15',
  nitro: {
    preset: 'static',
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  fonts: {
    families: [
      { name: 'Poppins', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Caveat', provider: 'google', weights: [700] },
    ],
  },
})

import { inject } from '@vercel/analytics'
import { createApp } from 'vue'
import App from './App.vue'
import './assets/tailwind.css'
import { sectionFor } from './lib/legacy-path.mjs'

const section = sectionFor(location.pathname)
if (section) history.replaceState(null, '', `/${section}`)

inject()

createApp(App).mount('#app')

// The browser looks for the hash before Vue has rendered its target.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()

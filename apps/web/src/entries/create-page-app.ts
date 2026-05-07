import { createApp, type Component } from 'vue'
import { createPinia } from 'pinia'
import { RouterLink, provideRouteParser } from '@/router/mpa-compat'
import { useAuthStore } from '@stores/auth'
import { getSiteUrl, setStructuredData } from '@utils/seo'
import '@/styles/global.css'

const AUTH_REQUIRED_PATTERNS = [
  '/dashboard',
  '/renders',
  '/try-on',
  '/settings',
  '/editor',
  '/share'
]

const GUEST_ONLY_PATTERNS = [
  '/auth'
]

function checkAuthRedirect(pattern: string) {
  const authStore = useAuthStore()
  const path = window.location.pathname

  const requiresAuth = AUTH_REQUIRED_PATTERNS.some(p => path.startsWith(p))
  const guestOnly = GUEST_ONLY_PATTERNS.some(p => path.startsWith(p))

  if (requiresAuth && !authStore.isAuthenticated) {
    const redirect = encodeURIComponent(window.location.pathname + window.location.search)
    window.location.href = `/auth?redirect=${redirect}`
    return true
  }

  if (guestOnly && authStore.isAuthenticated) {
    window.location.href = '/dashboard'
    return true
  }

  return false
}

export function createPageApp(component: Component, pattern: string) {
  const app = createApp(component)
  app.use(createPinia())
  app.component('router-link', RouterLink)
  provideRouteParser(app, pattern)

  // Initialize auth on app mount
  const authStore = useAuthStore()
  authStore.initializeAuth()

  // Check auth redirect before mount
  if (checkAuthRedirect(pattern)) {
    // Return a dummy app that won't mount
    return {
      mount: () => {},
      unmount: () => {}
    } as ReturnType<typeof createApp>
  }

  // Set site-wide structured data once
  if (typeof document !== 'undefined' && !document.getElementById('cloz-site-schema')) {
    setStructuredData('cloz-site-schema', [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Cloz Design',
        url: getSiteUrl()
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Cloz Design',
        url: getSiteUrl(),
        potentialAction: {
          '@type': 'SearchAction',
          target: `${getSiteUrl()}/mockups?search={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      }
    ])
  }

  return app
}

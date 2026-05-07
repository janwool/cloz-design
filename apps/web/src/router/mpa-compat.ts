import { h, inject } from 'vue'

const routeParserKey = Symbol('routeParser')

export function provideRouteParser(app: any, pattern: string) {
  const paramNames: string[] = []
  const regexPattern = pattern
    .replace(/\//g, '\\/')
    .replace(/:([^/]+)/g, (_: string, name: string) => {
      paramNames.push(name)
      return '([^/]+)'
    })
  const regex = new RegExp(`^${regexPattern}$`)

  app.provide(routeParserKey, { regex, paramNames })
}

export const RouterLink = {
  props: ['to', 'class', 'activeClass', 'activeBasePath'],
  setup(props: any, { slots, attrs }: any) {
    const href = typeof props.to === 'string' ? props.to : props.to?.path || '/'
    return () =>
      h(
        'a',
        {
          href,
          class: props.class || attrs.class,
          ...attrs
        },
        slots.default?.()
      )
  }
}

export const useRoute = () => {
  const parser = inject<{ regex: RegExp; paramNames: string[] } | null>(routeParserKey, null)
  const path = window.location.pathname
  const search = window.location.search
  const hash = window.location.hash

  const query: Record<string, string> = {}
  new URLSearchParams(search).forEach((value, key) => {
    query[key] = value
  })

  const params: Record<string, string> = {}
  if (parser) {
    const match = path.match(parser.regex)
    if (match) {
      parser.paramNames.forEach((name, i) => {
        params[name] = match[i + 1]
      })
    }
  }

  return {
    path,
    fullPath: path + search + hash,
    hash,
    query,
    params,
    matched: [],
    meta: {},
    name: undefined
  }
}

export const useRouter = () => ({
  push: (to: string | { path?: string }) => {
    window.location.href = typeof to === 'string' ? to : to.path || '/'
  },
  replace: (to: string | { path?: string }) => {
    window.location.replace(typeof to === 'string' ? to : to.path || '/')
  },
  currentRoute: { value: useRoute() }
})

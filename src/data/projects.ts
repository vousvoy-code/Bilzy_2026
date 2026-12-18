// Projects shown on the landing page. Each one has its own detail page under src/pages.

export type Project = {
  slug: string
  name: string
  logo: string
}

export const projects: Project[] = [
  {
    slug: 'marshall',
    name: 'Marshall',
    logo: '/marshall-logo.png',
  },
  {
    slug: 'bilzy',
    name: 'Bilzy',
    logo: '/bilzy-logo.png',
  },
]

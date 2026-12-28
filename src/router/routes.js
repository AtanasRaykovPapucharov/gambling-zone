import { GAMES } from '@/data/games.js'

const pages = import.meta.glob('../pages/games/*.vue')

export default [
  { path: '/', name: 'title', component: () => import('@/pages/TitlePage.vue') },
  { path: '/story/new', name: 'pick', component: () => import('@/pages/PickPage.vue') },
  { path: '/story', name: 'story', component: () => import('@/pages/StoryPage.vue') },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: 'archive', name: 'archive', component: () => import('@/pages/ArchivePage.vue') },
      { path: 'casino', name: 'lobby', component: () => import('@/pages/LobbyPage.vue') },
      { path: 'casino/story/:type(roulette|dice|blackjack|holdem|mines|fall|card)', name: 'trial', component: () => import('@/pages/TrialPage.vue') },
      { path: 'casino/stats', name: 'stats', component: () => import('@/pages/StatsPage.vue') },
      ...GAMES.map((g) => ({ path: `casino/${g.id}`, name: g.id, component: pages[`../pages/games/${g.page}.vue`] })),
    ],
  },
  { path: '/:catchAll(.*)*', component: () => import('@/pages/NotFoundPage.vue') },
]

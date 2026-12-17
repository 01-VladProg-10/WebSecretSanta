import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/groups',
      name: 'groups',
      component: () => import('../views/GroupsView.vue'),
    },
    {
      path: '/groups/:id',
      name: 'group-details',
      component: () => import('../views/GroupDetailsView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

// navigation guard: the group id in the address must be a positive number
router.beforeEach((to) => {
  if (to.name === 'group-details') {
    const id = Number(to.params.id)
    if (!Number.isInteger(id) || id < 1) {
      return { name: 'groups' }
    }
  }
  return true
})

export default router

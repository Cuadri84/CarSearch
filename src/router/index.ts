import { createRouter, createWebHashHistory } from "vue-router";
import MainLayout from "../layouts/MainLayout.vue";

const routes = [
  {
    path: "/",
    component: MainLayout,
    children: [
      {
        path: "",
        name: "index",
        component: () => import("../pages/IndexPage.vue"),
      },
      {
        path: "favoritos",
        name: "favoritos",
        component: () => import("../pages/FavoritesPage.vue"),
      },
      {
        path: "alertas",
        name: "alertas",
        component: () => import("../pages/AlertsPage.vue"),
      },
    ],
  },
  // Página 404
  {
    path: "/:catchAll(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
});

export default router;

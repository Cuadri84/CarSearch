<template>
  <q-layout view="hHh lpR fFf" class="main-layout">
    <!-- ── Header ──────────────────────────────────────────────────────────── -->
    <q-header elevated class="app-header">
      <q-toolbar class="q-py-xs">
        <!-- Logo -->
        <router-link
          to="/"
          class="logo-link row items-center q-gutter-sm text-decoration-none"
        >
          <q-icon name="directions_car" size="28px" color="primary" />
          <div>
            <div class="logo-title text-white text-weight-bold">CarImport</div>
            <div class="logo-sub text-grey-5">Analyzer</div>
          </div>
        </router-link>

        <q-space />

        <!-- Nav tabs -->
        <q-tabs
          dense
          align="center"
          indicator-color="primary"
          active-color="white"
          class="nav-tabs gt-xs"
        >
          <q-route-tab
            name="buscar"
            icon="search"
            label="Buscar"
            to="/"
            exact
          />
          <q-route-tab
            name="favoritos"
            icon="favorite_border"
            label="Favoritos"
            to="/favoritos"
            exact
          />
        </q-tabs>

        <q-space />

        <!-- Indicadores rápidos -->
        <div class="row items-center q-gutter-sm q-mr-sm gt-sm">
          <q-chip
            v-if="carStore.favoritos.length"
            dense
            icon="favorite"
            color="red-8"
            text-color="white"
            :label="`${carStore.favoritos.length}`"
          />
        </div>

        <!-- Botón menú móvil -->
        <q-btn
          flat
          round
          dense
          icon="menu"
          color="grey-5"
          class="lt-sm"
          @click="mobileDrawer = !mobileDrawer"
        />
      </q-toolbar>
    </q-header>

    <!-- ── Drawer móvil ────────────────────────────────────────────────────── -->
    <q-drawer
      v-model="mobileDrawer"
      side="right"
      overlay
      :width="220"
      dark
      class="bg-dark-nav"
    >
      <q-list dark>
        <q-item-label header class="text-grey-5 text-uppercase text-caption"
          >Navegación</q-item-label
        >
        <q-item clickable v-ripple to="/" exact @click="mobileDrawer = false">
          <q-item-section avatar><q-icon name="search" /></q-item-section>
          <q-item-section>Buscar</q-item-section>
        </q-item>
        <q-item
          clickable
          v-ripple
          to="/favoritos"
          exact
          @click="mobileDrawer = false"
        >
          <q-item-section avatar
            ><q-icon name="favorite_border"
          /></q-item-section>
          <q-item-section
            >Favoritos
            <q-badge
              v-if="carStore.favoritos.length"
              :label="carStore.favoritos.length"
              color="red-8"
          /></q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <!-- ── Main ────────────────────────────────────────────────────────────── -->
    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>

    <!-- ── Footer ─────────────────────────────────────────────────────────── -->
    <q-footer class="app-footer">
      <div class="row items-center justify-between q-px-md q-py-sm">
        <div class="text-caption text-grey-7">
          © {{ year }} CarImport Analyzer · Datos simulados (mobile.de /
          autoscout24.de)
        </div>
        <div class="text-caption text-grey-8">
          <q-icon name="info_outline" size="12px" class="q-mr-xs" />
          Los cálculos son estimativos. Verifica siempre con un profesional.
        </div>
      </div>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useCarStore } from "../stores/carStore";

const carStore = useCarStore();
const mobileDrawer = ref(false);
const year = new Date().getFullYear();

const activeAlerts = computed(
  () => carStore.alerts.filter((a) => a.activa).length,
);
</script>

<style scoped lang="scss">
.main-layout {
  background: #121224;
}

.app-header {
  background: #12122a !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.logo-link {
  text-decoration: none;
  cursor: pointer;
}

.logo-title {
  font-size: 1rem;
  letter-spacing: 0.02em;
  line-height: 1.1;
}

.logo-sub {
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1;
}

.nav-tabs {
  :deep(.q-tab) {
    min-width: 80px;
    font-size: 0.78rem;
    padding: 0 12px;
  }
}

.bg-dark-nav {
  background: #16162e !important;
}

.app-footer {
  background: #0e0e20 !important;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease;
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}
</style>

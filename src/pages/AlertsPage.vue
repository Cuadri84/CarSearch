<template>
  <q-page class="alerts-page q-pa-md q-pa-lg-lg">
    <div class="page-container">
      <div class="page-header q-mb-lg">
        <div class="text-h5 text-white text-weight-bold">
          <q-icon name="notifications_active" color="warning" class="q-mr-sm" />
          Alertas de oportunidades
        </div>
        <div class="text-caption text-grey-5 q-mt-xs">
          Configura alertas para recibir notificaciones cuando aparezcan coches
          rentables
        </div>
      </div>

      <alerts-panel />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import AlertsPanel from "../components/Alerts.vue";
</script>

<style scoped lang="scss">
.alerts-page {
  background: #121224;
  min-height: 100vh;
}

.page-container {
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  border-left: 3px solid var(--q-warning);
  padding-left: 12px;
}
</style>

<template>
  <q-page class="search-page q-pa-md q-pa-lg-lg">
    <div class="page-container">
      <!-- ── Título ────────────────────────────────────────────────────────── -->
      <div class="page-header q-mb-lg">
        <div class="text-h5 text-white text-weight-bold">
          Oportunidades de importación
        </div>
        <div class="text-caption text-grey-5 q-mt-xs">
          Vehículos alemanes ordenados por rentabilidad. Última actualización:
          {{ lastUpdate }}
        </div>
      </div>

      <!-- ── Formulario de búsqueda ─────────────────────────────────────── -->
      <search-form class="q-mb-lg" />

      <!-- ── Lista de coches ────────────────────────────────────────────── -->
      <car-list />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import SearchForm from "../components/SearchForm.vue";
import CarList from "../components/CarList.vue";
import { useCarStore } from "../stores/carStore";

const carStore = useCarStore();
const lastUpdate = new Date().toLocaleDateString("es-ES", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

onMounted(() => {
  // Los coches se cargan en memoria pero no se muestran hasta que el usuario busque
  carStore.fetchCars();
});
</script>

<style scoped lang="scss">
.search-page {
  background: #121224;
  min-height: 100vh;
}

.page-container {
  max-width: 1440px;
  margin: 0 auto;
}

.page-header {
  border-left: 3px solid var(--q-primary);
  padding-left: 12px;
}
</style>

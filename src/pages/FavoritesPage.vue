<template>
  <q-page class="favorites-page q-pa-md q-pa-lg-lg">
    <div class="page-container">
      <div class="page-header q-mb-lg">
        <div class="text-h5 text-white text-weight-bold">
          <q-icon name="favorite" color="red-4" class="q-mr-sm" />
          Vehículos favoritos
        </div>
        <div class="text-caption text-grey-5 q-mt-xs">
          {{ carStore.favoritosDetalle.length }} coche{{
            carStore.favoritosDetalle.length !== 1 ? "s" : ""
          }}
          guardado{{ carStore.favoritosDetalle.length !== 1 ? "s" : "" }}
        </div>
      </div>

      <!-- Empty -->
      <div v-if="!carStore.favoritosDetalle.length" class="text-center q-py-xl">
        <q-icon name="favorite_border" size="72px" color="grey-7" />
        <div class="text-h6 text-grey-6 q-mt-md">No tienes favoritos aún</div>
        <div class="text-caption text-grey-7 q-mb-lg">
          Navega por los coches y pulsa el corazón para guardar los más
          interesantes
        </div>
        <q-btn
          unelevated
          color="primary"
          icon="search"
          label="Explorar coches"
          to="/"
        />
      </div>

      <!-- Grid favoritos -->
      <div v-else class="row q-col-gutter-md">
        <div
          v-for="car in carStore.favoritosDetalle"
          :key="car.id"
          class="col-12 col-sm-6 col-lg-4"
        >
          <car-card :car="car" @select="openDetail" />
        </div>
      </div>

      <!-- Resumen rentabilidad favoritos -->
      <q-card
        v-if="carStore.favoritosDetalle.length"
        flat
        bordered
        class="q-mt-xl fav-summary"
      >
        <q-card-section>
          <div class="text-subtitle1 text-grey-3 q-mb-md">
            Resumen de tu cartera
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-6 col-sm-3 text-center">
              <div class="text-h5 text-white">
                {{ formatEur(totalInversion) }}
              </div>
              <div class="text-caption text-grey-5">Inversión total</div>
            </div>
            <div class="col-6 col-sm-3 text-center">
              <div class="text-h5 text-positive">
                {{ formatEur(totalBeneficio) }}
              </div>
              <div class="text-caption text-grey-5">Beneficio estimado</div>
            </div>
            <div class="col-6 col-sm-3 text-center">
              <div class="text-h5 text-info">{{ formatEur(totalVenta) }}</div>
              <div class="text-caption text-grey-5">Ingresos por ventas</div>
            </div>
            <div class="col-6 col-sm-3 text-center">
              <div class="text-h5 text-weight-bold" :class="rentColor">
                {{ rentMedia.toFixed(1) }}%
              </div>
              <div class="text-caption text-grey-5">Rent. media cartera</div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- ── Modal detalle ──────────────────────────────────────────────────── -->
    <q-dialog
      v-model="detailOpen"
      maximized
      transition-show="slide-up"
      transition-hide="slide-down"
    >
      <q-card dark style="background: #1a1a2e">
        <q-bar dark class="q-pa-md">
          <span class="text-weight-bold">
            {{ selectedCar?.marca }} {{ selectedCar?.modelo }} —
            {{ selectedCar?.version }}
          </span>
          <q-space />
          <q-btn flat round dense icon="close" v-close-popup />
        </q-bar>

        <q-card-section v-if="selectedCar" class="q-pa-lg">
          <div class="row q-col-gutter-lg">
            <div class="col-12 col-md-5">
              <q-img
                :src="selectedCar.imagen || ''"
                :alt="selectedCar.modelo"
                class="rounded-borders"
                style="max-height: 300px; object-fit: cover"
              />
              <p class="text-grey-5 q-mt-md text-caption">
                {{ selectedCar.descripcion }}
              </p>
              <div class="row q-gutter-xs q-mt-sm">
                <q-chip
                  v-for="e in activeExtras"
                  :key="e.key"
                  dense
                  dark
                  color="grey-9"
                  text-color="grey-3"
                  size="sm"
                >
                  <q-icon :name="e.icon" size="12px" class="q-mr-xs" />{{
                    e.label
                  }}
                </q-chip>
              </div>
            </div>

            <div class="col-12 col-md-7">
              <div class="text-h6 text-grey-3 q-mb-md">Análisis financiero</div>
              <q-markup-table flat dark dense>
                <tbody>
                  <tr>
                    <td class="text-grey-5">Precio en Alemania</td>
                    <td class="text-right text-white">
                      {{ formatEur(selectedCar.precioAlemania) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="text-grey-5">Transporte a destino</td>
                    <td class="text-right">
                      {{ formatEur(selectedCar.costoTransporte) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="text-grey-5">Impuestos / Arancel</td>
                    <td class="text-right">
                      {{ formatEur(selectedCar.impuestos) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="text-grey-5">Matriculación</td>
                    <td class="text-right">
                      {{ formatEur(selectedCar.costoMatriculacion) }}
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2"><q-separator dark /></td>
                  </tr>
                  <tr>
                    <td class="text-weight-bold text-white">
                      Coste total importación
                    </td>
                    <td class="text-right text-weight-bold text-white">
                      {{ formatEur(selectedCar.costeTotal) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="text-grey-5">Precio estimado venta</td>
                    <td class="text-right text-info">
                      {{ formatEur(selectedCar.precioEstimadoVenta) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="text-weight-bold text-positive">
                      Beneficio potencial
                    </td>
                    <td
                      class="text-right text-weight-bold text-positive text-h6"
                    >
                      {{ formatEur(selectedCar.beneficio) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="text-weight-bold">Rentabilidad</td>
                    <td
                      class="text-right text-h5 text-weight-bold"
                      :class="detailRentColor"
                    >
                      {{ selectedCar.rentabilidad?.toFixed(2) }}%
                    </td>
                  </tr>
                </tbody>
              </q-markup-table>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useCarStore } from "../stores/carStore";
import CarCard from "../components/CarCard.vue";
import type { Car, CarExtras } from "../data/mockCars";

const carStore = useCarStore();
const detailOpen = ref(false);
const selectedCar = ref<Car | null>(null);

function openDetail(car: Car) {
  selectedCar.value = car;
  detailOpen.value = true;
}

const EXTRAS_MAP: Array<{ key: keyof CarExtras; label: string; icon: string }> =
  [
    { key: "paqueteDeportivo", label: "S-Line/AMG/M", icon: "sports_score" },
    { key: "techoPanoramico", label: "Techo panorámico", icon: "wb_sunny" },
    { key: "sonidoPremium", label: "Sonido Premium", icon: "music_note" },
    { key: "camara360", label: "Cámara 360°", icon: "camera" },
    { key: "cruceroAdaptativo", label: "ACC", icon: "speed" },
    { key: "faresMatrix", label: "Matrix LED", icon: "light_mode" },
    { key: "head_up_display", label: "HUD", icon: "display_settings" },
    { key: "appleCarPlay", label: "CarPlay", icon: "phone_iphone" },
    { key: "navegadorGPS", label: "GPS", icon: "navigation" },
    { key: "asientosCalefactables", label: "Asient. Calefact", icon: "chair" },
    { key: "asientosVentilados", label: "Asient. Ventilados", icon: "air" },
    { key: "traccionIntegral", label: "4x4", icon: "terrain" },
    { key: "llantasDeportivas", label: "Llantas Sport", icon: "tire_repair" },
    { key: "tapiceriaPiel", label: "Piel", icon: "texture" },
    { key: "keyless_entry", label: "Keyless", icon: "key" },
    { key: "asistentCarril", label: "Lane Assist", icon: "linear_scale" },
    { key: "sensoresAparcamiento", label: "Sensores Park", icon: "sensors" },
    { key: "wifi_hotspot", label: "WiFi", icon: "wifi" },
    { key: "ambient_lighting", label: "Ilum. Ambiente", icon: "nights_stay" },
    { key: "memoriaAsientos", label: "Memoria Asientos", icon: "memory" },
    { key: "androidAuto", label: "Android Auto", icon: "android" },
    {
      key: "arranqueRemoto",
      label: "Arranque Remoto",
      icon: "radio_button_checked",
    },
    { key: "faresLED", label: "Faros LED", icon: "light" },
    {
      key: "suspensiónDeportiva",
      label: "Suspensión Sport",
      icon: "settings_input_component",
    },
    { key: "techo_electrico", label: "Techo Eléctrico", icon: "open_in_full" },
  ];

const activeExtras = computed(() =>
  selectedCar.value
    ? EXTRAS_MAP.filter((e) => selectedCar.value!.extras[e.key] === true)
    : [],
);

const detailRentColor = computed(() => {
  const r = selectedCar.value?.rentabilidad;
  if (!r && r !== 0) return "text-grey";
  if (r >= 30) return "text-positive";
  if (r >= 15) return "text-warning";
  return "text-negative";
});

const totalInversion = computed(() =>
  carStore.favoritosDetalle.reduce((acc, c) => acc + (c.costeTotal ?? 0), 0),
);
const totalBeneficio = computed(() =>
  carStore.favoritosDetalle.reduce((acc, c) => acc + (c.beneficio ?? 0), 0),
);
const totalVenta = computed(() =>
  carStore.favoritosDetalle.reduce((acc, c) => acc + c.precioEstimadoVenta, 0),
);
const rentMedia = computed(() => {
  const cars = carStore.favoritosDetalle;
  if (!cars.length) return 0;
  return cars.reduce((acc, c) => acc + (c.rentabilidad ?? 0), 0) / cars.length;
});
const rentColor = computed(() => {
  const r = rentMedia.value;
  if (r >= 30) return "text-positive";
  if (r >= 15) return "text-warning";
  return "text-negative";
});

function formatEur(value: number | undefined): string {
  if (value == null) return "-";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}
</script>

<style scoped lang="scss">
.favorites-page {
  background: #121224;
  min-height: 100vh;
}

.page-container {
  max-width: 1440px;
  margin: 0 auto;
}

.page-header {
  border-left: 3px solid #c10015;
  padding-left: 12px;
}

.fav-summary {
  background: #1c1c2e !important;
  border-color: rgba(255, 255, 255, 0.07) !important;
}
</style>

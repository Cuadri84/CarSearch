<template>
  <div class="car-list">
    <!-- ── Stats Bar ─────────────────────────────────────────────────────── -->
    <div
      v-if="carStore.stats && carStore.hasSearched"
      class="stats-bar row q-col-gutter-sm q-mb-md"
    >
      <div class="col-6 col-sm-3">
        <stat-card
          icon="directions_car"
          :value="`${carStore.stats.total}`"
          label="Vehículos"
          color="primary"
        />
      </div>
      <div class="col-6 col-sm-3">
        <stat-card
          icon="trending_up"
          :value="`${carStore.stats.rentabilidadMedia.toFixed(1)}%`"
          label="Rent. media"
          :color="
            carStore.stats.rentabilidadMedia >= 20 ? 'positive' : 'warning'
          "
        />
      </div>
      <div class="col-6 col-sm-3">
        <stat-card
          icon="emoji_events"
          :value="`${carStore.stats.rentabilidadMax.toFixed(1)}%`"
          label="Mejor rent."
          color="positive"
        />
      </div>
      <div class="col-6 col-sm-3">
        <stat-card
          icon="savings"
          :value="formatEur(carStore.stats.beneficioTotal)"
          label="Benef. total cartera"
          color="info"
        />
      </div>
    </div>

    <!-- ── Tabs Vista ─────────────────────────────────────────────────────── -->
    <div
      v-if="carStore.hasSearched"
      class="row items-center justify-between q-mb-md"
    >
      <div class="text-subtitle1 text-grey-4">
        <span v-if="!carStore.loading">
          {{ carStore.filteredCars.length }} resultado{{
            carStore.filteredCars.length !== 1 ? "s" : ""
          }}
        </span>
        <span v-else class="text-grey-6">Cargando...</span>
      </div>
      <div class="row items-center q-gutter-sm">
        <q-select
          v-model="ordenCombinado"
          :options="ordenOpts"
          dense
          outlined
          dark
          options-dark
          color="primary"
          emit-value
          map-options
          popup-content-class="sort-popup-dark"
          style="min-width: 220px"
          @update:model-value="applySort"
        >
          <template #prepend><q-icon name="sort" size="18px" /></template>
        </q-select>
        <q-btn-toggle
          v-model="viewMode"
          flat
          rounded
          dense
          toggle-color="primary"
          :options="[
            { value: 'grid', icon: 'grid_view' },
            { value: 'table', icon: 'table_rows' },
          ]"
        />
      </div>
    </div>

    <!-- ── Estado inicial: aún no se ha buscado ────────────────────────── -->
    <div
      v-if="!carStore.loading && !carStore.hasSearched"
      class="text-center q-py-xl"
    >
      <q-icon name="travel_explore" size="72px" color="grey-7" />
      <div class="text-h6 text-grey-5 q-mt-md">
        Configura los filtros y pulsa Buscar
      </div>
      <div class="text-caption text-grey-7">
        Selecciona marca, modelo, año u otros criterios para encontrar
        oportunidades
      </div>
    </div>

    <!-- ── Loading ────────────────────────────────────────────────────────── -->
    <div v-if="carStore.loading" class="row q-col-gutter-md">
      <div v-for="i in 6" :key="i" class="col-12 col-sm-6 col-lg-4">
        <q-card flat bordered class="car-skeleton" style="background: #1c1c2e">
          <q-skeleton height="180px" square />
          <q-card-section>
            <q-skeleton type="text" class="text-subtitle1" />
            <q-skeleton type="text" width="60%" />
          </q-card-section>
          <q-card-section>
            <q-skeleton type="QRange" />
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- ── Error ──────────────────────────────────────────────────────────── -->
    <q-banner
      v-else-if="carStore.error"
      dense
      rounded
      class="bg-negative text-white q-mb-md"
    >
      <template #avatar><q-icon name="error_outline" /></template>
      {{ carStore.error }}
      <template #action>
        <q-btn
          flat
          label="Reintentar"
          color="white"
          @click="carStore.fetchCars()"
        />
      </template>
    </q-banner>

    <!-- ── Vista Cuadrícula ───────────────────────────────────────────────── -->
    <div
      v-else-if="carStore.hasSearched && viewMode === 'grid'"
      class="row q-col-gutter-md"
    >
      <transition-group
        name="car-fade"
        tag="div"
        class="row q-col-gutter-md full-width"
      >
        <div
          v-for="car in carStore.filteredCars"
          :key="car.id"
          class="col-12 col-sm-6 col-lg-4"
        >
          <car-card :car="car" @select="openDetail" />
        </div>
      </transition-group>

      <!-- Empty state -->
      <div
        v-if="!carStore.loading && carStore.filteredCars.length === 0"
        class="col-12 text-center q-py-xl"
      >
        <q-icon name="search_off" size="64px" color="grey-7" />
        <div class="text-h6 text-grey-6 q-mt-md">Sin resultados</div>
        <div class="text-caption text-grey-7 q-mb-md">
          Prueba a ampliar los filtros de búsqueda
        </div>
        <q-btn
          unelevated
          color="primary"
          icon="refresh"
          label="Limpiar filtros"
          @click="carStore.resetFilters()"
        />
      </div>
    </div>

    <!-- ── Vista Tabla ────────────────────────────────────────────────────── -->
    <div v-else-if="carStore.hasSearched && viewMode === 'table'">
      <q-table
        :rows="carStore.filteredCars"
        :columns="tableColumns"
        row-key="id"
        flat
        bordered
        dark
        dense
        :pagination="{ rowsPerPage: 20 }"
        class="car-table"
        @row-click="(_, row) => openDetail(row)"
      >
        <!-- Columna marca+modelo -->
        <template #body-cell-vehiculo="{ row }">
          <q-td>
            <div class="text-weight-bold text-white">
              {{ row.marca }} {{ row.modelo }}
            </div>
            <div
              class="text-caption text-grey-5 ellipsis"
              style="max-width: 180px"
            >
              {{ row.version }}
            </div>
          </q-td>
        </template>

        <!-- Columna combustible -->
        <template #body-cell-combustible="{ row }">
          <q-td>
            <q-badge
              :color="fuelTableColor(row.combustible)"
              :label="row.combustible"
            />
          </q-td>
        </template>

        <!-- Columna rentabilidad -->
        <template #body-cell-rentabilidad="{ row }">
          <q-td class="text-center">
            <q-badge
              :color="rentColor(row.rentabilidad)"
              :label="`${row.rentabilidad?.toFixed(1)}%`"
              class="text-weight-bold"
            />
          </q-td>
        </template>

        <!-- Columna beneficio -->
        <template #body-cell-beneficio="{ row }">
          <q-td class="text-right">
            <span
              :class="row.beneficio > 0 ? 'text-positive' : 'text-negative'"
              class="text-weight-bold"
            >
              {{ formatEur(row.beneficio) }}
            </span>
          </q-td>
        </template>

        <!-- Columna precio DE -->
        <template #body-cell-precioDE="{ row }">
          <q-td class="text-right">{{ formatEur(row.precioAlemania) }}</q-td>
        </template>

        <!-- Columna coste total -->
        <template #body-cell-costeTotal="{ row }">
          <q-td class="text-right">{{ formatEur(row.costeTotal) }}</q-td>
        </template>

        <!-- Columna acciones -->
        <template #body-cell-acciones="{ row }">
          <q-td class="text-center">
            <q-btn
              flat
              round
              dense
              :icon="
                carStore.isFavorito(row.id) ? 'favorite' : 'favorite_border'
              "
              :color="carStore.isFavorito(row.id) ? 'red-4' : 'grey-6'"
              size="sm"
              @click.stop="carStore.toggleFavorito(row.id)"
            />
            <q-btn
              flat
              round
              dense
              icon="open_in_new"
              color="grey-5"
              size="sm"
              :href="row.url"
              target="_blank"
              @click.stop
            />
          </q-td>
        </template>
      </q-table>
    </div>

    <!-- ── Modal de detalle ───────────────────────────────────────────────── -->
    <q-dialog
      v-model="detailOpen"
      maximized
      transition-show="slide-up"
      transition-hide="slide-down"
    >
      <q-card dark class="car-detail-modal">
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
            <!-- Imagen + specs -->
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
                  v-for="e in allActiveExtras"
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

            <!-- Financiero completo -->
            <div class="col-12 col-md-7">
              <div class="text-h6 text-grey-3 q-mb-md">Análisis financiero</div>

              <q-markup-table flat dark dense class="detail-finance-table">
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
                  <tr class="separator-row">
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
                      :class="`text-${rentColor(selectedCar.rentabilidad)}`"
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { Car, CarExtras } from "../data/mockCars";
import { useCarStore } from "../stores/carStore";
import type { Filters } from "../stores/carStore";
import CarCard from "./CarCard.vue";

const carStore = useCarStore();
const viewMode = ref<"grid" | "table">("grid");
const detailOpen = ref(false);
const selectedCar = ref<Car | null>(null);

const ordenOpts = [
  { label: "Rentabilidad ↓ (mayor primero)", value: "rentabilidad_desc" },
  { label: "Rentabilidad ↑ (menor primero)", value: "rentabilidad_asc" },
  { label: "Beneficio ↓ (mayor primero)", value: "beneficio_desc" },
  { label: "Beneficio ↑ (menor primero)", value: "beneficio_asc" },
  { label: "Precio ↓ (mayor primero)", value: "precio_desc" },
  { label: "Precio ↑ (menor primero)", value: "precio_asc" },
  { label: "Año ↓ (más nuevo primero)", value: "anio_desc" },
  { label: "Año ↑ (más antiguo primero)", value: "anio_asc" },
  { label: "Kilómetros ↑ (menos km)", value: "km_asc" },
  { label: "Kilómetros ↓ (más km)", value: "km_desc" },
];

const ordenCombinado = ref("rentabilidad_desc");

function applySort(value: string) {
  const [campo, dir] = value.split("_");
  carStore.applyFilters({
    ordenarPor: campo as Filters["ordenarPor"],
    ordenDesc: dir === "desc",
  });
}

// ─── Stat-card sub-componente ──────────────────────────────────────────────
const StatCard = {
  props: ["icon", "value", "label", "color"],
  template: `
    <q-card flat bordered style="background:#1c1c2e; border-color:rgba(255,255,255,0.07)">
      <q-card-section class="q-pa-sm">
        <div class="row items-center q-gutter-sm">
          <q-icon :name="icon" :color="color" size="24px" />
          <div>
            <div class="text-subtitle2 text-weight-bold text-white" style="line-height:1.1">{{ value }}</div>
            <div class="text-caption text-grey-6" style="font-size:0.68rem">{{ label }}</div>
          </div>
        </div>
      </q-card-section>
    </q-card>
  `,
};

// ─── Tabla columns ─────────────────────────────────────────────────────────
const tableColumns = [
  {
    name: "vehiculo",
    label: "Vehículo",
    field: "marca",
    align: "left" as const,
    sortable: true,
  },
  {
    name: "anio",
    label: "Año",
    field: "anio",
    align: "center" as const,
    sortable: true,
  },
  {
    name: "km",
    label: "Km",
    field: (r: Car) => formatKm(r.km),
    align: "right" as const,
    sortable: true,
  },
  {
    name: "combustible",
    label: "Combustible",
    field: "combustible",
    align: "center" as const,
  },
  {
    name: "potencia",
    label: "CV",
    field: "potencia",
    align: "center" as const,
    sortable: true,
  },
  {
    name: "precioDE",
    label: "Precio DE",
    field: "precioAlemania",
    align: "right" as const,
    sortable: true,
  },
  {
    name: "costeTotal",
    label: "Coste Total",
    field: "costeTotal",
    align: "right" as const,
    sortable: true,
  },
  {
    name: "beneficio",
    label: "Beneficio",
    field: "beneficio",
    align: "right" as const,
    sortable: true,
  },
  {
    name: "rentabilidad",
    label: "Rent. %",
    field: "rentabilidad",
    align: "center" as const,
    sortable: true,
  },
  { name: "acciones", label: "", field: "", align: "center" as const },
];

// ─── Extras Mapa (duplicado del CarCard para el modal) ────────────────────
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

const allActiveExtras = computed(() =>
  selectedCar.value
    ? EXTRAS_MAP.filter((e) => selectedCar.value!.extras[e.key] === true)
    : [],
);

// ─── Acciones ──────────────────────────────────────────────────────────────

function openDetail(car: Car) {
  selectedCar.value = car;
  detailOpen.value = true;
}

function rentColor(r?: number): string {
  if (!r && r !== 0) return "grey";
  if (r >= 30) return "positive";
  if (r >= 15) return "warning";
  return "negative";
}

function fuelTableColor(fuel: string): string {
  const map: Record<string, string> = {
    Diesel: "blue-8",
    Gasolina: "orange-8",
    Híbrido: "teal-8",
    Eléctrico: "green-8",
    GLP: "purple-8",
  };
  return map[fuel] ?? "grey-8";
}

// ─── Formatters ────────────────────────────────────────────────────────────

function formatEur(value?: number): string {
  if (value == null) return "-";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatKm(value: number): string {
  return new Intl.NumberFormat("es-ES").format(value) + " km";
}
</script>

<style scoped lang="scss">
.car-table {
  background: #1c1c2e !important;
  :deep(th) {
    color: #aaa;
    font-size: 0.75rem;
  }
  :deep(tbody tr:hover) {
    background: rgba(255, 255, 255, 0.04) !important;
    cursor: pointer;
  }
}

.car-detail-modal {
  background: #1a1a2e;
}

.detail-finance-table {
  :deep(td) {
    padding: 8px 0;
  }
  :deep(tr.separator-row td) {
    padding: 4px 0;
  }
}

.car-fade-enter-active,
.car-fade-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.car-fade-enter-from,
.car-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>

<style lang="scss">
/* Popup del select de orden — estilos globales (el popup se teleporta fuera del scoped) */
.sort-popup-dark {
  background: #1e1e2e !important;

  .q-item {
    color: #e0e0e0;
  }

  .q-item--active {
    color: #90caf9 !important;
    font-weight: 600;
  }

  .q-item:hover {
    background: rgba(255, 255, 255, 0.06) !important;
  }
}
</style>

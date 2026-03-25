<template>
  <q-card flat bordered class="search-form bg-dark-card">
    <q-card-section class="q-pb-none">
      <div class="row items-center justify-between">
        <div class="text-h6 text-weight-bold text-primary">
          <q-icon name="search" class="q-mr-sm" />
          Filtros de búsqueda
        </div>
        <div class="row q-gutter-sm">
          <q-btn
            flat
            dense
            color="grey-5"
            icon="refresh"
            label="Limpiar"
            @click="handleReset"
          />
          <q-btn
            unelevated
            color="primary"
            icon="search"
            label="Buscar"
            @click="handleApply"
          />
        </div>
      </div>
    </q-card-section>

    <q-card-section>
      <!-- ── Fila 1: Marca / Modelo / Año / Km ────────────────────────── -->
      <div class="row q-col-gutter-md">
        <!-- Marca -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="form.marcas"
            :options="marcasOpts"
            label="Marca"
            multiple
            use-chips
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            class="filter-input"
          >
            <template #prepend><q-icon name="directions_car" /></template>
          </q-select>
        </div>

        <!-- Modelo -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="form.modelos"
            :options="modelosOpts"
            label="Modelo"
            multiple
            use-chips
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            class="filter-input"
          >
            <template #prepend><q-icon name="category" /></template>
          </q-select>
        </div>

        <!-- Año desde -->
        <div class="col-6 col-sm-3 col-md-3">
          <q-select
            v-model="form.anioMin"
            :options="anioOpts"
            label="Año desde"
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            emit-value
            map-options
            class="filter-input"
          >
            <template #prepend><q-icon name="calendar_today" /></template>
          </q-select>
        </div>

        <!-- Año hasta -->
        <div class="col-6 col-sm-3 col-md-3">
          <q-select
            v-model="form.anioMax"
            :options="anioOpts"
            label="Año hasta"
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            emit-value
            map-options
            class="filter-input"
          >
            <template #prepend><q-icon name="event" /></template>
          </q-select>
        </div>
      </div>

      <!-- ── Fila 2: Motor / Kilometraje / Precio / Rentabilidad ───────── -->
      <div class="row q-col-gutter-md q-mt-xs">
        <!-- Combustible -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="form.combustibles"
            :options="combustiblesOpts"
            label="Combustible"
            multiple
            use-chips
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            class="filter-input"
          >
            <template #prepend><q-icon name="local_gas_station" /></template>
          </q-select>
        </div>

        <!-- Km máx -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="form.kmMax"
            :options="kmOpts"
            label="Km máx."
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            emit-value
            map-options
            class="filter-input"
          >
            <template #prepend><q-icon name="speed" /></template>
          </q-select>
        </div>

        <!-- Precio máx en DE -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="form.precioMax"
            :options="precioOpts"
            label="Precio máx. (DE)"
            outlined
            dense
            clearable
            dark
            options-dark
            color="primary"
            emit-value
            map-options
            class="filter-input"
          >
            <template #prepend><q-icon name="euro" /></template>
          </q-select>
        </div>

        <!-- Rentabilidad mínima -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="form.rentabilidadMin"
            :options="rentOpts"
            label="Rent. mínima (%)"
            outlined
            dense
            clearable
            dark
            options-dark
            color="positive"
            emit-value
            map-options
            class="filter-input"
          >
            <template #prepend
              ><q-icon name="trending_up" color="positive"
            /></template>
          </q-select>
        </div>
      </div>

      <!-- ── Transmisión ────────────────────────────────────────────────── -->
      <div class="row q-col-gutter-md q-mt-xs">
        <div class="col-12 col-sm-6 col-md-4">
          <div class="text-caption text-grey-5 q-mb-xs">Transmisión</div>
          <div class="row q-gutter-sm">
            <q-checkbox
              v-for="t in transmisionesOpts"
              :key="t"
              v-model="form.transmisiones"
              :val="t"
              :label="t"
              color="primary"
              dark
              dense
            />
          </div>
        </div>
      </div>

      <!-- ── Extras / Equipamiento ──────────────────────────────────────── -->
      <q-expansion-item
        v-model="extrasExpanded"
        icon="build"
        label="Equipamiento y extras"
        caption="Filtra por características específicas"
        dark
        dense
        class="q-mt-md extras-panel"
      >
        <q-card flat dark class="extras-card">
          <q-card-section>
            <div
              v-for="group in extrasGroups"
              :key="group.label"
              class="q-mb-md"
            >
              <div
                class="text-caption text-uppercase text-grey-5 q-mb-sm letter-spacing"
              >
                {{ group.label }}
              </div>
              <div class="row q-gutter-sm">
                <q-checkbox
                  v-for="extra in group.items"
                  :key="extra.key"
                  v-model="form.extras[extra.key]"
                  :label="extra.label"
                  :true-value="true"
                  :false-value="undefined"
                  color="primary"
                  dark
                  dense
                  class="col-12 col-sm-6 col-md-4 col-lg-3 extra-checkbox"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from "vue";
import { useCarStore } from "../stores/carStore";
import type { CarExtras } from "../data/mockCars";
import type { Filters } from "../stores/carStore";

const carStore = useCarStore();
const currentYear = new Date().getFullYear();
const extrasExpanded = ref(false);

// ─── Opciones estáticas ────────────────────────────────────────────────────

const combustiblesOpts = ["Diesel", "Gasolina", "Híbrido", "Eléctrico", "GLP"];
const transmisionesOpts = ["Automático", "Manual"];

// Año desde/hasta
const anioOpts = Array.from({ length: currentYear - 2000 + 1 }, (_, i) => {
  const y = 2000 + i;
  return { label: String(y), value: y };
}).reverse();

// Km máx
const kmOpts = [
  { label: "20.000 km", value: 20000 },
  { label: "40.000 km", value: 40000 },
  { label: "60.000 km", value: 60000 },
  { label: "80.000 km", value: 80000 },
  { label: "100.000 km", value: 100000 },
  { label: "125.000 km", value: 125000 },
  { label: "150.000 km", value: 150000 },
  { label: "Más de 200.000 km", value: 9999999 },
];

// Precio máx en DE
const precioOpts = [
  { label: "10.000 €", value: 10000 },
  { label: "15.000 €", value: 15000 },
  { label: "20.000 €", value: 20000 },
  { label: "25.000 €", value: 25000 },
  { label: "30.000 €", value: 30000 },
  { label: "40.000 €", value: 40000 },
  { label: "50.000 €", value: 50000 },
  { label: "60.000 €", value: 60000 },
  { label: "75.000 €", value: 75000 },
  { label: "Más de 100.000 €", value: 9999999 },
];

// Rentabilidad mínima
const rentOpts = [
  { label: "5 %", value: 5 },
  { label: "10 %", value: 10 },
  { label: "15 %", value: 15 },
  { label: "20 %", value: 20 },
  { label: "25 %", value: 25 },
  { label: "30 %", value: 30 },
  { label: "Más de 35 %", value: 35 },
];

const marcasOpts = computed(() => carStore.marcasDisponibles);
const modelosOpts = computed(() => {
  if (!form.marcas?.length) return carStore.modelosDisponibles;
  return [
    ...new Set(
      carStore.allCars
        .filter((c) => form.marcas!.includes(c.marca))
        .map((c) => c.modelo),
    ),
  ];
});

// ─── Grupos de extras ──────────────────────────────────────────────────────

interface ExtraItem {
  key: keyof CarExtras;
  label: string;
}
interface ExtraGroup {
  label: string;
  items: ExtraItem[];
}

const extrasGroups: ExtraGroup[] = [
  {
    label: "Confort y lujo",
    items: [
      { key: "techoPanoramico", label: "Techo solar / panorámico" },
      { key: "asientosCalefactables", label: "Asientos calefactables" },
      { key: "asientosVentilados", label: "Asientos ventilados" },
      { key: "memoriaAsientos", label: "Memoria asientos" },
      { key: "tapiceriaPiel", label: "Tapicería de piel" },
      { key: "arranqueRemoto", label: "Arranque remoto" },
      { key: "techo_electrico", label: "Techo eléctrico" },
      { key: "ambient_lighting", label: "Iluminación ambiente" },
      { key: "keyless_entry", label: "Acceso sin llave (Keyless)" },
    ],
  },
  {
    label: "Tecnología y conectividad",
    items: [
      { key: "navegadorGPS", label: "Navegador / GPS" },
      { key: "appleCarPlay", label: "Apple CarPlay" },
      { key: "androidAuto", label: "Android Auto" },
      { key: "head_up_display", label: "Head-Up Display (HUD)" },
      { key: "wifi_hotspot", label: "WiFi / Hotspot" },
      { key: "sonidoPremium", label: "Sistema de sonido premium" },
    ],
  },
  {
    label: "Seguridad y asistencia",
    items: [
      { key: "camara360", label: "Cámara 360°" },
      { key: "sensoresAparcamiento", label: "Sensores de aparcamiento" },
      { key: "cruceroAdaptativo", label: "Control crucero adaptativo (ACC)" },
      { key: "asistentCarril", label: "Asistente mantenimiento de carril" },
    ],
  },
  {
    label: "Paquetes deportivos y óptica",
    items: [
      { key: "paqueteDeportivo", label: "S-Line / AMG / M Package" },
      { key: "llantasDeportivas", label: "Llantas aleación deportivas" },
      { key: "faresLED", label: "Faros LED" },
      { key: "faresMatrix", label: "Faros Matrix / Láser" },
      { key: "suspensiónDeportiva", label: "Suspensión deportiva" },
      { key: "traccionIntegral", label: "Tracción integral (4x4)" },
    ],
  },
];

// ─── Estado del formulario ─────────────────────────────────────────────────

const form = reactive<Partial<Filters> & { extras: Partial<CarExtras> }>({
  marcas: [],
  modelos: [],
  anioMin: null,
  anioMax: null,
  kmMax: null,
  combustibles: [],
  transmisiones: [],
  potenciaMin: null,
  precioMax: null,
  rentabilidadMin: null,
  extras: {},
  ordenarPor: "rentabilidad",
  ordenDesc: true,
});

// Inicializar form una vez con el estado actual del store
Object.assign(form, JSON.parse(JSON.stringify(carStore.filters)));

// ─── Acciones ──────────────────────────────────────────────────────────────

function handleApply() {
  carStore.applyFilters({ ...form } as Filters);
}

function handleReset() {
  carStore.resetFilters();
  Object.assign(form, {
    marcas: [],
    modelos: [],
    anioMin: null,
    anioMax: null,
    kmMax: null,
    combustibles: [],
    transmisiones: [],
    potenciaMin: null,
    precioMax: null,
    rentabilidadMin: null,
    extras: {},
    ordenarPor: "rentabilidad",
    ordenDesc: true,
  });
}
</script>

<style scoped lang="scss">
.search-form {
  background: var(--q-dark-card) !important;
}

.filter-input {
  :deep(.q-field__control) {
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05) !important;
  }

  // Chips de selección visibles
  :deep(.q-chip) {
    background: #1976d2 !important;
    color: #ffffff !important;
    font-weight: 500;

    .q-chip__icon,
    .q-icon {
      color: rgba(255, 255, 255, 0.85) !important;
    }

    .q-chip__content {
      color: #ffffff !important;
    }
  }

  :deep(.q-field__label),
  :deep(.q-field__native),
  :deep(.q-field__prefix),
  :deep(.q-field__suffix) {
    color: rgba(255, 255, 255, 0.7);
  }
}

.toggle-label-grey {
  :deep(.q-toggle__label) {
    color: rgba(255, 255, 255, 0.5);
  }
}

.extras-panel {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  overflow: hidden;

  // Icono del header en gris como el resto
  :deep(.q-item .q-icon) {
    color: rgba(255, 255, 255, 0.5) !important;
  }

  :deep(.q-item__label) {
    color: #ffffff;
  }

  :deep(.q-item__label--caption) {
    color: rgba(255, 255, 255, 0.5);
  }
}

.extras-card {
  background: rgba(255, 255, 255, 0.03);
}

.extra-checkbox {
  :deep(.q-checkbox__label) {
    font-size: 0.82rem;
  }
}

.letter-spacing {
  letter-spacing: 0.08em;
}
</style>

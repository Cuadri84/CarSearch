<template>
  <q-card
    class="car-card"
    :class="{ 'car-card--favorito': isFav }"
    flat
    bordered
    @click="$emit('select', car)"
  >
    <!-- ── Banda de rentabilidad ──────────────────────────────────────────── -->
    <div
      class="profitability-band"
      :style="{ background: profitabilityColor }"
    />

    <!-- ── Imagen ─────────────────────────────────────────────────────────── -->
    <q-img
      :src="car.imagen || defaultImage"
      :alt="`${car.marca} ${car.modelo}`"
      class="car-image"
      loading="lazy"
    >
      <template #error>
        <div class="car-image-placeholder absolute-full flex flex-center">
          <q-icon name="directions_car" size="48px" color="grey-7" />
        </div>
      </template>

      <!-- Badges sobre imagen -->
      <div class="absolute-top-right q-pa-sm row q-gutter-xs">
        <q-badge
          :color="rentabilidadColor"
          text-color="white"
          class="rentabilidad-badge text-weight-bold"
        >
          <q-icon name="trending_up" size="12px" class="q-mr-xs" />
          {{ formatPercent(car.rentabilidad) }}
        </q-badge>
        <q-badge color="dark" text-color="grey-4" class="source-badge">
          {{ car.source }}
        </q-badge>
      </div>

      <!-- Botón favorito + enlace -->
      <div class="absolute-top-left q-pa-sm row q-gutter-xs">
        <q-btn
          round
          flat
          dense
          :icon="isFav ? 'favorite' : 'favorite_border'"
          :color="isFav ? 'red-4' : 'grey-5'"
          size="sm"
          @click.stop="carStore.toggleFavorito(car.id)"
        />
        <q-btn
          v-if="car.url"
          round
          flat
          dense
          icon="open_in_new"
          color="grey-5"
          size="sm"
          :href="car.url"
          target="_blank"
          @click.stop
        />
      </div>
    </q-img>

    <!-- ── Info principal ─────────────────────────────────────────────────── -->
    <q-card-section class="q-pb-xs">
      <div class="row items-start justify-between">
        <div>
          <div class="text-subtitle1 text-weight-bold text-white">
            {{ car.marca }} {{ car.modelo }}
          </div>
          <div
            class="text-caption text-grey-5 ellipsis"
            style="max-width: 220px"
          >
            {{ car.version }}
          </div>
        </div>
        <div class="text-right">
          <div class="text-h6 text-white">
            {{ formatEur(car.precioAlemania) }}
          </div>
          <div class="text-caption text-grey-5">Precio en DE</div>
        </div>
      </div>
    </q-card-section>

    <!-- ── Specs rápidas ──────────────────────────────────────────────────── -->
    <q-card-section class="q-py-xs">
      <div class="row q-gutter-sm specs-row">
        <q-chip dense square color="grey-9" text-color="grey-3" size="sm">
          <q-icon name="calendar_today" size="12px" class="q-mr-xs" />{{
            car.anio
          }}
        </q-chip>
        <q-chip dense square color="blue-grey-9" text-color="grey-3" size="sm">
          <q-icon name="route" size="12px" class="q-mr-xs" />{{
            formatKm(car.km)
          }}
        </q-chip>
        <q-chip
          dense
          square
          :color="fuelColor(car.combustible)"
          text-color="grey-3"
          size="sm"
        >
          <q-icon name="local_gas_station" size="12px" class="q-mr-xs" />{{
            car.combustible
          }}
        </q-chip>
        <q-chip dense square color="grey-9" text-color="grey-3" size="sm">
          <q-icon name="bolt" size="12px" class="q-mr-xs" />{{ car.potencia }}
          CV
        </q-chip>
        <q-chip dense square color="grey-9" text-color="grey-3" size="sm">
          <q-icon name="settings" size="12px" class="q-mr-xs" />{{
            car.transmision
          }}
        </q-chip>
      </div>
    </q-card-section>

    <q-separator dark />

    <!-- ── Desglose financiero ────────────────────────────────────────────── -->
    <q-card-section class="q-py-sm">
      <div class="financials-grid">
        <div class="row items-center justify-between q-py-xs financial-row">
          <div class="row items-center q-gutter-xs">
            <q-icon name="calculate" size="14px" color="grey-6" />
            <span class="text-caption text-weight-bold text-grey-3"
              >Coste total</span
            >
          </div>
          <span class="text-caption text-weight-bold text-grey-3">{{
            formatEur(car.costeTotal)
          }}</span>
        </div>
        <div class="row items-center justify-between q-py-xs financial-row">
          <div class="row items-center q-gutter-xs">
            <q-icon name="sell" size="14px" color="grey-6" />
            <span class="text-caption text-weight-bold text-grey-3"
              >Venta estimada</span
            >
          </div>
          <span class="text-caption text-weight-bold text-info">{{
            formatEur(car.precioEstimadoVenta)
          }}</span>
        </div>
      </div>
    </q-card-section>

    <q-separator dark />

    <!-- ── Resultado ──────────────────────────────────────────────────────── -->
    <q-card-section class="q-py-sm">
      <div class="row items-center justify-between">
        <div>
          <div class="text-caption text-grey-5">Beneficio potencial</div>
          <div
            class="text-h6 text-weight-bold"
            :class="
              car.beneficio && car.beneficio > 0
                ? 'text-positive'
                : 'text-negative'
            "
          >
            {{ formatEur(car.beneficio) }}
          </div>
        </div>
        <div class="text-right">
          <div class="text-caption text-grey-5">Rentabilidad</div>
          <div class="row items-center justify-end q-gutter-xs">
            <q-circular-progress
              :value="Math.min(Math.max(car.rentabilidad ?? 0, 0), 100)"
              size="36px"
              :thickness="0.24"
              :color="rentabilidadColor"
              track-color="grey-9"
              show-value
              class="q-ma-xs"
            >
              <span class="text-xxs" style="font-size: 9px">
                {{ formatPercent(car.rentabilidad) }}
              </span>
            </q-circular-progress>
          </div>
        </div>
      </div>
    </q-card-section>

    <!-- ── Extras destacados ──────────────────────────────────────────────── -->
    <q-card-section class="q-pt-xs q-pb-sm">
      <div class="extras-chips row q-gutter-xs">
        <q-chip
          v-for="extra in activeExtras.slice(0, 5)"
          :key="extra.key"
          dense
          square
          color="dark"
          text-color="grey-4"
          size="sm"
          class="extra-chip"
        >
          <q-icon :name="extra.icon" size="12px" class="q-mr-xs" />
          {{ extra.label }}
        </q-chip>
        <q-chip
          v-if="activeExtras.length > 5"
          dense
          square
          color="grey-9"
          text-color="grey-5"
          size="sm"
        >
          +{{ activeExtras.length - 5 }} más
          <q-tooltip dark anchor="top middle" self="bottom middle">
            <div
              v-for="e in activeExtras.slice(5)"
              :key="e.key"
              class="text-caption"
            >
              {{ e.label }}
            </div>
          </q-tooltip>
        </q-chip>
      </div>
    </q-card-section>

    <!-- ── Acciones ───────────────────────────────────────────────────────── -->
    <q-card-actions class="q-pt-none q-pb-sm q-px-md row q-gutter-sm">
      <q-btn
        flat
        dense
        color="primary"
        icon="open_in_new"
        label="Ver en portal"
        size="sm"
        :href="car.url"
        target="_blank"
        class="col"
        @click.stop
      />
      <q-btn
        flat
        dense
        color="grey-6"
        icon="info_outline"
        label="Detalles"
        size="sm"
        class="col"
        @click.stop="$emit('select', car)"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Car, CarExtras } from "../data/mockCars";
import { useCarStore } from "../stores/carStore";

// ─── Sub-componentes inline ────────────────────────────────────────────────

const SpecChip = {
  props: ["icon", "value", "color"],
  template: `
    <q-chip dense square :color="color || 'grey-9'" text-color="grey-3" size="sm" class="spec-chip">
      <q-icon :name="icon" size="12px" class="q-mr-xs" />{{ value }}
    </q-chip>
  `,
};

const FinancialRow = {
  props: ["label", "value", "icon", "bold", "color"],
  template: `
    <div class="row items-center justify-between q-py-xs financial-row">
      <div class="row items-center q-gutter-xs">
        <q-icon :name="icon" size="14px" color="grey-6" />
        <span :class="['text-caption', bold ? 'text-weight-bold text-grey-3' : 'text-grey-5']">{{ label }}</span>
      </div>
      <span :class="['text-caption', bold ? 'text-weight-bold' : '', color || 'text-grey-4']">{{ value }}</span>
    </div>
  `,
};

// ─── Props & Emits ─────────────────────────────────────────────────────────

const props = defineProps<{ car: Car }>();
const emit = defineEmits<{ (e: "select", car: Car): void }>();

const carStore = useCarStore();
const defaultImage = "https://placehold.co/400x260/1a1a2e/555?text=Sin+imagen";

// ─── Computed ──────────────────────────────────────────────────────────────

const isFav = computed(() => carStore.isFavorito(props.car.id));

const rentabilidadColor = computed(() => {
  const r = props.car.rentabilidad ?? 0;
  if (r >= 30) return "positive";
  if (r >= 15) return "warning";
  return "negative";
});

const profitabilityColor = computed(() => {
  const r = props.car.rentabilidad ?? 0;
  if (r >= 30) return "linear-gradient(90deg, #21ba45 0%, transparent 100%)";
  if (r >= 15) return "linear-gradient(90deg, #f2c037 0%, transparent 100%)";
  return "linear-gradient(90deg, #c10015 0%, transparent 100%)";
});

function fuelColor(fuel: string): string {
  const map: Record<string, string> = {
    Diesel: "blue-9",
    Gasolina: "orange-9",
    Híbrido: "teal-9",
    Eléctrico: "green-9",
    GLP: "purple-9",
  };
  return map[fuel] ?? "grey-9";
}

// Mapeo de extras a { key, label, icon }
const EXTRAS_MAP: Array<{ key: keyof CarExtras; label: string; icon: string }> =
  [
    { key: "paqueteDeportivo", label: "S-Line/AMG/M", icon: "sports_score" },
    { key: "techoPanoramico", label: "Techo panorámico", icon: "wb_sunny" },
    { key: "sonidoPremium", label: "Sonido Premium", icon: "music_note" },
    { key: "camara360", label: "Cámara 360°", icon: "camera" },
    { key: "cruceroAdaptativo", label: "ACC", icon: "drive_eta" },
    { key: "faresMatrix", label: "Matrix LED", icon: "light_mode" },
    { key: "head_up_display", label: "HUD", icon: "display_settings" },
    { key: "appleCarPlay", label: "CarPlay", icon: "phone_iphone" },
    { key: "navegadorGPS", label: "GPS", icon: "navigation" },
    { key: "asientosCalefactables", label: "Asient. Calefact.", icon: "chair" },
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
  EXTRAS_MAP.filter((e) => props.car.extras[e.key] === true),
);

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

function formatPercent(value?: number): string {
  if (value == null) return "-";
  return `${value.toFixed(1)}%`;
}
</script>

<style scoped lang="scss">
.car-card {
  background: #1c1c2e !important;
  border: 1px solid rgba(255, 255, 255, 0.07) !important;
  border-radius: 12px !important;
  overflow: hidden;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    border-color: rgba(255, 255, 255, 0.15) !important;
  }

  &--favorito {
    border-color: rgba(220, 50, 50, 0.4) !important;
  }
}

.profitability-band {
  height: 3px;
  width: 100%;
}

.car-image {
  height: 180px;
  object-fit: cover;
}

.car-image-placeholder {
  background: #111122;
}

.rentabilidad-badge {
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 12px;
}

.source-badge {
  font-size: 0.65rem;
  padding: 3px 6px;
  border-radius: 10px;
}

.specs-row {
  flex-wrap: wrap;
}

.financials-grid {
  display: flex;
  flex-direction: column;
}

.financial-row {
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);

  &:last-child {
    border-bottom: none;
  }
}

.separator-line {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 4px 0;
}

.extras-chips {
  flex-wrap: wrap;
}

.extra-chip {
  font-size: 0.7rem !important;
}
</style>

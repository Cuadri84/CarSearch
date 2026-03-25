<template>
  <div class="alerts-panel">
    <!-- ── Header ────────────────────────────────────────────────────────── -->
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h6 text-grey-3">
        <q-icon name="notifications_active" color="warning" class="q-mr-sm" />
        Alertas de búsqueda
      </div>
      <q-btn
        unelevated
        color="primary"
        icon="add_alert"
        label="Nueva alerta"
        size="sm"
        @click="openCreateDialog"
      />
    </div>

    <!-- ── Lista de alertas ───────────────────────────────────────────────── -->
    <div v-if="carStore.alerts.length === 0" class="text-center q-py-xl">
      <q-icon name="notifications_off" size="48px" color="grey-7" />
      <div class="text-grey-6 q-mt-sm">No hay alertas configuradas</div>
      <div class="text-caption text-grey-7">
        Crea una alerta para recibir notificaciones de nuevas oportunidades
      </div>
    </div>

    <q-list v-else dark separator>
      <q-item
        v-for="alert in carStore.alerts"
        :key="alert.id"
        class="alert-item"
        :class="{ 'alert-item--inactive': !alert.activa }"
      >
        <q-item-section avatar>
          <q-avatar
            :color="alert.activa ? 'warning' : 'grey-8'"
            text-color="white"
            icon="notifications"
            size="36px"
          />
        </q-item-section>

        <q-item-section>
          <q-item-label class="text-white text-weight-bold">{{
            alert.nombre
          }}</q-item-label>
          <q-item-label caption class="text-grey-6">
            Creada: {{ formatDate(alert.fechaCreacion) }}
          </q-item-label>
          <q-item-label caption>
            <div class="row q-gutter-xs q-mt-xs alert-filters-chips">
              <q-chip
                v-for="(val, key) in getAlertSummary(alert)"
                :key="key"
                dense
                square
                dark
                color="grey-9"
                text-color="grey-4"
                size="sm"
              >
                {{ val }}
              </q-chip>
            </div>
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <div class="column items-end q-gutter-xs">
            <q-badge
              :color="alert.coincidencias > 0 ? 'positive' : 'grey-7'"
              :label="`${alert.coincidencias} coches`"
              align="middle"
            />
            <div class="row q-gutter-xs">
              <q-toggle
                v-model="alert.activa"
                dense
                size="xs"
                color="warning"
                @update:model-value="carStore.toggleAlert(alert.id)"
              />
              <q-btn
                flat
                round
                dense
                icon="delete_outline"
                color="negative"
                size="xs"
                @click="carStore.removeAlert(alert.id)"
              />
            </div>
          </div>
        </q-item-section>
      </q-item>
    </q-list>

    <!-- ── Comprobar alertas ──────────────────────────────────────────────── -->
    <div v-if="carStore.alerts.length > 0" class="q-mt-md text-center">
      <q-btn
        outline
        color="warning"
        icon="refresh"
        label="Comprobar alertas ahora"
        @click="checkNow"
      />
    </div>

    <!-- ── Dialog crear alerta ────────────────────────────────────────────── -->
    <q-dialog v-model="createOpen" persistent>
      <q-card dark style="min-width: 380px; background: #1c1c2e">
        <q-card-section class="row items-center">
          <q-icon
            name="add_alert"
            color="warning"
            size="24px"
            class="q-mr-sm"
          />
          <span class="text-h6">Nueva alerta</span>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input
            v-model="newAlert.nombre"
            label="Nombre de la alerta"
            outlined
            dense
            dark
            color="warning"
            class="q-mb-md"
            :rules="[(v) => !!v || 'Campo requerido']"
          />

          <q-select
            v-model="newAlert.filtros.marcas"
            :options="carStore.marcasDisponibles"
            label="Marcas (opcional)"
            multiple
            use-chips
            outlined
            dense
            dark
            color="primary"
            class="q-mb-md"
          />

          <div class="row q-col-gutter-sm q-mb-md">
            <div class="col-6">
              <q-input
                v-model.number="newAlert.filtros.kmMax"
                type="number"
                label="Km máx."
                outlined
                dense
                dark
                color="primary"
                clearable
              />
            </div>
            <div class="col-6">
              <q-input
                v-model.number="newAlert.filtros.rentabilidadMin"
                type="number"
                label="Rent. mínima (%)"
                outlined
                dense
                dark
                color="positive"
                clearable
              />
            </div>
          </div>

          <div class="text-caption text-grey-5 q-mb-sm">Extras requeridos</div>
          <div class="row q-gutter-sm">
            <q-checkbox
              v-for="extra in quickExtras"
              :key="extra.key"
              v-model="newAlert.filtros.extras![extra.key]"
              :label="extra.label"
              :true-value="true"
              :false-value="undefined"
              color="primary"
              dark
              dense
              class="col-12 col-sm-5"
            />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey-5" v-close-popup />
          <q-btn
            unelevated
            color="warning"
            text-color="dark"
            label="Crear alerta"
            :disable="!newAlert.nombre"
            @click="confirmCreate"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { useCarStore } from "../stores/carStore";
import type { Filters } from "../stores/carStore";
import type { CarExtras } from "../data/mockCars";
import { useQuasar } from "quasar";
import type { Alert } from "../stores/carStore";

const carStore = useCarStore();
const $q = useQuasar();
const createOpen = ref(false);

// ─── Quick extras para selector de alertas ─────────────────────────────────
const quickExtras: Array<{ key: keyof CarExtras; label: string }> = [
  { key: "paqueteDeportivo", label: "S-Line / AMG / M" },
  { key: "techoPanoramico", label: "Techo panorámico" },
  { key: "sonidoPremium", label: "Sonido premium" },
  { key: "asientosCalefactables", label: "Asientos calefac." },
  { key: "cruceroAdaptativo", label: "ACC" },
  { key: "faresMatrix", label: "Faros Matrix" },
  { key: "navegadorGPS", label: "GPS" },
  { key: "appleCarPlay", label: "CarPlay" },
  { key: "camara360", label: "Cámara 360°" },
  { key: "traccionIntegral", label: "4x4" },
];

// ─── Nueva alerta form ─────────────────────────────────────────────────────
function blankAlert() {
  return {
    nombre: "",
    activa: true,
    filtros: {
      marcas: [] as string[],
      kmMax: null as number | null,
      rentabilidadMin: null as number | null,
      extras: {} as Partial<CarExtras>,
    } as Partial<Filters>,
  };
}

const newAlert = reactive(blankAlert());

function openCreateDialog() {
  Object.assign(newAlert, blankAlert());
  createOpen.value = true;
}

function confirmCreate() {
  carStore.addAlert({
    nombre: newAlert.nombre,
    activa: newAlert.activa,
    filtros: { ...newAlert.filtros },
  });
  createOpen.value = false;

  // Comprobar inmediatamente
  const results = carStore.checkAlerts();
  const created = results[results.length - 1];
  $q.notify({
    type: created?.matches.length ? "positive" : "info",
    message: created?.matches.length
      ? `¡Alerta creada! ${created.matches.length} coches coinciden ahora.`
      : "Alerta creada. Te avisaremos cuando haya coincidencias.",
    icon: "notifications_active",
    timeout: 4000,
    position: "top-right",
  });
}

function checkNow() {
  const results = carStore.checkAlerts();
  const total = results.reduce((acc, r) => acc + r.matches.length, 0);
  $q.notify({
    type: total > 0 ? "positive" : "info",
    message:
      total > 0
        ? `${total} coincidencia(s) encontradas en tus alertas activas.`
        : "No hay nuevas coincidencias por el momento.",
    icon: "search",
    timeout: 3500,
    position: "top-right",
  });
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getAlertSummary(alert: Alert): Record<string, string> {
  const summary: Record<string, string> = {};
  if (alert.filtros.marcas?.length)
    summary["Marcas"] = alert.filtros.marcas.join(", ");
  if (alert.filtros.kmMax)
    summary["Km"] = `≤ ${alert.filtros.kmMax.toLocaleString()}`;
  if (alert.filtros.rentabilidadMin)
    summary["Rent."] = `≥ ${alert.filtros.rentabilidadMin}%`;
  const extrasCount = Object.values(alert.filtros.extras ?? {}).filter(
    Boolean,
  ).length;
  if (extrasCount)
    summary["Extras"] = `${extrasCount} requerido${extrasCount > 1 ? "s" : ""}`;
  return summary;
}
</script>

<style scoped lang="scss">
.alerts-panel {
  max-width: 800px;
}

.alert-item {
  background: #1c1c2e;
  border-radius: 8px;
  margin-bottom: 8px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  transition: opacity 0.2s;

  &--inactive {
    opacity: 0.5;
  }
}

.alert-filters-chips {
  flex-wrap: wrap;
}
</style>

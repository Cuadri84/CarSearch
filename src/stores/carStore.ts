import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Car, CarExtras } from "../data/mockCars";
import { mockCars } from "../data/mockCars";

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface Filters {
  marcas: string[];
  modelos: string[];
  anioMin: number | null;
  anioMax: number | null;
  kmMax: number | null;
  combustibles: string[];
  transmisiones: string[];
  potenciaMin: number | null;
  precioMax: number | null;
  rentabilidadMin: number | null;
  extras: Partial<CarExtras>;
  // Ordenamiento
  ordenarPor: "rentabilidad" | "beneficio" | "precio" | "anio" | "km";
  ordenDesc: boolean;
}

export interface Alert {
  id: string;
  nombre: string;
  filtros: Partial<Filters>;
  activa: boolean;
  fechaCreacion: string;
  ultimaNotificacion: string | null;
  coincidencias: number;
}

// ─── Utilidad: calcular campos derivados ─────────────────────────────────────

export function calcularRentabilidad(car: Car): Car {
  const costeTotal =
    car.precioAlemania +
    car.costoTransporte +
    car.impuestos +
    car.costoMatriculacion;
  const beneficio = car.precioEstimadoVenta - costeTotal;
  const rentabilidad = costeTotal > 0 ? (beneficio / costeTotal) * 100 : 0;
  return {
    ...car,
    costeTotal,
    beneficio,
    rentabilidad: parseFloat(rentabilidad.toFixed(2)),
  };
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useCarStore = defineStore("cars", () => {
  // Estado base
  const allCars = ref<Car[]>(mockCars.map(calcularRentabilidad));
  const loading = ref(false);
  const error = ref<string | null>(null);
  const favoritos = ref<string[]>(
    JSON.parse(localStorage.getItem("car-favoritos") ?? "[]"),
  );
  const alerts = ref<Alert[]>([]);
  const hasSearched = ref(false);

  // Filtros activos
  const filters = ref<Filters>({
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

  // ─── Computed ──────────────────────────────────────────────────────────────

  const marcasDisponibles = computed(() =>
    [...new Set(allCars.value.map((c) => c.marca))].sort(),
  );

  const modelosDisponibles = computed(() => {
    const source =
      filters.value.marcas.length > 0
        ? allCars.value.filter((c) => filters.value.marcas.includes(c.marca))
        : allCars.value;
    return [...new Set(source.map((c) => c.modelo))].sort();
  });

  const filteredCars = computed(() => {
    let result = [...allCars.value];
    const f = filters.value;

    if (f.marcas.length)
      result = result.filter((c) => f.marcas.includes(c.marca));
    if (f.modelos.length)
      result = result.filter((c) => f.modelos.includes(c.modelo));
    if (f.anioMin) result = result.filter((c) => c.anio >= f.anioMin!);
    if (f.anioMax) result = result.filter((c) => c.anio <= f.anioMax!);
    if (f.kmMax) result = result.filter((c) => c.km <= f.kmMax!);
    if (f.combustibles.length)
      result = result.filter((c) => f.combustibles.includes(c.combustible));
    if (f.transmisiones.length)
      result = result.filter((c) => f.transmisiones.includes(c.transmision));
    if (f.potenciaMin)
      result = result.filter((c) => c.potencia >= f.potenciaMin!);
    if (f.precioMax)
      result = result.filter((c) => c.precioAlemania <= f.precioMax!);
    if (f.rentabilidadMin)
      result = result.filter(
        (c) => (c.rentabilidad ?? 0) >= f.rentabilidadMin!,
      );

    // Filtro de extras (AND lógico: debe tener TODOS los extras seleccionados)
    const extrasActivos = Object.entries(f.extras).filter(
      ([, v]) => v === true,
    );
    if (extrasActivos.length) {
      result = result.filter((c) =>
        extrasActivos.every(
          ([key]) => c.extras[key as keyof CarExtras] === true,
        ),
      );
    }

    // Ordenamiento
    result.sort((a, b) => {
      let valA: number;
      let valB: number;
      switch (f.ordenarPor) {
        case "rentabilidad":
          valA = a.rentabilidad ?? 0;
          valB = b.rentabilidad ?? 0;
          break;
        case "beneficio":
          valA = a.beneficio ?? 0;
          valB = b.beneficio ?? 0;
          break;
        case "precio":
          valA = a.precioAlemania;
          valB = b.precioAlemania;
          break;
        case "anio":
          valA = a.anio;
          valB = b.anio;
          break;
        case "km":
          valA = a.km;
          valB = b.km;
          break;
        default:
          valA = 0;
          valB = 0;
      }
      return f.ordenDesc ? valB - valA : valA - valB;
    });

    return result;
  });

  const stats = computed(() => {
    const cars = filteredCars.value;
    if (!cars.length) return null;
    const rentabilidades = cars.map((c) => c.rentabilidad ?? 0);
    const beneficios = cars.map((c) => c.beneficio ?? 0);
    return {
      total: cars.length,
      rentabilidadMedia: parseFloat(
        (rentabilidades.reduce((a, b) => a + b, 0) / cars.length).toFixed(2),
      ),
      rentabilidadMax: Math.max(...rentabilidades),
      beneficioTotal: beneficios.reduce((a, b) => a + b, 0),
      mejorCoche: cars[0] ?? null,
    };
  });

  const favoritosDetalle = computed(() =>
    allCars.value.filter((c) => favoritos.value.includes(c.id)),
  );

  // ─── Actions ───────────────────────────────────────────────────────────────

  /**
   * Simula una llamada de API. Para API real, reemplazar el body con:
   *   const { data } = await axios.get('/api/cars', { params: apiParams });
   *   allCars.value = data.map(calcularRentabilidad);
   */
  async function fetchCars(params?: Partial<Filters>) {
    loading.value = true;
    error.value = null;
    try {
      await new Promise((r) => setTimeout(r, 600)); // simula latencia
      allCars.value = mockCars.map(calcularRentabilidad);
      if (params) applyFilters(params);
    } catch (e) {
      error.value = "Error al cargar los vehículos. Inténtalo de nuevo.";
    } finally {
      loading.value = false;
    }
  }

  function applyFilters(partial: Partial<Filters>) {
    filters.value = { ...filters.value, ...partial };
    hasSearched.value = true;
  }

  function resetFilters() {
    hasSearched.value = false;
    filters.value = {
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
    };
  }

  function toggleFavorito(id: string) {
    const idx = favoritos.value.indexOf(id);
    if (idx === -1) favoritos.value.push(id);
    else favoritos.value.splice(idx, 1);
    localStorage.setItem("car-favoritos", JSON.stringify(favoritos.value));
  }

  function isFavorito(id: string): boolean {
    return favoritos.value.includes(id);
  }

  function addAlert(
    alert: Omit<
      Alert,
      "id" | "fechaCreacion" | "ultimaNotificacion" | "coincidencias"
    >,
  ) {
    alerts.value.push({
      ...alert,
      id: `alert-${Date.now()}`,
      fechaCreacion: new Date().toISOString(),
      ultimaNotificacion: null,
      coincidencias: 0,
    });
  }

  function removeAlert(id: string) {
    alerts.value = alerts.value.filter((a) => a.id !== id);
  }

  function toggleAlert(id: string) {
    const alert = alerts.value.find((a) => a.id === id);
    if (alert) alert.activa = !alert.activa;
  }

  /** Comprueba todas las alertas activas contra los coches actuales */
  function checkAlerts(): { alertId: string; matches: Car[] }[] {
    return alerts.value
      .filter((a) => a.activa)
      .map((a) => {
        const tempFilters: Filters = {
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
          ...a.filtros,
        };
        const matches = allCars.value.filter((c) => {
          if (
            tempFilters.marcas.length &&
            !tempFilters.marcas.includes(c.marca)
          )
            return false;
          if (
            tempFilters.rentabilidadMin &&
            (c.rentabilidad ?? 0) < tempFilters.rentabilidadMin
          )
            return false;
          if (tempFilters.kmMax && c.km > tempFilters.kmMax) return false;
          const extrasActivos = Object.entries(tempFilters.extras).filter(
            ([, v]) => v === true,
          );
          if (
            extrasActivos.length &&
            !extrasActivos.every(([k]) => c.extras[k as keyof CarExtras])
          )
            return false;
          return true;
        });
        a.coincidencias = matches.length;
        return { alertId: a.id, matches };
      });
  }

  return {
    // State
    allCars,
    loading,
    error,
    filters,
    favoritos,
    alerts,
    hasSearched,
    // Computed
    marcasDisponibles,
    modelosDisponibles,
    filteredCars,
    stats,
    favoritosDetalle,
    // Actions
    fetchCars,
    applyFilters,
    resetFilters,
    toggleFavorito,
    isFavorito,
    addAlert,
    removeAlert,
    toggleAlert,
    checkAlerts,
  };
});

# CarImport Analyzer DE

App minimalista para encontrar y analizar **oportunidades de importación de coches alemanes**, calculando automáticamente rentabilidad, beneficio potencial y coste total.

---

## 🚀 Inicio rápido

### Windows

```bat
install-and-run.bat
```

### macOS / Linux

```bash
chmod +x install-and-run.sh && ./install-and-run.sh
```

### Manual

```bash
npm install
npm run dev
# ➜ http://localhost:9000
```

---

## 📂 Estructura del proyecto

```
src/
├── boot/
│   ├── axios.ts          # Configuración HTTP (reemplazar por API real aquí)
│   └── pinia.ts          # Inicialización Pinia
├── components/
│   ├── SearchForm.vue    # Filtros: marca, año, km, extras, rentabilidad min.
│   ├── CarCard.vue       # Tarjeta individual con desglose financiero
│   ├── CarList.vue       # Grid/tabla de resultados + modal de detalle
│   └── Alerts.vue        # Gestión de alertas de búsqueda
├── css/
│   ├── app.scss          # Estilos globales
│   └── quasar-variables.scss  # Paleta de colores
├── data/
│   └── mockCars.ts       # Mock data + interfaces TypeScript
├── layouts/
│   └── MainLayout.vue    # Header / Footer / Navegación
├── pages/
│   ├── IndexPage.vue     # Página principal de búsqueda
│   ├── FavoritesPage.vue # Favoritos + resumen cartera
│   └── AlertsPage.vue    # Gestión de alertas
├── router/
│   └── index.ts          # Rutas con lazy loading
└── stores/
    └── carStore.ts       # Estado global Pinia + lógica de rentabilidad
```

---

## 🔢 Fórmula de rentabilidad

```
costeTotal     = precioAlemania + transporte + impuestos + matriculación
beneficio      = precioEstimadoVenta - costeTotal
rentabilidad % = (beneficio / costeTotal) × 100
```

**Indicadores visuales:**

- 🟢 **Verde** (≥ 30%): Muy rentable
- 🟡 **Amarillo** (15–29%): Rentable
- 🔴 **Rojo** (< 15%): Bajo/negativo

---

## 🌐 Integrar API real (mobile.de / autoscout24)

### 1. Configura la URL base

Crea `.env.local` en la raíz del proyecto:

```env
VITE_API_URL=https://tu-backend.com/api
```

### 2. Reemplaza `fetchCars()` en el store

Abre `src/stores/carStore.ts` y localiza el método `fetchCars()`:

```typescript
// ANTES (mock)
async function fetchCars(params?: Partial<Filters>) {
  loading.value = true;
  try {
    await new Promise((r) => setTimeout(r, 600)); // simula latencia
    allCars.value = mockCars.map(calcularRentabilidad);
  } finally {
    loading.value = false;
  }
}

// DESPUÉS (API real)
async function fetchCars(params?: Partial<Filters>) {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await api.get("/cars", {
      params: {
        brand: params?.marcas?.join(","),
        fuelType: params?.combustibles?.join(","),
        maxKm: params?.kmMax,
        yearFrom: params?.anioMin,
        yearTo: params?.anioMax,
        maxPrice: params?.precioMax,
      },
    });
    // Normaliza los datos de la API al formato `Car`
    allCars.value = data.results.map((raw: any) =>
      calcularRentabilidad(normalizeCar(raw)),
    );
  } catch (e) {
    error.value = "Error al cargar los vehículos.";
  } finally {
    loading.value = false;
  }
}
```

### 3. Añade normalizador de datos

Crea `src/data/normalizers.ts` para mapear los campos de la API a la interfaz `Car`:

```typescript
import type { Car } from "./mockCars";

export function normalizeMobileDe(raw: any): Car {
  return {
    id: raw.id,
    source: "mobile.de",
    marca: raw.make?.name ?? "",
    modelo: raw.model?.name ?? "",
    version: raw.version ?? "",
    anio: raw.firstRegistration?.year ?? 0,
    km: raw.mileage?.value ?? 0,
    motor: raw.cubicCapacity ? `${raw.cubicCapacity} cc` : "",
    combustible: mapFuel(raw.fuel?.type),
    potencia: raw.power?.ps ?? 0,
    transmision: raw.transmission === "AUTOMATIC" ? "Automático" : "Manual",
    color: raw.color?.type ?? "",
    extras: mapExtras(raw.features ?? []),
    precioAlemania: raw.price?.amount ?? 0,
    costoTransporte: 1200, // Valor fijo o desde configuración
    impuestos: calcImpuestos(raw.price?.amount ?? 0),
    costoMatriculacion: 900,
    precioEstimadoVenta: estimarVenta(raw),
    imagen: raw.images?.[0]?.url,
    url: `https://www.mobile.de/fahrzeuge/details.html/${raw.id}`,
    fechaPublicacion: raw.createdAt ?? new Date().toISOString(),
    descripcion: raw.description ?? "",
  };
}

function calcImpuestos(precio: number): number {
  return Math.round(precio * 0.18); // 18% estimado (depende del país destino)
}
```

### 4. Autenticación móbile.de (API oficial)

mobile.de requiere cuenta de distribuidor. Añade el token en `src/boot/axios.ts`:

```typescript
api.interceptors.request.use((config) => {
  config.headers["Authorization"] =
    `Bearer ${import.meta.env.VITE_MOBILE_DE_TOKEN}`;
  return config;
});
```

### 5. Proxy CORS en desarrollo

En `vite.config.ts`, añade proxy para evitar CORS en dev:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'https://api.mobile.de',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
},
```

---

## 🔧 Personalizar costes de importación

Los costes varían según el país destino. Edita los valores en `src/data/mockCars.ts` o añade un formulario de configuración con los siguientes parámetros por defecto:

| Parámetro            | Valor por defecto | Descripción                 |
| -------------------- | ----------------- | --------------------------- |
| `costoTransporte`    | 1.200 €           | Flete + seguro DE → destino |
| `impuestos`          | 18% del precio    | IVA importación + aranceles |
| `costoMatriculacion` | 900 €             | Tasas matrícula + gestión   |

---

## 📊 Tecnologías

| Capa      | Tecnología              |
| --------- | ----------------------- |
| Framework | Vue 3 + Composition API |
| UI        | Quasar Framework 2      |
| Estado    | Pinia                   |
| Routing   | Vue Router 4            |
| HTTP      | Axios                   |
| Tipado    | TypeScript strict       |
| Build     | Vite                    |

---

## 📝 Licencia

MIT — Uso libre para proyectos personales y comerciales.

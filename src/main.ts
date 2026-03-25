import { createApp } from "vue";
import { Quasar, Notify } from "quasar";
import quasarLang from "quasar/lang/es";
import "@quasar/extras/material-icons/material-icons.css";
import "quasar/dist/quasar.css";
import "./css/app.scss";

import { createPinia } from "pinia";
import router from "./router";
import App from "./App.vue";

const app = createApp(App);

app.use(Quasar, {
  plugins: { Notify },
  lang: quasarLang,
  config: {
    dark: true,
    brand: {
      primary: "#1a1a2e",
      secondary: "#16213e",
      accent: "#0f3460",
      dark: "#1a1a2e",
      "dark-page": "#121224",
      positive: "#21ba45",
      negative: "#c10015",
      info: "#31ccec",
      warning: "#f2c037",
    },
  },
});

app.use(createPinia());
app.use(router);

app.mount("#app");

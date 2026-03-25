/* eslint-env node */

const { configure } = require('quasar/wrappers');

module.exports = configure(function (/* ctx */) {
  return {
    eslint: {
      fix: true,
      include: [],
      exclude: [],
      rawOptions: {},
      warnings: true,
      errors: true,
    },

    boot: ['pinia', 'axios'],

    css: ['app.scss'],

    extras: [
      'roboto-font',
      'material-icons',
      'mdi-v7',
    ],

    build: {
      target: {
        browser: ['es2019', 'edge88', 'firefox78', 'chrome87', 'safari13.1'],
        node: 'node20',
      },
      vitePlugins: [],
    },

    devServer: {
      open: true,
    },

    framework: {
      config: {
        brand: {
          primary: '#1a1a2e',
          secondary: '#16213e',
          accent: '#0f3460',
          dark: '#1a1a2e',
          'dark-page': '#121212',
          positive: '#21BA45',
          negative: '#C10015',
          info: '#31CCEC',
          warning: '#F2C037',
        },
      },
      iconSet: 'material-icons',
      lang: 'es',
      plugins: [
        'AppFullscreen',
        'BottomSheet',
        'Dialog',
        'Loading',
        'LoadingBar',
        'Meta',
        'Notify',
        'Platform',
        'Screen',
      ],
    },

    animations: [],

    ssr: {
      pwa: false,
      prodPort: 3000,
      middlewares: ['render'],
    },

    pwa: {
      workboxMode: 'generateSW',
      injectPwaMetaTags: true,
      swFilename: 'sw.js',
      manifestFilename: 'manifest.json',
      useCredentialsForManifestTag: false,
    },

    cordova: {},

    capacitor: {
      hideSplashscreen: true,
    },

    electron: {
      inspectPort: 5858,
      bundler: 'packager',
      packager: {},
      builder: {
        appId: 'car-import-analyzer',
      },
    },

    bex: {
      contentScripts: ['my-content-script'],
    },
  };
});

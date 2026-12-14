import dayjs from 'dayjs/esm';
import dayjsLocales from 'dayjs/locale.json';
import i18n, { type InitOptions, type Resource, type ResourceKey } from 'i18next';

import type app from '~/locales/en/app.json';
import type config from '~/locales/en/config.json';
import type pdf from '~/locales/en/pdf.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'app';
    resources: { app: typeof app; config: typeof config; pdf: typeof pdf };
  }
}

export type FullLocale = Exclude<keyof (typeof app)['language'], 'label' | 'full' | 'partial'>;

function loadResources(localeFiles: Record<string, ResourceKey>) {
  const resources: Resource = {};
  const namespaces = new Set<string>();
  for (const [file, translations] of Object.entries(localeFiles)) {
    const [, language, namespace] = file.match(/locales\/([^/]+)\/([^/]+)\.json$/) ?? [];
    if (language && namespace) {
      resources[language] = { ...resources[language], [namespace]: translations };
      namespaces.add(namespace);
    }
  }
  return { resources, namespaces: [...namespaces] };
}

export function i18nConfiguration(localeFiles: Record<string, ResourceKey>): InitOptions {
  const { resources, namespaces } = loadResources(localeFiles);
  return {
    debug: import.meta.env.DEV,
    fallbackLng: 'en',
    load: 'currentOnly',
    supportedLngs: dayjsLocales.map(({ key }) => key),
    ns: namespaces,
    lowerCaseLng: true,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    resources,
  };
}

export function getFullySupportedLocales(): FullLocale[] {
  const locales = Object.keys(i18n.options.resources ?? {}) as FullLocale[];
  return ['en', ...locales.filter((locale) => locale !== 'en')];
}

export function getPartiallySupportedLocales() {
  const fullySupportedLocales = new Set<string>(getFullySupportedLocales());
  return dayjsLocales
    .filter(({ key }) => !fullySupportedLocales.has(key))
    .sort((languageA, languageB) => languageA.name.localeCompare(languageB.name));
}

const DAYJS_LOCALES = import.meta.glob<{ default: ILocale }>('../../node_modules/dayjs/esm/locale/*.js', {
  eager: true,
});

export function handleLanguageChange(newLanguage: string, firstDayOfWeek = 1) {
  // Hacky workaround until https://github.com/vitejs/vite/issues/14102 is fixed
  const localeData = DAYJS_LOCALES[`../../node_modules/dayjs/esm/locale/${newLanguage}.js`];
  dayjs.locale(newLanguage, localeData?.default, false);
  dayjs.locale(newLanguage);
  dayjs.updateLocale(newLanguage, {
    weekStart: firstDayOfWeek,
  });
}

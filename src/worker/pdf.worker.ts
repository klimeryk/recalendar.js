import resources from 'virtual:i18next-loader';
import i18n, { changeLanguage } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import React from 'react';
import { initReactI18next } from 'react-i18next';

import { getFullySupportedLocales, handleLanguageChange, i18nConfiguration } from '~/config/i18n';
import { utf8ToBase64 } from '~/lib/base64';
import { encryptPdf } from '~/lib/encryption';
import { Font, pdf } from '~/lib/pdf';
import PdfConfig, { CONFIG_CURRENT_VERSION, CONFIG_FILE, hydrateFromObject } from '~/pdf/config';
import { AVAILABLE_FONTS, getCJKFontDefinition, getFontDefinition } from '~/pdf/lib/fonts';
import RecalendarPdf from '~/pdf/recalendar';
import '~/config/dayjs';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    ...i18nConfiguration(['pdf', 'config']),
    preload: getFullySupportedLocales(),
    react: {
      useSuspense: false,
    },
    resources,
  });

function encodeConfig(data) {
  const dataWithVersion = Object.assign({ version: CONFIG_CURRENT_VERSION }, data);
  return 'data:text/plain;base64,' + utf8ToBase64(JSON.stringify(dataWithVersion));
}

// Effectively disables hyphenation
function hyphenationCallback(word) {
  return [word];
}

Font.registerHyphenationCallback(hyphenationCallback);
AVAILABLE_FONTS.forEach((font) => Font.register(getFontDefinition(font)));
Font.register(getCJKFontDefinition());
Font.registerEmojiSource({
  format: 'png',
  url: 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/72x72/',
});

self.onmessage = ({ data }) => {
  const config = new PdfConfig(hydrateFromObject(data));

  const { firstDayOfWeek, language, isPreview, password, isPasswordEnabledInPreview } = data;
  config.isPreview = isPreview;
  const userPassword = password && (!isPreview || isPasswordEnabledInPreview) ? password : undefined;

  changeLanguage(language);
  handleLanguageChange(language, firstDayOfWeek);

  const document = React.createElement(RecalendarPdf, { config }, null);
  const instance = pdf(document, {
    attachments: [
      {
        src: encodeConfig(hydrateFromObject(data)),
        options: {
          name: CONFIG_FILE,
          type: 'application/json',
          hidden: false,
        },
      },
    ],
  });
  instance.toBlob().then(async (blob) => {
    instance.updateContainer(null);
    self.postMessage({ blob: userPassword ? await encryptPdf(blob, userPassword) : blob });
  });
};

import i18n, { changeLanguage } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import React from 'react';
import { initReactI18next } from 'react-i18next';

import { handleLanguageChange, i18nConfiguration } from '~/config/i18n';
import { utf8ToBase64 } from '~/lib/base64';
import { encryptPdf } from '~/lib/encryption';
import { Font, pdf } from '~/lib/pdf';
import type { PdfWorkerRequest, PdfWorkerResponse } from '~/lib/pdf-generator';
import { CONFIG_CURRENT_VERSION, CONFIG_FILE, createPdfConfig, pickConfigFields, type SavedConfig } from '~/pdf/config';
import { AVAILABLE_FONTS, getCJKFontDefinition, getFontDefinition } from '~/pdf/lib/fonts';
import RecalendarPdf from '~/pdf/recalendar';
import '~/config/dayjs';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    ...i18nConfiguration(import.meta.glob('/src/locales/*/{pdf,config}.json', { eager: true, import: 'default' })),
    react: {
      useSuspense: false,
    },
  });

function encodeConfig(config: SavedConfig) {
  return 'data:text/plain;base64,' + utf8ToBase64(JSON.stringify(config));
}

// Effectively disables hyphenation
function hyphenationCallback(word: string) {
  return [word];
}

Font.registerHyphenationCallback(hyphenationCallback);
AVAILABLE_FONTS.forEach((font) => Font.register(getFontDefinition(font)));
Font.register(getCJKFontDefinition());
Font.registerEmojiSource({
  format: 'png',
  url: 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/72x72/',
});

async function renderPdf(data: PdfWorkerRequest) {
  const config = createPdfConfig(pickConfigFields(data));

  const { firstDayOfWeek, language, isPreview, password, isPasswordEnabledInPreview } = data;
  config.isPreview = isPreview;
  const userPassword = password && (!isPreview || isPasswordEnabledInPreview) ? password : undefined;

  changeLanguage(language);
  handleLanguageChange(language, firstDayOfWeek);

  const document = React.createElement(RecalendarPdf, { config }, null);
  const instance = pdf(document, {
    attachments: [
      {
        src: encodeConfig({ version: CONFIG_CURRENT_VERSION, language, ...pickConfigFields(data) }),
        options: {
          name: CONFIG_FILE,
          type: 'application/json',
          hidden: false,
        },
      },
    ],
  });
  const blob = await instance.toBlob();
  instance.updateContainer(null);
  return userPassword ? encryptPdf(blob, userPassword) : blob;
}

function postResponse(response: PdfWorkerResponse) {
  self.postMessage(response);
}

self.onmessage = ({ data }: MessageEvent<PdfWorkerRequest>) => {
  renderPdf(data)
    .then((blob) => postResponse({ blob }))
    .catch((error: unknown) => postResponse({ error: String(error) }));
};

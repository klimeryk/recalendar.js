interface FontDefinition {
  family: string;
  fonts: { src: string; fontStyle?: 'italic'; fontWeight?: number }[];
}

function generateFontDefinition(font: string): Record<string, FontDefinition> {
  const fontPath = `/fonts/${font}/${font}`;
  return {
    [font]: {
      family: font,
      fonts: [
        { src: `${fontPath}-Regular.ttf` },
        { src: `${fontPath}-Italic.ttf`, fontStyle: 'italic' },
        { src: `${fontPath}-Bold.ttf`, fontWeight: 700 },
        {
          src: `${fontPath}-BoldItalic.ttf`,
          fontStyle: 'italic',
          fontWeight: 700,
        },
      ],
    },
  };
}

const ARIMO = 'Arimo';
export const LATO = 'Lato';
const MONTSERRAT = 'Montserrat';
const SOURCE_SERIF_PRO = 'SourceSerifPro';
export const AVAILABLE_FONTS = [ARIMO, LATO, MONTSERRAT, SOURCE_SERIF_PRO];

const FONT_DEFINITIONS: Record<string, FontDefinition> = {
  ...generateFontDefinition(ARIMO),
  ...generateFontDefinition(LATO),
  ...generateFontDefinition(MONTSERRAT),
  ...generateFontDefinition(SOURCE_SERIF_PRO),
};

export function getFontDefinition(font: string) {
  return FONT_DEFINITIONS[font] || FONT_DEFINITIONS[LATO];
}

export const NOTO_SANS_CJK = 'NotoSansCJK';

export function getCJKFontDefinition(): FontDefinition {
  const fontPath = `/fonts/${NOTO_SANS_CJK}/NotoSansSC`;
  return {
    family: NOTO_SANS_CJK,
    fonts: [
      { src: `${fontPath}-Regular.ttf` },
      { src: `${fontPath}-Regular.ttf`, fontStyle: 'italic' },
      { src: `${fontPath}-Bold.ttf`, fontWeight: 700 },
      {
        src: `${fontPath}-Bold.ttf`,
        fontStyle: 'italic',
        fontWeight: 700,
      },
    ],
  };
}

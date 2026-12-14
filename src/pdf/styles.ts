import type { Styles } from '@react-pdf/renderer';

import { SIDEBAR_BOTTOM, SIDEBAR_LEFT, SIDEBAR_RIGHT, SIDEBAR_TOP, type SidebarSettings } from '~/lib/sidebar-utils';

export type Style = Styles[string];

export function defineStyles<K extends string>(styles: Record<K, Style>) {
  return styles;
}

export function sidebarPadding({ sidebarPosition, sidebarOffset }: SidebarSettings) {
  return {
    paddingLeft: sidebarPosition === SIDEBAR_LEFT ? sidebarOffset : 0,
    paddingRight: sidebarPosition === SIDEBAR_RIGHT ? sidebarOffset : 0,
    paddingTop: sidebarPosition === SIDEBAR_TOP ? sidebarOffset : 0,
    paddingBottom: sidebarPosition === SIDEBAR_BOTTOM ? sidebarOffset : 0,
  };
}

export function pageStyle(config: SidebarSettings): Style {
  return {
    flex: 1,
    width: '100%',
    height: '100%',
    flexGrow: 1,
    flexDirection: 'column',
    ...sidebarPadding(config),
  };
}

export const content: Style = {
  flex: 1,
  flexGrow: 1,
  borderTop: '1 solid black',
};

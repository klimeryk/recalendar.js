export const SIDEBAR_LEFT = 'left';
export const SIDEBAR_RIGHT = 'right';
export const SIDEBAR_TOP = 'top';
export const SIDEBAR_BOTTOM = 'bottom';

export const AVAILABLE_SIDEBAR_POSITIONS = [SIDEBAR_LEFT, SIDEBAR_RIGHT, SIDEBAR_TOP, SIDEBAR_BOTTOM] as const;

export type SidebarPosition = (typeof AVAILABLE_SIDEBAR_POSITIONS)[number];

export interface SidebarSettings {
  sidebarPosition: SidebarPosition;
  sidebarOffset: number;
}

export function isHorizontalSidebar(sidebarPosition: SidebarPosition) {
  return sidebarPosition === SIDEBAR_LEFT || sidebarPosition === SIDEBAR_RIGHT;
}

export function getHorizontalSidebarOffset({ sidebarPosition, sidebarOffset }: SidebarSettings) {
  return isHorizontalSidebar(sidebarPosition) ? sidebarOffset : 0;
}

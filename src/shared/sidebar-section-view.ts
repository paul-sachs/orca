/** Which left-sidebar sections show: both, only Bots, or only Projects. */
export const SIDEBAR_SECTION_VIEWS = ['all', 'bots', 'workspaces'] as const

export type SidebarSectionView = (typeof SIDEBAR_SECTION_VIEWS)[number]

export function normalizeSidebarSectionView(value: unknown): SidebarSectionView {
  return value === 'bots' || value === 'workspaces' ? value : 'all'
}

export function nextSidebarSectionView(view: SidebarSectionView): SidebarSectionView {
  return SIDEBAR_SECTION_VIEWS[
    (SIDEBAR_SECTION_VIEWS.indexOf(view) + 1) % SIDEBAR_SECTION_VIEWS.length
  ]!
}

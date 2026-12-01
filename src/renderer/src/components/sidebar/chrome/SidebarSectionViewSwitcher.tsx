import React from 'react'
import { useAppStore } from '@/store/index'
import { useTranslate } from '@/i18n/use-translate'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  normalizeSidebarSectionView,
  type SidebarSectionView
} from '../../../../../shared/sidebar-section-view'

/** Picks which sidebar sections show: Bots and Projects together, or one of them alone. */
export function SidebarSectionViewSwitcher(): React.JSX.Element {
  const t = useTranslate()
  const view = useAppStore((s) => s.sidebarSectionView)
  const setView = useAppStore((s) => s.setSidebarSectionView)
  const groupBy = useAppStore((s) => s.groupBy)
  const select = (value: string): void => {
    if (value) {
      setView(normalizeSidebarSectionView(value))
    }
  }
  const options: { id: SidebarSectionView; label: string }[] = [
    { id: 'all', label: t('sidebar.sectionView.all', 'All') },
    { id: 'bots', label: t('bots.section.title', 'Bots') },
    {
      id: 'workspaces',
      // Same title as the Projects/Workspaces section header it shows.
      label:
        groupBy === 'repo'
          ? t('dashboard.sidebar.projects', 'Projects')
          : t('dashboard.sidebar.workspaces', 'Workspaces')
    }
  ]
  return (
    <div className="px-2 pb-1.5">
      <ToggleGroup
        type="single"
        variant="segmented-card"
        value={view}
        onValueChange={select}
        aria-label={t('sidebar.sectionView.label', 'Sidebar view')}
        className="grid-cols-3"
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.id} value={option.id}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

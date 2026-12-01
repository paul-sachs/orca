import { useAppStore } from '../../store/index'
import { selectBotsEnabled } from '@/lib/bots-enabled'
import { nextSidebarSectionView } from '../../../../shared/sidebar-section-view'

export function createSidebarSectionViewCycleHandler(
  claim: (run: () => void) => boolean
): () => boolean {
  return () => {
    const state = useAppStore.getState()
    // The view only splits Bots from Projects; with bots off or Activity showing there is nothing to switch.
    if (!selectBotsEnabled(state) || state.sidebarBody === 'agents') {
      return false
    }
    return claim(() => {
      state.setSidebarSectionView(nextSidebarSectionView(state.sidebarSectionView))
      state.setSidebarOpen(true)
    })
  }
}

import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store/index'
import { SCROLL_TO_CURRENT_WORKSPACE_REVEAL_REQUEST_EVENT } from '@/lib/workspace/navigation/scroll-to-current-workspace-status'

/** Capture reveal requests while Agents or the Bots view hides the list; show the list and replay after its listener mounts. */
export function useWorkspaceRevealBodyRedirect(listHiddenBy: 'agents' | 'bots-view' | null): void {
  const pendingDetailRef = useRef<{ detail: unknown } | null>(null)
  const setSidebarBody = useAppStore((s) => s.setSidebarBody)
  const setSidebarSectionView = useAppStore((s) => s.setSidebarSectionView)

  useEffect(() => {
    if (!listHiddenBy) {
      return
    }
    const onRequest = (event: Event): void => {
      pendingDetailRef.current = { detail: event instanceof CustomEvent ? event.detail : undefined }
      if (listHiddenBy === 'agents') {
        setSidebarBody('workspaces')
      } else {
        // All, not Workspaces: the jumped-to workspace shows without taking the bots away.
        setSidebarSectionView('all')
      }
    }
    window.addEventListener(SCROLL_TO_CURRENT_WORKSPACE_REVEAL_REQUEST_EVENT, onRequest)
    return () => {
      window.removeEventListener(SCROLL_TO_CURRENT_WORKSPACE_REVEAL_REQUEST_EVENT, onRequest)
    }
  }, [listHiddenBy, setSidebarBody, setSidebarSectionView])

  useEffect(() => {
    if (listHiddenBy) {
      return
    }
    const pending = pendingDetailRef.current
    if (!pending) {
      return
    }
    pendingDetailRef.current = null
    // Child list effects install its listener before this parent effect replays the request.
    window.dispatchEvent(
      new CustomEvent(SCROLL_TO_CURRENT_WORKSPACE_REVEAL_REQUEST_EVENT, { detail: pending.detail })
    )
  }, [listHiddenBy])
}
